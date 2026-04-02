// ============================================
// Account Detail + Transaction Ledger
// ============================================

import { icon } from '../utils/icons.js';
import { formatCurrency, formatDate, maskIBAN, capitalize } from '../utils/format.js';
import { getAccountById, getTransactions } from '../api/endpoints.js';
import { setPageTitle } from '../components/topbar.js';
import { generateCSV } from '../utils/csv-parser.js';
import { showToast } from '../components/toast.js';

let currentPage = 1;
let currentFilter = 'all';
let currentSearch = '';
let accountId = null;

export async function render(params) {
  accountId = params.id;
  currentPage = 1;
  currentFilter = 'all';
  currentSearch = '';

  const account = await getAccountById(accountId);
  if (!account) return '<div class="empty-state"><div class="empty-state__title">Account not found</div></div>';

  setPageTitle(account.name);

  const container = document.createElement('div');
  container.innerHTML = `
    <div class="page-header">
      <div>
        <a href="#accounts" style="display:flex;align-items:center;gap:4px;font-size:13px;color:var(--color-text-secondary);margin-bottom:4px">
          ${icon('arrowLeft', 14)} Back to Accounts
        </a>
        <div class="page-header__title">${account.name}</div>
        <div class="page-header__subtitle">${maskIBAN(account.iban)} &middot; ${capitalize(account.account_type)} &middot; ${account.currency}</div>
      </div>
      <div class="page-header__actions">
        <button class="btn btn--secondary" id="btn-export">${icon('download', 16)} Export CSV</button>
        <a href="#payments" class="btn btn--primary">${icon('send', 16)} Make Payment</a>
      </div>
    </div>

    <!-- Balance Cards -->
    <div class="grid-3 mb-6">
      <div class="card">
        <div class="stat-card">
          <div class="stat-card__icon stat-card__icon--primary">${icon('wallet', 20)}</div>
          <div class="stat-card__label">Ledger Balance</div>
          <div class="stat-card__value">${formatCurrency(account.balance, account.currency)}</div>
        </div>
      </div>
      <div class="card">
        <div class="stat-card">
          <div class="stat-card__icon stat-card__icon--accent">${icon('dollarSign', 20)}</div>
          <div class="stat-card__label">Available Balance</div>
          <div class="stat-card__value">${formatCurrency(account.available_balance, account.currency)}</div>
        </div>
      </div>
      <div class="card">
        <div class="stat-card">
          <div class="stat-card__icon stat-card__icon--warning">${icon('clock', 20)}</div>
          <div class="stat-card__label">On Hold</div>
          <div class="stat-card__value">${formatCurrency(account.balance - account.available_balance, account.currency)}</div>
        </div>
      </div>
    </div>

    <!-- Transaction Ledger -->
    <div class="card">
      <div class="card__header">
        <span class="card__title">Transaction History</span>
      </div>

      <!-- Toolbar -->
      <div class="table-toolbar">
        <div class="table-toolbar__search">
          <span class="table-toolbar__search-icon">${icon('search', 14)}</span>
          <input type="text" placeholder="Search transactions..." id="tx-search">
        </div>
        <div class="tabs" style="border:none;margin-bottom:0">
          <button class="tab is-active" data-filter="all">All</button>
          <button class="tab" data-filter="credit">Credits</button>
          <button class="tab" data-filter="debit">Debits</button>
        </div>
      </div>

      <!-- Table -->
      <div style="overflow-x:auto">
        <table class="data-table" id="tx-table">
          <thead>
            <tr>
              <th style="width:40px"></th>
              <th>Date</th>
              <th>Description</th>
              <th>Reference</th>
              <th>Status</th>
              <th style="text-align:right">Amount</th>
              <th style="text-align:right">Balance</th>
            </tr>
          </thead>
          <tbody id="tx-body">
            <tr><td colspan="7" class="text-center p-4 text-secondary">Loading...</td></tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="pagination" id="tx-pagination"></div>
    </div>
  `;

  // Load transactions
  await loadTransactions(container);

  // Event: search
  container.querySelector('#tx-search').addEventListener('input', debounce(async (e) => {
    currentSearch = e.target.value;
    currentPage = 1;
    await loadTransactions(container);
  }, 300));

  // Event: filter tabs
  container.querySelectorAll('.tab[data-filter]').forEach(tab => {
    tab.addEventListener('click', async () => {
      container.querySelectorAll('.tab[data-filter]').forEach(t => t.classList.remove('is-active'));
      tab.classList.add('is-active');
      currentFilter = tab.dataset.filter;
      currentPage = 1;
      await loadTransactions(container);
    });
  });

  // Event: export
  container.querySelector('#btn-export').addEventListener('click', () => {
    exportTransactions();
  });

  return container;
}

async function loadTransactions(container) {
  const result = await getTransactions(accountId, {
    type: currentFilter,
    page: currentPage,
    pageSize: 10,
    search: currentSearch,
  });

  const txs = result.data;
  const total = result.total;
  const totalPages = Math.ceil(total / 10);

  const tbody = container.querySelector('#tx-body');
  if (txs.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="text-center p-6 text-secondary">No transactions found</td></tr>`;
  } else {
    tbody.innerHTML = txs.map(tx => `
      <tr>
        <td>
          <div style="width:28px;height:28px;border-radius:8px;background:${tx.type === 'credit' ? 'var(--color-success-light)' : 'var(--color-danger-light)'};color:${tx.type === 'credit' ? 'var(--color-success)' : 'var(--color-danger)'};display:flex;align-items:center;justify-content:center">
            ${icon(tx.type === 'credit' ? 'trendingUp' : 'trendingDown', 14)}
          </div>
        </td>
        <td style="white-space:nowrap">${formatDate(tx.date, 'short')}<br><span style="font-size:11px;color:var(--color-text-tertiary)">${formatDate(tx.date, 'time')}</span></td>
        <td>
          <div style="font-weight:500">${tx.narration}</div>
          ${tx.counterparty ? `<div style="font-size:11px;color:var(--color-text-tertiary)">${tx.counterparty}</div>` : ''}
        </td>
        <td style="font-size:12px;color:var(--color-text-tertiary);font-family:var(--font-mono)">${tx.reference || '-'}</td>
        <td><span class="badge badge--${tx.status === 'completed' ? 'completed' : 'pending'}">${capitalize(tx.status)}</span></td>
        <td style="text-align:right" class="${tx.type === 'credit' ? 'amount-credit' : 'amount-debit'}">
          ${tx.type === 'credit' ? '+' : ''}${formatCurrency(tx.amount, tx.currency)}
        </td>
        <td style="text-align:right;font-weight:500">${tx.running_balance ? formatCurrency(tx.running_balance, tx.currency) : '-'}</td>
      </tr>
    `).join('');
  }

  // Pagination
  const pagDiv = container.querySelector('#tx-pagination');
  pagDiv.innerHTML = `
    <div class="pagination__info">Showing ${Math.min((currentPage - 1) * 10 + 1, total)}–${Math.min(currentPage * 10, total)} of ${total}</div>
    <div class="pagination__buttons">
      <button class="pagination__btn" ${currentPage <= 1 ? 'disabled' : ''} data-page="${currentPage - 1}">${icon('chevronLeft', 14)}</button>
      ${Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
        const p = i + 1;
        return `<button class="pagination__btn ${p === currentPage ? 'is-active' : ''}" data-page="${p}">${p}</button>`;
      }).join('')}
      <button class="pagination__btn" ${currentPage >= totalPages ? 'disabled' : ''} data-page="${currentPage + 1}">${icon('chevronRight', 14)}</button>
    </div>
  `;

  pagDiv.querySelectorAll('[data-page]').forEach(btn => {
    btn.addEventListener('click', async () => {
      currentPage = parseInt(btn.dataset.page);
      await loadTransactions(container);
    });
  });
}

async function exportTransactions() {
  const result = await getTransactions(accountId, { page: 1, pageSize: 1000 });
  const rows = result.data.map(tx => ({
    Date: formatDate(tx.date, 'short'),
    Description: tx.narration,
    Reference: tx.reference || '',
    Type: tx.type,
    Amount: tx.amount,
    Currency: tx.currency,
    Status: tx.status,
  }));

  const csv = generateCSV(['Date', 'Description', 'Reference', 'Type', 'Amount', 'Currency', 'Status'], rows);
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `transactions_${accountId}_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('Exported', 'Transaction CSV downloaded', 'success');
}

function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}