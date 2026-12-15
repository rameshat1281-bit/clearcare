import { FormEvent, useMemo, useState } from 'react';
import { Check, Plus, Search, Trash2, X } from 'lucide-react';
import { evaluateCheckupStatus } from '../data/initialData';
import { addMonthsToDateString } from '../hooks/useHealthStore';
import { CheckupCategory, CheckupItem } from '../types/health';
import { StatusText } from './StatusText';

interface CheckupsViewProps {
  checkups: CheckupItem[];
  onAddCheckup: (item: Omit<CheckupItem, 'id'>) => void;
  onCompleteCheckup: (
    id: string,
    completedDate: string,
    notes: string,
    alsoSaveRecord: boolean,
    clinicianSummary?: string
  ) => void;
  onDeleteCheckup: (id: string) => void;
  completingTarget: CheckupItem | null;
  setCompletingTarget: (item: CheckupItem | null) => void;
}

type FilterTab = 'all' | 'action_needed' | 'upcoming' | 'up_to_date';

const CATEGORIES: CheckupCategory[] = [
  'Primary Care',
  'Dental & Vision',
  'Lab & Screening',
  'Vaccination',
  'Specialist',
];

export function CheckupsView({
  checkups,
  onAddCheckup,
  onCompleteCheckup,
  onDeleteCheckup,
  completingTarget,
  setCompletingTarget,
}: CheckupsViewProps) {
  const [filter, setFilter] = useState<FilterTab>('all');
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  const enriched = useMemo(
    () =>
      checkups
        .map((item) => ({ item, eval: evaluateCheckupStatus(item) }))
        .sort((a, b) => a.eval.daysDiff - b.eval.daysDiff),
    [checkups]
  );

  const filtered = useMemo(() => {
    return enriched.filter(({ item, eval: st }) => {
      if (filter === 'action_needed' && st.status !== 'overdue' && st.status !== 'due_soon') {
        return false;
      }
      if (filter === 'upcoming' && st.status !== 'upcoming') {
        return false;
      }
      if (filter === 'up_to_date' && st.status !== 'up_to_date') {
        return false;
      }
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          item.title.toLowerCase().includes(q) ||
          item.providerName.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [enriched, filter, search]);

  const overdueCount = enriched.filter((c) => c.eval.status === 'overdue').length;
  const dueSoonCount = enriched.filter((c) => c.eval.status === 'due_soon').length;

  return (
    <div className="space-y-6">
      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <span className="text-xs font-medium text-slate-500">Overdue Checkups</span>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl font-display font-semibold text-slate-900 font-mono tabular-nums">
              {overdueCount}
            </span>
            <StatusText
              label={overdueCount > 0 ? 'Schedule Soon' : 'None Overdue'}
              tone={overdueCount > 0 ? 'alert' : 'nominal'}
            />
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <span className="text-xs font-medium text-slate-500">Due Within 30 Days</span>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl font-display font-semibold text-slate-900 font-mono tabular-nums">
              {dueSoonCount}
            </span>
            <StatusText
              label={dueSoonCount > 0 ? 'Book Appointment' : 'Clear'}
              tone={dueSoonCount > 0 ? 'attention' : 'nominal'}
            />
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <span className="text-xs font-medium text-slate-500">Total Scheduled Care</span>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl font-display font-semibold text-slate-900 font-mono tabular-nums">
              {checkups.length}
            </span>
            <span className="text-xs text-slate-500">Auto-recurring</span>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'action_needed', label: 'Need Action' },
                { id: 'upcoming', label: 'Upcoming' },
                { id: 'up_to_date', label: 'Up to Date' },
              ] as { id: FilterTab; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  filter === tab.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search
              className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search checkups or clinics..."
              className="pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700 w-56"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add Checkup</span>
        </button>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm text-slate-600 mb-3">
              No preventive checkups match this view.
            </p>
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="px-4 py-2 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors"
            >
              Add Preventive Checkup
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-medium text-slate-500 bg-slate-50/70">
                  <th className="py-2.5 px-5">Checkup / Screening</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4">Cadence</th>
                  <th className="py-2.5 px-4">Last Done</th>
                  <th className="py-2.5 px-4">Next Due</th>
                  <th className="py-2.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filtered.map(({ item, eval: st }) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-5">
                      <div className="font-medium text-slate-900">{item.title}</div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {item.category} · {item.providerName || 'Provider not assigned'}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusText label={st.label} tone={st.tone} />
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600 font-mono tabular-nums whitespace-nowrap">
                      Every {item.cadenceMonths} mo
                    </td>
                    <td className="py-3.5 px-4 text-xs font-mono tabular-nums text-slate-500 whitespace-nowrap">
                      {item.lastCompletedDate || 'Never'}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-mono tabular-nums font-medium text-slate-900 whitespace-nowrap">
                      {item.nextDueDate}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setCompletingTarget(item)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-teal-50 hover:text-teal-800 hover:border-teal-200 transition-colors whitespace-nowrap"
                        >
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Complete</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteCheckup(item.id)}
                          className="p-1.5 text-slate-400 hover:text-red-700 rounded-md transition-colors"
                          aria-label={`Delete ${item.title}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showAddModal && (
        <AddCheckupModal
          onAdd={onAddCheckup}
          onClose={() => setShowAddModal(false)}
        />
      )}

      {completingTarget && (
        <CompleteCheckupModal
          item={completingTarget}
          onConfirm={(date, notes, saveRecord, summary) => {
            onCompleteCheckup(completingTarget.id, date, notes, saveRecord, summary);
            setCompletingTarget(null);
          }}
          onClose={() => setCompletingTarget(null)}
        />
      )}
    </div>
  );
}

function AddCheckupModal({
  onAdd,
  onClose,
}: {
  onAdd: (item: Omit<CheckupItem, 'id'>) => void;
  onClose: () => void;
}) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<CheckupCategory>('Primary Care');
  const [cadenceMonths, setCadenceMonths] = useState(12);
  const [nextDueDate, setNextDueDate] = useState('2027-01-15');
  const [providerName, setProviderName] = useState('');
  const [notes, setNotes] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd({
      title: title.trim(),
      category,
      cadenceMonths: Number(cadenceMonths) || 12,
      lastCompletedDate: null,
      nextDueDate,
      providerName: providerName.trim() || 'Primary Clinic',
      notes: notes.trim(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 no-print"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-lg">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Add Preventive Checkup</h2>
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
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Checkup or Screening Name
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Annual Dermatology Skin Check"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as CheckupCategory)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-teal-700"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Repeat Every (Months)
              </label>
              <input
                type="number"
                min={1}
                max={120}
                value={cadenceMonths}
                onChange={(e) => setCadenceMonths(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg font-mono focus:outline-none focus:border-teal-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Next Due Date
              </label>
              <input
                type="date"
                required
                value={nextDueDate}
                onChange={(e) => setNextDueDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg font-mono focus:outline-none focus:border-teal-700"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Clinic or Doctor
              </label>
              <input
                type="text"
                value={providerName}
                onChange={(e) => setProviderName(e.target.value)}
                placeholder="e.g., Harbor Community Clinic"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Preparation Notes
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Fasting instructions, questions to bring..."
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
            />
          </div>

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
              Save Checkup
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function CompleteCheckupModal({
  item,
  onConfirm,
  onClose,
}: {
  item: CheckupItem;
  onConfirm: (
    completedDate: string,
    notes: string,
    saveRecord: boolean,
    summary: string
  ) => void;
  onClose: () => void;
}) {
  const [completedDate, setCompletedDate] = useState('2026-12-09');
  const [saveRecord, setSaveRecord] = useState(true);
  const [summary, setSummary] = useState('');

  const projectedNextDue = addMonthsToDateString(completedDate, item.cadenceMonths);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onConfirm(completedDate, item.notes, saveRecord, summary);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 no-print"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-md">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Complete Checkup
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 truncate max-w-[320px]">
              {item.title}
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
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Date Completed
            </label>
            <input
              type="date"
              required
              value={completedDate}
              onChange={(e) => setCompletedDate(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg font-mono focus:outline-none focus:border-teal-700"
            />
            <p className="text-xs text-slate-500 mt-1.5 font-mono tabular-nums">
              Next due date will automatically advance to {projectedNextDue}
            </p>
          </div>

          <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={saveRecord}
              onChange={(e) => setSaveRecord(e.target.checked)}
              className="mt-0.5 rounded border-slate-300 text-teal-700 focus:ring-teal-700"
            />
            <span>Also add a visit summary entry to Medical Records Vault</span>
          </label>

          {saveRecord && (
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Key Outcome / Clinician Notes
              </label>
              <textarea
                rows={3}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="e.g., Normal exam, no cavities, continue current routine."
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
              />
            </div>
          )}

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
              Confirm Completion
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
