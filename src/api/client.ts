/**
 * API client for learn.aziral.com
 * Auth is cookie-based SSO — no localStorage needed.
 * In dev: Vite proxy handles /api → localhost:3001
 * In prod: VITE_API_BASE_URL=https://aziral.com
 */

const BASE = `${import.meta.env.VITE_API_BASE_URL || ''}/api`;

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    credentials: 'include', // SSO cookie
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string> || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  options.signal?.throwIfAborted();
  if (!res.ok) {
    const message = (data as { error?: string }).error || `HTTP ${res.status}`;
    if (res.status === 403 && message === 'Аккаунт заблокирован') {
      window.dispatchEvent(new Event('azr:banned'));
    }
    throw Object.assign(new Error(message), { status: res.status });
  }
  return data as T;
}

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authApi = {
  me: () => request<{
    id: number; name: string; email: string; role: string;
    username: string | null; avatar: string | null; bio: string | null;
    notifications_enabled: number;
  }>('/auth/me', { cache: 'no-store', signal: AbortSignal.timeout(5000) }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  updateMe: (payload: object) => request('/auth/me', { method: 'PATCH', body: JSON.stringify(payload) }),
  checkUsername: (username: string) =>
    request<{ available: boolean; invalid?: boolean }>(`/auth/check-username?username=${encodeURIComponent(username)}`),
};

// ── Courses ───────────────────────────────────────────────────────────────────
export const coursesApi = {
  list: (params?: Record<string, string>) =>
    request<object[]>(`/courses?${new URLSearchParams(params)}`),
  get: (id: number | string) => request<object>(`/courses/${id}`),
  lessons: (id: number | string) => request<object[]>(`/courses/${id}/lessons`),
  enroll: (id: number | string) => request(`/courses/${id}/enroll`, { method: 'POST' }),
  rate: (id: number | string, rating: number) =>
    request(`/courses/${id}/rating`, { method: 'POST', body: JSON.stringify({ rating }) }),
  create: (payload: object) => request<object>('/courses', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id: number | string, payload: object) =>
    request(`/courses/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  delete: (id: number | string) => request(`/courses/${id}`, { method: 'DELETE' }),
};

// ── Lessons ───────────────────────────────────────────────────────────────────
export const lessonsApi = {
  get: (id: number | string) => request<object>(`/lessons/${id}`),
  complete: (id: number | string) => request(`/lessons/${id}/complete`, { method: 'POST' }),
  submitQuiz: (id: number | string, answers: object) =>
    request(`/lessons/${id}/quiz/submit`, { method: 'POST', body: JSON.stringify(answers) }),
};

// ── Enrollments ───────────────────────────────────────────────────────────────
export const enrollmentsApi = {
  mine: () => request<object[]>('/my-enrollments'),
  myCourses: () => request<object[]>('/profile/courses'),
  myXp: () => request<{ xp: number }>('/profile/xp'),
};

// ── Instructor ────────────────────────────────────────────────────────────────
export const instructorApi = {
  courses: () => request<object[]>('/instructor/courses'),
  earnings: () => request<object>('/instructor/earnings'),
  apply: (payload: object) => request('/instructor/apply', { method: 'POST', body: JSON.stringify(payload) }),
  applicationStatus: () => request<object>('/instructor/apply'),
  getLessons: (courseId: number | string) =>
    request<object[]>(`/instructor/courses/${courseId}/lessons`),
  createLesson: (courseId: number | string, payload: object) =>
    request(`/instructor/courses/${courseId}/lessons`, { method: 'POST', body: JSON.stringify(payload) }),
  updateLesson: (lessonId: number | string, payload: object) =>
    request(`/instructor/lessons/${lessonId}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteLesson: (lessonId: number | string) =>
    request(`/instructor/lessons/${lessonId}`, { method: 'DELETE' }),
  reorderLessons: (courseId: number | string, order: object) =>
    request(`/instructor/courses/${courseId}/reorder-lessons`, { method: 'PATCH', body: JSON.stringify(order) }),
  getQuizzes: (lessonId: number | string) =>
    request<object[]>(`/instructor/lessons/${lessonId}/quizzes`),
  createQuiz: (lessonId: number | string, payload: object) =>
    request(`/instructor/lessons/${lessonId}/quizzes`, { method: 'POST', body: JSON.stringify(payload) }),
  updateQuiz: (quizId: number | string, payload: object) =>
    request(`/instructor/quizzes/${quizId}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteQuiz: (quizId: number | string) =>
    request(`/instructor/quizzes/${quizId}`, { method: 'DELETE' }),
};

// ── Standalone Tests ─────────────────────────────────────────────────────────
export interface TestSummary {
  id: number; title: string; description: string; category: string;
  status: string; instructor_name: string; question_count: number;
  created_at: string; updated_at: string;
}
export interface TestQuestion {
  id: number; test_id: number; question: string;
  type: 'single' | 'multi' | 'tf' | 'order';
  options: string[]; items: { text: string; order: number }[];
  correct: number[]; count: number; order_num: number;
}
export interface TestWithQuestions extends TestSummary { questions: TestQuestion[] }

export const testsApi = {
  // Public
  list: () => request<TestSummary[]>('/tests'),
  get: (id: number | string) => request<TestWithQuestions>(`/tests/${id}`),
  // Instructor
  myTests: () => request<TestSummary[]>('/instructor/tests'),
  getForEdit: (id: number | string) => request<TestWithQuestions>(`/instructor/tests/${id}`),
  create: (payload: { title: string; description?: string; category?: string }) =>
    request<TestSummary>('/instructor/tests', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id: number | string, payload: object) =>
    request(`/instructor/tests/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  delete: (id: number | string) =>
    request(`/instructor/tests/${id}`, { method: 'DELETE' }),
  togglePublish: (id: number | string) =>
    request<{ ok: boolean; status: string }>(`/instructor/tests/${id}/publish`, { method: 'PATCH' }),
  addQuestion: (testId: number | string, payload: object) =>
    request<TestQuestion>(`/instructor/tests/${testId}/questions`, { method: 'POST', body: JSON.stringify(payload) }),
  updateQuestion: (questionId: number | string, payload: object) =>
    request<TestQuestion>(`/instructor/test-questions/${questionId}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteQuestion: (questionId: number | string) =>
    request(`/instructor/test-questions/${questionId}`, { method: 'DELETE' }),
  importQuestions: (testId: number | string, questions: object[]) =>
    request<{ ok: boolean; imported: number }>(`/instructor/tests/${testId}/import`, { method: 'POST', body: JSON.stringify({ questions }) }),
};

// ── Notifications ─────────────────────────────────────────────────────────────
export const notificationsApi = {
  myList: () => request<object[]>('/profile/notifications'),
  unreadCount: () => request<{ count: number }>('/profile/notifications/unread-count'),
  markRead: (id: number) => request(`/profile/notifications/${id}/read`, { method: 'PATCH' }),
  markAllRead: () => request('/profile/notifications/read-all', { method: 'PATCH' }),
};
