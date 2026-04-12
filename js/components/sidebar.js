// ============================================
// Sidebar Navigation (Role-Aware)
// ============================================

import { Auth } from '../auth.js';
import { Store } from '../store.js';
import { icon } from '../utils/icons.js';
import { getInitials } from '../utils/dom.js';
import { getPendingApprovalsCount, getUnreadNotificationCount } from '../api/endpoints.js';

const menuConfig = {
  main: [
    { id: 'dashboard-retail',    label: 'Dashboard',        icon: 'home',       hash: 'retail/dashboard',     roles: ['retail'] },
    { id: 'dashboard-corporate', label: 'Dashboard',        icon: 'home',       hash: 'corporate/dashboard',  roles: ['corporate','admin'] },
    { id: 'accounts',            label: 'Accounts',         icon: 'creditCard', hash: 'accounts',             roles: ['retail','corporate','admin'] },
    { id: 'payments',            label: 'Payments',         icon: 'send',       hash: 'payments',             roles: ['retail','corporate','admin'] },
    { id: 'payment-bulk',        label: 'Bulk Payments',    icon: 'upload',     hash: 'payments/bulk',        roles: ['corporate','admin'] },
    { id: 'approvals',           label: 'Approvals',        icon: 'fileCheck',  hash: 'approvals',            roles: ['corporate','admin'], badgeKey: 'approvals' },
  ],
  corporate: [
    { id: 'cash-management',     label: 'Cash Management',  icon: 'barChart',   hash: 'cash-management',      roles: ['corporate','admin'] },
    { id: 'signatory',           label: 'Signatories',      icon: 'users',      hash: 'signatories',          roles: ['corporate','admin'] },
  ],
  products: [
    { id: 'products',            label: 'Products',         icon: 'package',    hash: 'products',             roles: ['retail','corporate','admin'] },
  ],
  admin: [
    { id: 'onboarding-retail',   label: 'Onboard Retail',   icon: 'user',       hash: 'onboarding/retail',    roles: ['admin'] },
    { id: 'onboarding-corporate',label: 'Onboard Business', icon: 'building',   hash: 'onboarding/corporate', roles: ['admin'] },
    { id: 'admin-audit',         label: 'Audit Logs',       icon: 'clipboard',  hash: 'admin/audit',          roles: ['admin'] },
    { id: 'admin-kyc',           label: 'KYC Management',   icon: 'shield',     hash: 'admin/kyc',            roles: ['admin'] },
  ],
  superapp: [
    { id: 'wallet',              label: 'Wallet',           icon: 'wallet',     hash: 'wallet',               roles: ['retail'] },
    { id: 'marketplace',         label: 'Marketplace',      icon: 'shoppingBag',hash: 'marketplace',          roles: ['retail'] },
  ],
  bottom: [
    { id: 'notifications',       label: 'Notifications',    icon: 'bell',       hash: 'notifications',        roles: ['retail','corporate','admin'], badgeKey: 'notifications' },
  ],
};

const sectionLabels = {
  main: 'Main',
  corporate: 'Corporate',
  products: 'Products',
  admin: 'Administration',
  superapp: 'Super App',
  bottom: '',
};

let badges = { approvals: 0, notifications: 0 };

export function renderShell() {
  const sidebar = document.getElementById('sidebar');
  if (!sidebar) return;

  const user = Auth.getCurrentUser();
  const role = user?.role || 'retail';

  // Build menu HTML
  let menuHTML = '';

  for (const [section, items] of Object.entries(menuConfig)) {
    const visibleItems = items.filter(item => item.roles.includes(role));
    if (visibleItems.length === 0) continue;

    const label = sectionLabels[section];
    if (label) {
      menuHTML += `<div class="sidebar__section-label">${label}</div>`;
    }

    for (const item of visibleItems) {
      const badgeCount = item.badgeKey ? badges[item.badgeKey] : 0;
      menuHTML += `
        <a class="sidebar__link" href="#${item.hash}" data-page="${item.id}">
          <span class="sidebar__link-icon">${icon(item.icon, 20)}</span>
          <span class="sidebar__link-text">${item.label}</span>
          ${badgeCount > 0 ? `<span class="sidebar__link-badge">${badgeCount}</span>` : ''}
        </a>
      `;
    }
  }

  sidebar.innerHTML = `
    <div class="sidebar__brand">
      <div class="sidebar__brand-logo">
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
          <rect width="32" height="32" rx="8" fill="#0d9488"/>
          <path d="M8 10h4v12H8zm6-4h4v16h-4zm6 8h4v8h-4z" fill="white" opacity="0.9"/>
        </svg>
      </div>
      <span class="sidebar__brand-text">Arttha Bank</span>
    </div>
    <nav class="sidebar__nav">${menuHTML}</nav>
    <div class="sidebar__footer">
      <div class="sidebar__user" id="sidebar-user">
        <div class="sidebar__avatar">${getInitials(user?.name)}</div>
        <div class="sidebar__user-info">
          <div class="sidebar__user-name">${user?.name || 'User'}</div>
          <div class="sidebar__user-role">${(role || '').charAt(0).toUpperCase() + (role || '').slice(1)} User</div>
        </div>
      </div>
    </div>
  `;

  // Load badge counts async
  loadBadges(user);
}

async function loadBadges(user) {
  try {
    const [approvalCount, notifCount] = await Promise.all([
      getPendingApprovalsCount(),
      getUnreadNotificationCount(user?.userId),
    ]);
    badges.approvals = approvalCount;
    badges.notifications = notifCount;

    // Update badge elements
    updateBadge('approvals', approvalCount);
    updateBadge('notifications', notifCount);

    // Update topbar notification dot
    const dot = document.querySelector('.badge-dot');
    if (dot) dot.style.display = notifCount > 0 ? 'block' : 'none';
  } catch { /* silent */ }
}

function updateBadge(key, count) {
  const links = document.querySelectorAll('.sidebar__link');
  links.forEach(link => {
    const page = link.dataset.page;
    const menuItem = Object.values(menuConfig).flat().find(m => m.id === page && m.badgeKey === key);
    if (!menuItem) return;

    let badge = link.querySelector('.sidebar__link-badge');
    if (count > 0) {
      if (!badge) {
        badge = document.createElement('span');
        badge.className = 'sidebar__link-badge';
        link.appendChild(badge);
      }
      badge.textContent = count;
    } else if (badge) {
      badge.remove();
    }
  });
}