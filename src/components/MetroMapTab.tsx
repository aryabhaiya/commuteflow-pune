import React, { useState } from 'react';
import { ArrowRight, Bus, MapPin, Navigation, TrainFront } from 'lucide-react';
import { METRO_MAP_STATIONS } from '../data/puneNetwork';
import type { LocationId, MetroStationNode } from '../types/commute';

interface MetroMapTabProps {
  onPlanFromStation: (locationId: LocationId) => void;
}

export const MetroMapTab: React.FC<MetroMapTabProps> = ({ onPlanFromStation }) => {
  const [selectedStation, setSelectedStation] = useState<MetroStationNode>(
    METRO_MAP_STATIONS.find((s) => s.id === 'district-court') ?? METRO_MAP_STATIONS[0]
  );

  const stationById = (id: string) => METRO_MAP_STATIONS.find((s) => s.id === id);

  const aquaOrder = [
    'vanaz',
    'deccan',
    'pmc',
    'district-court',
    'ruby-hall',
    'yerawada',
    'kalyani-nagar',
    'ramwadi',
  ];
  const purpleOrder = ['pcmc', 'dapodi', 'shivajinagar', 'district-court', 'mandai', 'swargate'];
  const pinkOrder = [
    'megapolis-circle',
    'wipro-circle',
    'infosys-phase-2',
    'balewadi-stadium',
    'university-chowk',
    'shivajinagar',
    'district-court',
  ];

  const toPolyline = (ids: string[]) =>
    ids
      .map(stationById)
      .filter((s): s is MetroStationNode => Boolean(s))
      .map((s) => `${s.x},${s.y}`)
      .join(' ');

  const aquaPoints = toPolyline(aquaOrder);
  const purplePoints = toPolyline(purpleOrder);
  const pinkPoints = toPolyline(pinkOrder);

  const getStationColor = (line: MetroStationNode['line']) => {
    switch (line) {
      case 'aqua':
        return '#06B6D4';
      case 'purple':
        return '#A855F7';
      case 'pink':
        return '#EC4899';
      case 'purple_pink':
        return '#EC4899';
      case 'interchange':
        return '#F59E0B';
    }
  };

  const getStationBadgeText = (line: MetroStationNode['line']) => {
    switch (line) {
      case 'aqua':
        return 'Line 2 · Aqua Line';
      case 'purple':
        return 'Line 1 · Purple Line';
      case 'pink':
        return 'Line 3 · Pink Line';
      case 'purple_pink':
        return 'Purple + Pink Interchange';
      case 'interchange':
        return '3-Line Triple Interchange';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
      {/* Left: Interactive Pune Metro Schematic (Span 8 cols) */}
      <section className="bento-card rounded-2xl p-5 lg:col-span-8 flex flex-col justify-between">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <p className="text-xs font-medium" style={{ color: 'var(--cf-text-muted)' }}>
              Interactive MahaMetro &amp; PMRDA Network Schematic
            </p>
            <h2 className="font-display text-lg sm:text-xl font-bold tracking-tight mt-0.5">
              Pune Metro Network (Aqua, Purple &amp; Pink Lines)
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span
              className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-semibold"
              style={{
                backgroundColor: 'rgba(6, 182, 212, 0.12)',
                borderColor: 'rgba(6, 182, 212, 0.38)',
                color: '#22D3EE',
              }}
            >
              <span className="h-2.5 w-2.5 rounded-full bg-[#06B6D4]" />
              Aqua Line (Vanaz ↔ Ramwadi)
            </span>

            <span
              className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-semibold"
              style={{
                backgroundColor: 'rgba(168, 85, 247, 0.12)',
                borderColor: 'rgba(168, 85, 247, 0.38)',
                color: '#C084FC',
              }}
            >
              <span className="h-2.5 w-2.5 rounded-full bg-[#A855F7]" />
              Purple Line (PCMC ↔ Swargate)
            </span>

            <span
              className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-semibold"
              style={{
                backgroundColor: 'rgba(236, 72, 153, 0.12)',
                borderColor: 'rgba(236, 72, 153, 0.4)',
                color: '#F472B6',
              }}
            >
              <span className="h-2.5 w-2.5 rounded-full bg-[#EC4899]" />
              Pink Line (Hinjawadi ↔ District Court)
            </span>
          </div>
        </div>

        {/* Spacious Non-Overlapping SVG Schematic */}
        <div
          className="rounded-xl border p-3 overflow-x-auto"
          style={{
            backgroundColor: 'var(--cf-surface-elevated)',
            borderColor: 'var(--cf-border)',
          }}
        >
          <svg
            viewBox="0 0 1050 450"
            className="w-full min-w-[760px] h-auto select-none"
            role="img"
            aria-label="Interactive Pune Metro schematic showing Aqua, Purple, and Pink Lines intersecting at District Court Triple Interchange"
          >
            {/* Purple Line Track */}
            <polyline
              points={purplePoints}
              fill="none"
              stroke="#A855F7"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.92"
            />

            {/* Pink Line (Line 3) Diagonal Track */}
            <polyline
              points={pinkPoints}
              fill="none"
              stroke="#EC4899"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.95"
            />

            {/* Aqua Line Track */}
            <polyline
              points={aquaPoints}
              fill="none"
              stroke="#06B6D4"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.92"
            />

            {/* Station Nodes */}
            {METRO_MAP_STATIONS.map((station) => {
              const isSelected = selectedStation.id === station.id;
              const nodeColor = getStationColor(station.line);
              const isDualOrTriple =
                station.line === 'interchange' || station.line === 'purple_pink';

              return (
                <g
                  key={station.id}
                  onClick={() => setSelectedStation(station)}
                  className="cursor-pointer"
                >
                  {(isSelected || isDualOrTriple) && (
                    <circle
                      cx={station.x}
                      cy={station.y}
                      r={isSelected ? 17 : 13}
                      fill={nodeColor}
                      opacity={isSelected ? 0.28 : 0.16}
                    />
                  )}

                  <circle
                    cx={station.x}
                    cy={station.y}
                    r={station.line === 'interchange' ? 11 : isSelected ? 9 : 7}
                    fill="#0B0D10"
                    stroke={nodeColor}
                    strokeWidth={isSelected ? 4 : 3}
                  />

                  <circle
                    cx={station.x}
                    cy={station.y}
                    r={station.line === 'interchange' ? 4.5 : 2.5}
                    fill={isSelected ? '#FF6B00' : '#F8FAFC'}
                  />

                  <text
                    x={station.x + station.labelDx}
                    y={station.y + station.labelDy}
                    textAnchor={station.labelAnchor}
                    fill={isSelected ? 'var(--cf-accent)' : 'var(--cf-text)'}
                    fontSize={station.line === 'interchange' ? '13' : '11.5'}
                    fontWeight={isSelected || isDualOrTriple ? '700' : '600'}
                    fontFamily="Plus Jakarta Sans, sans-serif"
                  >
                    {station.name}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <p className="text-xs mt-3" style={{ color: 'var(--cf-text-muted)' }}>
          Click any station node across the Aqua, Purple, or Pink (Line 3) corridors to inspect feeder buses and plan a commute from that station.
        </p>
      </section>

      {/* Right: Station Telemetry Card (Span 4 cols) */}
      <aside className="bento-card bento-card-glow rounded-2xl p-5 lg:col-span-4 flex flex-col justify-between space-y-5">
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-medium" style={{ color: 'var(--cf-text-muted)' }}>
                Station Telemetry Card
              </p>
              <h3 className="font-display text-xl font-bold tracking-tight mt-0.5 flex items-center gap-2">
                <MapPin className="h-5 w-5 shrink-0" style={{ color: 'var(--cf-accent)' }} />
                <span>{selectedStation.name}</span>
              </h3>
            </div>

            <span
              className="rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide shrink-0"
              style={{
                backgroundColor: `${getStationColor(selectedStation.line)}22`,
                color:
                  selectedStation.line === 'aqua'
                    ? '#22D3EE'
                    : selectedStation.line === 'purple'
                      ? '#C084FC'
                      : selectedStation.line === 'pink' || selectedStation.line === 'purple_pink'
                        ? '#F472B6'
                        : '#FBBF24',
              }}
            >
              {getStationBadgeText(selectedStation.line)}
            </span>
          </div>

          <div
            className="rounded-xl border p-4 space-y-2"
            style={{
              backgroundColor: 'var(--cf-surface-elevated)',
              borderColor: 'var(--cf-border)',
            }}
          >
            <div className="flex items-center gap-2 text-xs font-bold" style={{ color: 'var(--cf-accent)' }}>
              <TrainFront className="h-4 w-4" />
              <span>Line &amp; Interchange Info</span>
            </div>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--cf-text)' }}>
              {selectedStation.interchangeNote}
            </p>
            <p className="text-[11px]" style={{ color: 'var(--cf-text-muted)' }}>
              <strong style={{ color: 'var(--cf-text)' }}>Gate Guide:</strong> {selectedStation.gatesInfo}
            </p>
          </div>

          <div
            className="rounded-xl border p-4 space-y-2.5"
            style={{
              backgroundColor: 'var(--cf-surface-elevated)',
              borderColor: 'var(--cf-border)',
            }}
          >
            <div className="flex items-center gap-2 text-xs font-bold" style={{ color: 'var(--cf-aqua)' }}>
              <Bus className="h-4 w-4" />
              <span>Connected PMPML Feeder Buses</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {selectedStation.feederBuses.map((bus) => (
                <span
                  key={bus}
                  className="rounded-lg border px-2.5 py-1 font-mono-tabular text-xs font-semibold"
                  style={{
                    backgroundColor: 'var(--cf-surface)',
                    borderColor: 'var(--cf-border)',
                    color: 'var(--cf-text)',
                  }}
                >
                  {bus}
                </span>
              ))}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onPlanFromStation(selectedStation.locationId)}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-bold transition-transform active:scale-[0.99] cursor-pointer"
          style={{
            backgroundColor: 'var(--cf-accent)',
            color: 'var(--cf-accent-contrast)',
          }}
        >
          <Navigation className="h-4 w-4" />
          <span>Plan Commute From Here</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </aside>
    </div>
  );
};
