// ============================================
// Retail Dashboard
// ============================================

import { Auth } from '../auth.js';
import { icon } from '../utils/icons.js';
import { formatCurrency, formatDate, getGreeting, getStatusBadgeClass, maskAccountNumber, groupBalancesByCurrency } from '../utils/format.js';
import { getAccountsForUser, getRecentTransactions, getBeneficiaries, getScheduledPayments } from '../api/endpoints.js';
import { donutChart, sparkline } from '../components/chart.js';
import { setPageTitle } from '../components/topbar.js';
import { showToast } from '../components/toast.js';

export async function render() {
  setPageTitle('Dashboard');
  const user = Auth.getCurrentUser();
  const accounts = await getAccountsForUser();
  const accountIds = accounts.map(a => a.id);
  const transactions = await getRecentTransactions(accountIds, 8);
  const beneficiaries = await getBeneficiaries(user.customerId);
  const scheduled = await getScheduledPayments();

  const balancesByCurrency = groupBalancesByCurrency(accounts, 'available_balance');
  const primaryBalance = balancesByCurrency[0] || { currency: 'USD', total: 0 };
  const totalBalance = primaryBalance.total;
  const currency = primaryBalance.currency;

  // Spending categories from transactions
  const spending = {};
  transactions.filter(t => t.type === 'debit').forEach(t => {
    const cat = t.category || 'other';
    spending[cat] = (spending[cat] || 0) + Math.abs(t.amount);
  });

  const categoryColors = {
    groceries: '#16a34a', housing: '#0b3b66', utilities: '#eab308', shopping: '#8b5cf6',
    dining: '#f97316', cash: '#64748b', telecom: '#06b6d4', transfer: '#0d9488', other: '#94a3b8'
  };

  const spendingSegments = Object.entries(spending).map(([cat, val]) => ({
    label: cat.charAt(0).toUpperCase() + cat.slice(1),
    value: Math.round(val),
    color: categoryColors[cat] || '#94a3b8',
  }));

  const container = document.createElement('div');
  container.innerHTML = `
    <!-- Welcome Banner -->
    <div class="page-header">
      <div>
        <div class="page-header__title">${getGreeting()}, ${user.name.split(' ')[0]}</div>
        <div class="page-header__subtitle">${formatDate(new Date().toISOString(), 'long')}</div>
      </div>
    </div>

    <!-- Account Cards -->
    <div class="grid-3 mb-6" id="account-cards">
      ${accounts.map(acc => `
        <div class="card card--hoverable" data-href="#accounts/${acc.id}">
          <div class="stat-card">
            <div class="flex items-center justify-between mb-3">
              <div>
                <div class="stat-card__label">${acc.name}</div>
                <div style="font-size:12px;color:var(--color-text-tertiary)">${maskAccountNumber(acc.accountNumber)} &middot; ${acc.account_type.toUpperCase()}</div>
              </div>
              ${sparkline([8000, 7500, 9000, 8500, 12000, 11500, acc.available_balance])}
            </div>
            <div class="stat-card__value">${formatCurrency(acc.available_balance, acc.currency)}</div>
            <div style="font-size:11px;color:var(--color-text-tertiary);margin-top:4px">Available balance</div>
          </div>
        </div>
      `).join('')}

      <!-- Total Balance Card -->
      <div class="card">
        <div class="stat-card">
          <div class="stat-card__icon stat-card__icon--accent">
            ${icon('wallet', 20)}
          </div>
          <div class="stat-card__label">Total Balance</div>
          <div class="stat-card__value">${formatCurrency(totalBalance, currency)}</div>
          <div class="stat-card__change stat-card__change--up">
            ${icon('trendingUp', 14)} +2.4% from last month
          </div>
        </div>
      </div>
    </div>

    <!-- Quick Actions -->
    <div class="card mb-6">
      <div class="card__header">
        <span class="card__title">Quick Actions</span>
      </div>
      <div class="card__body">
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px">
          ${[
            { label: 'Transfer', ic: 'send', href: '#payments', color: 'var(--color-primary)' },
            { label: 'Pay Bills', ic: 'receipt', href: '#payments', color: 'var(--color-accent)' },
            { label: 'QR Pay', ic: 'qrCode', href: '#wallet', color: '#8b5cf6' },
            { label: 'Scheduled', ic: 'calendar', href: '#payments', color: '#f97316' },
          ].map(a => `
            <a href="${a.href}" style="display:flex;flex-direction:column;align-items:center;gap:8px;padding:16px;border-radius:12px;text-align:center;transition:background 0.15s;cursor:pointer" onmouseover="this.style.background='var(--color-bg-tertiary)'" onmouseout="this.style.background='transparent'">
              <div style="width:44px;height:44px;border-radius:12px;background:${a.color}12;color:${a.color};display:flex;align-items:center;justify-content:center">
                ${icon(a.ic, 22)}
              </div>
              <span style="font-size:12px;font-weight:500;color:var(--color-text-primary)">${a.label}</span>
            </a>
          `).join('')}
        </div>
      </div>
    </div>

    <div class="grid-2 mb-6">
      <!-- Recent Transactions -->
      <div class="card">
        <div class="card__header">
          <span class="card__title">Recent Transactions</span>
          <a href="#accounts/${accounts[0]?.id || ''}" class="btn btn--ghost btn--sm">View All</a>
        </div>
        <div class="card__body" style="padding:0">
          ${transactions.slice(0, 6).map(tx => `
            <div style="display:flex;align-items:center;gap:12px;padding:12px 20px;border-bottom:1px solid var(--color-border-light);transition:background 0.15s;cursor:pointer" onmouseover="this.style.background='var(--color-bg-secondary)'" onmouseout="this.style.background='transparent'">
              <div style="width:36px;height:36px;border-radius:10px;background:${tx.type === 'credit' ? 'var(--color-success-light)' : 'var(--color-danger-light)'};color:${tx.type === 'credit' ? 'var(--color-success)' : 'var(--color-danger)'};display:flex;align-items:center;justify-content:center;flex-shrink:0">
                ${icon(tx.type === 'credit' ? 'trendingUp' : 'trendingDown', 16)}
              </div>
              <div style="flex:1;min-width:0">
                <div style="font-size:13px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${tx.narration}</div>
                <div style="font-size:11px;color:var(--color-text-tertiary)">${formatDate(tx.date, 'short')}</div>
              </div>
              <div style="text-align:right">
                <div style="font-size:13px;font-weight:600;color:${tx.type === 'credit' ? 'var(--color-success)' : 'var(--color-text-primary)'}">
                  ${tx.type === 'credit' ? '+' : ''}${formatCurrency(tx.amount, tx.currency)}
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Spending Insights -->
      <div class="card">
        <div class="card__header">
          <span class="card__title">Spending Insights</span>
          <span class="badge badge--neutral">This Month</span>
        </div>
        <div class="card__body">
          ${donutChart(spendingSegments)}
        </div>
      </div>
    </div>

    <!-- Quick Transfer & Scheduled -->
    <div class="grid-2">
      <!-- Quick Transfer -->
      <div class="card">
        <div class="card__header">
          <span class="card__title">Quick Transfer</span>
        </div>
        <div class="card__body">
          <div class="form-group">
            <label class="form-label">To</label>
            <select class="form-select" id="transfer-to">
              <option value="">Select beneficiary</option>
              ${beneficiaries.map(b => `<option value="${b.id}">${b.nickname || b.name} (${b.bankName})</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Amount (${currency})</label>
            <input type="number" class="form-input" id="transfer-amount" placeholder="0.00" step="0.01">
          </div>
          <div class="form-group">
            <label class="form-label">Note (optional)</label>
            <input type="text" class="form-input" id="transfer-note" placeholder="What's this for?">
          </div>
          <button class="btn btn--primary btn--block" id="btn-quick-transfer">
            ${icon('send', 16)} Send Money
          </button>
        </div>
      </div>

      <!-- Upcoming Scheduled -->
      <div class="card">
        <div class="card__header">
          <span class="card__title">Upcoming Payments</span>
          <a href="#payments" class="btn btn--ghost btn--sm">Manage</a>
        </div>
        <div class="card__body" style="padding:0">
          ${scheduled.length === 0 ? `
            <div class="empty-state" style="padding:2rem">
              <div class="text-sm text-secondary">No scheduled payments</div>
            </div>
          ` : scheduled.map(sp => `
            <div style="display:flex;align-items:center;gap:12px;padding:12px 20px;border-bottom:1px solid var(--color-border-light)">
              <div style="width:36px;height:36px;border-radius:10px;background:var(--color-info-light);color:var(--color-info);display:flex;align-items:center;justify-content:center;flex-shrink:0">
                ${icon('calendar', 16)}
              </div>
              <div style="flex:1">
                <div style="font-size:13px;font-weight:500">${sp.beneficiary}</div>
                <div style="font-size:11px;color:var(--color-text-tertiary)">${sp.frequency} &middot; ${formatDate(sp.nextDate, 'short')}</div>
              </div>
              <div style="font-size:13px;font-weight:600">${formatCurrency(sp.amount, sp.currency)}</div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;

  // Event: Account card navigation
  container.addEventListener('click', (e) => {
    const card = e.target.closest('[data-href]');
    if (card) window.location.hash = card.dataset.href;

    if (e.target.closest('#btn-quick-transfer')) {
      showToast('Transfer Initiated', 'Your payment is being processed', 'success');
    }
  });

  return container;
}