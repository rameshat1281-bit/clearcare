import { useMemo, useState } from 'react';
import { Menu, Plus } from 'lucide-react';
import { CareAccessView } from './components/CareAccessView';
import { CheckupsView, CompleteCheckupModal } from './components/CheckupsView';
import { HealthGuidesView } from './components/HealthGuidesView';
import { LogVitalModal } from './components/LogVitalModal';
import { OverviewView } from './components/OverviewView';
import { ProfileModal } from './components/ProfileModal';
import { RecordsView } from './components/RecordsView';
import { Sidebar } from './components/Sidebar';
import { VitalsView } from './components/VitalsView';
import { evaluateCheckupStatus } from './data/initialData';
import { useHealthStore } from './hooks/useHealthStore';
import { CheckupItem, NavSection, VitalType } from './types/health';

const SECTION_META: Record<NavSection, { title: string; subtitle: string }> = {
  overview: {
    title: 'Health Overview',
    subtitle: 'Daily vitals, upcoming preventive checkups, and critical records at a glance',
  },
  vitals: {
    title: 'Vitals Monitor',
    subtitle: 'Log blood pressure, heart rate, blood glucose, sleep, weight, and temperature',
  },
  checkups: {
    title: 'Checkup Planner',
    subtitle: 'Preventive exams, lab panels, and vaccination reminders',
  },
  records: {
    title: 'Medical Records',
    subtitle: 'Store lab results, active prescriptions, immunization dates, and visit notes',
  },
  guides: {
    title: 'Health Guides',
    subtitle: 'Plain-language medical reference and symptom care-level guidance',
  },
  access: {
    title: 'Care Access',
    subtitle: 'Compare care settings, keep clinic contacts ready, and prepare for visits',
  },
};

export default function App() {
  const {
    data,
    storageWarning,
    updateProfile,
    addVital,
    deleteVital,
    addCheckup,
    completeCheckup,
    deleteCheckup,
    addRecord,
    updateRecord,
    deleteRecord,
    addProvider,
    deleteProvider,
    saveVisitPrep,
    deleteVisitPrep,
    importData,
    resetToSample,
    clearAllData,
  } = useHealthStore();

  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [vitalModalType, setVitalModalType] = useState<VitalType | null>(null);
  const [completingCheckup, setCompletingCheckup] = useState<CheckupItem | null>(null);
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(null);

  const overdueCount = useMemo(
    () =>
      data.checkups.filter((c) => {
        const st = evaluateCheckupStatus(c).status;
        return st === 'overdue' || st === 'due_soon';
      }).length,
    [data.checkups]
  );

  const currentMeta = SECTION_META[activeSection];

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <Sidebar
        activeSection={activeSection}
        onSelect={setActiveSection}
        profile={data.profile}
        overdueCount={overdueCount}
        onOpenProfile={() => setShowProfileModal(true)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract: Contextual Breadcrumb Left — Primary Action Right */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between gap-8 sticky top-0 z-30 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-lg focus-visible:outline-2 focus-visible:outline-teal-700"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0 whitespace-nowrap">
              <span className="text-slate-400 hidden sm:inline">ClearCare</span>
              <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-slate-900 truncate">
                {currentMeta.title}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setVitalModalType('blood_pressure')}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Log Health Reading</span>
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-8 py-6 sm:py-8 max-w-[1220px] w-full mx-auto">
          {storageWarning && (
            <div className="mb-6 p-3.5 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900 no-print">
              {storageWarning}
            </div>
          )}

          <div className="mb-6 no-print">
            <h1 className="text-2xl font-display font-semibold tracking-tight text-slate-900">
              {currentMeta.title}
            </h1>
            <p className="text-sm text-slate-500 mt-1">{currentMeta.subtitle}</p>
          </div>

          {/* Print-only Header */}
          <div className="hidden print-only mb-6 pb-4 border-b border-slate-300">
            <h1 className="text-xl font-bold text-slate-900">
              ClearCare Personal Health Summary — {data.profile.fullName || 'Patient'}
            </h1>
            <p className="text-xs text-slate-600 mt-1">
              DOB: {data.profile.dateOfBirth || '—'} · Blood Type: {data.profile.bloodType} ·
              Allergies: {data.profile.allergies || 'None'} · Emergency:{' '}
              {data.profile.emergencyContactName || '—'} ({data.profile.emergencyContactPhone || '—'})
            </p>
          </div>

          {activeSection === 'overview' && (
            <OverviewView
              profile={data.profile}
              vitals={data.vitals}
              checkups={data.checkups}
              records={data.records}
              onNavigate={setActiveSection}
              onOpenLogVital={() => setVitalModalType('blood_pressure')}
              onCompleteCheckup={(item) => setCompletingCheckup(item)}
              onOpenProfile={() => setShowProfileModal(true)}
              onOpenArticle={(articleId) => {
                setSelectedArticleId(articleId);
                setActiveSection('guides');
              }}
            />
          )}

          {activeSection === 'vitals' && (
            <VitalsView
              vitals={data.vitals}
              onOpenLogModal={(type) => setVitalModalType(type)}
              onDeleteVital={deleteVital}
            />
          )}

          {activeSection === 'checkups' && (
            <CheckupsView
              checkups={data.checkups}
              onAddCheckup={addCheckup}
              onCompleteCheckup={completeCheckup}
              onDeleteCheckup={deleteCheckup}
              completingTarget={completingCheckup}
              setCompletingTarget={setCompletingCheckup}
            />
          )}

          {activeSection === 'records' && (
            <RecordsView
              records={data.records}
              onAddRecord={addRecord}
              onUpdateRecord={updateRecord}
              onDeleteRecord={deleteRecord}
            />
          )}

          {activeSection === 'guides' && (
            <HealthGuidesView
              selectedArticleId={selectedArticleId}
              onSelectArticle={setSelectedArticleId}
            />
          )}

          {activeSection === 'access' && (
            <CareAccessView
              providers={data.providers}
              visitPreps={data.visitPreps}
              onAddProvider={addProvider}
              onDeleteProvider={deleteProvider}
              onSaveVisitPrep={saveVisitPrep}
              onDeleteVisitPrep={deleteVisitPrep}
            />
          )}

          <footer className="mt-12 pt-6 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500 no-print">
            <span>
              ClearCare stores records locally on this device for personal health tracking.
            </span>
            <span>
              Informational only — always consult a qualified clinician for medical diagnosis or emergencies.
            </span>
          </footer>
        </main>
      </div>

      {vitalModalType && (
        <LogVitalModal
          initialType={vitalModalType}
          onSave={addVital}
          onClose={() => setVitalModalType(null)}
        />
      )}

      {completingCheckup && activeSection === 'overview' && (
        <CompleteCheckupModal
          item={completingCheckup}
          onConfirm={(date, notes, saveRecord, summary) => {
            completeCheckup(completingCheckup.id, date, notes, saveRecord, summary);
            setCompletingCheckup(null);
          }}
          onClose={() => setCompletingCheckup(null)}
        />
      )}

      {showProfileModal && (
        <ProfileModal
          profile={data.profile}
          fullPayload={data}
          onSaveProfile={updateProfile}
          onImportPayload={importData}
          onResetSample={resetToSample}
          onClearAll={clearAllData}
          onClose={() => setShowProfileModal(false)}
        />
      )}
    </div>
  );
}
