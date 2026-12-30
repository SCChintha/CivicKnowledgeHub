import { useAuthStore } from '../store/useAuthStore';
import CitizenDashboard from '../components/dashboards/CitizenDashboard';
import EducatorDashboard from '../components/dashboards/EducatorDashboard';
import LegalExpertDashboard from '../components/dashboards/LegalExpertDashboard';
import AdminDashboard from '../components/dashboards/AdminDashboard';

const ROLE_TITLES = {
  admin: 'Administrator Control Panel',
  educator: 'Educator Classroom Studio',
  citizen: 'Citizen Learning Dashboard',
  legalExpert: 'Legal Expert Verification Desk',
};

export default function DashboardPage({ forcedRole = null }) {
  const { user } = useAuthStore();
  const activeRole = forcedRole || user?.role || 'citizen';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <div className="mb-8 pb-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-civic-saffron-dark dark:text-civic-saffron">
            Welcome, {user?.name}
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-0.5">
            {ROLE_TITLES[activeRole] || 'Dashboard'}
          </h1>
        </div>

        <span className="inline-flex self-start sm:self-auto px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
          {user?.email}
        </span>
      </div>

      {activeRole === 'admin' && <AdminDashboard />}
      {activeRole === 'educator' && <EducatorDashboard />}
      {activeRole === 'legalExpert' && <LegalExpertDashboard />}
      {activeRole === 'citizen' && <CitizenDashboard />}
    </div>
  );
}
