import { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import ProtectedRoute from './components/auth/ProtectedRoute';
import { useAuthStore } from './store/useAuthStore';
import { usePortalStore } from './store/usePortalStore';

import HomePage from './pages/HomePage';
import PreamblePage from './pages/PreamblePage';
import PartsSchedulesPage from './pages/PartsSchedulesPage';
import AmendmentsPage from './pages/AmendmentsPage';
import ArticlesPage from './pages/ArticlesPage';
import ArticleDetailPage from './pages/ArticleDetailPage';
import QuizzesPage from './pages/QuizzesPage';
import FlashcardsPage from './pages/FlashcardsPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import NotFoundPage from './pages/NotFoundPage';

export function AppRoutes() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/preamble" element={<PreamblePage />} />
        <Route path="/parts-schedules" element={<PartsSchedulesPage />} />
        <Route path="/amendments" element={<AmendmentsPage />} />
        <Route path="/articles" element={<ArticlesPage />} />
        <Route path="/articles/:number" element={<ArticleDetailPage />} />
        <Route path="/quizzes" element={<QuizzesPage />} />
        <Route path="/flashcards" element={<FlashcardsPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute allowedRoles={['admin', 'educator', 'citizen', 'legalExpert']}>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <DashboardPage forcedRole="admin" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/educator"
          element={
            <ProtectedRoute allowedRoles={['educator', 'admin']}>
              <DashboardPage forcedRole="educator" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/expert"
          element={
            <ProtectedRoute allowedRoles={['legalExpert', 'admin']}>
              <DashboardPage forcedRole="legalExpert" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/citizen"
          element={
            <ProtectedRoute allowedRoles={['citizen', 'admin']}>
              <DashboardPage forcedRole="citizen" />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Layout>
  );
}

export default function App() {
  const initializeAuth = useAuthStore((s) => s.initialize);
  const user = useAuthStore((s) => s.user);
  const loadOverlays = usePortalStore((s) => s.loadOverlays);
  const loadProgress = usePortalStore((s) => s.loadProgress);

  useEffect(() => {
    initializeAuth();
    loadOverlays();
  }, [initializeAuth, loadOverlays]);

  useEffect(() => {
    loadProgress(Boolean(user));
  }, [user, loadProgress]);

  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
