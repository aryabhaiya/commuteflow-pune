import React, { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, RotateCcw, Shield, Timer, Users, Zap } from 'lucide-react';
import type { HubBucketState } from '../types/commute';

interface HubLoadBalancerProps {
  corridorName: string;
  selectedHubId: 'swargate' | 'ramwadi';
  onSelectHub: (hubId: 'swargate' | 'ramwadi') => void;
  hubState: HubBucketState;
  isLoadingPlan: boolean;
  onSimulateRushHour: () => void;
  onResetWindow: () => void;
}

export const HubLoadBalancer: React.FC<HubLoadBalancerProps> = ({
  corridorName,
  selectedHubId,
  onSelectHub,
  hubState,
  isLoadingPlan,
  onSimulateRushHour,
  onResetWindow,
}) => {
  const [secondsLeft, setSecondsLeft] = useState<number>(20 * 60);

  useEffect(() => {
    if (hubState.isRushHour) {
      setSecondsLeft(18 * 60);
    } else {
      setSecondsLeft(20 * 60);
    }
  }, [hubState.isRushHour, hubState.hubName]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const bucketAPct = Math.min(100, Math.round((hubState.bucketACount / hubState.bucketACapacity) * 100));
  const bucketBPct = Math.min(100, Math.round((hubState.bucketBCount / hubState.bucketBCapacity) * 100));
  const isSaturated = hubState.bucketACount >= hubState.bucketACapacity;

  return (
    <div className="space-y-5">
      {/* Admin Header Card */}
      <section className="bento-card rounded-xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--cf-accent)' }}>
              <Shield className="h-4 w-4" />
              <span>Backend Hub Load Control</span>
            </div>
            <h2 className="font-display text-lg sm:text-xl font-bold tracking-tight">
              Anti-Crowding Stand Orchestrator — {corridorName}
            </h2>
            <p className="text-xs max-w-2xl leading-relaxed" style={{ color: 'var(--cf-text-muted)' }}>
              Simulate live crowd spikes at Pune transit hubs here. Any capacity saturation silently updates the route and Smart Travel Tip shown to students on{' '}
              <strong style={{ color: 'var(--cf-text)' }}>Trip Planner</strong> without exposing internal bucket counters or cooldown timers.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => onSelectHub('swargate')}
                className="rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer"
                style={
                  selectedHubId === 'swargate'
                    ? { backgroundColor: 'var(--cf-accent)', borderColor: 'var(--cf-accent)', color: 'var(--cf-accent-contrast)' }
                    : { backgroundColor: 'var(--cf-surface-elevated)', borderColor: 'var(--cf-border)', color: 'var(--cf-text)' }
                }
              >
                Swargate Last-Mile Stand
              </button>
              <button
                type="button"
                onClick={() => onSelectHub('ramwadi')}
                className="rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer"
                style={
                  selectedHubId === 'ramwadi'
                    ? { backgroundColor: 'var(--cf-accent)', borderColor: 'var(--cf-accent)', color: 'var(--cf-accent-contrast)' }
                    : { backgroundColor: 'var(--cf-surface-elevated)', borderColor: 'var(--cf-border)', color: 'var(--cf-text)' }
                }
              >
                Ramwadi Feeder Stand
              </button>
            </div>
          </div>

          <div
            className="rounded-lg border px-3.5 py-2 text-xs flex items-center gap-2"
            style={{
              backgroundColor: isSaturated ? 'rgba(239, 68, 68, 0.12)' : 'rgba(16, 185, 129, 0.12)',
              borderColor: isSaturated ? 'rgba(239, 68, 68, 0.4)' : 'rgba(16, 185, 129, 0.35)',
              color: isSaturated ? '#FCA5A5' : '#6EE7B7',
            }}
          >
            {isSaturated ? (
              <>
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>Trip Planner silently shifted to Auto / Split Auto</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>Trip Planner serving standard Bus / Shared Auto</span>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Hub Load Meter */}
      <section
        aria-label="Anti-Crowding Hub Load Meter"
        className={`bento-card rounded-xl p-5 ${isSaturated ? 'bento-card-glow' : ''}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium" style={{ color: 'var(--cf-text-muted)' }}>
              <span>Interchange Hub Load Meter</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-mono-tabular">
                <Timer className="h-3.5 w-3.5" style={{ color: 'var(--cf-accent)' }} />
                {isSaturated ? `Cooldown ${mins}:${secs}` : `20-min Window ${mins}:${secs}`}
              </span>
            </div>
            <h3 className="font-display text-base sm:text-lg font-bold tracking-tight mt-0.5 flex items-center gap-2">
              <Users className="h-4 w-4 shrink-0" style={{ color: 'var(--cf-accent)' }} />
              <span>{hubState.hubName}</span>
            </h3>
          </div>

          {/* Judge Demo Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={isLoadingPlan || isSaturated}
              onClick={onSimulateRushHour}
              className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-transform active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                backgroundColor: isSaturated ? 'rgba(239, 68, 68, 0.16)' : 'var(--cf-accent)',
                color: isSaturated ? '#FCA5A5' : 'var(--cf-accent-contrast)',
                border: isSaturated ? '1px solid rgba(239, 68, 68, 0.45)' : '1px solid transparent',
              }}
            >
              <Zap className="h-3.5 w-3.5" />
              <span>
                {isSaturated ? 'Rush Hour Active (50/50)' : 'Simulate Rush Hour (+50 Students)'}
              </span>
            </button>

            <button
              type="button"
              disabled={isLoadingPlan}
              onClick={onResetWindow}
              className="inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
              style={{
                backgroundColor: 'var(--cf-surface-elevated)',
                borderColor: 'var(--cf-border)',
                color: 'var(--cf-text)',
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Window</span>
            </button>
          </div>
        </div>

        {/* Dual Capacity Meters */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Bucket A */}
          <div
            className="rounded-lg border p-4"
            style={{
              backgroundColor: 'var(--cf-surface-elevated)',
              borderColor: isSaturated ? 'rgba(239, 68, 68, 0.5)' : 'var(--cf-border)',
            }}
          >
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--cf-text-muted)' }}>
                  Bucket A
                </span>
                <p className="text-sm font-bold mt-0.5">{hubState.bucketALabel}</p>
              </div>
              <div className="text-right">
                <span
                  className="font-mono-tabular text-base font-bold"
                  style={{ color: isSaturated ? '#F87171' : 'var(--cf-text)' }}
                >
                  {hubState.bucketACount} / {hubState.bucketACapacity}
                </span>
                <p className="text-[11px]" style={{ color: 'var(--cf-text-muted)' }}>
                  students (20-min window)
                </p>
              </div>
            </div>

            <div
              className="h-2.5 w-full overflow-hidden rounded-full"
              style={{ backgroundColor: 'rgba(148, 163, 184, 0.18)' }}
            >
              <div
                className="h-full origin-left rounded-full transition-transform duration-300 ease-out"
                style={{
                  transform: `scaleX(${bucketAPct / 100})`,
                  backgroundColor: isSaturated ? '#EF4444' : 'var(--cf-accent)',
                }}
              />
            </div>

            <div className="mt-2.5 flex items-center justify-between text-xs">
              {isSaturated ? (
                <span className="inline-flex items-center gap-1.5 font-semibold text-red-400">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  SATURATED — {hubState.cooldownMinutes || 18} min cooldown active
                </span>
              ) : (
                <span style={{ color: 'var(--cf-text-muted)' }}>
                  Nominal queue · {hubState.bucketACapacity - hubState.bucketACount} slots open
                </span>
              )}
              <span className="font-mono-tabular font-semibold" style={{ color: isSaturated ? '#F87171' : 'var(--cf-accent)' }}>
                {bucketAPct}%
              </span>
            </div>
          </div>

          {/* Bucket B */}
          <div
            className="rounded-lg border p-4"
            style={{
              backgroundColor: 'var(--cf-surface-elevated)',
              borderColor: isSaturated ? 'var(--cf-border-glow)' : 'var(--cf-border)',
            }}
          >
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--cf-text-muted)' }}>
                  Bucket B
                </span>
                <p className="text-sm font-bold mt-0.5">{hubState.bucketBLabel}</p>
              </div>
              <div className="text-right">
                <span className="font-mono-tabular text-base font-bold" style={{ color: 'var(--cf-aqua)' }}>
                  {hubState.bucketBCount} / {hubState.bucketBCapacity}
                </span>
                <p className="text-[11px]" style={{ color: 'var(--cf-text-muted)' }}>
                  students (20-min window)
                </p>
              </div>
            </div>

            <div
              className="h-2.5 w-full overflow-hidden rounded-full"
              style={{ backgroundColor: 'rgba(148, 163, 184, 0.18)' }}
            >
              <div
                className="h-full origin-left rounded-full transition-transform duration-300 ease-out"
                style={{
                  transform: `scaleX(${bucketBPct / 100})`,
                  backgroundColor: 'var(--cf-aqua)',
                }}
              />
            </div>

            <div className="mt-2.5 flex items-center justify-between text-xs">
              <span style={{ color: isSaturated ? 'var(--cf-aqua)' : 'var(--cf-text-muted)' }}>
                {isSaturated
                  ? 'Overflow Lane Active · Absorbing diverted commuters'
                  : `Low congestion · ${hubState.bucketBCapacity - hubState.bucketBCount} slots open`}
              </span>
              <span className="font-mono-tabular font-semibold" style={{ color: 'var(--cf-aqua)' }}>
                {bucketBPct}%
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
