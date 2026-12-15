import {
  Activity,
  BookOpen,
  CalendarCheck2,
  Compass,
  FileHeart,
  LayoutDashboard,
  UserRound,
  X,
} from 'lucide-react';
import { NavSection, PatientProfile } from '../types/health';

interface SidebarProps {
  activeSection: NavSection;
  onSelect: (section: NavSection) => void;
  profile: PatientProfile;
  overdueCount: number;
  onOpenProfile: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: { id: NavSection; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'vitals', label: 'Vitals Monitor', icon: Activity },
  { id: 'checkups', label: 'Checkup Planner', icon: CalendarCheck2 },
  { id: 'records', label: 'Medical Records', icon: FileHeart },
  { id: 'guides', label: 'Health Guides', icon: BookOpen },
  { id: 'access', label: 'Care Access', icon: Compass },
];

export function Sidebar({
  activeSection,
  onSelect,
  profile,
  overdueCount,
  onOpenProfile,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const navContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200 w-64">
      <div className="h-16 px-6 flex items-center justify-between border-b border-slate-200">
        <a
          href="#overview"
          onClick={(e) => {
            e.preventDefault();
            onSelect('overview');
            onCloseMobile();
          }}
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          ClearCare
        </a>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-2 -mr-2 text-slate-500 hover:text-slate-900 rounded-lg focus-visible:outline-2 focus-visible:outline-teal-700"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelect(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-teal-700 ${
                isActive
                  ? 'bg-teal-50 text-teal-800'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-teal-700' : 'text-slate-400'
                  }`}
                  aria-hidden="true"
                />
                <span className="truncate">{item.label}</span>
              </span>
              {item.id === 'checkups' && overdueCount > 0 && (
                <span className="text-xs font-mono tabular-nums font-semibold text-red-700">
                  {overdueCount} due
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-200">
        <button
          type="button"
          onClick={() => {
            onOpenProfile();
            onCloseMobile();
          }}
          className="w-full flex items-center gap-3 px-3 py-2.5 text-left rounded-lg hover:bg-slate-100 transition-colors focus-visible:outline-2 focus-visible:outline-teal-700"
        >
          <span className="w-9 h-9 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 shrink-0">
            <UserRound className="w-4 h-4" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-medium text-slate-900 truncate">
              {profile.fullName || 'Set Health Profile'}
            </span>
            <span className="block text-xs text-slate-500 truncate tabular-nums">
              {profile.bloodType !== 'Unknown'
                ? `Blood ${profile.bloodType} · Emergency Card`
                : 'Allergies & Emergency Card'}
            </span>
          </span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block shrink-0 no-print">{navContent}</aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{navContent}</div>
        </div>
      )}
    </>
  );
}
