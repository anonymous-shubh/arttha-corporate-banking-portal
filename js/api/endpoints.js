// ============================================
// Named API Endpoint Functions
// ============================================

import { Adapter } from './adapter.js';
import { Auth } from '../auth.js';
import { Store } from '../store.js';

// ---- Users ----
export async function getUserById(userId) {
  return Adapter.getById('users', userId);
}

export async function getUsers() {
  const result = await Adapter.query('users');
  return result.data;
}

// ---- Customers ----
export async function getCustomerById(customerId) {
  return Adapter.getById('customers', customerId);
}

export async function getCustomers(filters = {}) {
  return Adapter.query('customers', filters);
}

// ---- Entities ----
export async function getEntitiesForUser() {
  const session = Auth.getCurrentUser();
  if (!session?.entities?.length) return [];
  const result = await Adapter.query('entities'); // get all, filter client-side
  return result.data.filter(e => session.entities.includes(e.id));
}

export async function getEntityById(entityId) {
  return Adapter.getById('entities', entityId);
}

// ---- Accounts ----
export async function getAccountsForUser() {
  const session = Auth.getCurrentUser();
  if (!session) return [];

  const result = await Adapter.query('accounts');
  const accounts = result.data;

  if (session.role === 'retail') {
    return accounts.filter(a => a.customerId === session.customerId);
  }
  if (session.role === 'corporate') {
    const entityId = Store.get('currentEntity');
    if (entityId) return accounts.filter(a => a.entityId === entityId);
    return accounts.filter(a => session.entities?.includes(a.entityId));
  }
  return accounts; // admin sees all
}

export async function getAccountById(accountId) {
  return Adapter.getById('accounts', accountId);
}

export async function getAllAccounts() {
  const result = await Adapter.query('accounts');
  return result.data;
}

// ---- Transactions ----
export async function getTransactions(accountId, opts = {}) {
  const { search, type, page = 1, pageSize = 15 } = opts;
  const where = { account_id: accountId };
  if (type && type !== 'all') where.type = type;

  return Adapter.query('transactions', {
    where,
    sort: { field: 'date', direction: 'desc' },
    limit: pageSize,
    offset: (page - 1) * pageSize,
    search,
    searchFields: ['narration', 'reference', 'counterparty'],
  });
}

export async function getRecentTransactions(accountIds, limit = 5) {
  const result = await Adapter.query('transactions', {
    sort: { field: 'date', direction: 'desc' },
  });
  const filtered = result.data.filter(t => accountIds.includes(t.account_id));
  return filtered.slice(0, limit);
}

// ---- Payments & Batches ----
export async function getPaymentBatches(entityId) {
  const result = await Adapter.query('paymentBatches', {
    where: entityId ? { entityId } : undefined,
    sort: { field: 'uploaded_at', direction: 'desc' },
  });
  return result.data;
}

export async function getPaymentBatchById(batchId) {
  return Adapter.getById('paymentBatches', batchId);
}

export async function createPaymentBatch(batch) {
  return Adapter.create('paymentBatches', batch);
}

export async function getScheduledPayments() {
  const session = Auth.getCurrentUser();
  const result = await Adapter.query('scheduledPayments');
  return result.data.filter(sp => {
    if (session.role === 'retail') return sp.customerId === session.customerId;
    if (session.role === 'corporate') {
      const entityId = Store.get('currentEntity');
      return entityId ? sp.entityId === entityId : session.entities?.includes(sp.entityId);
    }
    return true;
  });
}

// ---- Approvals ----
export async function getApprovals(entityId, status) {
  const where = {};
  if (entityId) where.entityId = entityId;
  if (status && status !== 'all') where.status = status;

  const result = await Adapter.query('approvals', {
    where: Object.keys(where).length ? where : undefined,
    sort: { field: 'createdAt', direction: 'desc' },
  });
  return result.data;
}

export async function getPendingApprovalsCount() {
  const session = Auth.getCurrentUser();
  const result = await Adapter.query('approvals', {
    where: { status: 'pending' },
  });
  if (session.role === 'corporate') {
    return result.data.filter(a => session.entities?.includes(a.entityId)).length;
  }
  return result.data.length;
}

export async function approveItem(approvalId) {
  const session = Auth.getCurrentUser();
  return Adapter.update('approvals', approvalId, {
    status: 'approved',
    approvalChain: undefined, // simplified
    _approvedBy: session.name,
    _approvedAt: new Date().toISOString(),
  });
}

export async function rejectItem(approvalId) {
  return Adapter.update('approvals', approvalId, { status: 'rejected' });
}

// ---- Products ----
export async function getProducts(category) {
  const result = await Adapter.query('products', {
    where: category && category !== 'all' ? { category } : undefined,
  });
  return result.data;
}

export async function getProductByCode(code) {
  const result = await Adapter.query('products', { where: { code } });
  return result.data[0] || null;
}

// ---- Signatories ----
export async function getSignatories(entityId) {
  const result = await Adapter.query('signatories', {
    where: entityId ? { entityId } : undefined,
  });
  return result.data;
}

// ---- Beneficiaries ----
export async function getBeneficiaries(customerId) {
  const result = await Adapter.query('beneficiaries', {
    where: customerId ? { customerId } : undefined,
  });
  return result.data;
}

// ---- Notifications ----
export async function getNotifications(userId) {
  const result = await Adapter.query('notifications', {
    where: userId ? { userId } : undefined,
    sort: { field: 'createdAt', direction: 'desc' },
  });
  return result.data;
}

export async function getUnreadNotificationCount(userId) {
  const notifs = await getNotifications(userId);
  return notifs.filter(n => !n.read).length;
}

export async function markNotificationRead(notifId) {
  return Adapter.update('notifications', notifId, { read: true });
}

// ---- Audit Logs ----
export async function getAuditLogs(opts = {}) {
  return Adapter.query('auditLogs', {
    sort: { field: 'timestamp', direction: 'desc' },
    search: opts.search,
    searchFields: ['userName', 'action', 'details', 'resource'],
    limit: opts.limit,
    offset: opts.offset,
  });
}

// ---- Receivables ----
export async function getReceivables(entityId) {
  const result = await Adapter.query('receivables', {
    where: entityId ? { entityId } : undefined,
  });
  return result.data;
}

// ---- Cash Flow ----
export async function getCashFlow(entityId) {
  const data = Adapter.getData();
  return data?.cashFlow?.[entityId] || null;
}