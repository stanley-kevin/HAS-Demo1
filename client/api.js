/**
 * api.js — Central API utility for the Hospital Appointment frontend
 * All backend calls go through this module.
 */

const API_BASE = 'http://localhost:5000/api';

// ── Token helpers ────────────────────────────────────────────────────────────
function getToken() {
    return localStorage.getItem('token');
}

function getUser() {
    try {
        return JSON.parse(localStorage.getItem('user'));
    } catch {
        return null;
    }
}

function setSession(token, user) {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
}

function clearSession() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
}

// ── Core fetch wrapper ───────────────────────────────────────────────────────
async function apiFetch(path, options = {}) {
    const token = getToken();
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
    const data = await res.json();

    if (!res.ok) {
        throw new Error(data.message || 'Request failed');
    }
    return data;
}

// ── Auth ─────────────────────────────────────────────────────────────────────
const Auth = {
    login: (email, password) =>
        apiFetch('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),

    register: (name, email, password, phone) =>
        apiFetch('/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password, phone }) }),

    me: () => apiFetch('/auth/me'),

    logout: () => {
        clearSession();
        window.location.href = 'login.html';
    },
};

// ── Doctors ──────────────────────────────────────────────────────────────────
const Doctors = {
    getAll: (params = {}) => {
        const qs = new URLSearchParams(params).toString();
        return apiFetch(`/doctors${qs ? '?' + qs : ''}`);
    },

    getById: (id) => apiFetch(`/doctors/${id}`),

    create: (data) =>
        apiFetch('/doctors', { method: 'POST', body: JSON.stringify(data) }),

    update: (id, data) =>
        apiFetch(`/doctors/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

    remove: (id) =>
        apiFetch(`/doctors/${id}`, { method: 'DELETE' }),
};

// ── Appointments ─────────────────────────────────────────────────────────────
const Appointments = {
    getMine: () => apiFetch('/appointments'),

    getAll: (params = {}) => {
        const qs = new URLSearchParams(params).toString();
        return apiFetch(`/appointments/all${qs ? '?' + qs : ''}`);
    },

    book: (data) =>
        apiFetch('/appointments', { method: 'POST', body: JSON.stringify(data) }),

    update: (id, data) =>
        apiFetch(`/appointments/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

    cancel: (id) =>
        apiFetch(`/appointments/${id}`, { method: 'DELETE' }),
};

// ── Admin ────────────────────────────────────────────────────────────────────
const Admin = {
    stats: () => apiFetch('/admin/stats'),
    activity: () => apiFetch('/admin/activity'),
    users: () => apiFetch('/admin/users'),
    deleteUser: (id) => apiFetch(`/admin/users/${id}`, { method: 'DELETE' }),
};
