// auth.js — Authentication guard for all pages except login
// Uses JWT stored in localStorage and verifies against /api/auth/me
(function () {
  const currentPage = window.location.pathname.split('/').pop();

  // Skip auth check on login page
  if (currentPage === 'login.html' || currentPage === 'login' || !currentPage) return;

  const token = localStorage.getItem('token');

  if (!token) {
    window.location.href = 'login.html';
    return;
  }

  // Verify token is still valid with the server
  fetch('http://localhost:5000/api/auth/me', {
    headers: { Authorization: `Bearer ${token}` },
  })
    .then((res) => {
      if (!res.ok) throw new Error('Unauthorized');
      return res.json();
    })
    .then((data) => {
      if (!data.success) throw new Error('Unauthorized');
      // Update stored user info
      localStorage.setItem('user', JSON.stringify(data.user));
    })
    .catch(() => {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = 'login.html';
    });
})();

// Logout functionality
function handleLogout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = 'login.html';
}

document.addEventListener('DOMContentLoaded', () => {
  const logoutLinks = document.querySelectorAll('a[href="#logout"]');
  logoutLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      if (confirm('Are you sure you want to logout?')) {
        handleLogout();
      }
    });
  });
});
