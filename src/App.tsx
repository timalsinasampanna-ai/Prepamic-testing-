/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import { AdminProvider } from './context/AdminContext';
import { StudentProvider } from './context/StudentContext';
import { Home } from './pages/Home';
import { Dashboard } from './pages/student/Dashboard';
import { StudentCategories } from './pages/student/Categories';
import { Subjects } from './pages/student/Subjects';
import { Chapters } from './pages/student/Chapters';
import { QuizSetup } from './pages/student/QuizSetup';
import { QuizAttempt } from './pages/student/QuizAttempt';
import { QuizResult } from './pages/student/QuizResult';
import { MyPractice } from './pages/student/MyPractice';
import { QuizHistoryPage } from './pages/student/QuizHistory';
import { Performance } from './pages/student/Performance';
import { Profile } from './pages/student/Profile';
import { Settings } from './pages/student/Settings';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminCategories } from './pages/admin/AdminCategories';
import { AdminCategoryForm } from './pages/admin/AdminCategoryForm';
import { AdminSubjects } from './pages/admin/AdminSubjects';
import { AdminSubjectForm } from './pages/admin/AdminSubjectForm';
import { AdminChapters } from './pages/admin/AdminChapters';
import { AdminChapterForm } from './pages/admin/AdminChapterForm';
import { AdminQuestions } from './pages/admin/AdminQuestions';
import { AdminQuestionForm } from './pages/admin/AdminQuestionForm';
import { AdminQuestionImport } from './pages/admin/AdminQuestionImport';
import { AdminQuestionPreview } from './pages/admin/AdminQuestionPreview';
import { AdminQuizSettings } from './pages/admin/AdminQuizSettings';
import { AdminStudents } from './pages/admin/AdminStudents';
import { AdminStudentDetail } from './pages/admin/AdminStudentDetail';
import { AdminAttempts } from './pages/admin/AdminAttempts';
import { AdminAnalytics } from './pages/admin/AdminAnalytics';
import { AdminProfile } from './pages/admin/AdminProfile';

function ScrollToTopOnRouteChange() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);

  return null;
}

export default function App() {
  return (
    <AdminProvider>
      <StudentProvider>
        <BrowserRouter>
          <ScrollToTopOnRouteChange />
          <Routes>
            {/* Preserved Phase 1 Public Homepage */}
            <Route path="/" element={<Home />} />

            {/* Preserved Phase 2 & 3 Student Panel Routes */}
            <Route
              path="/student"
              element={<Navigate to="/student/dashboard" replace />}
            />
            <Route path="/student/dashboard" element={<Dashboard />} />
            <Route path="/student/categories" element={<StudentCategories />} />
            <Route
              path="/student/categories/:categoryId/subjects"
              element={<Subjects />}
            />
            <Route
              path="/student/categories/:categoryId/subjects/:subjectId/chapters"
              element={<Chapters />}
            />
            <Route path="/student/quiz/setup" element={<QuizSetup />} />
            <Route path="/student/quiz/attempt" element={<QuizAttempt />} />
            <Route path="/student/quiz/result" element={<QuizResult />} />
            <Route path="/student/practice" element={<MyPractice />} />
            <Route path="/student/history" element={<QuizHistoryPage />} />
            <Route path="/student/performance" element={<Performance />} />
            <Route path="/student/profile" element={<Profile />} />
            <Route path="/student/settings" element={<Settings />} />

            {/*
              Phase 4 Admin Panel Routes (Development Demo Access Only)
              NOTE: No authentication or role check is active in Phase 4.
              Real Supabase auth & admin role verification will wrap these in Phase 5.
            */}
            <Route
              path="/admin"
              element={<Navigate to="/admin/dashboard" replace />}
            />
            <Route path="/admin/dashboard" element={<AdminDashboard />} />

            <Route path="/admin/categories" element={<AdminCategories />} />
            <Route
              path="/admin/categories/new"
              element={<AdminCategoryForm />}
            />
            <Route
              path="/admin/categories/:categoryId/edit"
              element={<AdminCategoryForm />}
            />

            <Route path="/admin/subjects" element={<AdminSubjects />} />
            <Route path="/admin/subjects/new" element={<AdminSubjectForm />} />
            <Route
              path="/admin/subjects/:subjectId/edit"
              element={<AdminSubjectForm />}
            />

            <Route path="/admin/chapters" element={<AdminChapters />} />
            <Route path="/admin/chapters/new" element={<AdminChapterForm />} />
            <Route
              path="/admin/chapters/:chapterId/edit"
              element={<AdminChapterForm />}
            />

            <Route path="/admin/questions" element={<AdminQuestions />} />
            <Route
              path="/admin/questions/new"
              element={<AdminQuestionForm />}
            />
            <Route
              path="/admin/questions/import"
              element={<AdminQuestionImport />}
            />
            <Route
              path="/admin/questions/:questionId/edit"
              element={<AdminQuestionForm />}
            />
            <Route
              path="/admin/questions/:questionId/preview"
              element={<AdminQuestionPreview />}
            />

            <Route
              path="/admin/quiz-settings"
              element={<AdminQuizSettings />}
            />

            <Route path="/admin/students" element={<AdminStudents />} />
            <Route
              path="/admin/students/:studentId"
              element={<AdminStudentDetail />}
            />

            <Route path="/admin/attempts" element={<AdminAttempts />} />
            <Route path="/admin/analytics" element={<AdminAnalytics />} />
            <Route path="/admin/profile" element={<AdminProfile />} />

            {/* Safe Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </StudentProvider>
    </AdminProvider>
  );
}
