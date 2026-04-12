// ============================================
// Admin — KYC Status Management
// ============================================

import { icon } from '../utils/icons.js';
import { formatDate, capitalize, getStatusBadgeClass } from '../utils/format.js';
import { getCustomers } from '../api/endpoints.js';
import { setPageTitle } from '../components/topbar.js';

export async function render() {
  setPageTitle('KYC Management');
  const result = await getCustomers();
  const customers = result.data;

  return `
    <div class="page-header">
      <div>
        <div class="page-header__title">KYC Management</div>
        <div class="page-header__subtitle">Monitor customer verification status</div>
      </div>
      <div class="page-header__actions">
        <a href="#onboarding/retail" class="btn btn--secondary">${icon('user', 16)} Onboard Retail</a>
        <a href="#onboarding/corporate" class="btn btn--primary">${icon('building', 16)} Onboard Business</a>
      </div>
    </div>

    <!-- Status Summary -->
    <div class="grid-4 mb-6">
      ${[
        { label: 'Total Customers', count: customers.length, icon: 'users', color: 'primary' },
        { label: 'Verified', count: customers.filter(c => c.kyc_status === 'verified').length, icon: 'checkCircle', color: 'success' },
        { label: 'Pending', count: customers.filter(c => c.kyc_status === 'pending').length, icon: 'clock', color: 'warning' },
        { label: 'Expired', count: customers.filter(c => c.kyc_status === 'expired').length, icon: 'alertCircle', color: 'danger' },
      ].map(s => `
        <div class="card"><div class="stat-card">
          <div class="stat-card__icon stat-card__icon--${s.color}">${icon(s.icon, 20)}</div>
          <div class="stat-card__label">${s.label}</div>
          <div class="stat-card__value">${s.count}</div>
        </div></div>
      `).join('')}
    </div>

    <!-- Customer List -->
    <div class="card">
      <div class="table-toolbar">
        <div class="table-toolbar__search">
          <span class="table-toolbar__search-icon">${icon('search', 14)}</span>
          <input type="text" placeholder="Search customers...">
        </div>
        <select class="form-select" style="width:auto">
          <option>All Status</option>
          <option>Verified</option>
          <option>Pending</option>
          <option>Expired</option>
        </select>
        <button class="btn btn--secondary btn--sm">${icon('download', 14)} Export</button>
      </div>

      <div style="overflow-x:auto">
        <table class="data-table">
          <thead>
            <tr>
              <th>Customer</th>
              <th>Type</th>
              <th>ID / Reg. Number</th>
              <th>KYC Status</th>
              <th>Progress</th>
              <th>Contact</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody>
            ${customers.map(c => `
              <tr>
                <td>
                  <div style="font-weight:500">${c.name}</div>
                  <div style="font-size:11px;color:var(--color-text-tertiary)">${c.id}</div>
                </td>
                <td><span class="badge badge--${c.type === 'retail' ? 'info' : 'primary'}">${capitalize(c.type)}</span></td>
                <td style="font-family:var(--font-mono);font-size:12px">${c.id_number || c.registration_number || '-'}</td>
                <td><span class="badge ${getStatusBadgeClass(c.kyc_status)}">${capitalize(c.kyc_status)}</span></td>
                <td>
                  <div style="display:flex;align-items:center;gap:8px">
                    <div class="progress" style="width:80px;height:6px">
                      <div class="progress__bar progress__bar--${c.kyc_progress === 100 ? 'success' : c.kyc_progress > 50 ? 'accent' : 'warning'}" style="width:${c.kyc_progress}%"></div>
                    </div>
                    <span style="font-size:12px;font-weight:500">${c.kyc_progress}%</span>
                  </div>
                </td>
                <td style="font-size:12px">${c.email}</td>
                <td style="font-size:12px;color:var(--color-text-tertiary)">${formatDate(c.created_at, 'short')}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}