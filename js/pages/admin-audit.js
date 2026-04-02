// ============================================
// Admin — Audit Logs
// ============================================

import { icon } from '../utils/icons.js';
import { formatDate, capitalize } from '../utils/format.js';
import { getAuditLogs } from '../api/endpoints.js';
import { setPageTitle } from '../components/topbar.js';

export async function render() {
  setPageTitle('Audit Logs');
  const result = await getAuditLogs();
  const logs = result.data;

  return `
    <div class="page-header">
      <div>
        <div class="page-header__title">Audit Logs</div>
        <div class="page-header__subtitle">Track all system activities and user actions</div>
      </div>
      <div class="page-header__actions">
        <button class="btn btn--secondary">${icon('download', 16)} Export</button>
      </div>
    </div>

    <div class="card">
      <div class="table-toolbar">
        <div class="table-toolbar__search">
          <span class="table-toolbar__search-icon">${icon('search', 14)}</span>
          <input type="text" placeholder="Search logs...">
        </div>
        <select class="form-select" style="width:auto;min-width:150px">
          <option>All Actions</option>
          <option>LOGIN</option>
          <option>APPROVE_PAYMENT</option>
          <option>CREATE_PAYMENT</option>
          <option>UPLOAD_BATCH</option>
          <option>TRANSFER</option>
          <option>KYC_REVIEW</option>
          <option>ROLE_UPDATE</option>
        </select>
      </div>

      <div style="overflow-x:auto">
        <table class="data-table">
          <thead>
            <tr>
              <th>Timestamp</th>
              <th>User</th>
              <th>Action</th>
              <th>Resource</th>
              <th>Details</th>
              <th>IP Address</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${logs.map(log => `
              <tr>
                <td style="white-space:nowrap">${formatDate(log.timestamp, 'datetime')}</td>
                <td style="font-weight:500">${log.userName}</td>
                <td><span class="badge badge--primary">${log.action}</span></td>
                <td style="font-family:var(--font-mono);font-size:12px">${log.resource}</td>
                <td style="max-width:300px">${log.details}</td>
                <td style="font-family:var(--font-mono);font-size:12px;color:var(--color-text-tertiary)">${log.ipAddress}</td>
                <td><span class="badge badge--${log.status === 'success' ? 'success' : 'danger'}">${capitalize(log.status)}</span></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <div class="pagination">
        <div class="pagination__info">Showing 1-${logs.length} of ${logs.length}</div>
      </div>
    </div>
  `;
}