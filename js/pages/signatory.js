// ============================================
// Signatory Management
// ============================================

import { Store } from '../store.js';
import { Auth } from '../auth.js';
import { icon } from '../utils/icons.js';
import { capitalize, formatDate } from '../utils/format.js';
import { getSignatories, getEntitiesForUser } from '../api/endpoints.js';
import { setPageTitle } from '../components/topbar.js';
import { showToast } from '../components/toast.js';

export async function render() {
  setPageTitle('Signatories');
  const user = Auth.getCurrentUser();
  const entityId = Store.get('currentEntity') || user.entities?.[0];
  const entities = await getEntitiesForUser();
  const signatories = await getSignatories(entityId);

  const container = document.createElement('div');
  container.innerHTML = `
    <div class="page-header">
      <div>
        <div class="page-header__title">Signatory Management</div>
        <div class="page-header__subtitle">Manage authorized signatories and approval matrix</div>
      </div>
      <div class="page-header__actions">
        ${entities.length > 1 ? `
          <select class="form-select" id="entity-select" style="width:auto;min-width:200px">
            ${entities.map(e => `<option value="${e.id}" ${e.id === entityId ? 'selected' : ''}>${e.name}</option>`).join('')}
          </select>
        ` : ''}
        <button class="btn btn--primary" id="btn-add-signatory">${icon('plus', 16)} Add Signatory</button>
      </div>
    </div>

    <!-- Signatory Cards -->
    <div class="grid-3 mb-6" id="signatory-grid">
      ${renderSignatoryCards(signatories)}
    </div>

    <!-- Approval Matrix -->
    <div class="card mb-6">
      <div class="card__header">
        <span class="card__title">Approval Matrix</span>
      </div>
      <div style="overflow-x:auto">
        <table class="data-table">
          <thead>
            <tr>
              <th>Transaction Type</th>
              <th>Amount Range</th>
              <th>Required Signatories</th>
              <th>Approval Rule</th>
            </tr>
          </thead>
          <tbody>
            ${[
              { type: 'Intra-bank Transfer', range: 'Up to AED 50,000', required: '1', rule: 'Any A or B' },
              { type: 'Intra-bank Transfer', range: 'AED 50,001 – 500,000', required: '2', rule: 'One A + One (A or B)' },
              { type: 'Intra-bank Transfer', range: 'Above AED 500,000', required: '2', rule: 'Two A signatories' },
              { type: 'Interbank Transfer', range: 'Up to AED 100,000', required: '2', rule: 'One A + One (A or B)' },
              { type: 'Interbank Transfer', range: 'Above AED 100,000', required: '2', rule: 'Two A signatories' },
              { type: 'Bulk Payment', range: 'Any amount', required: '2', rule: 'One A + One A (dual authorization)' },
              { type: 'Beneficiary Management', range: 'N/A', required: '1', rule: 'Any A signatory' },
            ].map(row => `
              <tr>
                <td style="font-weight:500">${row.type}</td>
                <td>${row.range}</td>
                <td><span class="badge badge--primary">${row.required}</span></td>
                <td style="font-size:13px">${row.rule}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>

    <!-- Add Signatory Modal -->
    <div class="modal" id="modal-signatory">
      <div class="modal__backdrop"></div>
      <div class="modal__dialog">
        <div class="modal__header">
          <div class="modal__title">Add New Signatory</div>
          <button class="modal__close" id="modal-close">${icon('x', 20)}</button>
        </div>
        <div class="modal__body">
          <div class="form-group">
            <label class="form-label">Full Name</label>
            <input type="text" class="form-input" id="sig-name" placeholder="Enter full name">
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Role</label>
              <select class="form-select" id="sig-role">
                <option value="Director">Director</option>
                <option value="CFO">CFO</option>
                <option value="Finance Manager">Finance Manager</option>
                <option value="Accountant">Accountant</option>
                <option value="Authorized Representative">Authorized Representative</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Signatory Level</label>
              <select class="form-select" id="sig-level">
                <option value="A">Class A (Full Authority)</option>
                <option value="B">Class B (Limited Authority)</option>
              </select>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Email</label>
              <input type="email" class="form-input" id="sig-email" placeholder="email@example.com">
            </div>
            <div class="form-group">
              <label class="form-label">Phone</label>
              <input type="tel" class="form-input" id="sig-phone" placeholder="+971 XX XXX XXXX">
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Transaction Limit (AED)</label>
            <input type="number" class="form-input" id="sig-limit" placeholder="e.g. 500000">
          </div>
        </div>
        <div class="modal__footer">
          <button class="btn btn--secondary" id="modal-cancel">Cancel</button>
          <button class="btn btn--primary" id="modal-save">${icon('check', 16)} Add Signatory</button>
        </div>
      </div>
    </div>
  `;

  // Event listeners
  container.addEventListener('click', (e) => {
    if (e.target.closest('#btn-add-signatory')) {
      container.querySelector('#modal-signatory').classList.add('is-active');
    }
    if (e.target.closest('#modal-close') || e.target.closest('#modal-cancel') || e.target.closest('.modal__backdrop')) {
      container.querySelector('#modal-signatory').classList.remove('is-active');
    }
    if (e.target.closest('#modal-save')) {
      const name = container.querySelector('#sig-name').value.trim();
      if (!name) {
        showToast('Error', 'Please enter signatory name', 'error');
        return;
      }
      showToast('Signatory Added', `${name} has been added as a signatory`, 'success');
      container.querySelector('#modal-signatory').classList.remove('is-active');
      container.querySelector('#sig-name').value = '';
    }
    if (e.target.closest('.btn-remove-sig')) {
      const sigName = e.target.closest('.btn-remove-sig').dataset.name;
      showToast('Signatory Removed', `${sigName} has been removed`, 'warning');
    }
    if (e.target.closest('.btn-edit-sig')) {
      const sigName = e.target.closest('.btn-edit-sig').dataset.name;
      showToast('Edit Signatory', `Editing ${sigName} — feature coming soon`, 'info');
    }
  });

  const entitySelect = container.querySelector('#entity-select');
  if (entitySelect) {
    entitySelect.addEventListener('change', () => {
      Store.set('currentEntity', entitySelect.value);
      location.hash = '#signatories';
    });
  }

  return container;
}

function renderSignatoryCards(signatories) {
  if (!signatories.length) {
    return `<div class="empty-state" style="grid-column:1/-1">
      <div class="empty-state__icon">${icon('users', 48)}</div>
      <div class="empty-state__title">No Signatories</div>
      <div class="empty-state__text">Add authorized signatories for this entity</div>
    </div>`;
  }
  return signatories.map(s => `
    <div class="card">
      <div class="card__body">
        <div class="flex items-center gap-3 mb-4">
          <div style="width:48px;height:48px;border-radius:50%;background:var(--color-primary-50);color:var(--color-primary);display:flex;align-items:center;justify-content:center;font-weight:600;font-size:16px">
            ${s.name.split(' ').map(n => n[0]).join('')}
          </div>
          <div style="flex:1">
            <div style="font-size:15px;font-weight:600">${s.name}</div>
            <div style="font-size:12px;color:var(--color-text-tertiary)">${s.role}</div>
          </div>
          <span class="badge badge--${s.role === 'primary' ? 'primary' : 'info'}">${s.role === 'primary' ? 'Class A' : 'Class B'}</span>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:12px;margin-bottom:12px">
          <div>
            <div style="color:var(--color-text-tertiary)">Status</div>
            <span class="badge badge--${s.status === 'active' ? 'success' : 'warning'}">${capitalize(s.status)}</span>
          </div>
          <div>
            <div style="color:var(--color-text-tertiary)">Limit</div>
            <div style="font-weight:500">${s.currency || 'AED'} ${(s.approval_limit || s.transactionLimit || 0).toLocaleString()}</div>
          </div>
        </div>
        <div style="font-size:12px;color:var(--color-text-tertiary);margin-bottom:4px">
          ${icon('fingerprint', 14)} ${s.email || 'No email on file'}
        </div>
        <div style="font-size:12px;color:var(--color-text-tertiary)">
          ${icon('calendar', 14)} Added ${(s.added_at || s.addedDate) ? formatDate(s.added_at || s.addedDate, 'short') : 'N/A'}
        </div>
      </div>
      <div class="card__footer">
        <div class="flex items-center justify-between">
          <button class="btn btn--secondary btn--sm btn-edit-sig" data-name="${s.name}">${icon('edit', 14)} Edit</button>
          <button class="btn btn--ghost btn--sm btn-remove-sig" data-name="${s.name}" style="color:var(--color-danger)">${icon('trash', 14)} Remove</button>
        </div>
      </div>
    </div>
  `).join('');
}