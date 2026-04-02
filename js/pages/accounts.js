// ============================================
// Accounts List View
// ============================================

import { icon } from '../utils/icons.js';
import { formatCurrency, maskAccountNumber, capitalize, getStatusBadgeClass } from '../utils/format.js';
import { getAccountsForUser } from '../api/endpoints.js';
import { setPageTitle } from '../components/topbar.js';

export async function render() {
  setPageTitle('Accounts');
  const accounts = await getAccountsForUser();

  return `
    <div class="page-header">
      <div>
        <div class="page-header__title">Accounts</div>
        <div class="page-header__subtitle">${accounts.length} account${accounts.length !== 1 ? 's' : ''}</div>
      </div>
    </div>

    <div class="grid-3">
      ${accounts.map(acc => `
        <div class="card card--hoverable" onclick="location.hash='#accounts/${acc.id}'" style="cursor:pointer">
          <div class="card__body">
            <div class="flex items-center justify-between mb-3">
              <div style="width:40px;height:40px;border-radius:10px;background:var(--color-primary-50);color:var(--color-primary);display:flex;align-items:center;justify-content:center">
                ${icon(acc.account_type === 'savings' ? 'wallet' : acc.account_type === 'escrow' ? 'shield' : 'creditCard', 20)}
              </div>
              <span class="badge ${getStatusBadgeClass(acc.status)}">${capitalize(acc.status)}</span>
            </div>
            <div style="font-size:15px;font-weight:600;margin-bottom:2px">${acc.name}</div>
            <div style="font-size:12px;color:var(--color-text-tertiary);margin-bottom:12px">
              ${maskAccountNumber(acc.accountNumber)} &middot; ${acc.currency} &middot; ${capitalize(acc.account_type)}
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
              <div>
                <div style="font-size:11px;color:var(--color-text-tertiary)">Ledger Balance</div>
                <div style="font-size:14px;font-weight:600">${formatCurrency(acc.balance, acc.currency)}</div>
              </div>
              <div>
                <div style="font-size:11px;color:var(--color-text-tertiary)">Available</div>
                <div style="font-size:14px;font-weight:600;color:var(--color-accent)">${formatCurrency(acc.available_balance, acc.currency)}</div>
              </div>
            </div>
          </div>
          <div class="card__footer">
            <div class="flex items-center justify-between">
              <span style="font-size:11px;color:var(--color-text-tertiary)">Opened ${acc.opened_date}</span>
              <span style="font-size:12px;color:var(--color-primary);font-weight:500;display:flex;align-items:center;gap:4px">
                View ${icon('chevronRight', 14)}
              </span>
            </div>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}