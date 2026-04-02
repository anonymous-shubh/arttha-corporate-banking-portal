// ============================================
// Formatting Utilities
// ============================================

const currencyFormatters = {};

export function formatCurrency(amount, currency = 'AED') {
  const key = currency;
  if (!currencyFormatters[key]) {
    currencyFormatters[key] = new Intl.NumberFormat('en-AE', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }
  return currencyFormatters[key].format(amount);
}

export function formatNumber(n, decimals = 0) {
  return new Intl.NumberFormat('en-AE', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(n);
}

export function formatCompact(n) {
  if (Math.abs(n) >= 1e6) return (n / 1e6).toFixed(1) + 'M';
  if (Math.abs(n) >= 1e3) return (n / 1e3).toFixed(1) + 'K';
  return n.toString();
}

export function formatDate(dateStr, style = 'short') {
  const d = new Date(dateStr);
  if (style === 'short') return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  if (style === 'long')  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });
  if (style === 'time')  return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  if (style === 'datetime') return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  if (style === 'relative') return relativeTime(d);
  return d.toLocaleDateString('en-GB');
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
  return '****' + num.slice(-4);
}

export function maskIBAN(iban) {
  if (!iban || iban.length < 8) return iban;
  return iban.slice(0, 4) + ' **** **** ' + iban.slice(-4);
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