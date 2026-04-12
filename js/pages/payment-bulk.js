// ============================================
// Bulk Payment Upload
// ============================================

import { icon } from '../utils/icons.js';
import { formatCurrency } from '../utils/format.js';
import { parseCSV } from '../utils/csv-parser.js';
import { setPageTitle } from '../components/topbar.js';
import { showToast } from '../components/toast.js';
import { Adapter } from '../api/adapter.js';
import { Auth } from '../auth.js';
import { Store } from '../store.js';

let parsedData = null;

export async function render() {
  setPageTitle('Bulk Payments');

  const container = document.createElement('div');
  container.innerHTML = `
    <div class="page-header">
      <div>
        <a href="#payments" style="display:flex;align-items:center;gap:4px;font-size:13px;color:var(--color-text-secondary);margin-bottom:4px">
          ${icon('arrowLeft', 14)} Back to Payments
        </a>
        <div class="page-header__title">Bulk Payment Upload</div>
        <div class="page-header__subtitle">Upload a CSV file to process multiple payments at once</div>
      </div>
      <div class="page-header__actions">
        <button class="btn btn--secondary" id="btn-download-template">${icon('download', 16)} Download Template</button>
      </div>
    </div>

    <!-- Upload Zone -->
    <div class="card mb-6" id="upload-card">
      <div class="card__body">
        <div class="upload-zone" id="upload-zone">
          <div class="upload-zone__icon">${icon('upload', 40)}</div>
          <div class="upload-zone__text">Drag & drop your CSV file here, or click to browse</div>
          <div class="upload-zone__hint">Supports .csv files up to 5MB</div>
          <input type="file" accept=".csv" id="file-input" style="display:none">
        </div>
      </div>
    </div>

    <!-- Preview (hidden initially) -->
    <div class="card mb-6 hidden" id="preview-card">
      <div class="card__header">
        <span class="card__title">Payment Preview</span>
        <div style="display:flex;gap:8px;align-items:center">
          <span id="preview-summary" class="text-sm text-secondary"></span>
          <button class="btn btn--ghost btn--sm" id="btn-clear">${icon('x', 14)} Clear</button>
        </div>
      </div>
      <div style="overflow-x:auto">
        <table class="data-table" id="preview-table">
          <thead id="preview-thead"></thead>
          <tbody id="preview-tbody"></tbody>
        </table>
      </div>
      ${renderErrors()}
      <div class="card__footer">
        <div class="flex items-center justify-between">
          <div id="preview-totals" class="text-sm font-semibold"></div>
          <div class="flex gap-3">
            <button class="btn btn--secondary" id="btn-cancel">Cancel</button>
            <button class="btn btn--primary" id="btn-submit-batch">${icon('check', 16)} Submit for Approval</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Errors (hidden initially) -->
    <div class="card hidden" id="errors-card">
      <div class="card__header">
        <span class="card__title" style="color:var(--color-danger)">${icon('alertCircle', 16)} Validation Errors</span>
      </div>
      <div class="card__body" id="errors-body"></div>
    </div>
  `;

  // Upload zone events
  const zone = container.querySelector('#upload-zone');
  const fileInput = container.querySelector('#file-input');

  zone.addEventListener('click', () => fileInput.click());
  zone.addEventListener('dragover', (e) => { e.preventDefault(); zone.classList.add('is-dragover'); });
  zone.addEventListener('dragleave', () => zone.classList.remove('is-dragover'));
  zone.addEventListener('drop', (e) => {
    e.preventDefault();
    zone.classList.remove('is-dragover');
    handleFile(e.dataTransfer.files[0], container);
  });
  fileInput.addEventListener('change', (e) => handleFile(e.target.files[0], container));

  // Download template
  container.querySelector('#btn-download-template').addEventListener('click', downloadTemplate);

  // Clear
  container.querySelector('#btn-clear')?.addEventListener('click', () => {
    parsedData = null;
    container.querySelector('#upload-card').classList.remove('hidden');
    container.querySelector('#preview-card').classList.add('hidden');
    container.querySelector('#errors-card').classList.add('hidden');
  });

  // Cancel
  container.querySelector('#btn-cancel')?.addEventListener('click', () => {
    window.location.hash = '#payments';
  });

  // Submit
  container.querySelector('#btn-submit-batch')?.addEventListener('click', () => submitBatch(container));

  return container;
}

function renderErrors() {
  return '';
}

function handleFile(file, container) {
  if (!file || !file.name.endsWith('.csv')) {
    showToast('Invalid File', 'Please upload a CSV file', 'error');
    return;
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    parsedData = parseCSV(e.target.result);
    showPreview(container);
  };
  reader.readAsText(file);
}

function showPreview(container) {
  if (!parsedData || parsedData.rows.length === 0) {
    showToast('Empty File', 'The CSV file contains no data rows', 'error');
    return;
  }

  container.querySelector('#upload-card').classList.add('hidden');
  container.querySelector('#preview-card').classList.remove('hidden');

  // Headers
  const thead = container.querySelector('#preview-thead');
  thead.innerHTML = `<tr><th>#</th>${parsedData.headers.map(h => `<th>${h}</th>`).join('')}<th>Status</th></tr>`;

  // Rows
  const tbody = container.querySelector('#preview-tbody');
  tbody.innerHTML = parsedData.rows.map((row, i) => {
    const isValid = validateRow(row);
    return `<tr>
      <td>${i + 1}</td>
      ${parsedData.headers.map(h => `<td>${row[h] || '-'}</td>`).join('')}
      <td><span class="badge ${isValid ? 'badge--success' : 'badge--danger'}">${isValid ? 'Valid' : 'Error'}</span></td>
    </tr>`;
  }).join('');

  // Summary
  const totalAmount = parsedData.rows.reduce((sum, row) => {
    const amt = parseFloat(row.amount || row.Amount || 0);
    return sum + (isNaN(amt) ? 0 : amt);
  }, 0);

  container.querySelector('#preview-summary').textContent =
    `${parsedData.rows.length} records`;
  container.querySelector('#preview-totals').textContent =
    `Total: ${formatCurrency(totalAmount, 'AED')} — ${parsedData.rows.length} payment${parsedData.rows.length !== 1 ? 's' : ''}`;

  // Errors
  if (parsedData.errors.length > 0) {
    container.querySelector('#errors-card').classList.remove('hidden');
    container.querySelector('#errors-body').innerHTML = parsedData.errors.map(e =>
      `<div style="padding:6px 0;font-size:13px;color:var(--color-danger)">Row ${e.row}: ${e.message}</div>`
    ).join('');
  }
}

function validateRow(row) {
  const amt = parseFloat(row.amount || row.Amount || 0);
  const acc = row.account || row.Account || row.account_number || '';
  return !isNaN(amt) && amt > 0 && acc.length > 0;
}

async function submitBatch(container) {
  if (!parsedData || parsedData.rows.length === 0) return;

  const user = Auth.getCurrentUser();
  const entityId = Store.get('currentEntity') || user.entities?.[0];

  const totalAmount = parsedData.rows.reduce((sum, row) => {
    const amt = parseFloat(row.amount || row.Amount || 0);
    return sum + (isNaN(amt) ? 0 : amt);
  }, 0);

  const batchId = 'PB-' + String(Date.now()).slice(-3);

  await Adapter.create('paymentBatches', {
    id: batchId,
    entityId: entityId,
    corporate_id: user.customerId,
    name: `Batch Upload ${new Date().toLocaleDateString()}`,
    file_name: 'upload.csv',
    uploaded_by: user.userId,
    uploaded_by_name: user.name,
    uploaded_at: new Date().toISOString(),
    total_amount: totalAmount,
    currency: 'AED',
    total_records: parsedData.rows.length,
    valid_records: parsedData.rows.length,
    invalid_records: 0,
    status: 'pending_approval',
    items: parsedData.rows,
    approvals: [{ by: null, name: null, role: 'primary', status: 'pending', timestamp: null }],
  });

  await Adapter.create('approvals', {
    id: 'APR-' + String(Date.now()).slice(-3),
    entityId: entityId,
    type: 'payment_batch',
    referenceId: batchId,
    requester: user.userId,
    requesterName: user.name,
    amount: totalAmount,
    currency: 'AED',
    description: `Bulk Payment - ${parsedData.rows.length} records (${formatCurrency(totalAmount, 'AED')})`,
    status: 'pending',
    createdAt: new Date().toISOString(),
    approvalChain: [{ signatory: null, name: null, status: 'pending', timestamp: null }],
  });

  showToast('Batch Submitted', `${parsedData.rows.length} payments submitted for approval`, 'success');
  window.location.hash = '#approvals';
}

function downloadTemplate() {
  const csv = 'employee_id,name,account,amount,narration\nE-001,John Doe,1234567890,5000.00,March Salary\nE-002,Jane Smith,0987654321,6000.00,March Salary';
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'bulk_payment_template.csv';
  a.click();
  URL.revokeObjectURL(url);
  showToast('Downloaded', 'CSV template downloaded', 'info');
}