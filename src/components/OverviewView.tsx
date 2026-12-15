import { ArrowRight, Check, Plus, Printer, ShieldAlert } from 'lucide-react';
import { HEALTH_ARTICLES } from '../data/healthKnowledge';
import {
  evaluateCheckupStatus,
  evaluateVitalStatus,
  formatVitalValue,
  VITAL_META,
} from '../data/initialData';
import {
  CheckupItem,
  MedicalRecord,
  NavSection,
  PatientProfile,
  VitalEntry,
} from '../types/health';
import { StatusText } from './StatusText';

interface OverviewViewProps {
  profile: PatientProfile;
  vitals: VitalEntry[];
  checkups: CheckupItem[];
  records: MedicalRecord[];
  onNavigate: (section: NavSection) => void;
  onOpenLogVital: () => void;
  onCompleteCheckup: (checkup: CheckupItem) => void;
  onOpenProfile: () => void;
  onOpenArticle: (articleId: string) => void;
}

export function OverviewView({
  profile,
  vitals,
  checkups,
  records,
  onNavigate,
  onOpenLogVital,
  onCompleteCheckup,
  onOpenProfile,
  onOpenArticle,
}: OverviewViewProps) {
  const latestBP = vitals.find((v) => v.type === 'blood_pressure');
  const latestHR = vitals.find((v) => v.type === 'heart_rate');
  const latestGlucose = vitals.find((v) => v.type === 'blood_glucose');

  const checkupEvaluations = checkups
    .map((item) => ({ item, eval: evaluateCheckupStatus(item) }))
    .sort((a, b) => a.eval.daysDiff - b.eval.daysDiff);

  const attentionCheckups = checkupEvaluations.filter(
    (c) => c.eval.status === 'overdue' || c.eval.status === 'due_soon'
  );

  const activeMeds = records.filter((r) => r.category === 'prescription' && r.isActiveMedication);
  const recentVitals = vitals.slice(0, 6);

  const bpTrend = vitals
    .filter((v) => v.type === 'blood_pressure' && v.systolic && v.diastolic)
    .slice(0, 7)
    .reverse();

  return (
    <div className="space-y-8">
      {/* Emergency & Profile Quick Strip */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
            <span className="font-medium text-slate-700">Emergency &amp; Baseline Summary</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              Blood Type: <strong className="text-slate-900">{profile.bloodType || 'Not set'}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Allergies:{' '}
              <strong className="text-slate-900">{profile.allergies || 'None recorded'}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              Active Medications: <strong className="text-slate-900">{activeMeds.length}</strong>
            </span>
          </div>
          <p className="text-sm text-slate-600">
            {profile.emergencyContactName
              ? `Emergency Contact: ${profile.emergencyContactName} (${profile.emergencyContactRelation || 'Contact'}) · ${profile.emergencyContactPhone}`
              : 'Add an emergency contact, allergies, and blood type so critical information is ready at every visit.'}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenProfile}
            className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            Edit Health Profile
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <Printer className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Print Summary</span>
          </button>
        </div>
      </section>

      {/* 4-Column KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">Latest Blood Pressure</span>
            {latestBP && (
              <StatusText
                label={evaluateVitalStatus(latestBP).label}
                tone={evaluateVitalStatus(latestBP).tone}
              />
            )}
          </div>
          <div>
            <div className="text-2xl font-display font-semibold text-slate-900 font-mono tabular-nums">
              {latestBP ? `${latestBP.systolic}/${latestBP.diastolic}` : '--/--'}
              <span className="text-sm font-normal text-slate-500 ml-1.5">mmHg</span>
            </div>
            <p className="text-xs text-slate-500 mt-1 tabular-nums">
              {latestBP
                ? `${latestBP.measuredAt.slice(0, 10)} · ${latestBP.context || 'Logged'}`
                : 'No blood pressure logged yet'}
            </p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">Resting Heart Rate</span>
            {latestHR && (
              <StatusText
                label={evaluateVitalStatus(latestHR).label}
                tone={evaluateVitalStatus(latestHR).tone}
              />
            )}
          </div>
          <div>
            <div className="text-2xl font-display font-semibold text-slate-900 font-mono tabular-nums">
              {latestHR ? latestHR.value : '--'}
              <span className="text-sm font-normal text-slate-500 ml-1.5">bpm</span>
            </div>
            <p className="text-xs text-slate-500 mt-1 tabular-nums">
              {latestGlucose
                ? `Fasting Glucose: ${latestGlucose.value} mg/dL`
                : 'Target 60–100 bpm resting'}
            </p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">Preventive Checkups</span>
            <StatusText
              label={
                attentionCheckups.length > 0
                  ? `${attentionCheckups.length} Need Action`
                  : 'On Schedule'
              }
              tone={
                attentionCheckups.some((c) => c.eval.status === 'overdue')
                  ? 'alert'
                  : attentionCheckups.length > 0
                  ? 'attention'
                  : 'nominal'
              }
            />
          </div>
          <div>
            <div className="text-2xl font-display font-semibold text-slate-900 font-mono tabular-nums">
              {checkups.length}
              <span className="text-sm font-normal text-slate-500 ml-1.5">tracked</span>
            </div>
            <p className="text-xs text-slate-500 mt-1 truncate">
              {checkupEvaluations[0]
                ? `Next: ${checkupEvaluations[0].item.title}`
                : 'Add your annual screenings'}
            </p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">Medical Records Vault</span>
            <StatusText label="Saved Locally" tone="neutral" />
          </div>
          <div>
            <div className="text-2xl font-display font-semibold text-slate-900 font-mono tabular-nums">
              {records.length}
              <span className="text-sm font-normal text-slate-500 ml-1.5">documents</span>
            </div>
            <p className="text-xs text-slate-500 mt-1 tabular-nums">
              {records.filter((r) => r.category === 'lab_result').length} lab results ·{' '}
              {records.filter((r) => r.category === 'vaccination').length} vaccines
            </p>
          </div>
        </div>
      </section>

      {/* Main Two-Column Workspace */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left 7 Columns: Vitals Trend + Recent Readings */}
        <div className="xl:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Recent Health Monitoring
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Track blood pressure, heart rate, glucose, sleep, and body temperature
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onOpenLogVital}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Log Reading</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('vitals')}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
              >
                View All
              </button>
            </div>
          </div>

          {bpTrend.length >= 2 && (
            <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/60">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-slate-700">
                  Blood Pressure Trend (Last {bpTrend.length} readings)
                </span>
                <span className="text-xs text-slate-500 font-mono tabular-nums">
                  Target &lt; 120/80 mmHg
                </span>
              </div>
              <MiniBPTrend entries={bpTrend} />
            </div>
          )}

          {recentVitals.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm text-slate-600 mb-3">
                No health readings logged yet. Recording vitals takes 10 seconds and helps your doctor spot trends.
              </p>
              <button
                type="button"
                onClick={onOpenLogVital}
                className="px-4 py-2 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors"
              >
                Log First Reading
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-medium text-slate-500">
                    <th className="py-2.5 px-5">Metric</th>
                    <th className="py-2.5 px-3 text-right">Reading</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-5 text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {recentVitals.map((entry) => {
                    const status = evaluateVitalStatus(entry);
                    return (
                      <tr key={entry.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-2.5 px-5">
                          <span className="font-medium text-slate-900">
                            {VITAL_META[entry.type].shortLabel}
                          </span>
                          {entry.context && (
                            <span className="text-xs text-slate-500 ml-2">
                              {entry.context}
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums font-medium text-slate-900 whitespace-nowrap">
                          {formatVitalValue(entry)}
                        </td>
                        <td className="py-2.5 px-3">
                          <StatusText label={status.label} tone={status.tone} />
                        </td>
                        <td className="py-2.5 px-5 text-right text-xs font-mono tabular-nums text-slate-500 whitespace-nowrap">
                          {entry.measuredAt.slice(0, 10)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right 5 Columns: Checkup Schedule Queue */}
        <div className="xl:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Upcoming &amp; Due Checkups
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Stay ahead of routine screenings and vaccines
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('checkups')}
              className="text-xs font-medium text-teal-700 hover:text-teal-800 whitespace-nowrap shrink-0"
            >
              Manage All
            </button>
          </div>

          {checkupEvaluations.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm text-slate-600 mb-3">
                No checkups scheduled yet.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('checkups')}
                className="px-4 py-2 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors"
              >
                Add Checkup Schedule
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {checkupEvaluations.slice(0, 5).map(({ item, eval: status }) => (
                <li key={item.id} className="px-5 py-3.5 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-medium text-slate-900 truncate">
                        {item.title}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                      <StatusText label={status.label} tone={status.tone} />
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">Due {item.nextDueDate}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate max-w-[180px]">{item.providerName}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onCompleteCheckup(item)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-teal-50 hover:text-teal-800 hover:border-teal-200 transition-colors whitespace-nowrap shrink-0"
                    title="Mark checkup completed"
                  >
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Complete</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Bottom Row: Medical Awareness & Care Access Bridge */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Essential Health Guides
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Plain-language explanations for everyday lab numbers, blood pressure, and checkups
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('guides')}
              className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:text-teal-800 whitespace-nowrap shrink-0"
            >
              <span>All Guides</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {HEALTH_ARTICLES.slice(0, 4).map((article) => (
              <button
                key={article.id}
                type="button"
                onClick={() => onOpenArticle(article.id)}
                className="text-left p-3.5 rounded-lg border border-slate-200 hover:border-teal-300 hover:bg-teal-50/30 transition-colors"
              >
                <div className="text-xs text-slate-500 mb-1">
                  {article.category} · {article.readTime}
                </div>
                <div className="text-sm font-medium text-slate-900 line-clamp-2">
                  {article.title}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-slate-900 font-semibold text-base">
              <ShieldAlert className="w-4 h-4 text-teal-700 shrink-0" aria-hidden="true" />
              <h2>Need Medical Care Today?</h2>
            </div>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Not sure whether to book a community clinic, use telehealth, visit urgent care, or go to the ER? Compare wait times, costs, and your saved local providers.
            </p>
          </div>
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => onNavigate('access')}
              className="w-full px-4 py-2 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors"
            >
              Compare Care Options &amp; Clinics
            </button>
            <button
              type="button"
              onClick={() => onNavigate('records')}
              className="w-full px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
            >
              Open Medical Records Vault
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

function MiniBPTrend({ entries }: { entries: VitalEntry[] }) {
  const width = 560;
  const height = 110;
  const padX = 28;
  const padY = 16;
  const minVal = 60;
  const maxVal = 155;

  const getX = (i: number) =>
    entries.length === 1
      ? width / 2
      : padX + (i / (entries.length - 1)) * (width - padX * 2);
  const getY = (val: number) =>
    height - padY - ((Math.min(Math.max(val, minVal), maxVal) - minVal) / (maxVal - minVal)) * (height - padY * 2);

  const sysPoints = entries.map((e, i) => `${getX(i)},${getY(e.systolic ?? 120)}`).join(' ');
  const diaPoints = entries.map((e, i) => `${getX(i)},${getY(e.diastolic ?? 80)}`).join(' ');

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full h-28 overflow-visible"
      role="img"
      aria-label="Recent blood pressure systolic and diastolic trend"
    >
      {/* 120 mmHg reference line */}
      <line
        x1={padX}
        y1={getY(120)}
        x2={width - padX}
        y2={getY(120)}
        stroke="#cbd5e1"
        strokeDasharray="4 4"
        strokeWidth="1"
      />
      <text x={0} y={getY(120) + 3} fontSize="10" fill="#64748b" fontFamily="IBM Plex Mono, monospace">
        120
      </text>

      {/* 80 mmHg reference line */}
      <line
        x1={padX}
        y1={getY(80)}
        x2={width - padX}
        y2={getY(80)}
        stroke="#cbd5e1"
        strokeDasharray="4 4"
        strokeWidth="1"
      />
      <text x={4} y={getY(80) + 3} fontSize="10" fill="#64748b" fontFamily="IBM Plex Mono, monospace">
        80
      </text>

      <polyline
        fill="none"
        stroke="#0f766e"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={sysPoints}
      />
      <polyline
        fill="none"
        stroke="#64748b"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={diaPoints}
      />

      {entries.map((e, i) => {
        const cx = getX(i);
        return (
          <g key={e.id}>
            <circle cx={cx} cy={getY(e.systolic ?? 120)} r="3.5" fill="#0f766e" stroke="#ffffff" strokeWidth="1.5" />
            <circle cx={cx} cy={getY(e.diastolic ?? 80)} r="3" fill="#64748b" stroke="#ffffff" strokeWidth="1.5" />
          </g>
        );
      })}
    </svg>
  );
}
