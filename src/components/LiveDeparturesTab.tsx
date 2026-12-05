import React, { useEffect, useState } from 'react';
import { Bus, Clock, TrainFront } from 'lucide-react';

type DepartureStationId = 'ramwadi' | 'district-court' | 'swargate' | 'deccan' | 'yerawada';

interface DepartureTemplate {
  id: string;
  mode: 'aqua' | 'purple' | 'pmpml';
  routeName: string;
  destination: string;
  platform: string;
  headwaySeconds: number;
  offsetSeconds: number;
}

const STATION_LIST: Array<{ id: DepartureStationId; label: string; lineSummary: string }> = [
  { id: 'ramwadi', label: 'Ramwadi', lineSummary: 'Aqua Line Terminus · Kharadi & Viman Nagar Stand' },
  { id: 'district-court', label: 'District Court', lineSummary: 'Civil Court Underground Aqua ↔ Purple Interchange' },
  { id: 'swargate', label: 'Swargate', lineSummary: 'Purple Line Terminus · VIT Pune Feeder Bus Stand' },
  { id: 'deccan', label: 'Deccan Gymkhana', lineSummary: 'Aqua Line · FC Road Exit' },
  { id: 'yerawada', label: 'Yerawada', lineSummary: 'Aqua Line · Nagar Road & Commerzone Hub' },
];

const STATION_DEPARTURES: Record<DepartureStationId, DepartureTemplate[]> = {
  ramwadi: [
    { id: 'r1', mode: 'aqua', routeName: 'Aqua Line', destination: 'Vanaz (via District Court & Deccan)', platform: 'Platform 1', headwaySeconds: 360, offsetSeconds: 45 },
    { id: 'r2', mode: 'aqua', routeName: 'Aqua Line', destination: 'Vanaz (via Pune Station & PMC)', platform: 'Platform 2', headwaySeconds: 360, offsetSeconds: 225 },
    { id: 'r3', mode: 'pmpml', routeName: 'Shuttle MS-20', destination: 'Kharadi (EON IT Park / Panchshil)', platform: 'Feeder Bay A', headwaySeconds: 480, offsetSeconds: 110 },
    { id: 'r4', mode: 'pmpml', routeName: 'PMPML 163 / 235', destination: 'Kharadi / Wagholi via Nagar Rd', platform: 'Nagar Rd Stop', headwaySeconds: 600, offsetSeconds: 290 },
  ],
  'district-court': [
    { id: 'dc1', mode: 'aqua', routeName: 'Aqua Line East', destination: 'Ramwadi (via Ruby Hall & Yerawada)', platform: 'Elevated P1', headwaySeconds: 360, offsetSeconds: 70 },
    { id: 'dc2', mode: 'aqua', routeName: 'Aqua Line West', destination: 'Vanaz (via PMC & Deccan Gymkhana)', platform: 'Elevated P2', headwaySeconds: 360, offsetSeconds: 250 },
    { id: 'dc3', mode: 'purple', routeName: 'Purple Line South', destination: 'Swargate (via Mandai)', platform: 'Underground P3', headwaySeconds: 360, offsetSeconds: 130 },
    { id: 'dc4', mode: 'purple', routeName: 'Purple Line North', destination: 'PCMC (via Shivajinagar & Dapodi)', platform: 'Underground P4', headwaySeconds: 360, offsetSeconds: 310 },
  ],
  swargate: [
    { id: 's1', mode: 'purple', routeName: 'Purple Line', destination: 'PCMC (via District Court Interchange)', platform: 'Underground P1', headwaySeconds: 360, offsetSeconds: 55 },
    { id: 's2', mode: 'pmpml', routeName: 'PMPML Bus 12 / 13', destination: 'Upper Indira Nagar (VIT College Gate)', platform: 'Swargate Bay 4', headwaySeconds: 420, offsetSeconds: 140 },
    { id: 's3', mode: 'pmpml', routeName: 'PMPML Bus 71', destination: 'Bibwewadi Ring Route (VIT Pune)', platform: 'Swargate Bay 6', headwaySeconds: 540, offsetSeconds: 320 },
  ],
  deccan: [
    { id: 'd1', mode: 'aqua', routeName: 'Aqua Line East', destination: 'Ramwadi (via District Court)', platform: 'Platform 1', headwaySeconds: 360, offsetSeconds: 95 },
    { id: 'd2', mode: 'aqua', routeName: 'Aqua Line West', destination: 'Vanaz (via Ideal Colony)', platform: 'Platform 2', headwaySeconds: 360, offsetSeconds: 275 },
    { id: 'd3', mode: 'pmpml', routeName: 'PMPML Bus 115', destination: 'Katraj via Swargate', platform: 'Deccan Corner', headwaySeconds: 600, offsetSeconds: 185 },
  ],
  yerawada: [
    { id: 'y1', mode: 'aqua', routeName: 'Aqua Line West', destination: 'Vanaz (via District Court & Deccan)', platform: 'Platform 1', headwaySeconds: 360, offsetSeconds: 120 },
    { id: 'y2', mode: 'aqua', routeName: 'Aqua Line East', destination: 'Ramwadi Terminus (2 Stops)', platform: 'Platform 2', headwaySeconds: 360, offsetSeconds: 300 },
    { id: 'y3', mode: 'pmpml', routeName: 'PMPML Bus 158 / 163', destination: 'Viman Nagar / Kharadi EON IT Park', platform: 'Gunjan Chowk', headwaySeconds: 480, offsetSeconds: 210 },
  ],
};

function formatCountdown(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
}

export const LiveDeparturesTab: React.FC = () => {
  const [selectedStation, setSelectedStation] = useState<DepartureStationId>('ramwadi');
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const currentStationMeta = STATION_LIST.find((s) => s.id === selectedStation) ?? STATION_LIST[0];
  const templates = STATION_DEPARTURES[selectedStation];

  const secondsSinceMidnight =
    now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();

  return (
    <div className="space-y-5">
      {/* Station Selector Card */}
      <section className="bento-card rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div>
            <p className="text-xs font-medium" style={{ color: 'var(--cf-text-muted)' }}>
              Real-Time Clock Synced · 6-Minute Metro Headway
            </p>
            <h2 className="font-display text-xl font-bold tracking-tight mt-0.5">
              Live Pune Departures Board
            </h2>
          </div>

          <div
            className="rounded-xl border px-3.5 py-2 flex items-center gap-2 font-mono-tabular text-sm font-bold"
            style={{
              backgroundColor: 'var(--cf-surface-elevated)',
              borderColor: 'var(--cf-border-glow)',
              color: 'var(--cf-accent)',
            }}
          >
            <Clock className="h-4 w-4" />
            <span>{now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
          </div>
        </div>

        {/* Station Pills */}
        <div className="flex flex-wrap gap-2">
          {STATION_LIST.map((st) => {
            const active = selectedStation === st.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => setSelectedStation(st.id)}
                className="rounded-xl border px-4 py-2 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                style={
                  active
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
                {st.label}
              </button>
            );
          })}
        </div>

        <p className="text-xs mt-3" style={{ color: 'var(--cf-text-muted)' }}>
          Showing live departures for <strong style={{ color: 'var(--cf-text)' }}>{currentStationMeta.label}</strong> — {currentStationMeta.lineSummary}
        </p>
      </section>

      {/* Departures Table / Cards */}
      <section className="bento-card rounded-2xl p-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {templates.map((item) => {
            const remainder =
              (secondsSinceMidnight + item.offsetSeconds) % item.headwaySeconds;
            const nextInSec = item.headwaySeconds - remainder;
            const followingInSec = nextInSec + item.headwaySeconds;

            const color =
              item.mode === 'aqua'
                ? '#06B6D4'
                : item.mode === 'purple'
                  ? '#A855F7'
                  : '#FF6B00';

            const Icon = item.mode === 'pmpml' ? Bus : TrainFront;

            return (
              <div
                key={item.id}
                className="rounded-xl border p-4 flex items-center justify-between gap-4"
                style={{
                  backgroundColor: 'var(--cf-surface-elevated)',
                  borderColor: 'var(--cf-border)',
                }}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border"
                    style={{
                      backgroundColor: `${color}18`,
                      borderColor: `${color}45`,
                      color,
                    }}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider" style={{ color }}>
                        {item.routeName}
                      </span>
                      <span aria-hidden="true" style={{ color: 'var(--cf-text-muted)' }}>·</span>
                      <span className="text-xs" style={{ color: 'var(--cf-text-muted)' }}>
                        {item.platform}
                      </span>
                    </div>
                    <p className="text-sm font-bold mt-0.5 truncate">{item.destination}</p>
                    <p className="text-[11px] font-mono-tabular mt-1" style={{ color: 'var(--cf-text-muted)' }}>
                      Following in {formatCountdown(followingInSec)}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-[10px] uppercase tracking-wider block" style={{ color: 'var(--cf-text-muted)' }}>
                    Next Departure
                  </span>
                  <span
                    className="font-mono-tabular text-lg font-extrabold block mt-0.5"
                    style={{ color: nextInSec <= 60 ? '#34D399' : 'var(--cf-accent)' }}
                  >
                    {formatCountdown(nextInSec)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
