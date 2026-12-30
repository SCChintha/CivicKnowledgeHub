import { Navigate, useLocation, Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { SkeletonGrid } from '../common/Skeletons';

export default function ProtectedRoute({ allowedRoles, children }) {
  const { user, initializing } = useAuthStore();
  const location = useLocation();

  if (initializing) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12">
        <SkeletonGrid count={3} />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="bg-white dark:bg-civic-indigo border border-red-200 dark:border-red-900/50 rounded-2xl p-8 shadow-sm">
          <ShieldAlert className="w-12 h-12 text-red-600 dark:text-red-400 mx-auto mb-4" />
          <h1 className="font-serif text-2xl font-bold text-slate-900 dark:text-white mb-2">
            Access Restricted
          </h1>
          <p className="text-slate-600 dark:text-slate-300 text-sm mb-6">
            Your current role (<strong>{user.role}</strong>) does not have permission to view this section.
          </p>
          <Link
            to="/dashboard"
            className="inline-flex items-center px-4 py-2 rounded-lg bg-civic-navy dark:bg-civic-saffron text-white dark:text-civic-navy font-semibold text-sm"
          >
            Return to Your Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return children;
}
