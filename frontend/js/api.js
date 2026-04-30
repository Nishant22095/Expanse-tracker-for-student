/* ============================================================
   api.js — HTTP layer connecting frontend to Spring Boot API
   ============================================================ */

const TOKEN_KEY = 'ss_token';
const USER_KEY  = 'ss_user';

/* ---- Token helpers ---- */
const getToken  = () => localStorage.getItem(TOKEN_KEY);
const setToken  = t  => localStorage.setItem(TOKEN_KEY, t);
const clearAuth = () => { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY); };

const getUser  = () => { try { return JSON.parse(localStorage.getItem(USER_KEY)); } catch { return null; } };
const setUser  = u  => localStorage.setItem(USER_KEY, JSON.stringify(u));

/* ---- Base fetch wrapper ---- */
async function apiFetch(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  const token = getToken();
  if (token) headers['Authorization'] = 'Bearer ' + token;

  const res = await fetch(API_BASE + path, { ...options, headers });
  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const msg = data?.message || `HTTP ${res.status}`;
    throw new Error(msg);
  }
  return data;
}

/* ============================================================
   AUTH API
   ============================================================ */
const AuthAPI = {
  register: (payload) => apiFetch('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login:    (payload) => apiFetch('/auth/login',    { method: 'POST', body: JSON.stringify(payload) }),
  me:       ()        => apiFetch('/auth/me'),
};

/* ============================================================
   TRANSACTION API
   ============================================================ */
const TxAPI = {
  getAll:    (period = 'all') => apiFetch(`/transactions?period=${period}`),
  add:       (payload)        => apiFetch('/transactions',      { method: 'POST',   body: JSON.stringify(payload) }),
  delete:    (id)             => apiFetch(`/transactions/${id}`,{ method: 'DELETE' }),
  getSummary:(period = 'all') => apiFetch(`/transactions/summary?period=${period}`),
};

/* ============================================================
   BUDGET API
   ============================================================ */
const BudgetAPI = {
  getAll:   ()        => apiFetch('/transactions/budgets'),
  save:     (payload) => apiFetch('/transactions/budgets',    { method: 'POST',   body: JSON.stringify(payload) }),
  delete:   (id)      => apiFetch(`/transactions/budgets/${id}`, { method: 'DELETE' }),
};
