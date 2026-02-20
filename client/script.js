const API_BASE = 'http://localhost:5000/api';

// ── Helpers ──────────────────────────────────────────────────────────────────
function getToken() { return localStorage.getItem('token'); }

async function apiFetch(path, options = {}) {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

// ── Year ─────────────────────────────────────────────────────────────────────
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// ── Mobile menu ───────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.querySelector('.menu-toggle');
  const menu = document.querySelector('.menu');
  if (toggle && menu) toggle.addEventListener('click', () => menu.classList.toggle('open'));

  const dateInput = document.getElementById('appointment-date');
  if (dateInput) dateInput.min = new Date().toISOString().split('T')[0];
});

// ── Navigation ────────────────────────────────────────────────────────────────
const menuLinks = document.querySelectorAll('.menu a');
menuLinks.forEach((a) => {
  a.addEventListener('click', (e) => {
    if (a.getAttribute('href')?.startsWith('#')) {
      e.preventDefault();
      const id = a.getAttribute('href').slice(1);
      if (id === 'logout') return;
      document.querySelectorAll('.menu a').forEach(x => x.classList.remove('active'));
      a.classList.add('active');
      const el = document.getElementById(id);
      if (el) window.scrollTo({ top: el.offsetTop - 60, behavior: 'smooth' });
      location.hash = id;
    }
  });
});

// ── Hash navigation ───────────────────────────────────────────────────────────
function navigateToHash() {
  const hash = window.location.hash?.replace('#', '');
  if (!hash) return;
  const target = document.getElementById(hash);
  if (target) {
    document.querySelectorAll('.menu a').forEach(x => {
      x.classList.toggle('active', x.getAttribute('href') === `#${hash}`);
    });
    window.scrollTo({ top: target.offsetTop - 60, behavior: 'smooth' });
  }
}
window.addEventListener('DOMContentLoaded', navigateToHash);
window.addEventListener('hashchange', navigateToHash);

// ── Doctors – fetch from API & render ─────────────────────────────────────────
let allDoctors = [];

async function loadDoctors() {
  const grid = document.getElementById('doctors-grid');
  if (!grid) return;

  try {
    grid.innerHTML = '<p style="text-align:center;padding:2rem;">Loading doctors...</p>';
    const data = await apiFetch('/doctors');
    allDoctors = data.doctors || [];
    renderDoctors(allDoctors);
  } catch (err) {
    grid.innerHTML = `<p style="text-align:center;color:#e53e3e;padding:2rem;">Could not load doctors: ${err.message}</p>`;
  }
}

function renderDoctors(doctors) {
  const grid = document.getElementById('doctors-grid');
  if (!grid) return;

  if (!doctors.length) {
    grid.innerHTML = '<p style="text-align:center;padding:2rem;grid-column:1/-1;">No doctors found matching your search.</p>';
    return;
  }

  grid.innerHTML = doctors.map(d => `
    <div class="card doc-card" data-dept="${d.department}" data-location="${d.location.toLowerCase()}" data-name="${d.name}">
      <div class="avatar sm">${d.initials || d.name.split(' ').map(w => w[0]).join('').slice(0, 2)}</div>
      <div class="doc-info">
        <div class="name">${d.name}</div>
        <div class="meta">${d.specialty} • ${d.experience}</div>
        <div class="meta">📍 ${d.location}</div>
        <div class="meta">Available: ${d.availability}</div>
      </div>
      <button class="btn secondary book-btn" data-doctor-id="${d._id}" data-doctor="${d.name}" data-specialty="${d.specialty}">Book</button>
    </div>
  `).join('');

  // Attach book button listeners
  grid.querySelectorAll('.book-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openBookingModal(btn.getAttribute('data-doctor-id'), btn.getAttribute('data-doctor'), btn.getAttribute('data-specialty'));
    });
  });

  initScrollAnimations();
}

// ── Doctor Search ─────────────────────────────────────────────────────────────
const searchCard = document.getElementById('search-card');
const featureSearch = document.getElementById('feature-search');
const featureForm = document.getElementById('feature-search-form');
const doctorForm = document.getElementById('doctor-search');

function toggleFeatureSearch(force) {
  if (!featureSearch) return;
  const willOpen = force !== undefined ? !!force : featureSearch.hasAttribute('hidden');
  if (willOpen) {
    featureSearch.removeAttribute('hidden');
    featureSearch.classList.add('open');
    searchCard && searchCard.setAttribute('aria-expanded', 'true');
  } else {
    featureSearch.classList.remove('open');
    setTimeout(() => {
      if (featureSearch && !featureSearch.classList.contains('open')) featureSearch.setAttribute('hidden', '');
    }, 250);
    searchCard && searchCard.setAttribute('aria-expanded', 'false');
  }
}

if (searchCard) {
  searchCard.addEventListener('click', (e) => { if (!e.target.closest('form')) toggleFeatureSearch(); });
}

async function filterDoctors() {
  const dept = document.getElementById('dept')?.value || '';
  const location = document.getElementById('location')?.value || '';
  const doctorName = document.getElementById('doctor-name')?.value || '';

  try {
    const params = {};
    if (dept) params.department = dept;
    if (location) params.location = location;
    if (doctorName) params.name = doctorName;

    const data = await apiFetch('/doctors?' + new URLSearchParams(params).toString());
    renderDoctors(data.doctors || []);
  } catch (err) {
    console.error('Filter error:', err);
  }
}

if (featureForm) {
  featureForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const dept = document.getElementById('f-dept').value;
    const locVal = document.getElementById('f-location').value;
    const doctorName = document.getElementById('f-doctor-name')?.value || '';
    if (document.getElementById('dept')) document.getElementById('dept').value = dept;
    if (document.getElementById('location')) document.getElementById('location').value = locVal;
    if (document.getElementById('doctor-name')) document.getElementById('doctor-name').value = doctorName;
    toggleFeatureSearch(false);
    window.location.hash = 'doctors';
    setTimeout(() => filterDoctors(), 100);
  });
}

if (doctorForm) {
  doctorForm.addEventListener('submit', (e) => { e.preventDefault(); filterDoctors(); });
  doctorForm.addEventListener('reset', () => setTimeout(() => loadDoctors(), 0));
}

// ── Booking Modal ─────────────────────────────────────────────────────────────
const bookingModal = document.getElementById('booking-modal');
const successModal = document.getElementById('success-modal');
const bookingForm = document.getElementById('booking-form');
const heroBookBtn = document.getElementById('hero-book-btn');
let lastFocused;
let selectedDoctorId = null;

async function populateDoctorDropdown(preselectId = null) {
  const doctorSelect = document.getElementById('selected-doctor');
  if (!doctorSelect) return;
  doctorSelect.innerHTML = '<option value="">Select a doctor</option>';
  try {
    const data = await apiFetch('/doctors');
    (data.doctors || []).forEach(d => {
      const opt = document.createElement('option');
      opt.value = d._id;
      opt.textContent = d.name;
      if (preselectId && d._id === preselectId) opt.selected = true;
      doctorSelect.appendChild(opt);
    });
  } catch {
    // fallback already in place
  }
}

function openBookingModal(doctorId = null, doctorName = '', specialty = '') {
  selectedDoctorId = doctorId;
  bookingModal.removeAttribute('hidden');
  document.body.style.overflow = 'hidden';
  lastFocused = document.activeElement;
  populateDoctorDropdown(doctorId);
  setTimeout(() => { const f = document.getElementById('appointment-date'); if (f) f.focus(); }, 0);
}

function closeBookingModal() {
  bookingModal.setAttribute('hidden', '');
  document.body.style.overflow = '';
  bookingForm.reset();
  selectedDoctorId = null;
}

function showSuccessModal() {
  closeBookingModal();
  successModal.removeAttribute('hidden');
}

function closeSuccessModal() {
  successModal.setAttribute('hidden', '');
  document.body.style.overflow = '';
  if (lastFocused?.focus) lastFocused.focus();
}

if (heroBookBtn) heroBookBtn.addEventListener('click', () => openBookingModal());

document.addEventListener('click', (e) => {
  if (e.target.classList.contains('modal-overlay')) { closeBookingModal(); closeSuccessModal(); }
});
document.addEventListener('click', (e) => { if (e.target.closest('.modal-content')) e.stopPropagation(); });

const cancelBtn = document.getElementById('cancel-booking');
if (cancelBtn) cancelBtn.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); closeBookingModal(); });

const modalClose = document.querySelector('.modal-close');
if (modalClose) modalClose.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); closeBookingModal(); });

const successOk = document.getElementById('success-ok');
if (successOk) successOk.addEventListener('click', closeSuccessModal);

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (successModal && !successModal.hasAttribute('hidden')) closeSuccessModal();
    else if (bookingModal && !bookingModal.hasAttribute('hidden')) closeBookingModal();
  }
});

// ── Booking form submit → API ──────────────────────────────────────────────────
if (bookingForm) {
  bookingForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const doctorId = document.getElementById('selected-doctor').value;
    if (!doctorId) { alert('Please select a doctor'); return; }

    const submitBtn = bookingForm.querySelector('button[type="submit"]');
    submitBtn.classList.add('loading');
    submitBtn.disabled = true;
    Array.from(bookingForm.elements).forEach(el => { try { el.disabled = true; } catch (_) { } });

    try {
      await apiFetch('/appointments', {
        method: 'POST',
        body: JSON.stringify({
          doctorId,
          date: document.getElementById('appointment-date').value,
          time: document.getElementById('appointment-time').value,
          patientName: document.getElementById('patient-name').value,
          patientPhone: document.getElementById('patient-phone').value,
          reason: document.getElementById('appointment-reason').value,
        }),
      });
      showSuccessModal();
    } catch (err) {
      alert(err.message || 'Booking failed. Please try again.');
    } finally {
      submitBtn.classList.remove('loading');
      submitBtn.disabled = false;
      Array.from(bookingForm.elements).forEach(el => { try { el.disabled = false; } catch (_) { } });
    }
  });
}

// ── Appointment management (used in appointments.html) ─────────────────────────
async function rescheduleAppointment(id) {
  const newDate = prompt('Enter new date (YYYY-MM-DD):');
  const newTime = prompt('Enter new time (e.g. 10:00):');
  if (!newDate || !newTime) return;
  try {
    await apiFetch(`/appointments/${id}`, { method: 'PUT', body: JSON.stringify({ date: newDate, time: newTime }) });
    alert('Appointment rescheduled successfully!');
    if (typeof loadMyAppointments === 'function') loadMyAppointments();
  } catch (err) {
    alert(err.message || 'Failed to reschedule');
  }
}

async function cancelAppointment(id) {
  if (!confirm('Are you sure you want to cancel this appointment?')) return;
  try {
    await apiFetch(`/appointments/${id}`, { method: 'DELETE' });
    alert('Appointment cancelled successfully.');
    if (typeof loadMyAppointments === 'function') loadMyAppointments();
  } catch (err) {
    alert(err.message || 'Failed to cancel');
  }
}

// ── Admin actions ─────────────────────────────────────────────────────────────
function adminAction(action) {
  const actions = {
    'manage-doctors': 'Opening Doctor Management Panel...',
    'manage-users': 'Opening User Management Panel...',
    'add-doctor': 'Opening Add Doctor Form...',
    'approve-appointments': 'Opening Appointment Approval Panel...',
    'manage-departments': 'Opening Department Management...',
    'view-reports': 'Generating Reports...',
  };
  alert(actions[action] || 'Feature coming soon!');
}

document.querySelectorAll('.admin-btn').forEach(btn => {
  btn.addEventListener('click', () => adminAction(btn.getAttribute('data-action')));
});

// ── Animations ────────────────────────────────────────────────────────────────
function initScrollAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => { if (entry.isIntersecting) entry.target.classList.add('revealed'); });
  }, { threshold: 0.1 });
  document.querySelectorAll('.card, .doc-card, .appointment-card').forEach(el => {
    el.classList.add('scroll-reveal');
    observer.observe(el);
  });
}

function createParticles() {
  const hero = document.querySelector('.hero');
  if (!hero) return;
  for (let i = 0; i < 20; i++) {
    const p = document.createElement('div');
    p.style.cssText = `position:absolute;width:4px;height:4px;background:rgba(102,126,234,0.3);border-radius:50%;pointer-events:none;animation:floatParticle ${5 + Math.random() * 10}s infinite linear;left:${Math.random() * 100}%;top:${Math.random() * 100}%;`;
    hero.appendChild(p);
  }
}

function enhanceButtons() {
  document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('mouseenter', function () { this.style.transform = 'translateY(-3px) scale(1.05)'; });
    btn.addEventListener('mouseleave', function () { this.style.transform = 'translateY(0) scale(1)'; });
  });
}

const particleStyle = document.createElement('style');
particleStyle.textContent = `@keyframes floatParticle{0%{transform:translateY(0) rotate(0);opacity:0}10%{opacity:1}90%{opacity:1}100%{transform:translateY(-100vh) rotate(360deg);opacity:0}}`;
document.head.appendChild(particleStyle);

document.addEventListener('DOMContentLoaded', () => {
  initScrollAnimations();
  createParticles();
  enhanceButtons();
  document.querySelectorAll('.section-title').forEach(t => t.classList.add('gradient-text'));
  document.querySelectorAll('.card-icon').forEach(i => i.classList.add('floating-element'));
  loadDoctors();
});

console.log('🏥 Hospital Management System loaded');