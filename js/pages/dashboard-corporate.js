// ============================================
// Corporate Dashboard
// ============================================

import { Auth } from '../auth.js';
import { Store } from '../store.js';
import { icon } from '../utils/icons.js';
import { formatCurrency, formatDate, formatCompact, getGreeting, capitalize, groupBalancesByCurrency } from '../utils/format.js';
import * as API from '../api/endpoints.js';
import { barChart, horizontalStackedBar } from '../components/chart.js';
import { setPageTitle } from '../components/topbar.js';

export async function render() {
  setPageTitle('Corporate Dashboard');
  const user = Auth.getCurrentUser();

  // Load entities
  const entities = await API.getEntitiesForUser();
  const currentEntity = Store.get('currentEntity') || entities[0]?.id;
  Store.set('currentEntity', currentEntity);

  const accounts = await API.getAccountsForUser();
  const approvals = await API.getApprovals(currentEntity, 'pending');
  const batches = await API.getPaymentBatches(currentEntity);
  const scheduled = await API.getScheduledPayments();
  const receivables = await API.getReceivables(currentEntity);
  const cashFlow = await API.getCashFlow(currentEntity);

  // Aggregates — grouped by currency to avoid cross-currency arithmetic errors
  const balancesByCurrency = groupBalancesByCurrency(accounts, 'balance');
  const availableByCurrency = groupBalancesByCurrency(accounts, 'available_balance');
  // For the stat cards, show primary currency (largest balance) or first if only one
  const primaryBalance = balancesByCurrency[0] || { currency: 'USD', total: 0 };
  const primaryAvailable = availableByCurrency[0] || { currency: 'USD', total: 0 };

  // AR aging
  const agingBuckets = { current: 0, '30days': 0, '60days': 0, '90plus': 0 };
  receivables.forEach(r => { agingBuckets[r.agingBucket] = (agingBuckets[r.agingBucket] || 0) + r.amount; });

  const container = document.createElement('div');
  container.innerHTML = `
    <!-- Header with Entity Selector -->
    <div class="page-header">
      <div>
        <div class="page-header__title">${getGreeting()}, ${user.name.split(' ')[0]}</div>
        <div class="page-header__subtitle">Corporate Banking Dashboard</div>
      </div>
      <div class="page-header__actions">
        <select class="form-select" id="entity-selector" style="width:auto;min-width:220px">
          ${entities.map(e => `<option value="${e.id}" ${e.id === currentEntity ? 'selected' : ''}>${e.name}</option>`).join('')}
        </select>
      </div>
    </div>

    <!-- Cash Position Summary -->
    <div class="grid-4 mb-6">
      <div class="card">
        <div class="stat-card">
          <div class="stat-card__icon stat-card__icon--primary">${icon('wallet', 20)}</div>
          <div class="stat-card__label">Total Balance</div>
          <div class="stat-card__value">${formatCurrency(primaryBalance.total, primaryBalance.currency)}</div>
          ${balancesByCurrency.length > 1 ? `<div class="stat-card__change text-tertiary" style="font-size:11px">+${balancesByCurrency.length - 1} other ${balancesByCurrency.length - 1 > 1 ? 'currencies' : 'currency'}</div>` : ''}
        </div>
      </div>
      <div class="card">
        <div class="stat-card">
          <div class="stat-card__icon stat-card__icon--accent">${icon('dollarSign', 20)}</div>
          <div class="stat-card__label">Available</div>
          <div class="stat-card__value">${formatCurrency(primaryAvailable.total, primaryAvailable.currency)}</div>
        </div>
      </div>
      <div class="card">
        <div class="stat-card">
          <div class="stat-card__icon stat-card__icon--warning">${icon('clock', 20)}</div>
          <div class="stat-card__label">Pending Approvals</div>
          <div class="stat-card__value">${approvals.length}</div>
          ${approvals.length > 0 ? '<div class="stat-card__change" style="color:var(--color-warning)">Requires action</div>' : ''}
        </div>
      </div>
      <div class="card">
        <div class="stat-card">
          <div class="stat-card__icon stat-card__icon--info">${icon('receipt', 20)}</div>
          <div class="stat-card__label">Outstanding Receivables</div>
          <div class="stat-card__value">${formatCurrency(receivables.filter(r => r.currency === 'USD').reduce((s, r) => s + r.amount, 0), 'USD')}</div>
        </div>
      </div>
    </div>

    <div class="grid-2 mb-6">
      <!-- Accounts Overview -->
      <div class="card">
        <div class="card__header">
          <span class="card__title">Accounts Overview</span>
          <a href="#accounts" class="btn btn--ghost btn--sm">View All</a>
        </div>
        <div class="card__body" style="padding:0">
          <table class="data-table">
            <thead>
              <tr>
                <th>Account</th>
                <th>Type</th>
                <th style="text-align:right">Balance</th>
                <th style="text-align:right">Available</th>
              </tr>
            </thead>
            <tbody>
              ${accounts.map(acc => `
                <tr style="cursor:pointer" onclick="location.hash='#accounts/${acc.id}'">
                  <td>
                    <div style="font-weight:500">${acc.name}</div>
                    <div style="font-size:11px;color:var(--color-text-tertiary)">${acc.currency}</div>
                  </td>
                  <td><span class="badge badge--neutral">${capitalize(acc.account_type)}</span></td>
                  <td style="text-align:right;font-weight:500">${formatCurrency(acc.balance, acc.currency)}</td>
                  <td style="text-align:right">${formatCurrency(acc.available_balance, acc.currency)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Approvals Queue -->
      <div class="card">
        <div class="card__header">
          <span class="card__title">Pending Approvals</span>
          <a href="#approvals" class="btn btn--ghost btn--sm">View All ${approvals.length > 0 ? `(${approvals.length})` : ''}</a>
        </div>
        <div class="card__body" style="padding:0">
          ${approvals.length === 0 ? `
            <div class="empty-state" style="padding:2rem">
              <div style="color:var(--color-success)">${icon('checkCircle', 32)}</div>
              <div class="empty-state__title" style="font-size:14px">All caught up!</div>
              <div class="empty-state__text">No pending approvals</div>
            </div>
          ` : approvals.slice(0, 4).map(apr => `
            <div style="display:flex;align-items:center;gap:12px;padding:12px 20px;border-bottom:1px solid var(--color-border-light);cursor:pointer;transition:background 0.15s" onmouseover="this.style.background='var(--color-bg-secondary)'" onmouseout="this.style.background='transparent'" onclick="location.hash='#approvals'">
              <div style="width:36px;height:36px;border-radius:10px;background:var(--color-warning-light);color:#92400e;display:flex;align-items:center;justify-content:center;flex-shrink:0">
                ${icon(apr.type === 'payment_batch' ? 'upload' : apr.type === 'signatory' ? 'users' : 'send', 16)}
              </div>
              <div style="flex:1;min-width:0">
                <div style="font-size:13px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${apr.description}</div>
                <div style="font-size:11px;color:var(--color-text-tertiary)">By ${apr.requesterName} &middot; ${formatDate(apr.createdAt, 'relative')}</div>
              </div>
              ${apr.amount ? `<div style="font-size:13px;font-weight:600">${formatCurrency(apr.amount, apr.currency)}</div>` : ''}
            </div>
          `).join('')}
        </div>
      </div>
    </div>

    <div class="grid-2 mb-6">
      <!-- Cash Flow Chart -->
      <div class="card">
        <div class="card__header">
          <span class="card__title">Cash Flow (6 Months)</span>
        </div>
        <div class="card__body">
          ${cashFlow ? barChart(
            cashFlow.months,
            [
              { label: 'Inflows', data: cashFlow.inflows, color: 'var(--color-success)' },
              { label: 'Outflows', data: cashFlow.outflows, color: 'var(--color-danger)' },
            ],
            180
          ) : '<div class="text-sm text-secondary">No cash flow data available</div>'}
        </div>
      </div>

      <!-- AR Aging -->
      <div class="card">
        <div class="card__header">
          <span class="card__title">Receivables Aging</span>
          <a href="#cash-management" class="btn btn--ghost btn--sm">Details</a>
        </div>
        <div class="card__body">
          ${horizontalStackedBar([
            { label: 'Current', value: agingBuckets.current, color: 'var(--color-success)' },
            { label: '30 Days', value: agingBuckets['30days'], color: 'var(--color-warning)' },
            { label: '60 Days', value: agingBuckets['60days'], color: '#f97316' },
            { label: '90+ Days', value: agingBuckets['90plus'], color: 'var(--color-danger)' },
          ])}

          <div class="mt-6">
            <div class="text-sm font-semibold mb-3">Top Outstanding</div>
            ${receivables.slice(0, 3).map(r => `
              <div style="display:flex;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--color-border-light)">
                <div>
                  <div style="font-size:13px;font-weight:500">${r.customer}</div>
                  <div style="font-size:11px;color:var(--color-text-tertiary)">${r.invoiceNumber} &middot; Due ${formatDate(r.dueDate, 'short')}</div>
                </div>
                <span style="font-size:13px;font-weight:600">${formatCurrency(r.amount, r.currency)}</span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>

    <!-- Quick Actions & Batch Status -->
    <div class="grid-2">
      <!-- Quick Actions -->
      <div class="card">
        <div class="card__header">
          <span class="card__title">Quick Actions</span>
        </div>
        <div class="card__body">
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px">
            ${[
              { label: 'Transfer', ic: 'send', href: '#payments', color: 'var(--color-primary)' },
              { label: 'Bulk Pay', ic: 'upload', href: '#payments/bulk', color: 'var(--color-accent)' },
              { label: 'Signatories', ic: 'users', href: '#signatories', color: '#8b5cf6' },
              { label: 'Statements', ic: 'fileText', href: '#accounts', color: '#f97316' },
            ].map(a => `
              <a href="${a.href}" style="display:flex;flex-direction:column;align-items:center;gap:6px;padding:14px 8px;border-radius:12px;text-align:center;transition:background 0.15s;cursor:pointer" onmouseover="this.style.background='var(--color-bg-tertiary)'" onmouseout="this.style.background='transparent'">
                <div style="width:40px;height:40px;border-radius:10px;background:${a.color}12;color:${a.color};display:flex;align-items:center;justify-content:center">
                  ${icon(a.ic, 20)}
                </div>
                <span style="font-size:11px;font-weight:500;color:var(--color-text-primary)">${a.label}</span>
              </a>
            `).join('')}
          </div>
        </div>
      </div>

      <!-- Recent Batches -->
      <div class="card">
        <div class="card__header">
          <span class="card__title">Recent Batch Uploads</span>
          <a href="#payments/bulk" class="btn btn--ghost btn--sm">Upload New</a>
        </div>
        <div class="card__body" style="padding:0">
          ${batches.length === 0 ? `
            <div class="empty-state" style="padding:2rem">
              <div class="empty-state__text">No batch uploads yet</div>
            </div>
          ` : batches.slice(0, 3).map(b => `
            <div style="display:flex;align-items:center;gap:12px;padding:12px 20px;border-bottom:1px solid var(--color-border-light)">
              <div style="width:36px;height:36px;border-radius:10px;background:var(--color-bg-tertiary);display:flex;align-items:center;justify-content:center;flex-shrink:0;color:var(--color-text-secondary)">
                ${icon('fileText', 16)}
              </div>
              <div style="flex:1">
                <div style="font-size:13px;font-weight:500">${b.name}</div>
                <div style="font-size:11px;color:var(--color-text-tertiary)">${b.total_records} records &middot; ${formatDate(b.uploaded_at, 'short')}</div>
              </div>
              <div>
                <span class="badge ${b.status === 'completed' ? 'badge--completed' : 'badge--pending'}">${capitalize(b.status)}</span>
              </div>
              <div style="font-size:13px;font-weight:600">${formatCurrency(b.total_amount, b.currency)}</div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;

  // Entity selector change
  container.querySelector('#entity-selector')?.addEventListener('change', (e) => {
    Store.set('currentEntity', e.target.value);
    // Re-render dashboard
    window.location.hash = '#corporate/dashboard';
  });

  return container;
}