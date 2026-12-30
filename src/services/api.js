const API_BASE = import.meta.env.VITE_API_URL || '/api';

function getToken() {
  return typeof window !== 'undefined' ? window.localStorage.getItem('kyc_token') : null;
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error('Unable to connect to the database API. Check your network or server status.');
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const err = new Error(
      data.message ||
        (res.status >= 500
          ? 'Database API is unreachable or returned a server error. Verify MONGODB_URI and API server.'
          : `Request failed with status ${res.status}`)
    );
    err.status = res.status;
    err.details = data.details || null;
    throw err;
  }

  return data;
}

export const authApi = {
  register: (payload) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  me: () => request('/auth/me'),
};

export const contentApi = {
  getOverrides: () => request('/content/overrides'),
  getClassByCode: (code) => request(`/classes/${encodeURIComponent(code)}`),
};

export const progressApi = {
  get: () => request('/progress'),
  update: (payload) =>
    request('/progress', { method: 'PUT', body: JSON.stringify(payload) }),
  submitQuiz: (payload) =>
    request('/quiz/submit', { method: 'POST', body: JSON.stringify(payload) }),
};

export const contactApi = {
  submit: (payload) =>
    request('/contact', { method: 'POST', body: JSON.stringify(payload) }),
};

export const educatorApi = {
  getClasses: () => request('/educator/classes'),
  createClass: (payload) =>
    request('/educator/classes', { method: 'POST', body: JSON.stringify(payload) }),
  updateClass: (id, payload) =>
    request(`/educator/classes/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteClass: (id) => request(`/educator/classes/${id}`, { method: 'DELETE' }),
  getQuizzes: () => request('/educator/quizzes'),
  createQuiz: (payload) =>
    request('/educator/quizzes', { method: 'POST', body: JSON.stringify(payload) }),
  deleteQuiz: (id) => request(`/educator/quizzes/${id}`, { method: 'DELETE' }),
  getAnalytics: () => request('/educator/analytics'),
};

export const expertApi = {
  getVerifications: () => request('/expert/verifications'),
  verifyArticle: (number, payload) =>
    request(`/expert/articles/${encodeURIComponent(number)}/verify`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  addLandmarkCase: (number, payload) =>
    request(`/expert/articles/${encodeURIComponent(number)}/cases`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};

export const adminApi = {
  getUsers: (role = 'all') => request(`/admin/users?role=${encodeURIComponent(role)}`),
  approveUser: (id, approved) =>
    request(`/admin/users/${id}/approve`, {
      method: 'PATCH',
      body: JSON.stringify({ approved }),
    }),
  deleteUser: (id) => request(`/admin/users/${id}`, { method: 'DELETE' }),
  getAnalytics: () => request('/admin/analytics'),
  getContent: () => request('/admin/content'),
  saveContent: (payload) =>
    request('/admin/content', { method: 'POST', body: JSON.stringify(payload) }),
  deleteContent: (id) => request(`/admin/content/${id}`, { method: 'DELETE' }),
  getQuizzes: () => request('/admin/quizzes'),
  createQuiz: (payload) =>
    request('/admin/quizzes', { method: 'POST', body: JSON.stringify(payload) }),
  deleteQuiz: (id) => request(`/admin/quizzes/${id}`, { method: 'DELETE' }),
  getMessages: () => request('/admin/messages'),
  updateMessageStatus: (id, status) =>
    request(`/admin/messages/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
};
