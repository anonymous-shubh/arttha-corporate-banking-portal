// ============================================
// Toast Notification System
// ============================================

import { icon } from '../utils/icons.js';

const TOAST_DURATION = 4000;

const iconMap = {
  success: { icon: 'checkCircle', color: 'var(--color-success)' },
  error:   { icon: 'xCircle',     color: 'var(--color-danger)' },
  warning: { icon: 'alertTriangle', color: 'var(--color-warning)' },
  info:    { icon: 'info',        color: 'var(--color-info)' },
};

export function showToast(title, message = '', type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const cfg = iconMap[type] || iconMap.info;

  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.innerHTML = `
    <div class="toast__icon" style="color:${cfg.color}">${icon(cfg.icon, 20)}</div>
    <div class="toast__content">
      <div class="toast__title">${title}</div>
      ${message ? `<div class="toast__message">${message}</div>` : ''}
    </div>
    <button class="toast__close">${icon('x', 14)}</button>
  `;

  container.appendChild(toast);

  // Close handler
  toast.querySelector('.toast__close').addEventListener('click', () => removeToast(toast));

  // Auto-dismiss
  setTimeout(() => removeToast(toast), TOAST_DURATION);
}

function removeToast(toast) {
  if (!toast.parentNode) return;
  toast.classList.add('is-leaving');
  setTimeout(() => toast.remove(), 300);
}