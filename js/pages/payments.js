// ============================================
// Payments Hub
// ============================================

import { Auth } from '../auth.js';
import { icon } from '../utils/icons.js';
import { formatCurrency, capitalize } from '../utils/format.js';
import { getAccountsForUser, getBeneficiaries, getScheduledPayments } from '../api/endpoints.js';
import { setPageTitle } from '../components/topbar.js';
import { showToast } from '../components/toast.js';

export async function render() {
  setPageTitle('Payments');
  const user = Auth.getCurrentUser();
  const accounts = await getAccountsForUser();
  const beneficiaries = await getBeneficiaries(user.customerId);
  const scheduled = await getScheduledPayments();

  const container = document.createElement('div');
  container.innerHTML = `
    <div class="page-header">
      <div>
        <div class="page-header__title">Payments</div>
        <div class="page-header__subtitle">Send money, manage payments</div>
      </div>
      ${user.role === 'corporate' || user.role === 'admin' ? `
        <div class="page-header__actions">
          <a href="#payments/bulk" class="btn btn--secondary">${icon('upload', 16)} Bulk Upload</a>
        </div>
      ` : ''}
    </div>

    <!-- New Payment Form -->
    <div class="card mb-6">
      <div class="card__header">
        <span class="card__title">New Payment</span>
      </div>
      <div class="card__body">
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">From Account</label>
            <select class="form-select" id="pay-from">
              ${accounts.map(a => `<option value="${a.id}">${a.name} — ${formatCurrency(a.available_balance, a.currency)}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Transfer Type</label>
            <select class="form-select" id="pay-type">
              <option value="intra">Intra-bank Transfer</option>
              <option value="inter">Interbank Transfer</option>
              <option value="international">International Transfer</option>
            </select>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">To (Beneficiary)</label>
            <select class="form-select" id="pay-to">
              <option value="">Select beneficiary</option>
              ${beneficiaries.map(b => `<option value="${b.id}">${b.nickname || b.name} — ${b.bankName}</option>`).join('')}
              <option value="new">+ Add new beneficiary</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Amount</label>
            <div style="display:flex;gap:8px">
              <select class="form-select" style="width:80px" id="pay-currency">
                <option>USD</option><option>EUR</option><option>GBP</option><option>AED</option>
              </select>
              <input type="number" class="form-input" id="pay-amount" placeholder="0.00" step="0.01" style="flex:1">
            </div>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Reference / Purpose</label>
            <input type="text" class="form-input" id="pay-reference" placeholder="e.g., Invoice #1234">
          </div>
          <div class="form-group">
            <label class="form-label">Schedule (optional)</label>
            <input type="date" class="form-input" id="pay-schedule">
          </div>
        </div>
        <div class="form-actions">
          <button class="btn btn--secondary">Save as Draft</button>
          <button class="btn btn--primary" id="btn-submit-payment">${icon('send', 16)} Submit Payment</button>
        </div>
      </div>
    </div>

    <div class="grid-2">
      <!-- Saved Beneficiaries -->
      <div class="card">
        <div class="card__header">
          <span class="card__title">Saved Beneficiaries</span>
          <button class="btn btn--ghost btn--sm">${icon('plus', 14)} Add</button>
        </div>
        <div class="card__body" style="padding:0">
          ${beneficiaries.map(b => `
            <div style="display:flex;align-items:center;gap:12px;padding:12px 20px;border-bottom:1px solid var(--color-border-light)">
              <div style="width:36px;height:36px;border-radius:50%;background:var(--color-bg-tertiary);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:600;color:var(--color-text-secondary)">
                ${(b.name || '').split(' ').map(w => w[0]).join('').slice(0, 2)}
              </div>
              <div style="flex:1">
                <div style="font-size:13px;font-weight:500">${b.name}</div>
                <div style="font-size:11px;color:var(--color-text-tertiary)">${b.bankName} &middot; ${b.type === 'intra-bank' ? 'Same Bank' : 'Other Bank'}</div>
              </div>
              <span class="badge badge--${b.type === 'intra-bank' ? 'success' : 'info'}">${b.type === 'intra-bank' ? 'Intra' : 'Inter'}</span>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Scheduled Payments -->
      <div class="card">
        <div class="card__header">
          <span class="card__title">Scheduled Payments</span>
        </div>
        <div class="card__body" style="padding:0">
          ${scheduled.length === 0 ? `
            <div class="empty-state" style="padding:2rem">
              <div class="empty-state__text">No scheduled payments</div>
            </div>
          ` : scheduled.map(sp => `
            <div style="display:flex;align-items:center;gap:12px;padding:12px 20px;border-bottom:1px solid var(--color-border-light)">
              <div style="width:36px;height:36px;border-radius:10px;background:var(--color-info-light);color:var(--color-info);display:flex;align-items:center;justify-content:center">
                ${icon('calendar', 16)}
              </div>
              <div style="flex:1">
                <div style="font-size:13px;font-weight:500">${sp.beneficiary}</div>
                <div style="font-size:11px;color:var(--color-text-tertiary)">${capitalize(sp.frequency)} &middot; Next: ${sp.nextDate}</div>
              </div>
              <div style="text-align:right">
                <div style="font-size:13px;font-weight:600">${formatCurrency(sp.amount, sp.currency)}</div>
                <span class="badge badge--${sp.status === 'active' ? 'active' : 'neutral'}">${capitalize(sp.status)}</span>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;

  container.querySelector('#btn-submit-payment')?.addEventListener('click', () => {
    const amount = container.querySelector('#pay-amount')?.value;
    if (!amount || parseFloat(amount) <= 0) {
      showToast('Validation Error', 'Please enter a valid amount', 'error');
      return;
    }
    showToast('Payment Submitted', `Payment of ${container.querySelector('#pay-currency')?.value || 'USD'} ${parseFloat(amount).toFixed(2)} has been submitted for processing`, 'success');
  });

  return container;
}