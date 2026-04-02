// ============================================
// Notification Center
// ============================================

import { Auth } from '../auth.js';
import { icon } from '../utils/icons.js';
import { formatDate } from '../utils/format.js';
import { getNotifications, markNotificationRead } from '../api/endpoints.js';
import { setPageTitle } from '../components/topbar.js';
import { showToast } from '../components/toast.js';

let currentFilter = 'all';

export async function render() {
  setPageTitle('Notifications');
  const user = Auth.getCurrentUser();

  const container = document.createElement('div');
  await renderNotifications(container, user.userId);

  container.addEventListener('click', async (e) => {
    const tab = e.target.closest('[data-filter]');
    if (tab) {
      currentFilter = tab.dataset.filter;
      container.querySelectorAll('[data-filter]').forEach(t => t.classList.remove('is-active'));
      tab.classList.add('is-active');
      await renderNotifications(container, user.userId, true);
    }

    const markBtn = e.target.closest('[data-mark-read]');
    if (markBtn) {
      const notifId = markBtn.dataset.markRead;
      await markNotificationRead(notifId);
      showToast('Done', 'Notification marked as read', 'success');
      await renderNotifications(container, user.userId, true);
    }

    const markAllBtn = e.target.closest('#btn-mark-all-read');
    if (markAllBtn) {
      const notifications = await getNotifications(user.userId);
      const unread = notifications.filter(n => !n.read);
      for (const n of unread) {
        await markNotificationRead(n.id);
      }
      showToast('Done', `${unread.length} notifications marked as read`, 'success');
      await renderNotifications(container, user.userId, true);
    }

    const notifItem = e.target.closest('.notif-item[data-link]');
    if (notifItem && !e.target.closest('[data-mark-read]')) {
      const notifId = notifItem.dataset.id;
      const link = notifItem.dataset.link;
      await markNotificationRead(notifId);
      if (link) location.hash = link;
    }
  });

  return container;
}

async function renderNotifications(container, userId, updateOnly = false) {
  const notifications = await getNotifications(userId);

  const filtered = currentFilter === 'all'
    ? notifications
    : currentFilter === 'unread'
    ? notifications.filter(n => !n.read)
    : notifications.filter(n => n.read);

  const unreadCount = notifications.filter(n => !n.read).length;

  if (!updateOnly) {
    container.innerHTML = `
      <div class="page-header">
        <div>
          <div class="page-header__title">Notifications</div>
          <div class="page-header__subtitle">${unreadCount} unread notification${unreadCount !== 1 ? 's' : ''}</div>
        </div>
        <div class="page-header__actions">
          <button class="btn btn--secondary" id="btn-mark-all-read" ${!unreadCount ? 'disabled' : ''}>${icon('checkCircle', 16)} Mark All Read</button>
        </div>
      </div>
      <div class="tabs mb-6">
        <button class="tab ${currentFilter === 'all' ? 'is-active' : ''}" data-filter="all">All (${notifications.length})</button>
        <button class="tab ${currentFilter === 'unread' ? 'is-active' : ''}" data-filter="unread">Unread (${unreadCount})</button>
        <button class="tab ${currentFilter === 'read' ? 'is-active' : ''}" data-filter="read">Read (${notifications.length - unreadCount})</button>
      </div>
      <div class="card">
        <div id="notif-list"></div>
      </div>
    `;
  }

  const list = container.querySelector('#notif-list');
  if (!filtered.length) {
    list.innerHTML = `
      <div class="empty-state" style="padding:48px 24px">
        <div class="empty-state__icon">${icon('bell', 48)}</div>
        <div class="empty-state__title">No Notifications</div>
        <div class="empty-state__text">${currentFilter === 'unread' ? 'All caught up!' : 'No notifications to show'}</div>
      </div>
    `;
    return;
  }

  list.innerHTML = filtered.map(n => `
    <div class="notif-item ${!n.read ? 'notif-item--unread' : ''}" data-id="${n.id}" data-link="${getNotifLink(n)}" style="
      display:flex;align-items:flex-start;gap:12px;padding:16px 20px;
      border-bottom:1px solid var(--color-border);cursor:pointer;
      transition:background .15s;
      ${!n.read ? 'background:var(--color-primary-50);' : ''}
    " onmouseover="this.style.background='var(--color-bg-secondary)'" onmouseout="this.style.background='${!n.read ? 'var(--color-primary-50)' : ''}'">
      <div style="
        width:40px;height:40px;border-radius:50%;flex-shrink:0;
        display:flex;align-items:center;justify-content:center;
        background:var(--color-${getNotifColor(n.type)}-50);color:var(--color-${getNotifColor(n.type)});
      ">
        ${icon(getNotifIcon(n.type), 20)}
      </div>
      <div style="flex:1;min-width:0">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:2px">
          <span style="font-weight:${n.read ? '400' : '600'};font-size:14px">${n.title}</span>
          ${!n.read ? '<span style="width:8px;height:8px;border-radius:50%;background:var(--color-primary);flex-shrink:0"></span>' : ''}
        </div>
        <div style="font-size:13px;color:var(--color-text-secondary);margin-bottom:4px">${n.message}</div>
        <div style="font-size:11px;color:var(--color-text-tertiary)">${formatDate(n.createdAt, 'relative')}</div>
      </div>
      ${!n.read ? `
        <button class="btn btn--ghost btn--sm" data-mark-read="${n.id}" title="Mark as read" style="flex-shrink:0">
          ${icon('check', 16)}
        </button>
      ` : ''}
    </div>
  `).join('');
}

function getNotifIcon(type) {
  const map = {
    payment: 'send',
    approval: 'checkCircle',
    alert: 'alertCircle',
    kyc: 'shield',
    transfer: 'arrowRight',
    system: 'info',
  };
  return map[type] || 'bell';
}

function getNotifColor(type) {
  const map = {
    payment: 'accent',
    approval: 'success',
    alert: 'danger',
    kyc: 'warning',
    transfer: 'primary',
    system: 'primary',
  };
  return map[type] || 'primary';
}

function getNotifLink(notif) {
  if (notif.type === 'approval') return '#approvals';
  if (notif.type === 'payment' || notif.type === 'transfer') return '#payments';
  if (notif.type === 'kyc') return '#admin/kyc';
  return '';
}