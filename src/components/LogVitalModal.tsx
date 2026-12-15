import { FormEvent, useState } from 'react';
import { X } from 'lucide-react';
import { evaluateVitalStatus, VITAL_META } from '../data/initialData';
import { VitalEntry, VitalType } from '../types/health';
import { StatusText } from './StatusText';

interface LogVitalModalProps {
  initialType?: VitalType;
  onSave: (entry: Omit<VitalEntry, 'id'>) => void;
  onClose: () => void;
}

export function LogVitalModal({
  initialType = 'blood_pressure',
  onSave,
  onClose,
}: LogVitalModalProps) {
  const [type, setType] = useState<VitalType>(initialType);
  const [systolic, setSystolic] = useState('118');
  const [diastolic, setDiastolic] = useState('76');
  const [value, setValue] = useState(
    initialType === 'blood_pressure' ? '' : VITAL_META[initialType].placeholderPrimary
  );
  const [context, setContext] = useState(VITAL_META[initialType].contexts[0]);
  const [measuredAt, setMeasuredAt] = useState('2026-12-09T09:00');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  const meta = VITAL_META[type];

  const handleTypeChange = (nextType: VitalType) => {
    setType(nextType);
    setContext(VITAL_META[nextType].contexts[0]);
    setError(null);
    if (nextType !== 'blood_pressure') {
      setValue(VITAL_META[nextType].placeholderPrimary);
    }
  };

  const previewEntry: VitalEntry = {
    id: 'preview',
    type,
    systolic: type === 'blood_pressure' ? Number(systolic) || 0 : undefined,
    diastolic: type === 'blood_pressure' ? Number(diastolic) || 0 : undefined,
    value: type !== 'blood_pressure' ? Number(value) || 0 : undefined,
    unit: meta.unit,
    measuredAt,
    context,
  };
  const previewStatus = evaluateVitalStatus(previewEntry);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (type === 'blood_pressure') {
      const sys = Number(systolic);
      const dia = Number(diastolic);
      if (!sys || !dia || sys < 50 || sys > 260 || dia < 30 || dia > 160) {
        setError('Please enter valid systolic (50–260) and diastolic (30–160) values.');
        return;
      }
      onSave({
        type,
        systolic: sys,
        diastolic: dia,
        unit: meta.unit,
        measuredAt,
        context,
        note: note.trim() || undefined,
      });
    } else {
      const num = Number(value);
      if (!num || num <= 0) {
        setError(`Please enter a valid ${meta.label.toLowerCase()} reading.`);
        return;
      }
      onSave({
        type,
        value: num,
        unit: meta.unit,
        measuredAt,
        context,
        note: note.trim() || undefined,
      });
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="log-vital-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 id="log-vital-title" className="text-lg font-semibold text-slate-900">
              Log Health Reading
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Normal reference: {meta.normalRangeText}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-500 hover:text-slate-900 rounded-lg"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Measurement Type
            </label>
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-lg">
              {(Object.keys(VITAL_META) as VitalType[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleTypeChange(key)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap truncate ${
                    type === key
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {VITAL_META[key].shortLabel}
                </button>
              ))}
            </div>
          </div>

          {type === 'blood_pressure' ? (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Systolic (Top, mmHg)
                </label>
                <input
                  type="number"
                  value={systolic}
                  onChange={(e) => setSystolic(e.target.value)}
                  min={50}
                  max={260}
                  required
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg font-mono tabular-nums focus:outline-none focus:border-teal-700"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Diastolic (Bottom, mmHg)
                </label>
                <input
                  type="number"
                  value={diastolic}
                  onChange={(e) => setDiastolic(e.target.value)}
                  min={30}
                  max={160}
                  required
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg font-mono tabular-nums focus:outline-none focus:border-teal-700"
                />
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                {meta.label} ({meta.unit})
              </label>
              <input
                type="number"
                step="0.1"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                required
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg font-mono tabular-nums focus:outline-none focus:border-teal-700"
              />
            </div>
          )}

          <div className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between">
            <span className="text-xs text-slate-600">Clinical range assessment</span>
            <StatusText label={previewStatus.label} tone={previewStatus.tone} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Context
              </label>
              <select
                value={context}
                onChange={(e) => setContext(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-teal-700"
              >
                {meta.contexts.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Date &amp; Time
              </label>
              <input
                type="datetime-local"
                value={measuredAt}
                onChange={(e) => setMeasuredAt(e.target.value)}
                required
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg font-mono focus:outline-none focus:border-teal-700"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Notes (Optional)
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Symptoms, medication timing, or activity before reading"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
            />
          </div>

          {error && <p className="text-xs font-medium text-red-700">{error}</p>}

          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors"
            >
              Save Reading
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
