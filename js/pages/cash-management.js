// ============================================
// Cash Management
// ============================================

import { Store } from '../store.js';
import { Auth } from '../auth.js';
import { icon } from '../utils/icons.js';
import { formatCurrency, formatDate, capitalize } from '../utils/format.js';
import { getReceivables, getCashFlow, getAccountsForUser } from '../api/endpoints.js';
import { barChart, horizontalStackedBar } from '../components/chart.js';
import { setPageTitle } from '../components/topbar.js';

export async function render() {
  setPageTitle('Cash Management');
  const user = Auth.getCurrentUser();
  const entityId = Store.get('currentEntity') || user.entities?.[0];

  const accounts = await getAccountsForUser();
  const receivables = await getReceivables(entityId);
  const cashFlow = await getCashFlow(entityId);

  const totalCash = accounts.reduce((s, a) => s + a.available_balance, 0);
  const totalReceivables = receivables.reduce((s, r) => s + r.amount, 0);

  const aging = { current: 0, '30days': 0, '60days': 0, '90plus': 0 };
  receivables.forEach(r => { aging[r.agingBucket] = (aging[r.agingBucket] || 0) + r.amount; });

  return `
    <div class="page-header">
      <div>
        <div class="page-header__title">Cash Management</div>
        <div class="page-header__subtitle">Liquidity, receivables, and cash flow overview</div>
      </div>
    </div>

    <!-- Summary Cards -->
    <div class="grid-3 mb-6">
      <div class="card"><div class="stat-card">
        <div class="stat-card__icon stat-card__icon--primary">${icon('wallet', 20)}</div>
        <div class="stat-card__label">Total Cash Position</div>
        <div class="stat-card__value">${formatCurrency(totalCash, 'AED')}</div>
        <div class="stat-card__change stat-card__change--up">${icon('trendingUp', 14)} Across ${accounts.length} accounts</div>
      </div></div>
      <div class="card"><div class="stat-card">
        <div class="stat-card__icon stat-card__icon--warning">${icon('clock', 20)}</div>
        <div class="stat-card__label">Outstanding Receivables</div>
        <div class="stat-card__value">${formatCurrency(totalReceivables, 'AED')}</div>
        <div class="stat-card__change">${receivables.length} invoices</div>
      </div></div>
      <div class="card"><div class="stat-card">
        <div class="stat-card__icon stat-card__icon--danger">${icon('alertCircle', 20)}</div>
        <div class="stat-card__label">Overdue (60+ days)</div>
        <div class="stat-card__value">${formatCurrency(aging['60days'] + aging['90plus'], 'AED')}</div>
        <div class="stat-card__change stat-card__change--down">${icon('trendingDown', 14)} Needs attention</div>
      </div></div>
    </div>

    <div class="grid-2 mb-6">
      <!-- Cash Flow -->
      <div class="card">
        <div class="card__header"><span class="card__title">Cash Flow (6 Months)</span></div>
        <div class="card__body">
          ${cashFlow ? barChart(cashFlow.months, [
            { label: 'Inflows', data: cashFlow.inflows, color: 'var(--color-success)' },
            { label: 'Outflows', data: cashFlow.outflows, color: 'var(--color-danger)' },
          ], 200) : '<div class="text-secondary">No data</div>'}
        </div>
      </div>

      <!-- AR Aging -->
      <div class="card">
        <div class="card__header"><span class="card__title">Receivables Aging Analysis</span></div>
        <div class="card__body">
          ${horizontalStackedBar([
            { label: 'Current', value: aging.current, color: 'var(--color-success)' },
            { label: '30 Days', value: aging['30days'], color: 'var(--color-warning)' },
            { label: '60 Days', value: aging['60days'], color: '#f97316' },
            { label: '90+ Days', value: aging['90plus'], color: 'var(--color-danger)' },
          ], 32)}
        </div>
      </div>
    </div>

    <!-- Receivables Table -->
    <div class="card">
      <div class="card__header">
        <span class="card__title">Outstanding Receivables</span>
        <button class="btn btn--secondary btn--sm">${icon('download', 14)} Export</button>
      </div>
      <div style="overflow-x:auto">
        <table class="data-table">
          <thead><tr><th>Customer</th><th>Invoice</th><th>Issue Date</th><th>Due Date</th><th>Aging</th><th>Status</th><th style="text-align:right">Amount</th></tr></thead>
          <tbody>
            ${receivables.map(r => `
              <tr>
                <td style="font-weight:500">${r.customer}</td>
                <td style="font-family:var(--font-mono);font-size:12px">${r.invoiceNumber}</td>
                <td>${formatDate(r.issueDate, 'short')}</td>
                <td>${formatDate(r.dueDate, 'short')}</td>
                <td><span class="badge badge--${r.agingBucket === 'current' ? 'success' : r.agingBucket === '30days' ? 'warning' : 'danger'}">${capitalize(r.agingBucket).replace('days', ' Days').replace('plus', '+')}</span></td>
                <td><span class="badge badge--${r.status === 'outstanding' ? 'warning' : 'danger'}">${capitalize(r.status)}</span></td>
                <td style="text-align:right;font-weight:600">${formatCurrency(r.amount, r.currency)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}