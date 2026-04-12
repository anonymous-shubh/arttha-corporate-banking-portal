// ============================================
// Approvals Queue
// ============================================

import { Auth } from '../auth.js';
import { Store } from '../store.js';
import { icon } from '../utils/icons.js';
import { formatCurrency, formatDate, capitalize } from '../utils/format.js';
import { getApprovals, approveItem, rejectItem } from '../api/endpoints.js';
import { setPageTitle } from '../components/topbar.js';
import { showToast } from '../components/toast.js';

let currentFilter = 'all';
let approvalsList = [];

export async function render() {
  setPageTitle('Approvals');
  const user = Auth.getCurrentUser();
  const entityId = Store.get('currentEntity') || user.entities?.[0];

  const container = document.createElement('div');
  container.innerHTML = `
    <div class="page-header">
      <div>
        <div class="page-header__title">Approvals</div>
        <div class="page-header__subtitle">Review and approve pending requests</div>
      </div>
    </div>

    <div class="card">
      <!-- Filter Tabs -->
      <div style="padding:0 20px;border-bottom:1px solid var(--color-border-light)">
        <div class="tabs" style="border:none">
          <button class="tab is-active" data-status="all">All</button>
          <button class="tab" data-status="pending">Pending</button>
          <button class="tab" data-status="approved">Approved</button>
          <button class="tab" data-status="rejected">Rejected</button>
        </div>
      </div>

      <!-- Approvals List -->
      <div id="approvals-list" style="min-height:200px">
        <div class="text-center p-6 text-secondary">Loading...</div>
      </div>
    </div>
  `;

  // Load approvals
  await loadApprovals(container, entityId);

  // Filter tabs
  container.querySelectorAll('.tab[data-status]').forEach(tab => {
    tab.addEventListener('click', async () => {
      container.querySelectorAll('.tab[data-status]').forEach(t => t.classList.remove('is-active'));
      tab.classList.add('is-active');
      currentFilter = tab.dataset.status;
      await loadApprovals(container, entityId);
    });
  });

  // Approve/Reject clicks (delegation)
  container.addEventListener('click', async (e) => {
    const approveBtn = e.target.closest('[data-action="approve"]');
    const rejectBtn = e.target.closest('[data-action="reject"]');

    if (approveBtn) {
      const id = approveBtn.dataset.id;
      await approveItem(id);
      showToast('Approved', 'Request has been approved successfully', 'success');
      await loadApprovals(container, entityId);
    }

    if (rejectBtn) {
      const id = rejectBtn.dataset.id;
      await rejectItem(id);
      showToast('Rejected', 'Request has been rejected', 'warning');
      await loadApprovals(container, entityId);
    }
  });

  return container;
}

async function loadApprovals(container, entityId) {
  approvalsList = await getApprovals(entityId, currentFilter);
  const listEl = container.querySelector('#approvals-list');

  if (approvalsList.length === 0) {
    listEl.innerHTML = `
      <div class="empty-state">
        <div class="empty-state__icon">${icon('checkCircle', 48)}</div>
        <div class="empty-state__title">${currentFilter === 'all' ? 'No approval items' : `No ${currentFilter} items`}</div>
        <div class="empty-state__text">All caught up!</div>
      </div>
    `;
    return;
  }

  listEl.innerHTML = approvalsList.map(apr => `
    <div class="appr-row" style="display:flex;align-items:flex-start;gap:16px;padding:16px 20px;border-bottom:1px solid var(--color-border-light);transition:background 0.15s" onmouseover="this.style.background='var(--color-bg-secondary)'" onmouseout="this.style.background='transparent'">
      <div style="width:40px;height:40px;border-radius:10px;background:${getTypeColor(apr.type)};display:flex;align-items:center;justify-content:center;flex-shrink:0;color:${getTypeTextColor(apr.type)}">
        ${icon(getTypeIcon(apr.type), 18)}
      </div>
      <div style="flex:1;min-width:0">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;flex-wrap:wrap">
          <span style="font-size:14px;font-weight:600;min-width:0">${apr.description}</span>
          <span class="badge badge--${apr.status === 'approved' ? 'approved' : apr.status === 'rejected' ? 'rejected' : 'pending'}">${capitalize(apr.status)}</span>
        </div>
        <div style="font-size:12px;color:var(--color-text-secondary);margin-bottom:6px">
          Requested by <strong>${apr.requesterName}</strong> &middot; ${formatDate(apr.createdAt, 'relative')}
          &middot; Type: <span class="badge badge--neutral">${capitalize(apr.type)}</span>
        </div>
        <!-- Approval Chain -->
        <div style="display:flex;align-items:center;gap:8px;font-size:12px">
          ${(apr.approvalChain || []).map(step => `
            <div style="display:flex;align-items:center;gap:4px;padding:2px 8px;border-radius:12px;background:${step.status === 'approved' ? 'var(--color-success-light)' : step.status === 'rejected' ? 'var(--color-danger-light)' : 'var(--color-bg-tertiary)'}">
              ${step.status === 'approved' ? icon('check', 12) : step.status === 'rejected' ? icon('x', 12) : icon('clock', 12)}
              <span>${step.name || 'Awaiting'}</span>
            </div>
          `).join('<span style="color:var(--color-text-tertiary)">${icon("chevronRight", 12)}</span>')}
        </div>
      </div>
      <div class="appr-actions" style="text-align:right;flex-shrink:0">
        ${apr.amount ? `<div style="font-size:16px;font-weight:700;margin-bottom:8px">${formatCurrency(apr.amount, apr.currency)}</div>` : ''}
        ${apr.status === 'pending' ? `
          <div style="display:flex;gap:6px">
            <button class="btn btn--success btn--sm" data-action="approve" data-id="${apr.id}">
              ${icon('check', 14)} Approve
            </button>
            <button class="btn btn--danger btn--sm" data-action="reject" data-id="${apr.id}">
              ${icon('x', 14)} Reject
            </button>
          </div>
        ` : apr.status === 'approved' ? `
          <div style="font-size:11px;color:var(--color-success)">${icon('checkCircle', 14)} Approved</div>
        ` : `
          <div style="font-size:11px;color:var(--color-danger)">${icon('xCircle', 14)} Rejected</div>
        `}
      </div>
    </div>
  `).join('');
}

function getTypeIcon(type) {
  const map = { payment_batch: 'upload', payment: 'send', signatory: 'users' };
  return map[type] || 'fileText';
}

function getTypeColor(type) {
  const map = { payment_batch: 'var(--color-info-light)', payment: 'var(--color-accent-50)', signatory: '#f3e8ff' };
  return map[type] || 'var(--color-bg-tertiary)';
}

function getTypeTextColor(type) {
  const map = { payment_batch: 'var(--color-info)', payment: 'var(--color-accent)', signatory: '#7c3aed' };
  return map[type] || 'var(--color-text-secondary)';
}