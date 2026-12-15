import { FormEvent, useState } from 'react';
import {
  Clock,
  MapPin,
  Phone,
  Plus,
  Printer,
  Trash2,
  X,
} from 'lucide-react';
import { CARE_SETTING_OPTIONS } from '../data/healthKnowledge';
import { CareProvider, VisitPrepNote } from '../types/health';

interface CareAccessViewProps {
  providers: CareProvider[];
  visitPreps: VisitPrepNote[];
  onAddProvider: (provider: Omit<CareProvider, 'id'>) => void;
  onDeleteProvider: (id: string) => void;
  onSaveVisitPrep: (prep: Omit<VisitPrepNote, 'id' | 'updatedAt'>) => void;
  onDeleteVisitPrep: (id: string) => void;
}

export function CareAccessView({
  providers,
  visitPreps,
  onAddProvider,
  onDeleteProvider,
  onSaveVisitPrep,
  onDeleteVisitPrep,
}: CareAccessViewProps) {
  const [showAddProvider, setShowAddProvider] = useState(false);
  const [prepTitle, setPrepTitle] = useState('');
  const [prepQuestion1, setPrepQuestion1] = useState('');
  const [prepQuestion2, setPrepQuestion2] = useState('');
  const [prepSymptoms, setPrepSymptoms] = useState('');

  const handleCreatePrep = (e: FormEvent) => {
    e.preventDefault();
    if (!prepTitle.trim()) return;
    const questions = [prepQuestion1.trim(), prepQuestion2.trim()].filter(Boolean);
    onSaveVisitPrep({
      checkupTitle: prepTitle.trim(),
      questions,
      symptomsToMention: prepSymptoms.trim(),
    });
    setPrepTitle('');
    setPrepQuestion1('');
    setPrepQuestion2('');
    setPrepSymptoms('');
  };

  return (
    <div className="space-y-8">
      {/* Care Setting Comparison Matrix */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">
            Where to Access Care — Options, Wait Times &amp; Cost Guide
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Choosing the right care setting helps avoid unnecessary ER waits and lowers out-of-pocket costs
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                <th className="py-3 px-5">Care Setting</th>
                <th className="py-3 px-4">Best Used For</th>
                <th className="py-3 px-4 whitespace-nowrap">Typical Wait</th>
                <th className="py-3 px-4 whitespace-nowrap">Relative Cost</th>
                <th className="py-3 px-5">Access Tip</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {CARE_SETTING_OPTIONS.map((opt) => (
                <tr key={opt.id} className="hover:bg-slate-50/70 transition-colors align-top">
                  <td className="py-3.5 px-5 font-semibold text-slate-900 whitespace-nowrap">
                    {opt.name}
                  </td>
                  <td className="py-3.5 px-4 text-slate-700 min-w-[220px]">
                    <div>{opt.bestFor}</div>
                    <div className="text-slate-500 mt-1">
                      Examples: {opt.examples.join(' · ')}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-mono tabular-nums text-slate-700 whitespace-nowrap">
                    {opt.typicalWait}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-slate-900 font-medium whitespace-nowrap">
                    {opt.relativeCost}
                  </td>
                  <td className="py-3.5 px-5 text-slate-600 min-w-[200px]">
                    {opt.accessTip}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Saved Care Team & Local Clinics + Visit Prep Builder */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Saved Providers (7 cols) */}
        <section className="xl:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                My Clinics, Doctors &amp; Pharmacies ({providers.length})
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Keep trusted phone numbers, clinic hours, and walk-in locations in one place
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddProvider(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Add Provider</span>
            </button>
          </div>

          {providers.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm text-slate-600 mb-3">
                No clinics or pharmacies saved yet. Add your nearest community clinic, pharmacy, and urgent care center.
              </p>
              <button
                type="button"
                onClick={() => setShowAddProvider(true)}
                className="px-4 py-2 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors"
              >
                Save First Clinic
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {providers.map((p) => (
                <div
                  key={p.id}
                  className="p-5 flex items-start justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
                      <span className="font-medium text-teal-800">{p.specialty}</span>
                      {p.isPrimary && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-slate-700">Primary Care</span>
                        </>
                      )}
                    </div>
                    <h3 className="text-base font-semibold text-slate-900">{p.name}</h3>
                    <p className="text-xs text-slate-600">{p.facility}</p>

                    <div className="pt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                      <a
                        href={`tel:${p.phone}`}
                        className="inline-flex items-center gap-1.5 font-mono text-teal-700 hover:underline"
                      >
                        <Phone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{p.phone}</span>
                      </a>
                      {p.address && (
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                          <span>{p.address}</span>
                        </span>
                      )}
                      {p.hours && (
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                          <span>{p.hours}</span>
                        </span>
                      )}
                    </div>

                    {p.notes && (
                      <p className="text-xs text-slate-500 pt-1">{p.notes}</p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onDeleteProvider(p.id)}
                    className="p-1.5 text-slate-400 hover:text-red-700 rounded-md transition-colors shrink-0"
                    aria-label={`Delete ${p.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Visit Prep Checklist Builder (5 cols) */}
        <section className="xl:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Appointment Prep Notes
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Organize questions and symptoms before your next clinic visit
              </p>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Print</span>
            </button>
          </div>

          <form onSubmit={handleCreatePrep} className="p-5 border-b border-slate-200 space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Upcoming Visit Topic
              </label>
              <input
                type="text"
                required
                value={prepTitle}
                onChange={(e) => setPrepTitle(e.target.value)}
                placeholder="e.g., Annual Wellness Physical"
                className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Top Questions for Doctor
              </label>
              <input
                type="text"
                value={prepQuestion1}
                onChange={(e) => setPrepQuestion1(e.target.value)}
                placeholder="Question 1 (e.g., Should I adjust my vitamin dosage?)"
                className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg mb-2 focus:outline-none focus:border-teal-700"
              />
              <input
                type="text"
                value={prepQuestion2}
                onChange={(e) => setPrepQuestion2(e.target.value)}
                placeholder="Question 2 (optional)"
                className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Symptoms or Recent Changes to Mention
              </label>
              <textarea
                rows={2}
                value={prepSymptoms}
                onChange={(e) => setPrepSymptoms(e.target.value)}
                placeholder="When symptoms started, what helps, or recent home vitals..."
                className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
              />
            </div>
            <button
              type="submit"
              className="w-full px-3.5 py-2 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors"
            >
              Save Visit Prep Note
            </button>
          </form>

          {visitPreps.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500">
              No appointment notes saved yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {visitPreps.map((prep) => (
                <div key={prep.id} className="p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">
                        {prep.checkupTitle}
                      </h3>
                      <span className="text-xs font-mono text-slate-500">
                        Updated {prep.updatedAt}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteVisitPrep(prep.id)}
                      className="p-1 text-slate-400 hover:text-red-700 rounded-md"
                      aria-label={`Delete ${prep.checkupTitle}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {prep.questions.length > 0 && (
                    <ul className="space-y-1 text-xs text-slate-700 list-disc list-inside">
                      {prep.questions.map((q, idx) => (
                        <li key={idx}>{q}</li>
                      ))}
                    </ul>
                  )}
                  {prep.symptomsToMention && (
                    <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                      {prep.symptomsToMention}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {showAddProvider && (
        <AddProviderModal
          onAdd={onAddProvider}
          onClose={() => setShowAddProvider(false)}
        />
      )}
    </div>
  );
}

function AddProviderModal({
  onAdd,
  onClose,
}: {
  onAdd: (provider: Omit<CareProvider, 'id'>) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState('');
  const [specialty, setSpecialty] = useState('Primary Care / Family Medicine');
  const [facility, setFacility] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [hours, setHours] = useState('');
  const [notes, setNotes] = useState('');
  const [isPrimary, setIsPrimary] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    onAdd({
      name: name.trim(),
      specialty: specialty.trim(),
      facility: facility.trim() || name.trim(),
      phone: phone.trim(),
      address: address.trim(),
      hours: hours.trim(),
      notes: notes.trim(),
      isPrimary,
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
          <h2 className="text-lg font-semibold text-slate-900">
            Add Healthcare Provider or Clinic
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
                Doctor or Clinic Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Harbor Community Clinic"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Care Type / Specialty
              </label>
              <input
                type="text"
                required
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Facility Name
              </label>
              <input
                type="text"
                value={facility}
                onChange={(e) => setFacility(e.target.value)}
                placeholder="Medical group or pharmacy"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="(555) 000-0000"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg font-mono focus:outline-none focus:border-teal-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Address
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Street address"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Hours
              </label>
              <input
                type="text"
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                placeholder="Mon–Fri 8am–5pm"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Access &amp; Insurance Notes
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Sliding-scale availability, walk-in hours, portal details..."
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-700"
            />
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={isPrimary}
              onChange={(e) => setIsPrimary(e.target.checked)}
              className="rounded border-slate-300 text-teal-700 focus:ring-teal-700"
            />
            <span>Mark as my primary care provider</span>
          </label>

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
              Save Provider
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
