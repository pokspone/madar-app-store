import React from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from '@/context/ThemeContext';
import { ToastProvider } from '@/context/ToastContext';
import { AuthProvider } from '@/context/AuthContext';
import { StoreProvider } from '@/context/StoreContext';
import { MainLayout } from '@/layouts/MainLayout';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { HomePage } from '@/pages/HomePage';
import { ExplorePage } from '@/pages/ExplorePage';
import { CategoriesPage } from '@/pages/CategoriesPage';
import { SearchPage } from '@/pages/SearchPage';
import { AppDetailsPage } from '@/pages/AppDetailsPage';
import { ComparePage } from '@/pages/ComparePage';
import { ProfilePage } from '@/pages/ProfilePage';
import { ForgotPasswordPage, LoginPage, RegisterPage } from '@/pages/auth/AuthPages';
import { DeveloperPortalPage } from '@/pages/developer/DeveloperPortalPage';
import { AdminPanelPage } from '@/pages/admin/AdminPanelPage';
import { AboutPage, FaqPage, PrivacyPolicyPage, SupportContactPage, TermsPage } from '@/pages/StaticPages';
import { EmptyState } from '@/components/ui/EmptyState';
import { Button } from '@/components/ui/Button';

export const App: React.FC = () => (
  <ThemeProvider>
    <ToastProvider>
      <AuthProvider>
        <StoreProvider>
          <BrowserRouter>
            <Routes>
              <Route element={<MainLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/explore" element={<ExplorePage />} />
                <Route path="/categories" element={<CategoriesPage />} />
                <Route path="/category/:slug" element={<CategoriesPage />} />
                <Route path="/search" element={<SearchPage />} />
                <Route path="/app/:slug" element={<AppDetailsPage />} />
                <Route path="/compare" element={<ComparePage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
                <Route path="/developer" element={<ProtectedRoute><DeveloperPortalPage /></ProtectedRoute>} />
                <Route path="/admin" element={<ProtectedRoute allowedRoles={['OWNER', 'ADMIN', 'MODERATOR']}><AdminPanelPage /></ProtectedRoute>} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/faq" element={<FaqPage />} />
                <Route path="/privacy" element={<PrivacyPolicyPage />} />
                <Route path="/terms" element={<TermsPage />} />
                <Route path="/support" element={<SupportContactPage />} />
                <Route path="*" element={<EmptyState title="404 — الصفحة غير موجودة" description="تأكد من الرابط." action={<Link to="/"><Button>الرئيسية</Button></Link>} />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </StoreProvider>
      </AuthProvider>
    </ToastProvider>
  </ThemeProvider>
);

export default App;
