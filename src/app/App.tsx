import { BrowserRouter, Routes, Route, useLocation, useParams, Navigate } from 'react-router-dom';
import { useEffect, lazy, Suspense } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Toaster } from './components/ui/sonner';
import { Navbar } from './components/Navbar';

const PremiumPage = lazy(() => import('../learning/premium/PremiumPage'));
const PaymentOrdersPage = lazy(() => import('../learning/premium/PaymentOrdersPage'));
const GamePage = lazy(() => import('../learning/game/GamePage'));
const OssPage = lazy(() => import('../learning/oss/OssPage'));
const CryptographyPage = lazy(() => import('../learning/cryptography/CryptographyPage'));
const CoursesPage        = lazy(() => import('./pages/CoursesPage').then(m => ({ default: m.CoursesPage })));
const CourseDetailPage   = lazy(() => import('./pages/CourseDetailPage').then(m => ({ default: m.CourseDetailPage })));
const CourseLearningPage = lazy(() => import('./pages/CourseLearningPage').then(m => ({ default: m.CourseLearningPage })));
const InstructorPage     = lazy(() => import('./pages/InstructorPage').then(m => ({ default: m.InstructorPage })));
const CourseBuilderPage  = lazy(() => import('./pages/CourseBuilderPage').then(m => ({ default: m.CourseBuilderPage })));
const ProfilePage        = lazy(() => import('./pages/ProfilePage').then(m => ({ default: m.ProfilePage })));
const StudyPage          = lazy(() => import('./pages/StudyPage').then(m => ({ default: m.StudyPage })));
const TestTakingPage     = lazy(() => import('./pages/TestTakingPage').then(m => ({ default: m.TestTakingPage })));
const SharedTrainingPage = lazy(() => import('../learning/SharedLearning').then(m => ({default:m.SharedTrainingPage})));
const SharedCoursePage = lazy(() => import('../learning/SharedLearning').then(m => ({default:m.SharedCoursePage})));
const TestBuilderPage    = lazy(() => import('./pages/TestBuilderPage').then(m => ({ default: m.TestBuilderPage })));

const MAIN_SITE = import.meta.env.VITE_MAIN_SITE_URL || 'https://aziral.com';

function PageLoader() {
  return (
    <div className="min-h-screen bg-[#030712] flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

/**
 * ProtectedRoute — if not logged in, redirect to aziral.com/login?redirect=<current URL>
 * After login, the SSO cookie is set and the user is returned here automatically.
 */
function ProtectedRoute({ children, requireRole }: { children: React.ReactNode; requireRole?: string }) {
  const { user, loading, sessionUnavailable, refetch } = useAuth();
  const location = useLocation();

  if (loading) return <PageLoader />;
  if (sessionUnavailable && !user) return (
    <main className="min-h-screen bg-[#F5F3EE] px-4 pt-28 text-center">
      <p role="status">Не удалось проверить вход в аккаунт.</p>
      <button type="button" className="mt-4 rounded-xl bg-[#0047FF] px-4 py-3 text-white" onClick={() => void refetch()}>Повторить проверку</button>
    </main>
  );

  if (!user) {
    const returnTo = encodeURIComponent(`${window.location.origin}${location.pathname}${location.search}`);
    return <ExternalRedirect to={`${MAIN_SITE}/login?redirect=${returnTo}`} />;
  }

  if (requireRole && user.role !== requireRole && user.role !== 'admin') {
    return <Navigate to="/profile" replace />;
  }

  return <>{children}</>;
}

function ExternalRedirect({ to }: { to: string }) {
  useEffect(() => { window.location.href = to; }, [to]);
  return null;
}

function LegacyCourseRedirect({course}:{course:'oss'|'cryptography'}) {
  const {unit}=useParams();
  const {search,hash}=useLocation();
  return <Navigate to={'/courses/'+course+(unit?'/'+unit:'')+search+hash} replace/>;
}

function AppRoutes() {
  return (
    <>
      <ScrollToTop />
      <Navbar />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/courses/:course/premium/:unit?" element={<PremiumPage />} />
          <Route path="/learning-game" element={<GamePage />} />
          <Route path="/course-payments" element={<ProtectedRoute requireRole="admin"><PaymentOrdersPage /></ProtectedRoute>} />
          <Route path="/courses/oss/:unit?" element={<OssPage />} />
          <Route path="/courses/cryptography/:unit?" element={<CryptographyPage />} />
          <Route path="/oss/:unit?" element={<LegacyCourseRedirect course="oss"/>}/>
          <Route path="/cryptography/:unit?" element={<LegacyCourseRedirect course="cryptography"/>}/>
          <Route path="/"                                element={<CoursesPage />} />
          <Route path="/courses/:id"                     element={<CourseDetailPage />} />
          <Route path="/courses/:id/learn"               element={<ProtectedRoute><CourseLearningPage /></ProtectedRoute>} />
          <Route path="/courses/:id/learn/:lessonId"     element={<ProtectedRoute><CourseLearningPage /></ProtectedRoute>} />
          <Route path="/instructor"                      element={<ProtectedRoute><InstructorPage /></ProtectedRoute>} />
          <Route path="/instructor/courses/:id/build"    element={<ProtectedRoute requireRole="instructor"><CourseBuilderPage /></ProtectedRoute>} />
          <Route path="/profile"                         element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          <Route path="/practice/:attemptId" element={<ProtectedRoute><SharedTrainingPage /></ProtectedRoute>} />
          <Route path="/practice/course/:courseKey" element={<ProtectedRoute><SharedCoursePage /></ProtectedRoute>} />
          <Route path="/study"                           element={<StudyPage />} />
          <Route path="/study/:id"                      element={<TestTakingPage />} />
          {/* Тесты доступны всем залогиненным (без requireRole) — backend проверяет ownership */}
          <Route path="/instructor/tests/:id/build"     element={<ProtectedRoute><TestBuilderPage /></ProtectedRoute>} />
          <Route path="/courses"                        element={<Navigate to="/" replace />} />
          <Route path="/login"                          element={<ExternalRedirect to={MAIN_SITE + '/login'} />} />
          <Route path="/register"                       element={<ExternalRedirect to={MAIN_SITE + '/register'} />} />
          <Route path="*"                               element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster position="bottom-right" theme="dark" richColors />
      </AuthProvider>
    </BrowserRouter>
  );
}
