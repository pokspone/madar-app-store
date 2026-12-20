import React, { Suspense, lazy } from 'react';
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
import { ProfilePage } from '@/pages/ProfilePage';
import { ForgotPasswordPage, LoginPage, RegisterPage } from '@/pages/auth/AuthPages';
import { AboutPage, FaqPage, PrivacyPolicyPage, SupportContactPage, TermsPage } from '@/pages/StaticPages';
import { EmptyState } from '@/components/ui/EmptyState';
import { Button } from '@/components/ui/Button';
import { AppCardSkeleton } from '@/components/ui/Skeleton';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { SplashScreen } from '@/components/ui/SplashScreen';

const SearchPage = lazy(() => import('@/pages/SearchPage').then((m) => ({ default: m.SearchPage })));
const AppDetailsPage = lazy(() => import('@/pages/AppDetailsPage').then((m) => ({ default: m.AppDetailsPage })));
const ComparePage = lazy(() => import('@/pages/ComparePage').then((m) => ({ default: m.ComparePage })));
const DeveloperPortalPage = lazy(() => import('@/pages/developer/DeveloperPortalPage').then((m) => ({ default: m.DeveloperPortalPage })));
const AdminPanelPage = lazy(() => import('@/pages/admin/AdminPanelPage').then((m) => ({ default: m.AdminPanelPage })));

const PageLoader = () => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 py-6">
    <AppCardSkeleton /><AppCardSkeleton /><AppCardSkeleton />
  </div>
);

export const App: React.FC = () => (
  <ErrorBoundary>
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <StoreProvider>
            <SplashScreen>
              <BrowserRouter>
                <Suspense fallback={<PageLoader />}>
                  <Routes>
                    <Route element={<MainLayout />}>
                      <Route path="/login" element={<LoginPage />} />
                      <Route path="/register" element={<RegisterPage />} />
                      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                      <Route path="/about" element={<AboutPage />} />
                      <Route path="/faq" element={<FaqPage />} />
                      <Route path="/privacy" element={<PrivacyPolicyPage />} />
                      <Route path="/terms" element={<TermsPage />} />
                      <Route path="/support" element={<SupportContactPage />} />

                      <Route path="/" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
                      <Route path="/explore" element={<ProtectedRoute><ExplorePage /></ProtectedRoute>} />
                      <Route path="/categories" element={<ProtectedRoute><CategoriesPage /></ProtectedRoute>} />
                      <Route path="/category/:slug" element={<ProtectedRoute><CategoriesPage /></ProtectedRoute>} />
                      <Route path="/search" element={<ProtectedRoute><SearchPage /></ProtectedRoute>} />
                      <Route path="/app/:slug" element={<ProtectedRoute><AppDetailsPage /></ProtectedRoute>} />
                      <Route path="/compare" element={<ProtectedRoute><ComparePage /></ProtectedRoute>} />
                      <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
                      <Route path="/developer" element={<ProtectedRoute allowedRoles={['OWNER', 'ADMIN', 'DEVELOPER']}><DeveloperPortalPage /></ProtectedRoute>} />
                      <Route path="/admin" element={<ProtectedRoute allowedRoles={['OWNER', 'ADMIN', 'MODERATOR']}><AdminPanelPage /></ProtectedRoute>} />

                      <Route path="*" element={<EmptyState title="404 — الصفحة غير موجودة" description="تأكد من الرابط." action={<Link to="/"><Button>الرئيسية</Button></Link>} />} />
                    </Route>
                  </Routes>
                </Suspense>
              </BrowserRouter>
            </SplashScreen>
          </StoreProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  </ErrorBoundary>
);

export default App;
