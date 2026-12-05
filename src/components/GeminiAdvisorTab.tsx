import React, { useState } from 'react';
import { AlertCircle, Bot, Send, Sparkles, User } from 'lucide-react';
import type { ChatMessage } from '../types/commute';

interface GeminiAdvisorTabProps {
  originLabel: string;
  destinationLabel: string;
  budgetInr: number;
  passTierLabel: string;
}

const PROMPT_CHIPS = [
  'Cheapest route from Kharadi to FC Road?',
  'How do I transfer at District Court?',
  'Which PMPML bus goes from Swargate to VIT Pune?',
  'What happens if my NCMC card has ₹40 balance?',
];

export const GeminiAdvisorTab: React.FC<GeminiAdvisorTabProps> = ({
  originLabel,
  destinationLabel,
  budgetInr,
  passTierLabel,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: `Namaskar! I am your CommuteFlow Pune AI Advisor. Right now your Trip Planner is set to ${originLabel} → ${destinationLabel} with a ₹${budgetInr} round-trip budget (${passTierLabel}). Ask me anything about Pune Metro interchanges, PMPML bus numbers, or student pass savings!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isSending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setIsSending(true);
    setError(null);

    try {
      const res = await fetch('/api/commute/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: nextHistory.map((m) => ({ role: m.role, text: m.text })),
          context: {
            originLabel,
            destinationLabel,
            budgetInr,
            passTier: passTierLabel,
          },
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Unable to get response from Gemini Advisor.');
      }

      const aiMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reach Gemini AI Advisor.');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <section className="bento-card rounded-2xl p-5 flex flex-col min-h-[540px] justify-between space-y-4">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b" style={{ borderColor: 'var(--cf-border)' }}>
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl border"
              style={{
                backgroundColor: 'var(--cf-accent-soft)',
                borderColor: 'var(--cf-border-glow)',
                color: 'var(--cf-accent)',
              }}
            >
              <Bot className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold tracking-tight">
                Gemini AI Advisor
              </h2>
              <p className="text-xs" style={{ color: 'var(--cf-text-muted)' }}>
                Context-aware Pune Metro, PMPML &amp; student pass assistant
              </p>
            </div>
          </div>

          <span
            className="text-xs font-mono-tabular rounded-lg border px-2.5 py-1"
            style={{
              backgroundColor: 'var(--cf-surface-elevated)',
              borderColor: 'var(--cf-border)',
              color: 'var(--cf-text-muted)',
            }}
          >
            {originLabel} → {destinationLabel}
          </span>
        </div>

        {/* Prompt Chips */}
        <div className="flex flex-wrap gap-2">
          {PROMPT_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              disabled={isSending}
              onClick={() => void sendMessage(chip)}
              className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
              style={{
                backgroundColor: 'var(--cf-surface-elevated)',
                borderColor: 'var(--cf-border)',
                color: 'var(--cf-text)',
              }}
            >
              <Sparkles className="h-3 w-3 shrink-0" style={{ color: 'var(--cf-accent)' }} />
              <span>{chip}</span>
            </button>
          ))}
        </div>

        {/* Chat Thread */}
        <div
          className="space-y-3 max-h-[340px] overflow-y-auto pr-1"
          aria-live="polite"
        >
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <div
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border mt-0.5"
                    style={{
                      backgroundColor: 'var(--cf-accent-soft)',
                      borderColor: 'var(--cf-border-glow)',
                      color: 'var(--cf-accent)',
                    }}
                  >
                    <Bot className="h-4 w-4" />
                  </div>
                )}

                <div
                  className="max-w-2xl rounded-xl border px-4 py-3 text-sm leading-relaxed"
                  style={
                    isUser
                      ? {
                          backgroundColor: 'var(--cf-accent)',
                          borderColor: 'transparent',
                          color: 'var(--cf-accent-contrast)',
                        }
                      : {
                          backgroundColor: 'var(--cf-surface-elevated)',
                          borderColor: 'var(--cf-border)',
                          color: 'var(--cf-text)',
                        }
                  }
                >
                  <p className="whitespace-pre-line">{msg.text}</p>
                  <span className="block text-[10px] font-mono-tabular opacity-70 mt-1.5">
                    {msg.timestamp}
                  </span>
                </div>

                {isUser && (
                  <div
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border mt-0.5"
                    style={{
                      backgroundColor: 'var(--cf-surface-elevated)',
                      borderColor: 'var(--cf-border)',
                      color: 'var(--cf-text)',
                    }}
                  >
                    <User className="h-4 w-4" />
                  </div>
                )}
              </div>
            );
          })}

          {isSending && (
            <div className="flex items-center gap-2 text-xs pl-10" style={{ color: 'var(--cf-text-muted)' }}>
              <span className="animate-pulse">Gemini is checking Pune transit routes...</span>
            </div>
          )}
        </div>

        {error && (
          <div
            className="rounded-xl border p-3 text-xs flex items-center gap-2 text-red-300"
            style={{
              backgroundColor: 'rgba(239, 68, 68, 0.1)',
              borderColor: 'rgba(239, 68, 68, 0.4)',
            }}
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendMessage(input);
        }}
        className="pt-3 border-t flex gap-2.5"
        style={{ borderColor: 'var(--cf-border)' }}
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about Pune Metro fares, District Court transfer, PMPML routes..."
          className="flex-1 rounded-xl border px-4 py-2.5 text-sm outline-none"
          style={{
            backgroundColor: 'var(--cf-surface-elevated)',
            borderColor: 'var(--cf-border)',
            color: 'var(--cf-text)',
          }}
        />
        <button
          type="submit"
          disabled={isSending || !input.trim()}
          className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold transition-transform active:scale-[0.98] cursor-pointer disabled:opacity-50"
          style={{
            backgroundColor: 'var(--cf-accent)',
            color: 'var(--cf-accent-contrast)',
          }}
        >
          <Send className="h-3.5 w-3.5" />
          <span>Ask Gemini</span>
        </button>
      </form>
    </section>
  );
};
