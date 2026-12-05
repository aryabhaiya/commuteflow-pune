import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  Bus,
  FileImage,
  IndianRupee,
  Languages,
  MapPin,
  ScanLine,
  Sparkles,
  Upload,
} from 'lucide-react';
import type { BusScanResponse } from '../types/commute';

interface BusScannerTabProps {
  corridorName: string;
}

const SAMPLE_IMAGES = [
  {
    id: 'board',
    label: 'Sample: Marathi Bus Board (Route 115)',
    src: '/src/assets/images/pmpml_marathi_board_1796452548712.jpg',
    alt: 'PMPML Pune orange bus destination board displaying Marathi Devanagari route text',
  },
  {
    id: 'ticket',
    label: 'Sample: PMPML Paper Ticket Receipt',
    src: '/src/assets/images/pmpml_paper_ticket_1796452549327.jpg',
    alt: 'PMPML Pune thermal paper fare receipt from Swargate to Bibwewadi',
  },
];

export const BusScannerTab: React.FC<BusScannerTabProps> = ({ corridorName }) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageFailed, setImageFailed] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<BusScanResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const runGeminiScan = async (base64DataUrl: string, mimeType: string) => {
    setIsScanning(true);
    setError(null);
    setScanResult(null);

    try {
      const response = await fetch('/api/commute/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: base64DataUrl,
          mimeType,
          activeCorridorName: corridorName,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to analyze transit image.');
      }

      setScanResult(data as BusScanResponse);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to scan image with Gemini Vision.');
    } finally {
      setIsScanning(false);
    }
  };

  const handleFileSelected = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Please upload a valid image file (PNG, JPG, or WEBP).');
      return;
    }

    setImageFailed(false);
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (result) {
        setPreviewUrl(result);
        void runGeminiScan(result, file.type);
      }
    };
    reader.onerror = () => {
      setError('Failed to read the selected image file.');
    };
    reader.readAsDataURL(file);
  };

  const handleSampleClick = async (sampleSrc: string) => {
    setImageFailed(false);
    setPreviewUrl(sampleSrc);
    setIsScanning(true);
    setError(null);
    setScanResult(null);

    try {
      const res = await fetch(sampleSrc);
      if (!res.ok) {
        throw new Error('Could not load sample transit image.');
      }
      const blob = await res.blob();
      const reader = new FileReader();
      reader.onload = () => {
        const result = typeof reader.result === 'string' ? reader.result : '';
        if (result) {
          void runGeminiScan(result, blob.type || 'image/jpeg');
        }
      };
      reader.readAsDataURL(blob);
    } catch (err) {
      setIsScanning(false);
      setError(err instanceof Error ? err.message : 'Could not scan sample image.');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
      {/* Left Column: Upload & Sample Selector */}
      <section className="bento-card rounded-xl p-5 lg:col-span-5 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 mb-3">
            <p className="text-xs font-medium" style={{ color: 'var(--cf-text-muted)' }}>
              Gemini Vision OCR &amp; Marathi Translator
            </p>
            <ScanLine className="h-4 w-4" style={{ color: 'var(--cf-accent)' }} />
          </div>
          <h2 className="font-display text-lg font-bold tracking-tight mb-2">
            Scan PMPML Bus Board or Ticket
          </h2>
          <p className="text-xs leading-relaxed mb-4" style={{ color: 'var(--cf-text-muted)' }}>
            Upload a photo of a Marathi Devanagari PMPML destination board or paper fare receipt to extract route numbers, English stop names, and corridor relevance for{' '}
            <strong style={{ color: 'var(--cf-text)' }}>{corridorName}</strong>.
          </p>

          {/* Upload Dropzone */}
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const file = e.dataTransfer.files?.[0];
              if (file) handleFileSelected(file);
            }}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            className="rounded-xl border-2 border-dashed p-5 text-center transition-colors cursor-pointer"
            style={{
              backgroundColor: 'var(--cf-surface-elevated)',
              borderColor: 'var(--cf-border-glow)',
            }}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileSelected(file);
              }}
            />

            {previewUrl && !imageFailed ? (
              <div className="space-y-3">
                <div className="overflow-hidden rounded-lg border mx-auto max-h-60" style={{ borderColor: 'var(--cf-border)' }}>
                  <img
                    src={previewUrl}
                    alt="Uploaded Pune transit board or ticket preview"
                    referrerPolicy="no-referrer"
                    onError={() => setImageFailed(true)}
                    className="w-full h-56 object-contain bg-black/30"
                  />
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--cf-accent)' }}>
                  <Upload className="h-3.5 w-3.5" />
                  Click or drop another image to re-scan
                </span>
              </div>
            ) : (
              <div className="py-6 flex flex-col items-center gap-2.5">
                <div
                  className="flex h-12 w-12 items-center justify-center rounded-xl border"
                  style={{
                    backgroundColor: 'var(--cf-accent-soft)',
                    borderColor: 'var(--cf-border-glow)',
                    color: 'var(--cf-accent)',
                  }}
                >
                  <FileImage className="h-6 w-6" />
                </div>
                <p className="text-sm font-semibold">Drop Marathi bus board or ticket photo here</p>
                <p className="text-xs" style={{ color: 'var(--cf-text-muted)' }}>
                  Supports PNG, JPG, WEBP · Powered by Gemini Vision
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Instant Sample Buttons */}
        <div className="mt-5 pt-4 border-t space-y-2.5" style={{ borderColor: 'var(--cf-border)' }}>
          <p className="text-xs font-semibold" style={{ color: 'var(--cf-text-muted)' }}>
            Quick Test Samples (Real Pune Transit Photos):
          </p>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_IMAGES.map((sample) => (
              <button
                key={sample.id}
                type="button"
                disabled={isScanning}
                onClick={() => void handleSampleClick(sample.src)}
                className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                style={{
                  backgroundColor: 'var(--cf-surface-elevated)',
                  borderColor: 'var(--cf-border)',
                  color: 'var(--cf-text)',
                }}
              >
                <Bus className="h-3.5 w-3.5" style={{ color: 'var(--cf-accent)' }} />
                <span>{sample.label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Right Column: Structured Vision Extraction */}
      <section className="bento-card rounded-xl p-5 lg:col-span-7 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <p className="text-xs font-medium" style={{ color: 'var(--cf-text-muted)' }}>
                Extracted Transit Intelligence
              </p>
              <h3 className="font-display text-lg font-bold tracking-tight mt-0.5">
                Translation, Route &amp; Fare Breakdown
              </h3>
            </div>
            <Languages className="h-4 w-4" style={{ color: 'var(--cf-accent)' }} />
          </div>

          {error && (
            <div
              className="rounded-lg border p-4 mb-4 flex items-start gap-2.5 text-sm text-red-300"
              style={{
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                borderColor: 'rgba(239, 68, 68, 0.4)',
              }}
            >
              <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {isScanning && (
            <div className="space-y-3 py-4" aria-busy="true">
              <div className="h-16 rounded-lg animate-pulse" style={{ backgroundColor: 'var(--cf-surface-elevated)' }} />
              <div className="h-24 rounded-lg animate-pulse" style={{ backgroundColor: 'var(--cf-surface-elevated)' }} />
              <div className="h-20 rounded-lg animate-pulse" style={{ backgroundColor: 'var(--cf-surface-elevated)' }} />
            </div>
          )}

          {!isScanning && !scanResult && !error && (
            <div
              className="rounded-xl border p-8 text-center my-4"
              style={{
                backgroundColor: 'var(--cf-surface-elevated)',
                borderColor: 'var(--cf-border)',
              }}
            >
              <Sparkles className="h-6 w-6 mx-auto mb-2.5" style={{ color: 'var(--cf-accent)' }} />
              <p className="text-sm font-semibold">Ready to Decode Marathi Boards &amp; Tickets</p>
              <p className="text-xs mt-1 max-w-md mx-auto" style={{ color: 'var(--cf-text-muted)' }}>
                Upload a photo or select one of the Pune transit sample photos on the left to extract Devanagari text, English stop translation, route number, and fare details.
              </p>
            </div>
          )}

          {!isScanning && scanResult && (
            <div className="space-y-4">
              {/* Top Metrics Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div
                  className="rounded-lg border p-3.5"
                  style={{
                    backgroundColor: 'var(--cf-surface-elevated)',
                    borderColor: 'var(--cf-border)',
                  }}
                >
                  <span className="text-[11px] uppercase tracking-wider font-semibold" style={{ color: 'var(--cf-text-muted)' }}>
                    Document Type
                  </span>
                  <p className="text-sm font-bold mt-1">{scanResult.documentType}</p>
                </div>

                <div
                  className="rounded-lg border p-3.5"
                  style={{
                    backgroundColor: 'var(--cf-surface-elevated)',
                    borderColor: 'var(--cf-border-glow)',
                  }}
                >
                  <span className="text-[11px] uppercase tracking-wider font-semibold" style={{ color: 'var(--cf-text-muted)' }}>
                    Route Number
                  </span>
                  <p className="font-mono-tabular text-lg font-extrabold mt-0.5" style={{ color: 'var(--cf-accent)' }}>
                    {scanResult.routeNumber || 'N/A'}
                  </p>
                </div>

                <div
                  className="rounded-lg border p-3.5"
                  style={{
                    backgroundColor: 'var(--cf-surface-elevated)',
                    borderColor: 'var(--cf-border)',
                  }}
                >
                  <span className="text-[11px] uppercase tracking-wider font-semibold" style={{ color: 'var(--cf-text-muted)' }}>
                    Extracted Fare
                  </span>
                  <p className="font-mono-tabular text-lg font-extrabold mt-0.5 flex items-center gap-1" style={{ color: 'var(--cf-aqua)' }}>
                    {scanResult.extractedFareInr !== null && scanResult.extractedFareInr !== undefined ? (
                      <>
                        <IndianRupee className="h-4 w-4" />
                        <span>{scanResult.extractedFareInr.toFixed(2)}</span>
                      </>
                    ) : (
                      <span className="text-sm font-semibold" style={{ color: 'var(--cf-text-muted)' }}>
                        ₹15–₹20 (Board)
                      </span>
                    )}
                  </p>
                </div>
              </div>

              {/* Marathi vs English Translation */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div
                  className="rounded-lg border p-4"
                  style={{
                    backgroundColor: 'var(--cf-surface-elevated)',
                    borderColor: 'var(--cf-border)',
                  }}
                >
                  <span className="text-[11px] uppercase tracking-wider font-semibold" style={{ color: 'var(--cf-text-muted)' }}>
                    Detected Text (Marathi / Printed)
                  </span>
                  <p className="text-base font-bold mt-1.5 leading-snug">
                    {scanResult.detectedMarathiText || 'None detected'}
                  </p>
                </div>

                <div
                  className="rounded-lg border p-4"
                  style={{
                    backgroundColor: 'var(--cf-surface-elevated)',
                    borderColor: 'var(--cf-border)',
                  }}
                >
                  <span className="text-[11px] uppercase tracking-wider font-semibold" style={{ color: 'var(--cf-text-muted)' }}>
                    English Translation
                  </span>
                  <p className="text-base font-bold mt-1.5 leading-snug" style={{ color: 'var(--cf-aqua)' }}>
                    {scanResult.englishTranslation}
                  </p>
                </div>
              </div>

              {/* Route Stops */}
              <div
                className="rounded-lg border p-4"
                style={{
                  backgroundColor: 'var(--cf-surface-elevated)',
                  borderColor: 'var(--cf-border)',
                }}
              >
                <div className="flex items-center gap-2 text-xs font-semibold mb-2">
                  <MapPin className="h-3.5 w-3.5" style={{ color: 'var(--cf-accent)' }} />
                  <span>
                    {scanResult.originStop} → {scanResult.destinationStop}
                  </span>
                </div>
                {scanResult.viaStops && scanResult.viaStops.length > 0 && (
                  <p className="text-xs" style={{ color: 'var(--cf-text-muted)' }}>
                    Via Stops: {scanResult.viaStops.join(' · ')}
                  </p>
                )}
              </div>

              {/* Corridor Match & Tip */}
              <div
                className="rounded-lg border p-4 space-y-2"
                style={{
                  backgroundColor: 'var(--cf-accent-soft)',
                  borderColor: 'var(--cf-border-glow)',
                }}
              >
                <p className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--cf-accent)' }}>
                  Corridor Fit &amp; Student Tip
                </p>
                <p className="text-sm leading-relaxed">{scanResult.corridorMatch}</p>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--cf-text-muted)' }}>
                  {scanResult.studentTip}
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="mt-5 pt-3 border-t flex items-center justify-between text-[11px]" style={{ borderColor: 'var(--cf-border)', color: 'var(--cf-text-muted)' }}>
          <span>PMPML Devanagari &amp; Thermal Receipt OCR</span>
          <span>Active Corridor: {corridorName}</span>
        </div>
      </section>
    </div>
  );
};
