import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import { PUNE_FARE_RULES, PUNE_LOCATIONS_MAP } from './src/data/puneNetwork.ts';
import type {
  CommuteConditions,
  HubBucketState,
  JourneyDirection,
  LocationId,
  PassTier,
} from './src/types/commute.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PRIMARY_MODEL = 'gemini-4-hydrogen';
const ADVISOR_MODEL = 'gemini-2.5-flash';
const FALLBACK_MODEL = 'gemini-3.1-flash-lite';
const CACHE_TTL_MS = 30 * 60 * 1000;

const planCache = new Map<string, { payload: unknown; expiresAt: number }>();

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in Settings > Secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function isQuotaOrNotFoundError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  const status = (err as { status?: number })?.status;
  return (
    status === 429 ||
    status === 404 ||
    msg.includes('429') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('NOT_FOUND')
  );
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('429') || raw.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message:
        'Gemini API free-tier daily quota was exceeded. Please wait for the quota window to reset, or select a billing-enabled API key in Settings > Secrets.',
    };
  }
  if (raw.includes('PERMISSION_DENIED') || raw.includes('API_KEY_INVALID') || raw.includes('403')) {
    return {
      status: 403,
      message: 'Gemini API key permission issue. Please verify your API key in Settings > Secrets.',
    };
  }
  return {
    status: 500,
    message: raw || 'Unable to reach Gemini API.',
  };
}

async function generateJsonWithFallback(
  ai: GoogleGenAI,
  params: {
    contents: unknown;
    systemInstruction?: string;
    responseSchema: Record<string, unknown>;
  }
) {
  const baseConfig = {
    ...(params.systemInstruction ? { systemInstruction: params.systemInstruction } : {}),
    responseMimeType: 'application/json',
    responseSchema: params.responseSchema,
  };

  try {
    return await ai.models.generateContent({
      model: PRIMARY_MODEL,
      contents: params.contents as Parameters<typeof ai.models.generateContent>[0]['contents'],
      config: {
        ...baseConfig,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });
  } catch (err) {
    if (isQuotaOrNotFoundError(err)) {
      return await ai.models.generateContent({
        model: FALLBACK_MODEL,
        contents: params.contents as Parameters<typeof ai.models.generateContent>[0]['contents'],
        config: {
          ...baseConfig,
          thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
        },
      });
    }
    throw err;
  }
}

const app = express();
app.use(express.json({ limit: '12mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, model: PRIMARY_MODEL, advisorModel: ADVISOR_MODEL });
});

app.post('/api/commute/plan', async (req, res) => {
  try {
    const {
      originId,
      destinationId,
      direction = 'going',
      dailyBudgetInr,
      conditions,
      hubState,
      passTier = 'vidyarthi',
    } = req.body as {
      originId: LocationId;
      destinationId: LocationId;
      direction?: JourneyDirection;
      dailyBudgetInr: number;
      conditions: CommuteConditions;
      hubState: HubBucketState;
      passTier?: PassTier;
    };

    const rawOrigin = PUNE_LOCATIONS_MAP[originId];
    const rawDest = PUNE_LOCATIONS_MAP[destinationId];
    if (!rawOrigin || !rawDest) {
      res.status(400).json({ error: 'Invalid Pune origin or destination selected.' });
      return;
    }

    const activeOrigin = direction === 'going' ? rawOrigin : rawDest;
    const activeDest = direction === 'going' ? rawDest : rawOrigin;

    const ai = getGeminiClient();
    const isHeavyCrowd =
      hubState.bucketACount >= hubState.bucketACapacity || hubState.isRushHour;
    const hasComfortFlag =
      conditions.heavyBag || conditions.feelingTired || conditions.runningLate;
    const isDoorToDoorComfort = dailyBudgetInr >= 400 && hasComfortFlag;
    const preferAutoFeeder =
      isHeavyCrowd || dailyBudgetInr >= 180 || hasComfortFlag || conditions.heavyRain;

    const metroStudentOrSmartFare =
      passTier === 'vidyarthi' ? 17.5 : passTier === 'smartcard' ? 22.5 : 25;

    const cacheKey = JSON.stringify({
      originId: activeOrigin.id,
      destinationId: activeDest.id,
      dailyBudgetInr,
      conditions,
      isHeavyCrowd,
      passTier,
    });
    const cached = planCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      res.json(cached.payload);
      return;
    }

    const systemInstruction = [
      'You are CommuteFlow, a friendly, warm local Pune commute guide helping a student or commuter who is completely new to Pune.',
      'CRITICAL TONE RULE: Write in simple, helpful, everyday human language. NEVER mention internal system terms like "Bucket A", "Bucket B", "capacity 50/50", "18/50", "cooldown", "load balancer", or "FinOps".',
      'IMPORTANT BUDGET RULE: `dailyBudgetInr` is for the FULL ROUND TRIP (Going + Return). Compute and return `goingFareInr`, `returnFareInr`, `roundTripTotalInr` (= goingFareInr + returnFareInr), and `remainingRoundTripBudgetInr` (= dailyBudgetInr - roundTripTotalInr).',
      'STRICT FARE RULE: Standard Ramwadi ↔ Swargate and Ramwadi ↔ Deccan Metro fare is ALWAYS ₹25 base / ₹22.50 Smart Card / ₹17.50 Vidyarthi Pass (30% off ₹25). NEVER output ₹21 for Metro!',
      '',
      'DOOR-TO-DOOR RULE (when isDoorToDoorComfort === true, i.e., Budget ₹400–₹500 AND Heavy Bag / Feeling Tired / Running Late):',
      '- Do NOT force the user through Metro escalators and station transfers with heavy bags or fatigue!',
      '- Recommend a single clean Direct Door-to-Door Rapido / Uber Auto leg for this direction (`mode: "direct_auto"`):',
      '  * Ramwadi ↔ VIT Pune: ~₹250 Rapido/Uber (~₹300 meter). If budget is ₹400–₹490, recommend Direct Auto one way (₹250) + Metro & Bus (₹37.50) on the return leg = ₹287.50 round-trip (or ₹500 for Direct Auto both ways).',
      '  * Kharadi ↔ FC Road: ~₹225 Rapido/Uber (~₹260–₹300 meter). Recommend Direct Auto one way (~₹225) + Metro & Shuttle (~₹32.50) return = ₹257.50 round-trip.',
      '  * Any other pair: estimate realistic Pune door-to-door Rapido/Uber Auto fare (₹120–₹250 depending on distance) + economical return.',
      '',
      'STANDARD MULTI-LEG RULES (when isDoorToDoorComfort === false):',
      'Keep Metro rides combined into ONE clean Metro leg (do NOT split an Aqua + Purple interchange at District Court into two separate ₹0 and ₹17.50 legs).',
      'Use exact authentic Pune routes & bus numbers:',
      '- VIT Pune (Bibwewadi) ↔ Swargate: PMPML Bus No. 12, No. 13, or No. 71 (Ring Route) towards Upper Indira Nagar / Bibwewadi — get off at VIT College Gate (₹20 Bus / ₹20–₹30 Shared Auto; or Rapido/Uber Auto ~₹80–₹90 / ~₹30 split 3 ways if preferAutoFeeder is true).',
      '- Kharadi (EON IT Park) ↔ Ramwadi Metro: PMPML Bus No. 163 (EON IT Park) or Metro Shuttle MS-20 or Nagar Road Buses 235, 236, 237, 67 (₹10–₹15, use ₹15) or Shared Auto (₹15–₹20); if preferAutoFeeder is true, recommend Rapido/Uber Auto (₹45–₹75 on app / ₹50–₹90 meter).',
      '- Viman Nagar (Phoenix Marketcity) ↔ Ramwadi Metro: 5-min Shuttle MS-20 or Bus 158/163 (₹10–₹15) or Shared Auto (₹15); then Aqua/Purple Metro to destination.',
      '- Ramwadi ↔ Yerawada: Direct Aqua Line Metro (Ramwadi → Yerawada, 2 stops, ₹7 Vidyarthi Pass / ₹9 Smart Card / ₹10 base) OR Bus 158/163/235 along Nagar Road (₹15).',
      '- FC Road ↔ Deccan Gymkhana Metro: 4-minute walk along FC Road (₹0, mention it in the Metro step or as a short walk).',
      '- District Court (Civil Court): Underground interchange between Aqua Line and Purple Line (₹0 transfer inside the station).',
      '',
      'For `travelTip`: ALWAYS calculate and explain BOTH Going + Return costs together against dailyBudgetInr in warm, friendly Pune student language.',
      'Return valid JSON matching the schema.',
    ].join('\n');

    const prompt = JSON.stringify({
      activeOrigin,
      activeDestination: activeDest,
      direction,
      todaysRoundTripBudgetInr: dailyBudgetInr,
      passTier,
      expectedMetroFareInr: metroStudentOrSmartFare,
      activeConditions: conditions,
      heavyCrowdAtHub: isHeavyCrowd,
      isDoorToDoorComfort,
      preferAutoFeeder,
      puneFareRules: PUNE_FARE_RULES,
    });

    const response = await generateJsonWithFallback(ai, {
      contents: prompt,
      systemInstruction,
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          planTitle: { type: Type.STRING },
          vibeTag: { type: Type.STRING },
          goingFareInr: { type: Type.NUMBER },
          returnFareInr: { type: Type.NUMBER },
          roundTripTotalInr: { type: Type.NUMBER },
          remainingRoundTripBudgetInr: { type: Type.NUMBER },
          budgetStatus: {
            type: Type.STRING,
            enum: ['Within Budget', 'Tight Fit', 'Over Budget'],
          },
          totalDurationMinutes: { type: Type.INTEGER },
          legs: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                stepNumber: { type: Type.INTEGER },
                mode: {
                  type: Type.STRING,
                  enum: [
                    'metro_combo',
                    'metro_aqua',
                    'metro_purple',
                    'pmpml_bus',
                    'shared_auto',
                    'direct_auto',
                    'split_auto',
                    'walk',
                  ],
                },
                stepTitle: { type: Type.STRING },
                directions: { type: Type.STRING },
                durationMinutes: { type: Type.INTEGER },
                fareDisplay: { type: Type.STRING },
                fareInr: { type: Type.NUMBER },
                lineBadge: { type: Type.STRING },
              },
              required: [
                'stepNumber',
                'mode',
                'stepTitle',
                'directions',
                'durationMinutes',
                'fareDisplay',
                'fareInr',
              ],
            },
          },
          travelTip: { type: Type.STRING },
          localNote: { type: Type.STRING },
        },
        required: [
          'planTitle',
          'vibeTag',
          'goingFareInr',
          'returnFareInr',
          'roundTripTotalInr',
          'remainingRoundTripBudgetInr',
          'budgetStatus',
          'totalDurationMinutes',
          'legs',
          'travelTip',
          'localNote',
        ],
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error('Gemini returned an empty response.');
    }

    const parsed = JSON.parse(text);
    planCache.set(cacheKey, { payload: parsed, expiresAt: Date.now() + CACHE_TTL_MS });
    res.json(parsed);
  } catch (err) {
    const formatted = formatGeminiError(err);
    console.error('[/api/commute/plan error]:', err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post('/api/commute/chat', async (req, res) => {
  try {
    const { message, history, context } = req.body as {
      message: string;
      history?: Array<{ role: 'user' | 'assistant'; text: string }>;
      context?: {
        originLabel?: string;
        destinationLabel?: string;
        budgetInr?: number;
        passTier?: string;
      };
    };

    if (!message || !message.trim()) {
      res.status(400).json({ error: 'Please enter a commute question.' });
      return;
    }

    const ai = getGeminiClient();
    const systemInstruction = [
      'You are the CommuteFlow Pune AI Advisor — a warm, practical local Pune transit assistant for students and daily commuters.',
      'You know Pune Metro Aqua Line (Vanaz ↔ Ramwadi), Purple Line (PCMC ↔ Swargate), District Court Underground Interchange (₹0 transfer), One Pune Vidyarthi Pass (30% off Metro: ₹25 base -> ₹17.50, ₹22.50 Smart Card), ₹50 minimum NCMC gate balance & station AVM sync rule, PMPML buses (12, 13, 71 for VIT Pune; MS-20, 163, 235, 236, 237, 67 for Kharadi / EON IT Park / Nagar Road; 158 for Viman Nagar / Yerawada), WhatsApp QR booking (+91 94201 01990), and Pune auto-rickshaw fares.',
      `Current user context: Origin=${context?.originLabel || 'Ramwadi Metro'}, Destination=${context?.destinationLabel || 'VIT Pune (Bibwewadi)'}, Round-Trip Daily Budget=₹${context?.budgetInr || 100}, Pass=${context?.passTier || 'One Pune Vidyarthi Pass'}.`,
      'Keep answers concise (2–4 crisp sentences or short bullet points), accurate to Pune, and beginner-friendly. Never invent fake bus numbers.',
    ].join('\n');

    const transcript = (history ?? [])
      .slice(-6)
      .map((m) => `${m.role === 'user' ? 'User' : 'Advisor'}: ${m.text}`)
      .join('\n');

    const contents = transcript
      ? `${transcript}\nUser: ${message.trim()}`
      : message.trim();

    let replyText: string | undefined;
    try {
      const response = await ai.models.generateContent({
        model: ADVISOR_MODEL,
        contents,
        config: { systemInstruction },
      });
      replyText = response.text;
    } catch (err) {
      if (isQuotaOrNotFoundError(err)) {
        const fallback = await ai.models.generateContent({
          model: FALLBACK_MODEL,
          contents,
          config: {
            systemInstruction,
            thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
          },
        });
        replyText = fallback.text;
      } else {
        throw err;
      }
    }

    if (!replyText) {
      throw new Error('Gemini returned an empty reply.');
    }

    res.json({ reply: replyText });
  } catch (err) {
    const formatted = formatGeminiError(err);
    console.error('[/api/commute/chat error]:', err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post('/api/commute/scan', async (req, res) => {
  try {
    const { imageBase64, mimeType, activeCorridorName } = req.body as {
      imageBase64: string;
      mimeType: string;
      activeCorridorName?: string;
    };

    if (!imageBase64 || !mimeType) {
      res.status(400).json({ error: 'Image data and MIME type are required.' });
      return;
    }

    const ai = getGeminiClient();
    const cleanBase64 = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;

    const response = await generateJsonWithFallback(ai, {
      contents: {
        parts: [
          {
            inlineData: {
              mimeType,
              data: cleanBase64,
            },
          },
          {
            text: `Analyze this Pune transit image (likely a Marathi PMPML bus destination board, PMPML paper ticket receipt, or Pune Metro sign).
Extract any Marathi (Devanagari) or English text, translate it accurately into English, identify the route number, origin, destination, intermediate stops, and fare in INR (if visible on a ticket).
Also evaluate whether this bus/ticket helps a student commuting on: ${activeCorridorName || 'Pune Metro / PMPML network'} and provide a concise, friendly student saving tip.`,
          },
        ],
      },
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          documentType: {
            type: Type.STRING,
            enum: ['Marathi Bus Board', 'PMPML Ticket Receipt', 'Metro / Transit Sign', 'Other'],
          },
          detectedMarathiText: { type: Type.STRING },
          englishTranslation: { type: Type.STRING },
          routeNumber: { type: Type.STRING },
          originStop: { type: Type.STRING },
          destinationStop: { type: Type.STRING },
          viaStops: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          extractedFareInr: { type: Type.NUMBER, nullable: true },
          corridorMatch: { type: Type.STRING },
          studentTip: { type: Type.STRING },
        },
        required: [
          'documentType',
          'detectedMarathiText',
          'englishTranslation',
          'routeNumber',
          'originStop',
          'destinationStop',
          'viaStops',
          'corridorMatch',
          'studentTip',
        ],
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error('Gemini Vision returned an empty response.');
    }

    res.json(JSON.parse(text));
  } catch (err) {
    const formatted = formatGeminiError(err);
    console.error('[/api/commute/scan error]:', err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

async function startServer() {
  const PORT = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CommuteFlow server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
