import { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import {
  evaluateVitalStatus,
  formatVitalValue,
  VITAL_META,
} from '../data/initialData';
import { VitalEntry, VitalType } from '../types/health';
import { StatusText } from './StatusText';

interface VitalsViewProps {
  vitals: VitalEntry[];
  onOpenLogModal: (type: VitalType) => void;
  onDeleteVital: (id: string) => void;
}

export function VitalsView({
  vitals,
  onOpenLogModal,
  onDeleteVital,
}: VitalsViewProps) {
  const [selectedType, setSelectedType] = useState<VitalType | 'all'>('blood_pressure');
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const activeChartType: VitalType =
    selectedType === 'all' ? 'blood_pressure' : selectedType;
  const meta = VITAL_META[activeChartType];

  const chartEntries = useMemo(
    () =>
      vitals
        .filter((v) => v.type === activeChartType)
        .slice(0, 12)
        .reverse(),
    [vitals, activeChartType]
  );

  const filteredList = useMemo(() => {
    if (selectedType === 'all') return vitals;
    return vitals.filter((v) => v.type === selectedType);
  }, [vitals, selectedType]);

  const hoveredEntry = chartEntries.find((e) => e.id === hoveredId) ?? chartEntries[chartEntries.length - 1];

  return (
    <div className="space-y-6">
      {/* Metric Segmented Selector + Action */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
          <button
            type="button"
            onClick={() => setSelectedType('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              selectedType === 'all'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Metrics
          </button>
          {(Object.keys(VITAL_META) as VitalType[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setSelectedType(key)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                selectedType === key
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {VITAL_META[key].shortLabel}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => onOpenLogModal(activeChartType)}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Log {meta.shortLabel}</span>
        </button>
      </div>

      {/* Trend Chart & Clinical Reference Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                {meta.label} Trend
              </h2>
              <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                Reference target: {meta.normalRangeText}
              </p>
            </div>
            {hoveredEntry && (
              <div className="text-right">
                <div className="text-sm font-mono tabular-nums font-semibold text-slate-900">
                  {formatVitalValue(hoveredEntry)}
                </div>
                <div className="text-xs text-slate-500 tabular-nums">
                  {hoveredEntry.measuredAt.slice(0, 10)} · {hoveredEntry.context || 'Logged'}
                </div>
              </div>
            )}
          </div>

          {chartEntries.length === 0 ? (
            <div className="h-44 flex flex-col items-center justify-center border border-dashed border-slate-200 rounded-lg text-center px-4">
              <p className="text-sm text-slate-600 mb-3">
                No {meta.label.toLowerCase()} readings recorded yet.
              </p>
              <button
                type="button"
                onClick={() => onOpenLogModal(activeChartType)}
                className="px-3.5 py-2 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors"
              >
                Log First {meta.shortLabel} Reading
              </button>
            </div>
          ) : (
            <VitalTrendSvg
              type={activeChartType}
              entries={chartEntries}
              hoveredId={hoveredId}
              onHover={setHoveredId}
            />
          )}
        </div>

        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              How to Measure {meta.label}
            </h3>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              {activeChartType === 'blood_pressure' &&
                'Sit quietly for 5 minutes with back supported and feet flat on the floor. Rest your cuffed arm at heart level and avoid caffeine 30 minutes prior.'}
              {activeChartType === 'heart_rate' &&
                'Measure after waking or sitting still for 5 minutes. Normal adult resting pulse typically sits between 60 and 100 beats per minute.'}
              {activeChartType === 'blood_glucose' &&
                'Always tag whether your test was Fasting (8+ hours water only) or 2 hours Post-Meal so your clinician can interpret trends accurately.'}
              {activeChartType === 'weight' &&
                'Weigh yourself at the same time each morning after using the restroom and before breakfast to avoid normal daily hydration fluctuations.'}
              {activeChartType === 'temperature' &&
                'Wait at least 15 minutes after hot or cold drinks before taking an oral reading. Readings of 100.4°F (38°C) or higher indicate a fever.'}
              {activeChartType === 'sleep' &&
                'Most adults function best on 7 to 9 hours of consistent sleep. Note interruptions or daytime fatigue alongside your duration.'}
            </p>
          </div>

          <div className="pt-3 border-t border-slate-100 space-y-1.5 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Normal reference</span>
              <span className="font-mono tabular-nums font-medium text-slate-900">
                {meta.normalRangeText}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Entries recorded</span>
              <span className="font-mono tabular-nums font-medium text-slate-900">
                {vitals.filter((v) => v.type === activeChartType).length}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Complete Readings Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">
            Measurement History ({filteredList.length})
          </h2>
          <span className="text-xs text-slate-500">Sorted newest first</span>
        </div>

        {filteredList.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm text-slate-600 mb-3">
              No readings match this metric filter yet.
            </p>
            <button
              type="button"
              onClick={() => onOpenLogModal(activeChartType)}
              className="px-4 py-2 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors"
            >
              Add Reading
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-medium text-slate-500 bg-slate-50/70">
                  <th className="py-2.5 px-5">Metric</th>
                  <th className="py-2.5 px-3 text-right">Value</th>
                  <th className="py-2.5 px-4">Assessment</th>
                  <th className="py-2.5 px-4">Context &amp; Notes</th>
                  <th className="py-2.5 px-4 text-right">Measured</th>
                  <th className="py-2.5 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredList.map((entry) => {
                  const status = evaluateVitalStatus(entry);
                  return (
                    <tr key={entry.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-5 font-medium text-slate-900 whitespace-nowrap">
                        {VITAL_META[entry.type].label}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                        {formatVitalValue(entry)}
                      </td>
                      <td className="py-3 px-4">
                        <StatusText label={status.label} tone={status.tone} />
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600 max-w-xs truncate">
                        {[entry.context, entry.note].filter(Boolean).join(' · ') || '—'}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-xs text-slate-500 whitespace-nowrap">
                        {entry.measuredAt.replace('T', ' ').slice(0, 16)}
                      </td>
                      <td className="py-3 px-5 text-right">
                        <button
                          type="button"
                          onClick={() => onDeleteVital(entry.id)}
                          className="p-1.5 text-slate-400 hover:text-red-700 rounded-md transition-colors"
                          aria-label={`Delete ${VITAL_META[entry.type].label} reading`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function VitalTrendSvg({
  type,
  entries,
  hoveredId,
  onHover,
}: {
  type: VitalType;
  entries: VitalEntry[];
  hoveredId: string | null;
  onHover: (id: string | null) => void;
}) {
  const width = 640;
  const height = 180;
  const padX = 36;
  const padY = 22;

  const allValues =
    type === 'blood_pressure'
      ? entries.flatMap((e) => [e.systolic ?? 120, e.diastolic ?? 80])
      : entries.map((e) => e.value ?? 0);

  const rawMin = Math.min(...allValues);
  const rawMax = Math.max(...allValues);
  const margin = Math.max((rawMax - rawMin) * 0.25, type === 'sleep' ? 1 : 8);
  const minVal = Math.floor(rawMin - margin);
  const maxVal = Math.ceil(rawMax + margin);

  const getX = (i: number) =>
    entries.length === 1
      ? width / 2
      : padX + (i / (entries.length - 1)) * (width - padX * 2);
  const getY = (val: number) =>
    height -
    padY -
    ((val - minVal) / Math.max(maxVal - minVal, 1)) * (height - padY * 2);

  const midVal = Math.round((minVal + maxVal) / 2);

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full h-44 overflow-visible"
      role="img"
      aria-label={`${VITAL_META[type].label} chart`}
    >
      {[minVal, midVal, maxVal].map((tick) => (
        <g key={tick}>
          <line
            x1={padX}
            y1={getY(tick)}
            x2={width - padX}
            y2={getY(tick)}
            stroke="#e2e8f0"
            strokeDasharray="4 4"
            strokeWidth="1"
          />
          <text
            x={0}
            y={getY(tick) + 4}
            fontSize="10"
            fill="#64748b"
            fontFamily="IBM Plex Mono, monospace"
          >
            {tick}
          </text>
        </g>
      ))}

      {type === 'blood_pressure' ? (
        <>
          <polyline
            fill="none"
            stroke="#0f766e"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={entries.map((e, i) => `${getX(i)},${getY(e.systolic ?? 120)}`).join(' ')}
          />
          <polyline
            fill="none"
            stroke="#64748b"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={entries.map((e, i) => `${getX(i)},${getY(e.diastolic ?? 80)}`).join(' ')}
          />
          {entries.map((e, i) => {
            const cx = getX(i);
            const active = hoveredId === e.id;
            return (
              <g
                key={e.id}
                onMouseEnter={() => onHover(e.id)}
                onMouseLeave={() => onHover(null)}
                className="cursor-pointer"
              >
                <circle
                  cx={cx}
                  cy={getY(e.systolic ?? 120)}
                  r={active ? 5.5 : 4}
                  fill="#0f766e"
                  stroke="#ffffff"
                  strokeWidth="1.5"
                />
                <circle
                  cx={cx}
                  cy={getY(e.diastolic ?? 80)}
                  r={active ? 5 : 3.5}
                  fill="#64748b"
                  stroke="#ffffff"
                  strokeWidth="1.5"
                />
                <text
                  x={cx}
                  y={height - 2}
                  textAnchor="middle"
                  fontSize="10"
                  fill="#64748b"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {e.measuredAt.slice(5, 10)}
                </text>
              </g>
            );
          })}
        </>
      ) : (
        <>
          <polyline
            fill="none"
            stroke="#0f766e"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={entries.map((e, i) => `${getX(i)},${getY(e.value ?? 0)}`).join(' ')}
          />
          {entries.map((e, i) => {
            const cx = getX(i);
            const cy = getY(e.value ?? 0);
            const active = hoveredId === e.id;
            return (
              <g
                key={e.id}
                onMouseEnter={() => onHover(e.id)}
                onMouseLeave={() => onHover(null)}
                className="cursor-pointer"
              >
                <circle
                  cx={cx}
                  cy={cy}
                  r={active ? 5.5 : 4}
                  fill="#0f766e"
                  stroke="#ffffff"
                  strokeWidth="1.5"
                />
                <text
                  x={cx}
                  y={height - 2}
                  textAnchor="middle"
                  fontSize="10"
                  fill="#64748b"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {e.measuredAt.slice(5, 10)}
                </text>
              </g>
            );
          })}
        </>
      )}
    </svg>
  );
}
