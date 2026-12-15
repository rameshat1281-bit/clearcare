import { ChangeEvent, FormEvent, useMemo, useRef, useState } from 'react';
import {
  Download,
  Eye,
  FileText,
  Paperclip,
  Plus,
  Printer,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { MedicalRecord, RecordCategory } from '../types/health';
import { StatusText } from './StatusText';

interface RecordsViewProps {
  records: MedicalRecord[];
  onAddRecord: (record: Omit<MedicalRecord, 'id'>) => void;
  onUpdateRecord: (record: MedicalRecord) => void;
  onDeleteRecord: (id: string) => void;
}

const CATEGORY_LABELS: Record<RecordCategory, string> = {
  lab_result: 'Lab Results',
  prescription: 'Prescriptions',
  vaccination: 'Vaccinations',
  visit_summary: 'Visit Summaries',
  imaging: 'Imaging & Scans',
};

export function RecordsView({
  records,
  onAddRecord,
  onUpdateRecord,
  onDeleteRecord,
}: RecordsViewProps) {
  const [categoryFilter, setCategoryFilter] = useState<RecordCategory | 'all'>('all');
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [inspecting, setInspecting] = useState<MedicalRecord | null>(null);

  const filtered = useMemo(() => {
    return records.filter((rec) => {
      if (categoryFilter !== 'all' && rec.category !== categoryFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          rec.title.toLowerCase().includes(q) ||
          rec.provider.toLowerCase().includes(q) ||
          rec.clinician.toLowerCase().includes(q) ||
          rec.summary.toLowerCase().includes(q) ||
          (rec.keyValueOrDosage ?? '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [records, categoryFilter, search]);

  const activeMeds = useMemo(
    () => records.filter((r) => r.category === 'prescription' && r.isActiveMedication),
    [records]
  );

  return (
    <div className="space-y-6">
      {/* Active Medications Quick Reference */}
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Active Medications &amp; Supplements ({activeMeds.length})
            </h2>
            <p className="text-xs text-slate-500">
              Keep current dosages accessible for clinic appointments and emergencies
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <Printer className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Print Records Sheet</span>
          </button>
        </div>

        {activeMeds.length === 0 ? (
          <p className="text-xs text-slate-500">
            No active prescriptions marked. Add a prescription record and check &ldquo;Currently taking&rdquo; to display it here.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 border-t border-slate-100">
            {activeMeds.map((med) => (
              <div
                key={med.id}
                className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div>
                  <span className="font-medium text-slate-900">{med.title}</span>
                  <span className="text-slate-500 ml-2">
                    · {med.clinician || med.provider}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-slate-700">
                    {med.keyValueOrDosage || 'Dosage not specified'}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateRecord({ ...med, isActiveMedication: false })
                    }
                    className="text-slate-500 hover:text-slate-900 underline"
                  >
                    Mark Stopped
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Filters & Add Button */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                categoryFilter === 'all'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Records
            </button>
            {(Object.keys(CATEGORY_LABELS) as RecordCategory[]).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  categoryFilter === cat
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {CATEGORY_LABELS[cat]}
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
              placeholder="Search labs, medications, doctors..."
              className="pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700 w-60"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add Medical Record</span>
        </button>
      </div>

      {/* Records List */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm text-slate-600 mb-3">
              No medical records found for this filter.
            </p>
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="px-4 py-2 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors"
            >
              Store First Medical Record
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filtered.map((rec) => (
              <div
                key={rec.id}
                className="p-5 flex flex-col md:flex-row md:items-start justify-between gap-4 hover:bg-slate-50/70 transition-colors"
              >
                <div className="min-w-0 space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                    <span className="font-medium text-slate-700">
                      {CATEGORY_LABELS[rec.category]}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{rec.date}</span>
                    <span aria-hidden="true">·</span>
                    <span>{rec.provider}</span>
                    {rec.clinician && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{rec.clinician}</span>
                      </>
                    )}
                    {rec.isActiveMedication && (
                      <>
                        <span aria-hidden="true">·</span>
                        <StatusText label="Currently Taking" tone="nominal" />
                      </>
                    )}
                  </div>

                  <h3 className="text-base font-semibold text-slate-900">
                    {rec.title}
                  </h3>

                  {rec.keyValueOrDosage && (
                    <p className="text-xs font-mono text-teal-800 font-medium">
                      {rec.keyValueOrDosage}
                    </p>
                  )}

                  <p className="text-sm text-slate-600 leading-relaxed max-w-3xl">
                    {rec.summary}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {rec.attachmentDataUrl && (
                    <button
                      type="button"
                      onClick={() => setInspecting(rec)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
                    >
                      <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>View File</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setInspecting(rec)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
                  >
                    <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Details</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteRecord(rec.id)}
                    className="p-1.5 text-slate-400 hover:text-red-700 rounded-md transition-colors"
                    aria-label={`Delete ${rec.title}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showAddModal && (
        <AddRecordModal
          onAdd={onAddRecord}
          onClose={() => setShowAddModal(false)}
        />
      )}

      {inspecting && (
        <InspectRecordModal
          record={inspecting}
          onToggleActiveMed={(rec) => {
            const updated = {
              ...rec,
              isActiveMedication: !rec.isActiveMedication,
            };
            onUpdateRecord(updated);
            setInspecting(updated);
          }}
          onClose={() => setInspecting(null)}
        />
      )}
    </div>
  );
}

function AddRecordModal({
  onAdd,
  onClose,
}: {
  onAdd: (record: Omit<MedicalRecord, 'id'>) => void;
  onClose: () => void;
}) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<RecordCategory>('lab_result');
  const [date, setDate] = useState('2026-12-09');
  const [provider, setProvider] = useState('');
  const [clinician, setClinician] = useState('');
  const [keyValueOrDosage, setKeyValueOrDosage] = useState('');
  const [isActiveMedication, setIsActiveMedication] = useState(false);
  const [summary, setSummary] = useState('');
  const [attachmentName, setAttachmentName] = useState<string | undefined>();
  const [attachmentType, setAttachmentType] = useState<string | undefined>();
  const [attachmentDataUrl, setAttachmentDataUrl] = useState<string | undefined>();
  const [fileError, setFileError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setFileError(null);
    if (!file) return;
    if (file.size > 1_500_000) {
      setFileError('Please choose a file under 1.5 MB for local browser storage.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setAttachmentName(file.name);
      setAttachmentType(file.type);
      setAttachmentDataUrl(String(reader.result));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd({
      title: title.trim(),
      category,
      date,
      provider: provider.trim() || 'Self-Reported',
      clinician: clinician.trim(),
      keyValueOrDosage: keyValueOrDosage.trim() || undefined,
      isActiveMedication: category === 'prescription' ? isActiveMedication : false,
      summary: summary.trim() || 'No additional notes recorded.',
      attachmentName,
      attachmentType,
      attachmentDataUrl,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 no-print"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-xl max-h-[90vh] overflow-y-auto">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">
            Add Medical Record
          </h2>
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Record Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as RecordCategory)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-teal-700"
              >
                {(Object.keys(CATEGORY_LABELS) as RecordCategory[]).map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORY_LABELS[cat]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Date
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg font-mono focus:outline-none focus:border-teal-700"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Complete Blood Count (CBC) or Amoxicillin 500mg"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Clinic, Lab, or Pharmacy
              </label>
              <input
                type="text"
                value={provider}
                onChange={(e) => setProvider(e.target.value)}
                placeholder="e.g., Harbor Health Lab"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Doctor / Clinician
              </label>
              <input
                type="text"
                value={clinician}
                onChange={(e) => setClinician(e.target.value)}
                placeholder="e.g., Dr. Elena Alvarez"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Key Result or Dosage (Optional)
            </label>
            <input
              type="text"
              value={keyValueOrDosage}
              onChange={(e) => setKeyValueOrDosage(e.target.value)}
              placeholder="e.g., HbA1c 5.2% · LDL 94 mg/dL  or  500 mg twice daily"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg font-mono focus:outline-none focus:border-teal-700"
            />
          </div>

          {category === 'prescription' && (
            <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={isActiveMedication}
                onChange={(e) => setIsActiveMedication(e.target.checked)}
                className="rounded border-slate-300 text-teal-700 focus:ring-teal-700"
              />
              <span>Currently taking this medication or supplement</span>
            </label>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Clinical Summary &amp; Notes
            </label>
            <textarea
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Key findings, instructions from your doctor, or follow-up plan..."
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
            />
          </div>

          <div className="pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-700">
                Attach Document or Photo (Optional, max 1.5 MB)
              </span>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <Paperclip className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{attachmentName ? 'Replace File' : 'Choose Image or PDF'}</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,.pdf"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
            {attachmentName && (
              <p className="text-xs text-teal-700 mt-1.5 font-mono">
                Attached: {attachmentName}
              </p>
            )}
            {fileError && (
              <p className="text-xs text-red-700 mt-1.5">{fileError}</p>
            )}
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
              Save Record
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function InspectRecordModal({
  record,
  onToggleActiveMed,
  onClose,
}: {
  record: MedicalRecord;
  onToggleActiveMed: (record: MedicalRecord) => void;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 no-print"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-4">
          <div>
            <div className="text-xs text-slate-500">
              {CATEGORY_LABELS[record.category]} · {record.date}
            </div>
            <h2 className="text-lg font-semibold text-slate-900 mt-0.5">
              {record.title}
            </h2>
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

        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="block text-xs text-slate-500">Facility / Provider</span>
              <span className="font-medium text-slate-900">{record.provider}</span>
            </div>
            <div>
              <span className="block text-xs text-slate-500">Clinician</span>
              <span className="font-medium text-slate-900">
                {record.clinician || 'Not specified'}
              </span>
            </div>
          </div>

          {record.keyValueOrDosage && (
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg">
              <span className="block text-xs text-slate-500 mb-0.5">
                Key Result / Dosage
              </span>
              <span className="text-sm font-mono font-semibold text-slate-900">
                {record.keyValueOrDosage}
              </span>
            </div>
          )}

          <div>
            <span className="block text-xs text-slate-500 mb-1">Summary &amp; Notes</span>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {record.summary}
            </p>
          </div>

          {record.category === 'prescription' && (
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onToggleActiveMed(record)}
                className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors"
              >
                {record.isActiveMedication
                  ? 'Mark as No Longer Taking'
                  : 'Mark as Currently Taking'}
              </button>
            </div>
          )}

          {record.attachmentDataUrl && (
            <div className="pt-3 border-t border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-700">
                  Attached File: {record.attachmentName}
                </span>
                <a
                  href={record.attachmentDataUrl}
                  download={record.attachmentName || 'medical-record'}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-teal-700 hover:text-teal-800"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Download</span>
                </a>
              </div>
              {record.attachmentType?.startsWith('image/') && (
                <img
                  src={record.attachmentDataUrl}
                  alt={record.title}
                  className="max-h-72 rounded-lg border border-slate-200 object-contain bg-slate-50"
                />
              )}
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-slate-200 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
