// ============================================
// Login Page
// ============================================

import { Auth } from '../auth.js';
import { Adapter } from '../api/adapter.js';
import { icon } from '../utils/icons.js';
import { showToast } from '../components/toast.js';

let selectedRole = 'retail';

export async function render() {
  await Adapter.init();
  const users = Adapter.getData().users;

  return `
    <div class="login-page">
      <div class="login-brand">
        <div class="login-brand__content">
          <div class="login-brand__logo">Arttha</div>
          <div class="login-brand__logo-sub">Digital Bank</div>
          <div class="login-brand__tagline">
            Modern banking for individuals and enterprises. Secure, intelligent, and built for the way you work.
          </div>
          <div class="login-brand__features">
            <div class="login-brand__feature">
              ${icon('shield', 18)} Bank-grade security & compliance
            </div>
            <div class="login-brand__feature">
              ${icon('fingerprint', 18)} Biometric authentication
            </div>
            <div class="login-brand__feature">
              ${icon('globe', 18)} Multi-currency & global payments
            </div>
            <div class="login-brand__feature">
              ${icon('building', 18)} Retail & Corporate banking
            </div>
          </div>
        </div>
      </div>

      <div class="login-form-panel">
        <div class="login-form-panel__header">
          <div class="login-form-panel__title">Welcome Back</div>
          <div class="login-form-panel__subtitle">Sign in to your Arttha Digital Bank account</div>
        </div>

        <!-- Biometric Login -->
        <button class="biometric-btn" id="btn-biometric">
          <span class="biometric-icon">${icon('fingerprint', 24)}</span>
          <span class="biometric-pulse"></span>
          <span id="bio-text">Sign in with Biometrics</span>
        </button>

        <div class="login-divider">or sign in with password</div>

        <!-- Password Form -->
        <div class="login-password-form is-visible" id="password-form">
          <div class="form-group">
            <label class="form-label">Email or Username</label>
            <input type="email" class="form-input" id="login-email" placeholder="Enter your email" value="sarah.m@example.com">
          </div>
          <div class="form-group">
            <label class="form-label">Password</label>
            <input type="password" class="form-input" id="login-password" placeholder="Enter your password" value="demo1234">
          </div>
          <div class="flex items-center justify-between mb-4">
            <label class="form-checkbox">
              <input type="checkbox" checked> Remember this device
            </label>
            <a href="#" class="text-sm text-accent" style="color:var(--color-accent)">Forgot password?</a>
          </div>
          <button class="btn btn--primary btn--block btn--lg" id="btn-password-login">Sign In</button>
        </div>

        <!-- OTP Form (hidden initially) -->
        <div class="login-password-form" id="otp-form">
          <div class="text-center mb-4">
            <div class="text-sm text-secondary">We've sent a 6-digit code to your device</div>
          </div>
          <div class="otp-group" id="otp-group">
            <input type="text" class="otp-input" maxlength="1" data-idx="0" value="1">
            <input type="text" class="otp-input" maxlength="1" data-idx="1" value="2">
            <input type="text" class="otp-input" maxlength="1" data-idx="2" value="3">
            <input type="text" class="otp-input" maxlength="1" data-idx="3" value="4">
            <input type="text" class="otp-input" maxlength="1" data-idx="4" value="5">
            <input type="text" class="otp-input" maxlength="1" data-idx="5" value="6">
          </div>
          <button class="btn btn--primary btn--block btn--lg mt-4" id="btn-verify-otp">Verify & Sign In</button>
          <div class="text-center mt-3">
            <button class="btn btn--ghost text-sm" id="btn-resend-otp">Resend Code</button>
          </div>
        </div>

        <!-- Role Selector (Demo) -->
        <div class="login-role-selector">
          <div class="login-role-selector__title">Demo — Quick Login As</div>
          <div class="login-role-cards">
            <div class="login-role-card is-selected" data-role="retail" data-user="USR-001">
              <div class="login-role-card__icon">${icon('user', 20)}</div>
              <div class="login-role-card__label">Retail</div>
              <div class="login-role-card__desc">Sarah</div>
            </div>
            <div class="login-role-card" data-role="corporate" data-user="USR-002">
              <div class="login-role-card__icon">${icon('building', 20)}</div>
              <div class="login-role-card__label">Corporate</div>
              <div class="login-role-card__desc">James</div>
            </div>
            <div class="login-role-card" data-role="admin" data-user="USR-003">
              <div class="login-role-card__icon">${icon('shield', 20)}</div>
              <div class="login-role-card__label">Admin</div>
              <div class="login-role-card__desc">Elena</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

// Attach events after render
document.addEventListener('click', (e) => {
  // Biometric login
  if (e.target.closest('#btn-biometric')) {
    handleBiometricLogin();
    return;
  }

  // Password login
  if (e.target.closest('#btn-password-login')) {
    handlePasswordLogin();
    return;
  }

  // OTP verify
  if (e.target.closest('#btn-verify-otp')) {
    handleOTPVerify();
    return;
  }

  // Role card click
  const roleCard = e.target.closest('.login-role-card');
  if (roleCard) {
    handleRoleSelect(roleCard);
    return;
  }
});

// OTP input auto-advance
document.addEventListener('input', (e) => {
  if (e.target.classList.contains('otp-input')) {
    const idx = parseInt(e.target.dataset.idx);
    if (e.target.value && idx < 5) {
      const next = document.querySelector(`.otp-input[data-idx="${idx + 1}"]`);
      if (next) next.focus();
    }
  }
});

function handleRoleSelect(card) {
  document.querySelectorAll('.login-role-card').forEach(c => c.classList.remove('is-selected'));
  card.classList.add('is-selected');
  selectedRole = card.dataset.role;

  // Update email field
  const users = Adapter.getData().users;
  const user = users.find(u => u.id === card.dataset.user);
  const emailInput = document.getElementById('login-email');
  if (emailInput && user) emailInput.value = user.email;
}

async function handleBiometricLogin() {
  const btn = document.getElementById('btn-biometric');
  const bioText = document.getElementById('bio-text');
  if (!btn) return;

  // Scanning animation
  btn.classList.add('is-scanning');
  bioText.textContent = 'Scanning...';

  await delay(1500);

  // Success
  btn.classList.remove('is-scanning');
  btn.classList.add('is-success');
  bioText.textContent = 'Authenticated!';

  await delay(500);

  loginAs(selectedRole);
}

function handlePasswordLogin() {
  // Show OTP form
  const passForm = document.getElementById('password-form');
  const otpForm = document.getElementById('otp-form');
  if (passForm) passForm.classList.remove('is-visible');
  if (otpForm) otpForm.classList.add('is-visible');
}

function handleOTPVerify() {
  loginAs(selectedRole);
}

function loginAs(role) {
  const users = Adapter.getData().users;
  const roleMap = { retail: 'USR-001', corporate: 'USR-002', admin: 'USR-003' };
  const user = users.find(u => u.id === roleMap[role]);

  if (user) {
    Auth.login(user);
    showToast('Welcome back!', `Signed in as ${user.name}`, 'success');
    const r = user.role === 'retail' ? '#retail/dashboard' : user.role === 'admin' ? '#admin/audit' : '#corporate/dashboard';
    window.location.hash = r;
  }
}

function delay(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }