// login.js — handles login form, calls backend API, stores JWT
const API_BASE = 'http://localhost:5000/api';

// If already logged in, go straight to home
if (localStorage.getItem('token')) {
  fetch(`${API_BASE}/auth/me`, {
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
  })
    .then((r) => (r.ok ? (window.location.href = 'index.html') : null))
    .catch(() => { });
}

const loginForm = document.getElementById('login-form');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const captchaInput = document.getElementById('captcha');
const errorMessage = document.getElementById('error-message');

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function showError(message) {
  errorMessage.textContent = message;
  errorMessage.removeAttribute('hidden');
  setTimeout(() => errorMessage.setAttribute('hidden', ''), 5000);
}

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const captchaChecked = captchaInput.checked;

  // Client-side validation
  if (!email || !emailRegex.test(email)) {
    showError('Please enter a valid email address');
    emailInput.focus();
    return;
  }
  if (!password) {
    showError('Please enter your password');
    passwordInput.focus();
    return;
  }
  if (!captchaChecked) {
    showError('Please verify that you are not a robot');
    return;
  }

  const submitBtn = loginForm.querySelector('button[type="submit"]');
  submitBtn.disabled = true;
  submitBtn.textContent = 'Signing in...';

  try {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();

    if (!res.ok || !data.success) {
      throw new Error(data.message || 'Login failed');
    }

    // Save session
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));

    // Redirect to home
    window.location.href = 'index.html';
  } catch (err) {
    showError(err.message || 'Could not connect to server. Make sure the server is running.');
    submitBtn.disabled = false;
    submitBtn.textContent = 'Sign In';
  }
});

// Smooth focus animation
window.addEventListener('DOMContentLoaded', () => {
  [emailInput, passwordInput].forEach((input) => {
    input.addEventListener('focus', () => (input.parentElement.style.transform = 'scale(1.01)'));
    input.addEventListener('blur', () => (input.parentElement.style.transform = 'scale(1)'));
  });
});
