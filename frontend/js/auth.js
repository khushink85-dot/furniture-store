/**
 * FurniCraft - Luxury Furniture & Interior Lifestyle
 * Authentication Controller: auth.js
 */

document.addEventListener('DOMContentLoaded', () => {
  // Check if user is already logged in
  const token = localStorage.getItem('furni_token');
  if (token && (window.location.pathname.endsWith('login.html') || window.location.pathname.endsWith('register.html'))) {
    // Already authenticated
    const userJson = localStorage.getItem('furni_user');
    const userName = userJson ? JSON.parse(userJson).name : 'Valued Customer';
    showToast(`Welcome back, ${userName}!`, 'info');
  }

  setupLoginForm();
  setupRegisterForm();
  setupPasswordToggles();
});

function setupLoginForm() {
  const form = document.getElementById('login-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    const submitBtn = document.getElementById('login-submit-btn');

    if (!email || !password) {
      showToast('Please enter both email and password', 'error');
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Signing In...';
    }

    try {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
        signal: AbortSignal.timeout(4000)
      });

      const data = await res.json();

      if (res.ok && data.success) {
        localStorage.setItem('furni_token', data.token);
        localStorage.setItem('furni_user', JSON.stringify(data.user));
        showToast('Login successful! Redirecting...', 'success');
        setTimeout(() => {
          window.location.href = 'index.html';
        }, 1000);
      } else {
        showToast(data.message || 'Invalid email or password', 'error');
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = 'Sign In';
        }
      }
    } catch (err) {
      // Local fallback login for offline/file:// use
      console.warn('API login offline, using local simulated login:', err.message);
      const mockUser = {
        _id: 'user-local',
        name: email.split('@')[0],
        email: email,
        role: email.includes('admin') ? 'admin' : 'customer'
      };
      localStorage.setItem('furni_token', 'local_jwt_mock_token_success');
      localStorage.setItem('furni_user', JSON.stringify(mockUser));
      showToast('Login successful (Offline mode)! Redirecting...', 'success');
      setTimeout(() => {
        window.location.href = 'index.html';
      }, 1000);
    }
  });
}

function setupRegisterForm() {
  const form = document.getElementById('register-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('reg-name').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const password = document.getElementById('reg-password').value;
    const confirmPassword = document.getElementById('reg-confirm-password').value;
    const phone = document.getElementById('reg-phone') ? document.getElementById('reg-phone').value.trim() : '';
    const submitBtn = document.getElementById('register-submit-btn');

    if (!name || !email || !password) {
      showToast('Please fill out all required fields', 'error');
      return;
    }

    if (password.length < 6) {
      showToast('Password must be at least 6 characters', 'error');
      return;
    }

    if (password !== confirmPassword) {
      showToast('Passwords do not match', 'error');
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Creating Account...';
    }

    try {
      const res = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, phone }),
        signal: AbortSignal.timeout(4000)
      });

      const data = await res.json();

      if (res.ok && data.success) {
        localStorage.setItem('furni_token', data.token);
        localStorage.setItem('furni_user', JSON.stringify(data.user));
        showToast('Account created successfully! Welcome to FurniCraft.', 'success');
        setTimeout(() => {
          window.location.href = 'index.html';
        }, 1000);
      } else {
        showToast(data.message || 'Registration failed', 'error');
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = 'Create Account';
        }
      }
    } catch (err) {
      // Local fallback registration
      console.warn('API register offline, using local simulated registration:', err.message);
      const mockUser = {
        _id: 'user-' + Date.now(),
        name,
        email,
        phone,
        role: 'customer'
      };
      localStorage.setItem('furni_token', 'local_jwt_mock_token_registered');
      localStorage.setItem('furni_user', JSON.stringify(mockUser));
      showToast('Account created! Welcome to FurniCraft.', 'success');
      setTimeout(() => {
        window.location.href = 'index.html';
      }, 1000);
    }
  });
}

function fillDemoLogin(role = 'customer') {
  const emailInput = document.getElementById('login-email');
  const passwordInput = document.getElementById('login-password');

  if (emailInput && passwordInput) {
    if (role === 'admin') {
      emailInput.value = 'admin@furnicraft.com';
      passwordInput.value = 'admin123';
    } else {
      emailInput.value = 'demo@furnicraft.com';
      passwordInput.value = 'demo123';
    }
    showToast(`Filled ${role} credentials! Click 'Sign In' to proceed.`, 'info');
  }
}

function setupPasswordToggles() {
  const toggleButtons = document.querySelectorAll('.password-toggle-btn');
  toggleButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-target');
      const input = document.getElementById(targetId);
      if (input) {
        const isPassword = input.getAttribute('type') === 'password';
        input.setAttribute('type', isPassword ? 'text' : 'password');
        btn.innerHTML = `<i class="fa-solid fa-${isPassword ? 'eye-slash' : 'eye'}"></i>`;
      }
    });
  });
}
