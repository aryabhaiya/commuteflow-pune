import React, { useState } from 'react';
import {
  Bus,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  Globe,
  IndianRupee,
  MessageCircle,
  ShieldAlert,
  Ticket,
  TrendingDown,
} from 'lucide-react';
import { METRO_FARE_PAIRS } from '../data/puneNetwork';
import type { UserProfile } from '../types/commute';

interface PassFaresTabProps {
  userProfile: UserProfile;
}

const PASS_TIER_LABELS: Record<UserProfile['passTier'], string> = {
  vidyarthi: 'One Pune Vidyarthi Pass (30% Off Metro)',
  smartcard: 'One Pune NCMC Smart Card (10% Off Metro)',
  cash: 'Daily QR / Cash Ticket',
};

export const PassFaresTab: React.FC<PassFaresTabProps> = ({ userProfile }) => {
  const [selectedPairIdx, setSelectedPairIdx] = useState(0);
  const [ncmcBalance, setNcmcBalance] = useState<number>(64.0);
  const [tapCount, setTapCount] = useState<number>(0);

  const selectedPair = METRO_FARE_PAIRS[selectedPairIdx] ?? METRO_FARE_PAIRS[0];
  const tapInCost = 17.5;
  const isBelowGateMinimum = ncmcBalance < 50;

  // Unified Vidyarthi Pass savings math (₹25 -> ₹17.50 = ₹330/mo saved, 12-day break-even)
  const monthlyCashSpend = 25 * 2 * 22; // ₹1,100
  const monthlyPassSpend = 17.5 * 2 * 22; // ₹770
  const monthlySavings = monthlyCashSpend - monthlyPassSpend; // ₹330
  const breakEvenDays = 12;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
      {/* Left Card: Origin-to-Destination Fare Calculator + Monthly Savings + NCMC Card Balance (Span 7 cols) */}
      <section className="bento-card rounded-2xl p-5 lg:col-span-7 space-y-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-xs font-medium" style={{ color: 'var(--cf-text-muted)' }}>
              Station-to-Station Fare Matrix &amp; NCMC Guardian
            </p>
            <h2 className="font-display text-lg sm:text-xl font-bold tracking-tight mt-0.5">
              Pune Metro Fare Calculator &amp; Pass Balance
            </h2>
          </div>
          <CreditCard className="h-5 w-5 shrink-0" style={{ color: 'var(--cf-accent)' }} />
        </div>

        {/* Station-to-Station Fare Selector */}
        <div
          className="rounded-xl border p-4 space-y-3"
          style={{
            backgroundColor: 'var(--cf-surface-elevated)',
            borderColor: 'var(--cf-border)',
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="fare-pair-select" className="text-xs font-bold">
              Select Station-to-Station Corridor
            </label>
            <span className="text-[11px]" style={{ color: 'var(--cf-text-muted)' }}>
              {selectedPair.lineSummary}
            </span>
          </div>

          <select
            id="fare-pair-select"
            value={selectedPairIdx}
            onChange={(e) => setSelectedPairIdx(Number(e.target.value))}
            className="w-full rounded-lg border px-3 py-2 text-sm font-semibold outline-none cursor-pointer"
            style={{
              backgroundColor: 'var(--cf-surface)',
              borderColor: 'var(--cf-border-glow)',
              color: 'var(--cf-text)',
            }}
          >
            {METRO_FARE_PAIRS.map((pair, idx) => (
              <option key={`${pair.from}-${pair.to}`} value={idx}>
                {pair.from} ↔ {pair.to}
              </option>
            ))}
          </select>

          <div className="grid grid-cols-3 gap-2.5 pt-1">
            <div className="rounded-lg border p-3" style={{ backgroundColor: 'var(--cf-surface)', borderColor: 'var(--cf-border)' }}>
              <span className="text-[11px] block" style={{ color: 'var(--cf-text-muted)' }}>
                Base / Cash
              </span>
              <span className="font-mono-tabular text-base font-bold mt-0.5 block">
                ₹{selectedPair.baseInr.toFixed(2)}
              </span>
            </div>

            <div className="rounded-lg border p-3" style={{ backgroundColor: 'var(--cf-surface)', borderColor: 'var(--cf-border)' }}>
              <span className="text-[11px] block" style={{ color: 'var(--cf-text-muted)' }}>
                Smart Card (10%)
              </span>
              <span className="font-mono-tabular text-base font-bold mt-0.5 block" style={{ color: 'var(--cf-amber)' }}>
                ₹{selectedPair.smartCardInr.toFixed(2)}
              </span>
            </div>

            <div className="rounded-lg border p-3" style={{ backgroundColor: 'var(--cf-accent-soft)', borderColor: 'var(--cf-border-glow)' }}>
              <span className="text-[11px] block font-semibold" style={{ color: 'var(--cf-accent)' }}>
                Vidyarthi Pass (30%)
              </span>
              <span className="font-mono-tabular text-base font-extrabold mt-0.5 block" style={{ color: 'var(--cf-aqua)' }}>
                ₹{selectedPair.vidyarthiPassInr.toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        {/* Monthly Savings Card */}
        <div
          className="rounded-xl border p-4"
          style={{
            backgroundColor: 'var(--cf-surface-elevated)',
            borderColor: 'var(--cf-border)',
          }}
        >
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-bold flex items-center gap-1.5">
              <TrendingDown className="h-4 w-4 text-emerald-400" />
              Monthly Vidyarthi Pass Savings (22 Round-Trip Days)
            </span>
            <span className="font-mono-tabular text-base font-extrabold text-emerald-400">
              ₹{monthlySavings}/mo saved
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs pt-2 border-t" style={{ borderColor: 'var(--cf-border)' }}>
            <div>
              <span style={{ color: 'var(--cf-text-muted)' }}>Daily Cash (₹25 base)</span>
              <p className="font-mono-tabular font-bold mt-0.5">₹{monthlyCashSpend.toLocaleString('en-IN')}/mo</p>
            </div>
            <div>
              <span style={{ color: 'var(--cf-text-muted)' }}>Vidyarthi Pass (₹17.50)</span>
              <p className="font-mono-tabular font-bold mt-0.5" style={{ color: 'var(--cf-aqua)' }}>
                ₹{monthlyPassSpend}/mo
              </p>
            </div>
            <div>
              <span style={{ color: 'var(--cf-text-muted)' }}>Break-Even (₹175 fee)</span>
              <p className="font-mono-tabular font-bold mt-0.5">{breakEvenDays} commute days</p>
            </div>
          </div>
        </div>

        {/* Interactive NCMC Card Balance Tracker */}
        <div
          className="rounded-xl border p-4"
          style={{
            backgroundColor: 'var(--cf-surface-elevated)',
            borderColor: isBelowGateMinimum ? 'rgba(239, 68, 68, 0.55)' : 'var(--cf-border-glow)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="text-[11px] uppercase tracking-wider font-semibold" style={{ color: 'var(--cf-text-muted)' }}>
                Interactive One Pune NCMC Balance Tracker
              </span>
              <div className="font-mono-tabular text-2xl font-extrabold mt-0.5 flex items-baseline gap-1.5">
                <span>₹{ncmcBalance.toFixed(2)}</span>
                <span className="text-xs font-normal" style={{ color: 'var(--cf-text-muted)' }}>
                  / min ₹50.00 gate
                </span>
              </div>
            </div>
            <div className="text-right">
              <span className="font-mono-tabular text-xs block" style={{ color: 'var(--cf-text-muted)' }}>
                Taps: {tapCount}
              </span>
              <button
                type="button"
                onClick={() => {
                  setNcmcBalance(64.0);
                  setTapCount(0);
                }}
                className="text-[11px] underline cursor-pointer"
                style={{ color: 'var(--cf-text-muted)' }}
              >
                Reset (₹64)
              </button>
            </div>
          </div>

          {isBelowGateMinimum ? (
            <div
              role="alert"
              className="mt-3 rounded-lg border p-2.5 text-xs flex items-start gap-2"
              style={{
                backgroundColor: 'rgba(239, 68, 68, 0.14)',
                borderColor: 'rgba(239, 68, 68, 0.45)',
                color: '#FCA5A5',
              }}
            >
              <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-red-400" />
              <div>
                <strong className="block text-red-300">Below ₹50 Metro Gate Minimum!</strong>
                <span>
                  Online UPI top-ups don&apos;t reflect until tapped at a station Add Value Machine (AVM). Sync before entering the AFC gate.
                </span>
              </div>
            </div>
          ) : (
            <div className="mt-3 flex items-center gap-1.5 text-xs text-emerald-400">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              <span>AFC Gate Ready (Above ₹50.00 minimum)</span>
            </div>
          )}

          <div className="mt-3.5 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={ncmcBalance < tapInCost}
              onClick={() => {
                setNcmcBalance((b) => Math.max(0, Number((b - tapInCost).toFixed(2))));
                setTapCount((c) => c + 1);
              }}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2.5 text-xs font-bold transition-transform active:scale-[0.98] whitespace-nowrap cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              style={{
                backgroundColor: 'var(--cf-accent)',
                color: 'var(--cf-accent-contrast)',
              }}
            >
              <IndianRupee className="h-3.5 w-3.5" />
              <span>Simulate Tap-In (-₹17.50)</span>
            </button>

            <button
              type="button"
              onClick={() => setNcmcBalance((b) => Number((b + 100).toFixed(2)))}
              className="inline-flex items-center justify-center gap-1 rounded-lg border px-4 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              style={{
                backgroundColor: 'var(--cf-surface)',
                borderColor: 'var(--cf-border)',
                color: 'var(--cf-text)',
              }}
            >
              <span>Sync +₹100 AVM</span>
            </button>
          </div>
        </div>
      </section>

      {/* Right Card: Official Pune Transit Ticket Booking (Span 5 cols) */}
      <aside className="bento-card bento-card-glow rounded-2xl p-5 lg:col-span-5 flex flex-col justify-between space-y-5">
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-2 pb-3 border-b" style={{ borderColor: 'var(--cf-border)' }}>
            <div>
              <p className="text-xs font-medium" style={{ color: 'var(--cf-text-muted)' }}>
                Direct Official Ticketing Channels
              </p>
              <h3 className="font-display text-lg sm:text-xl font-bold tracking-tight mt-0.5">
                Official Pune Transit Ticket Booking
              </h3>
            </div>
            <Ticket className="h-5 w-5 shrink-0" style={{ color: 'var(--cf-accent)' }} />
          </div>

          <p className="text-xs leading-relaxed" style={{ color: 'var(--cf-text-muted)' }}>
            Book real Pune Metro QR tickets and PMPML bus passes directly through Maha Metro and PMPML official channels—no fake passes or third-party markups.
          </p>

          {/* Direct Official Booking Buttons */}
          <div className="space-y-3">
            {/* 1. Book Pune Metro QR Ticket (WhatsApp) */}
            <a
              href="https://wa.me/919420101990?text=Hi"
              target="_blank"
              rel="noopener noreferrer"
              className="block rounded-xl p-4 transition-transform hover:scale-[1.01] active:scale-[0.99]"
              style={{
                backgroundColor: 'var(--cf-accent)',
                color: 'var(--cf-accent-contrast)',
              }}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-black/15">
                    <MessageCircle className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-sm font-extrabold block truncate">
                      Book Pune Metro QR Ticket (WhatsApp)
                    </span>
                    <span className="font-mono-tabular text-[11px] opacity-85 block mt-0.5">
                      Official Maha Metro · +91 94201 01990
                    </span>
                  </div>
                </div>
                <ExternalLink className="h-4 w-4 shrink-0" />
              </div>
            </a>

            {/* 2. Open Pune Metro Official Portal & NCMC Card Info */}
            <a
              href="https://www.punemetrorail.org"
              target="_blank"
              rel="noopener noreferrer"
              className="block rounded-xl border p-4 transition-colors"
              style={{
                backgroundColor: 'var(--cf-surface-elevated)',
                borderColor: 'var(--cf-border-glow)',
                color: 'var(--cf-text)',
              }}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border"
                    style={{
                      backgroundColor: 'rgba(6, 182, 212, 0.14)',
                      borderColor: 'rgba(6, 182, 212, 0.35)',
                      color: '#22D3EE',
                    }}
                  >
                    <Globe className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-sm font-bold block">
                      Open Pune Metro Official Portal &amp; NCMC Card Info
                    </span>
                    <span className="font-mono-tabular text-[11px] block mt-0.5" style={{ color: 'var(--cf-text-muted)' }}>
                      punemetrorail.org · Vidyarthi Pass &amp; Smart Card
                    </span>
                  </div>
                </div>
                <ExternalLink className="h-4 w-4 shrink-0" style={{ color: 'var(--cf-text-muted)' }} />
              </div>
            </a>

            {/* 3. Book PMPML Bus Ticket (Apli PMPML) */}
            <a
              href="https://pmpml.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="block rounded-xl border p-4 transition-colors"
              style={{
                backgroundColor: 'var(--cf-surface-elevated)',
                borderColor: 'var(--cf-border)',
                color: 'var(--cf-text)',
              }}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border"
                    style={{
                      backgroundColor: 'var(--cf-accent-soft)',
                      borderColor: 'var(--cf-border-glow)',
                      color: 'var(--cf-accent)',
                    }}
                  >
                    <Bus className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-sm font-bold block">
                      Book PMPML Bus Ticket (Apli PMPML)
                    </span>
                    <span className="font-mono-tabular text-[11px] block mt-0.5" style={{ color: 'var(--cf-text-muted)' }}>
                      Official PMPML Commuter Portal &amp; Pass Info
                    </span>
                  </div>
                </div>
                <ExternalLink className="h-4 w-4 shrink-0" style={{ color: 'var(--cf-text-muted)' }} />
              </div>
            </a>
          </div>
        </div>

        {/* Active Commuter Profile Summary Footer */}
        <div
          className="rounded-xl border p-3.5 text-xs space-y-1.5"
          style={{
            backgroundColor: 'var(--cf-surface-elevated)',
            borderColor: 'var(--cf-border)',
          }}
        >
          <div className="flex items-center justify-between">
            <span style={{ color: 'var(--cf-text-muted)' }}>Saved Commuter</span>
            <span className="font-bold">{userProfile.name}</span>
          </div>
          <div className="flex items-center justify-between">
            <span style={{ color: 'var(--cf-text-muted)' }}>Selected Tier</span>
            <span className="font-semibold" style={{ color: 'var(--cf-accent)' }}>
              {PASS_TIER_LABELS[userProfile.passTier]}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span style={{ color: 'var(--cf-text-muted)' }}>PMPML Student Monthly Pass</span>
            <span className="font-mono-tabular font-semibold">₹600–₹750/mo</span>
          </div>
        </div>
      </aside>
    </div>
  );
};
