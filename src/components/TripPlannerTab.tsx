import React from 'react';
import {
  AlertCircle,
  ArrowLeftRight,
  Backpack,
  BatteryLow,
  Bus,
  CarTaxiFront,
  Clock,
  CloudRain,
  Compass,
  ExternalLink,
  Footprints,
  Lightbulb,
  MessageCircle,
  RefreshCw,
  TrainFront,
  Users,
  Zap,
} from 'lucide-react';
import { POPULAR_CORRIDOR_CHIPS, PUNE_LOCATIONS } from '../data/puneNetwork';
import type {
  CommuteConditions,
  CommutePlanResponse,
  CorridorPresetChip,
  JourneyDirection,
  LocationId,
  TransitMode,
} from '../types/commute';

interface TripPlannerTabProps {
  originId: LocationId;
  destinationId: LocationId;
  direction: JourneyDirection;
  dailyBudgetInr: number;
  conditions: CommuteConditions;
  plan: CommutePlanResponse | null;
  isLoading: boolean;
  error: string | null;
  onOriginChange: (id: LocationId) => void;
  onDestinationChange: (id: LocationId) => void;
  onSwapLocations: () => void;
  onDirectionChange: (dir: JourneyDirection) => void;
  onBudgetChange: (budget: number) => void;
  onToggleCondition: (key: keyof CommuteConditions) => void;
  onSelectPreset: (chip: CorridorPresetChip) => void;
  onRetry: () => void;
}

function getModeIcon(mode: TransitMode) {
  switch (mode) {
    case 'metro_combo':
    case 'metro_aqua':
    case 'metro_purple':
      return TrainFront;
    case 'pmpml_bus':
      return Bus;
    case 'shared_auto':
    case 'split_auto':
      return Users;
    case 'direct_auto':
      return CarTaxiFront;
    case 'walk':
      return Footprints;
    default:
      return TrainFront;
  }
}

function getModeColor(mode: TransitMode): string {
  switch (mode) {
    case 'metro_aqua':
      return '#06B6D4';
    case 'metro_purple':
    case 'metro_combo':
      return '#A855F7';
    case 'pmpml_bus':
      return '#FF6B00';
    case 'split_auto':
    case 'direct_auto':
      return '#F59E0B';
    case 'shared_auto':
      return '#10B981';
    default:
      return '#94A3B8';
  }
}

function formatInr(amount: number): string {
  return Number.isInteger(amount) ? `${amount}` : amount.toFixed(2);
}

export const TripPlannerTab: React.FC<TripPlannerTabProps> = ({
  originId,
  destinationId,
  direction,
  dailyBudgetInr,
  conditions,
  plan,
  isLoading,
  error,
  onOriginChange,
  onDestinationChange,
  onSwapLocations,
  onDirectionChange,
  onBudgetChange,
  onToggleCondition,
  onSelectPreset,
  onRetry,
}) => {
  const originLoc = PUNE_LOCATIONS.find((l) => l.id === originId);
  const destLoc = PUNE_LOCATIONS.find((l) => l.id === destinationId);
  const activeFrom = direction === 'going' ? originLoc : destLoc;
  const activeTo = direction === 'going' ? destLoc : originLoc;

  const activeDirectionFare = plan
    ? direction === 'going'
      ? plan.goingFareInr
      : plan.returnFareInr
    : 0;

  const whatsappBookingUrl = `https://wa.me/919420101990?text=${encodeURIComponent(
    `Hi Pune Metro, book QR ticket for ${activeFrom?.shortLabel ?? ''} to ${activeTo?.shortLabel ?? ''}`
  )}`;

  return (
    <div className="space-y-5">
      {/* Top Hero Banner Card */}
      <section
        className="bento-card bento-card-glow rounded-2xl p-6 sm:p-7 relative overflow-hidden"
        style={{
          background:
            'linear-gradient(135deg, var(--cf-surface) 0%, var(--cf-surface-elevated) 60%, var(--cf-accent-soft) 100%)',
        }}
      >
        <div className="max-w-3xl space-y-2.5">
          <div
            className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-bold"
            style={{
              backgroundColor: 'var(--cf-accent-soft)',
              borderColor: 'var(--cf-border-glow)',
              color: 'var(--cf-accent)',
            }}
          >
            <Zap className="h-3.5 w-3.5 shrink-0" />
            <span>⚡ Unified Pune Commute Engine • Metro • PMPML • Auto Feeder</span>
          </div>

          <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight [text-wrap:balance]">
            Plan seamless, traffic-free journeys across Pune
          </h2>

          <p className="text-sm leading-relaxed max-w-2xl" style={{ color: 'var(--cf-text-muted)' }}>
            Navigate Metro interchanges, PMPML feeder buses, and shared autos tailored to your round-trip student budget.
          </p>
        </div>
      </section>

      {/* 2-Column Interactive Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left Column — Route Search & Round-Trip Controls (Span 5 cols) */}
        <section className="bento-card rounded-2xl p-5 lg:col-span-5 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-medium" style={{ color: 'var(--cf-text-muted)' }}>
                  Route Search &amp; Round-Trip Controls
                </p>
                <h3 className="font-display text-base font-bold mt-0.5">
                  Customize Today&apos;s Journey
                </h3>
              </div>

              {/* Going / Return Toggle */}
              <div
                role="group"
                aria-label="Journey Direction"
                className="flex items-center gap-1 rounded-lg border p-1"
                style={{
                  backgroundColor: 'var(--cf-surface-elevated)',
                  borderColor: 'var(--cf-border)',
                }}
              >
                <button
                  type="button"
                  onClick={() => onDirectionChange('going')}
                  className="rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                  style={
                    direction === 'going'
                      ? { backgroundColor: 'var(--cf-accent)', color: 'var(--cf-accent-contrast)' }
                      : { color: 'var(--cf-text-muted)' }
                  }
                >
                  Going ➔
                </button>
                <button
                  type="button"
                  onClick={() => onDirectionChange('return')}
                  className="rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                  style={
                    direction === 'return'
                      ? { backgroundColor: 'var(--cf-accent)', color: 'var(--cf-accent-contrast)' }
                      : { color: 'var(--cf-text-muted)' }
                  }
                >
                  Return ↩
                </button>
              </div>
            </div>

            {/* Origin & Destination Dropdowns with Swap Button */}
            <div className="space-y-2.5">
              <div>
                <label htmlFor="origin-select" className="block text-xs font-semibold mb-1" style={{ color: 'var(--cf-text-muted)' }}>
                  Starting Point (Origin)
                </label>
                <select
                  id="origin-select"
                  value={originId}
                  onChange={(e) => onOriginChange(e.target.value as LocationId)}
                  className="w-full rounded-xl border px-3 py-2.5 text-sm font-semibold outline-none cursor-pointer"
                  style={{
                    backgroundColor: 'var(--cf-surface-elevated)',
                    borderColor: 'var(--cf-border)',
                    color: 'var(--cf-text)',
                  }}
                >
                  {PUNE_LOCATIONS.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.label} ({loc.category})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-center -my-1">
                <button
                  type="button"
                  onClick={onSwapLocations}
                  title="Swap Origin & Destination"
                  aria-label="Swap Origin and Destination"
                  className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors cursor-pointer"
                  style={{
                    backgroundColor: 'var(--cf-surface)',
                    borderColor: 'var(--cf-border-glow)',
                    color: 'var(--cf-accent)',
                  }}
                >
                  <ArrowLeftRight className="h-3.5 w-3.5" />
                  <span>Swap ⇄</span>
                </button>
              </div>

              <div>
                <label htmlFor="dest-select" className="block text-xs font-semibold mb-1" style={{ color: 'var(--cf-text-muted)' }}>
                  Final Destination
                </label>
                <select
                  id="dest-select"
                  value={destinationId}
                  onChange={(e) => onDestinationChange(e.target.value as LocationId)}
                  className="w-full rounded-xl border px-3 py-2.5 text-sm font-semibold outline-none cursor-pointer"
                  style={{
                    backgroundColor: 'var(--cf-surface-elevated)',
                    borderColor: 'var(--cf-border)',
                    color: 'var(--cf-text)',
                  }}
                >
                  {PUNE_LOCATIONS.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.label} ({loc.category})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Round-Trip Daily Budget Slider (₹50 to ₹500) */}
            <div
              className="rounded-xl border p-4 space-y-2"
              style={{
                backgroundColor: 'var(--cf-surface-elevated)',
                borderColor: 'var(--cf-border)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <label htmlFor="planner-budget-slider" className="text-xs font-bold block">
                    Round-Trip Daily Budget (Going + Return)
                  </label>
                  <span className="text-[11px]" style={{ color: 'var(--cf-text-muted)' }}>
                    {dailyBudgetInr >= 400
                      ? 'Comfort / Door-to-Door budget unlocked'
                      : 'Default student target ₹100 round-trip'}
                  </span>
                </div>
                <span className="font-mono-tabular text-xl font-extrabold" style={{ color: 'var(--cf-accent)' }}>
                  ₹{dailyBudgetInr}
                </span>
              </div>

              <input
                id="planner-budget-slider"
                type="range"
                min={50}
                max={500}
                step={10}
                value={dailyBudgetInr}
                onChange={(e) => onBudgetChange(Number(e.target.value))}
                className="w-full cursor-pointer accent-[var(--cf-accent)]"
              />

              <div className="flex justify-between text-[11px] font-mono-tabular" style={{ color: 'var(--cf-text-muted)' }}>
                <span>₹50</span>
                <span>₹100</span>
                <span>₹250</span>
                <span>₹500</span>
              </div>
            </div>

            {/* Condition Toggles */}
            <div className="space-y-2">
              <p className="text-xs font-semibold" style={{ color: 'var(--cf-text-muted)' }}>
                Today&apos;s Commute Conditions
              </p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { key: 'heavyBag' as const, label: '🎒 Heavy Bag', icon: Backpack },
                  { key: 'feelingTired' as const, label: '😴 Feeling Tired', icon: BatteryLow },
                  { key: 'heavyRain' as const, label: '🌧️ Heavy Rain', icon: CloudRain },
                  { key: 'runningLate' as const, label: '⏰ Running Late', icon: Clock },
                ].map((item) => {
                  const active = conditions[item.key];
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => onToggleCondition(item.key)}
                      className="flex items-center justify-between rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer"
                      style={{
                        backgroundColor: active ? 'var(--cf-accent-soft)' : 'var(--cf-surface-elevated)',
                        borderColor: active ? 'var(--cf-border-glow)' : 'var(--cf-border)',
                        color: active ? 'var(--cf-text)' : 'var(--cf-text-muted)',
                      }}
                    >
                      <span className="truncate">{item.label}</span>
                      <span
                        className="font-mono-tabular text-[10px] font-bold ml-1.5"
                        style={{ color: active ? 'var(--cf-accent)' : 'var(--cf-text-muted)' }}
                      >
                        {active ? 'ON' : 'OFF'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Popular Commuter Corridors (Quick-Fill Chips) */}
          <div className="pt-3 border-t space-y-2" style={{ borderColor: 'var(--cf-border)' }}>
            <p className="text-xs font-semibold" style={{ color: 'var(--cf-text-muted)' }}>
              Popular Commuter Corridors (Quick-Fill)
            </p>
            <div className="flex flex-wrap gap-1.5">
              {POPULAR_CORRIDOR_CHIPS.map((chip) => {
                const isSelected =
                  originId === chip.originId && destinationId === chip.destinationId;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => onSelectPreset(chip)}
                    className="rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer"
                    style={
                      isSelected
                        ? {
                            backgroundColor: 'var(--cf-accent)',
                            borderColor: 'var(--cf-accent)',
                            color: 'var(--cf-accent-contrast)',
                          }
                        : {
                            backgroundColor: 'var(--cf-surface-elevated)',
                            borderColor: 'var(--cf-border)',
                            color: 'var(--cf-text)',
                          }
                    }
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Right Column — Dynamic Visual Flowchart & Smart Travel Tip (Span 7 cols) */}
        <section className="bento-card rounded-2xl p-5 lg:col-span-7 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            {/* Flowchart Header + Round-Trip Cost vs Budget */}
            <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b" style={{ borderColor: 'var(--cf-border)' }}>
              <div>
                <p className="text-xs font-medium" style={{ color: 'var(--cf-text-muted)' }}>
                  {direction === 'going' ? 'Going Route Flowchart' : 'Return Route Flowchart'} ·{' '}
                  <span style={{ color: 'var(--cf-text)' }}>
                    {activeFrom?.shortLabel} ➔ {activeTo?.shortLabel}
                  </span>
                </p>
                <h3 className="font-display text-xl font-bold tracking-tight mt-0.5">
                  {isLoading
                    ? 'Calculating your Pune route...'
                    : plan?.planTitle ?? `${activeFrom?.shortLabel} → ${activeTo?.shortLabel}`}
                </h3>
              </div>

              {plan && !isLoading && (
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <span className="text-[11px] block" style={{ color: 'var(--cf-text-muted)' }}>
                      This Way ({direction === 'going' ? 'Going' : 'Return'})
                    </span>
                    <span className="font-mono-tabular text-lg font-extrabold" style={{ color: 'var(--cf-accent)' }}>
                      ₹{formatInr(activeDirectionFare)}
                    </span>
                  </div>
                  <div className="h-8 w-px" style={{ backgroundColor: 'var(--cf-border)' }} />
                  <div className="text-right">
                    <span className="text-[11px] block" style={{ color: 'var(--cf-text-muted)' }}>
                      Round-Trip vs Budget
                    </span>
                    <span className="font-mono-tabular text-lg font-extrabold">
                      ₹{formatInr(plan.roundTripTotalInr)}{' '}
                      <span className="text-xs font-normal" style={{ color: 'var(--cf-text-muted)' }}>
                        / ₹{dailyBudgetInr}
                      </span>
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Error State */}
            {error && (
              <div
                className="rounded-xl border p-4 flex flex-col gap-3"
                style={{
                  backgroundColor: 'rgba(239, 68, 68, 0.1)',
                  borderColor: 'rgba(239, 68, 68, 0.4)',
                }}
              >
                <div className="flex items-start gap-2.5 text-sm text-red-300">
                  <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                  <span>{error}</span>
                </div>
                <button
                  type="button"
                  onClick={onRetry}
                  className="self-start inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer"
                  style={{
                    backgroundColor: 'var(--cf-accent)',
                    color: 'var(--cf-accent-contrast)',
                  }}
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Retry Route Search
                </button>
              </div>
            )}

            {/* Loading Skeleton */}
            {isLoading && (
              <div className="space-y-3 py-2" aria-busy="true">
                {[1, 2].map((idx) => (
                  <div
                    key={idx}
                    className="h-28 rounded-xl border animate-pulse"
                    style={{
                      backgroundColor: 'var(--cf-surface-elevated)',
                      borderColor: 'var(--cf-border)',
                    }}
                  />
                ))}
              </div>
            )}

            {/* Visual Flowchart Legs */}
            {!isLoading && plan && (
              <div className="relative pl-5 space-y-4">
                {/* Vertical connector line */}
                {plan.legs.length > 1 && (
                  <div
                    className="absolute left-[15px] top-6 bottom-6 w-[2px]"
                    style={{ backgroundColor: 'var(--cf-border-glow)' }}
                  />
                )}

                {plan.legs.map((leg) => {
                  const Icon = getModeIcon(leg.mode);
                  const modeColor = getModeColor(leg.mode);
                  return (
                    <div key={`${direction}-${leg.stepNumber}`} className="relative flex items-stretch gap-3.5">
                      {/* Node circle */}
                      <div
                        className="relative z-10 -ml-5 mt-3 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2"
                        style={{
                          backgroundColor: 'var(--cf-surface)',
                          borderColor: modeColor,
                          color: modeColor,
                          boxShadow: `0 0 12px ${modeColor}44`,
                        }}
                      >
                        <Icon className="h-4 w-4" />
                      </div>

                      {/* Step Card */}
                      <div
                        className="flex-1 rounded-xl border p-4"
                        style={{
                          backgroundColor: 'var(--cf-surface-elevated)',
                          borderColor: 'var(--cf-border)',
                        }}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <h4 className="text-sm font-bold">{leg.stepTitle}</h4>
                            <p className="text-[11px] font-mono-tabular mt-0.5" style={{ color: 'var(--cf-text-muted)' }}>
                              ~{leg.durationMinutes} min {leg.lineBadge ? `· ${leg.lineBadge}` : ''}
                            </p>
                          </div>

                          <div className="text-right">
                            <span className="font-mono-tabular text-base font-extrabold block" style={{ color: 'var(--cf-accent)' }}>
                              ₹{formatInr(leg.fareInr)}
                            </span>
                            <span className="text-[11px]" style={{ color: 'var(--cf-text-muted)' }}>
                              {leg.fareDisplay}
                            </span>
                          </div>
                        </div>

                        <p className="text-xs sm:text-[13px] mt-2.5 leading-relaxed" style={{ color: 'var(--cf-text)' }}>
                          {leg.directions}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Smart Travel Tip + Round-Trip Breakdown */}
            {!isLoading && plan && (
              <div
                className="rounded-xl border p-4 space-y-2.5"
                style={{
                  backgroundColor: 'var(--cf-accent-soft)',
                  borderColor: 'var(--cf-border-glow)',
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold" style={{ color: 'var(--cf-accent)' }}>
                    <Lightbulb className="h-4 w-4" />
                    <span>Smart Travel Tip · New to Pune Guide</span>
                  </div>
                  <span
                    className="font-mono-tabular text-xs font-bold"
                    style={{
                      color:
                        plan.budgetStatus === 'Over Budget'
                          ? '#F87171'
                          : plan.budgetStatus === 'Tight Fit'
                            ? 'var(--cf-amber)'
                            : '#34D399',
                    }}
                  >
                    Going ₹{formatInr(plan.goingFareInr)} + Return ₹{formatInr(plan.returnFareInr)} = ₹
                    {formatInr(plan.roundTripTotalInr)} (
                    {plan.remainingRoundTripBudgetInr >= 0
                      ? `₹${formatInr(plan.remainingRoundTripBudgetInr)} spare`
                      : `₹${formatInr(Math.abs(plan.remainingRoundTripBudgetInr))} over`}
                    )
                  </span>
                </div>

                <p className="text-sm leading-relaxed" style={{ color: 'var(--cf-text)' }}>
                  {plan.travelTip}
                </p>

                <p className="text-xs flex items-start gap-1.5" style={{ color: 'var(--cf-text-muted)' }}>
                  <Compass className="h-3.5 w-3.5 shrink-0 mt-0.5" style={{ color: 'var(--cf-accent)' }} />
                  <span>{plan.localNote}</span>
                </p>
              </div>
            )}
          </div>

          {/* Direct Action Buttons */}
          <div className="pt-3 border-t flex flex-wrap gap-2.5" style={{ borderColor: 'var(--cf-border)' }}>
            <a
              href={whatsappBookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 min-w-[220px] inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-transform active:scale-[0.99] whitespace-nowrap"
              style={{
                backgroundColor: 'var(--cf-accent)',
                color: 'var(--cf-accent-contrast)',
              }}
            >
              <MessageCircle className="h-4 w-4 shrink-0" />
              <span>Book Metro QR via WhatsApp (+91 94201 01990)</span>
            </a>

            <a
              href="https://pmpml.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border px-4 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
              style={{
                backgroundColor: 'var(--cf-surface-elevated)',
                borderColor: 'var(--cf-border)',
                color: 'var(--cf-text)',
              }}
            >
              <span>Open Apli PMPML</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </section>
      </div>
    </div>
  );
};
