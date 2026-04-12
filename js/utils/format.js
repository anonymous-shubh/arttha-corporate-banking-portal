// ============================================
// Formatting Utilities
// ============================================

const currencyFormatters = {};

// Map currency codes to their natural display locales
const CURRENCY_LOCALES = {
  USD: 'en-US',
  EUR: 'en-DE',
  GBP: 'en-GB',
  AED: 'en-AE',
  JPY: 'ja-JP',
  CAD: 'en-CA',
  AUD: 'en-AU',
  CHF: 'de-CH',
  SGD: 'en-SG',
};

function localeForCurrency(currency) {
  return CURRENCY_LOCALES[currency] || 'en-US';
}

export function formatCurrency(amount, currency = 'USD') {
  const key = currency;
  if (!currencyFormatters[key]) {
    currencyFormatters[key] = new Intl.NumberFormat(localeForCurrency(currency), {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }
  return currencyFormatters[key].format(amount);
}

export function formatNumber(n, decimals = 0) {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(n);
}

export function formatCompact(n) {
  if (Math.abs(n) >= 1e9) return (n / 1e9).toFixed(1) + 'B';
  if (Math.abs(n) >= 1e6) return (n / 1e6).toFixed(1) + 'M';
  if (Math.abs(n) >= 1e3) return (n / 1e3).toFixed(1) + 'K';
  return n.toString();
}

export function formatDate(dateStr, style = 'short') {
  const d = new Date(dateStr);
  if (style === 'short') return d.toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' });
  if (style === 'long')  return d.toLocaleDateString('en-US', { day: '2-digit', month: 'long', year: 'numeric' });
  if (style === 'time')  return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  if (style === 'datetime') return d.toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  if (style === 'relative') return relativeTime(d);
  return d.toLocaleDateString('en-US');
}

export function relativeTime(date) {
  const now = new Date();
  const diff = now - new Date(date);
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return formatDate(date, 'short');
}

export function maskAccountNumber(num) {
  if (!num || num.length < 4) return num;
  return '••••' + num.slice(-4);
}

export function maskIBAN(iban) {
  if (!iban || iban.length < 8) return iban;
  return iban.slice(0, 4) + ' •••• •••• ' + iban.slice(-4);
}

export function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export function getStatusBadgeClass(status) {
  const map = {
    active: 'badge--active',
    verified: 'badge--verified',
    completed: 'badge--completed',
    approved: 'badge--approved',
    pending: 'badge--pending',
    'pending_approval': 'badge--pending',
    'in-progress': 'badge--in-progress',
    expired: 'badge--expired',
    failed: 'badge--failed',
    rejected: 'badge--rejected',
    overdue: 'badge--danger',
    outstanding: 'badge--warning',
    processing: 'badge--info',
  };
  return map[status] || 'badge--neutral';
}

export function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).replace(/_/g, ' ');
}

/**
 * Group an array of account-like objects by currency and sum a numeric field.
 * Returns: [{ currency, total }, ...] sorted by total descending.
 * Use this instead of a naïve cross-currency sum.
 */
export function groupBalancesByCurrency(accounts, field = 'balance') {
  const map = {};
  accounts.forEach(acc => {
    const c = acc.currency || 'USD';
    map[c] = (map[c] || 0) + (acc[field] || 0);
  });
  return Object.entries(map)
    .map(([currency, total]) => ({ currency, total }))
    .sort((a, b) => b.total - a.total);
}
