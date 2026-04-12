// ============================================
// Top Bar Component
// ============================================

import { Auth } from '../auth.js';
import { Store } from '../store.js';
import { icon } from '../utils/icons.js';
import { getInitials } from '../utils/dom.js';

export function renderTopbar() {
  const topbar = document.getElementById('topbar');
  if (!topbar) return;

  const user = Auth.getCurrentUser();

  topbar.innerHTML = `
    <button class="topbar__toggle" id="sidebar-toggle" aria-label="Toggle sidebar">
      ${icon('menu', 20)}
    </button>
    <span class="topbar__title" id="topbar-title"></span>
    <span class="topbar__spacer"></span>
    <div class="topbar__search">
      <span class="topbar__search-icon">${icon('search', 16)}</span>
      <input type="text" class="topbar__search-input" placeholder="Search transactions, accounts..." />
    </div>
    <div class="topbar__actions">
      <button class="topbar__icon-btn" id="notif-btn" aria-label="Notifications" onclick="location.hash='#notifications'">
        ${icon('bell', 20)}
        <span class="badge-dot" style="display:none"></span>
      </button>
      <div class="dropdown">
        <button class="topbar__user-btn" id="user-menu-btn">
          <div class="topbar__user-avatar">${getInitials(user?.name)}</div>
          <span class="topbar__user-name">${user?.name || 'User'}</span>
          ${icon('chevronDown', 14)}
        </button>
        <div class="dropdown__menu" id="user-dropdown">
          <div style="padding:8px 12px;border-bottom:1px solid var(--color-border);margin-bottom:4px">
            <div style="font-size:0.8125rem;font-weight:600">${user?.name}</div>
            <div style="font-size:0.75rem;color:var(--color-text-tertiary)">${user?.email}</div>
            <span class="badge badge--primary" style="margin-top:4px">${(user?.role || '').charAt(0).toUpperCase() + (user?.role || '').slice(1)}</span>
          </div>
          <button class="dropdown__item" onclick="location.hash='#notifications'">
            ${icon('bell', 16)} Notifications
          </button>
          <button class="dropdown__item" onclick="location.hash='#settings'">
            ${icon('settings', 16)} Settings
          </button>
          <div class="dropdown__divider"></div>
          <button class="dropdown__item dropdown__item--danger" id="logout-btn">
            ${icon('logOut', 16)} Sign Out
          </button>
        </div>
      </div>
    </div>
  `;

  // Event listeners
  document.getElementById('sidebar-toggle').addEventListener('click', toggleSidebar);
  document.getElementById('user-menu-btn').addEventListener('click', toggleUserMenu);
  document.getElementById('logout-btn').addEventListener('click', () => Auth.logout());

  // Close dropdown on outside click
  document.addEventListener('click', (e) => {
    const dropdown = document.getElementById('user-dropdown');
    const btn = document.getElementById('user-menu-btn');
    if (dropdown && !btn?.contains(e.target) && !dropdown.contains(e.target)) {
      dropdown.classList.remove('is-open');
    }
  });
}

function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebar-overlay');

  if (window.innerWidth < 1024) {
    // Mobile: toggle drawer
    sidebar.classList.toggle('is-mobile-open');
    overlay.classList.toggle('is-visible');
  } else {
    // Desktop: toggle collapsed
    sidebar.classList.toggle('is-collapsed');
    Store.set('sidebarCollapsed', sidebar.classList.contains('is-collapsed'));
  }
}

function toggleUserMenu() {
  const dropdown = document.getElementById('user-dropdown');
  if (dropdown) dropdown.classList.toggle('is-open');
}

export function setPageTitle(title) {
  const el = document.getElementById('topbar-title');
  if (el) el.textContent = title;
}