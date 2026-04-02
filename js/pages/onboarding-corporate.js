// ============================================
// Corporate Customer Onboarding Wizard
// ============================================

import { icon } from '../utils/icons.js';
import { setPageTitle } from '../components/topbar.js';
import { showToast } from '../components/toast.js';

let currentStep = 0;
const steps = ['Business Info', 'Directors', 'Documents', 'Account Needs', 'Signatories', 'Review', 'Complete'];

export async function render() {
  setPageTitle('Onboard Business Customer');
  currentStep = 0;

  const container = document.createElement('div');
  renderWizard(container);

  container.addEventListener('click', (e) => {
    if (e.target.closest('#btn-next')) { if (currentStep < steps.length - 1) { currentStep++; renderWizard(container); } }
    if (e.target.closest('#btn-prev')) { if (currentStep > 0) { currentStep--; renderWizard(container); } }
    if (e.target.closest('#btn-submit-corp')) { currentStep = 6; renderWizard(container); showToast('Business Onboarded', 'Corporate account application submitted', 'success'); }
  });

  return container;
}

function renderWizard(container) {
  container.innerHTML = `
    <div class="page-header">
      <div>
        <a href="#admin/kyc" style="display:flex;align-items:center;gap:4px;font-size:13px;color:var(--color-text-secondary);margin-bottom:4px">${icon('arrowLeft', 14)} Back</a>
        <div class="page-header__title">New Business Customer</div>
      </div>
    </div>
    <div class="stepper mb-6">
      ${steps.map((s, i) => `
        ${i > 0 ? `<div class="stepper__line ${i <= currentStep ? 'is-completed' : ''}"></div>` : ''}
        <div class="stepper__step ${i === currentStep ? 'is-active' : i < currentStep ? 'is-completed' : ''}">
          <div class="stepper__circle">${i < currentStep ? icon('check', 16) : i + 1}</div>
          <div class="stepper__label">${s}</div>
        </div>
      `).join('')}
    </div>
    <div class="card">
      <div class="card__body">${getStep(currentStep)}</div>
      ${currentStep < 6 ? `<div class="card__footer"><div class="flex items-center justify-between">
        <button class="btn btn--secondary ${currentStep === 0 ? 'is-disabled' : ''}" id="btn-prev" ${currentStep === 0 ? 'disabled' : ''}>${icon('arrowLeft', 16)} Previous</button>
        ${currentStep === 5 ? `<button class="btn btn--primary" id="btn-submit-corp">${icon('check', 16)} Submit Application</button>` : `<button class="btn btn--primary" id="btn-next">Next ${icon('arrowRight', 16)}</button>`}
      </div></div>` : ''}
    </div>
  `;
}

function getStep(step) {
  switch (step) {
    case 0: return `
      <h3 class="mb-4">Business Information</h3>
      <div class="form-row"><div class="form-group"><label class="form-label">Company Name</label><input class="form-input" placeholder="Legal company name"></div><div class="form-group"><label class="form-label">Trade Name</label><input class="form-input" placeholder="Trading as"></div></div>
      <div class="form-row"><div class="form-group"><label class="form-label">Registration Number</label><input class="form-input" placeholder="CR number"></div><div class="form-group"><label class="form-label">Date of Incorporation</label><input type="date" class="form-input"></div></div>
      <div class="form-row"><div class="form-group"><label class="form-label">Company Type</label><select class="form-select"><option>LLC</option><option>Free Zone Entity</option><option>Sole Proprietorship</option><option>Partnership</option></select></div><div class="form-group"><label class="form-label">Industry</label><select class="form-select"><option>Agriculture</option><option>Aquaculture</option><option>Trading</option><option>Technology</option><option>Manufacturing</option><option>Services</option></select></div></div>`;

    case 1: return `
      <h3 class="mb-4">Directors & Shareholders</h3>
      <div class="card mb-4" style="background:var(--color-bg-secondary)"><div class="card__body">
        <div class="flex items-center justify-between mb-3"><strong class="text-sm">Director 1</strong><span class="badge badge--primary">Primary</span></div>
        <div class="form-row"><div class="form-group"><label class="form-label">Full Name</label><input class="form-input" placeholder="Full name"></div><div class="form-group"><label class="form-label">ID Number</label><input class="form-input" placeholder="ID number"></div></div>
        <div class="form-row"><div class="form-group"><label class="form-label">Nationality</label><select class="form-select"><option>UAE</option><option>Other</option></select></div><div class="form-group"><label class="form-label">Ownership %</label><input type="number" class="form-input" placeholder="e.g. 50" max="100"></div></div>
      </div></div>
      <button class="btn btn--secondary btn--sm">${icon('plus', 14)} Add Another Director</button>`;

    case 2: return `
      <h3 class="mb-4">KYC Documents</h3>
      <div style="display:grid;gap:16px">
        ${['Certificate of Incorporation', 'Memorandum of Association', 'Board Resolution', 'Trade License'].map(doc => `
          <div class="flex items-center gap-4 p-3 rounded-lg" style="background:var(--color-bg-secondary)">
            <div class="upload-zone" style="padding:1rem;flex:1;margin:0"><div class="upload-zone__text" style="font-size:12px">${icon('upload', 16)} Upload ${doc}</div></div>
            <span class="badge badge--neutral">Required</span>
          </div>
        `).join('')}
      </div>`;

    case 3: return `
      <h3 class="mb-4">Account Requirements</h3>
      <div class="form-group"><label class="form-label">Products Needed</label>
        <div style="display:flex;flex-direction:column;gap:8px;margin-top:8px">
          ${[
            { name: 'Business Current Account', code: 'PRD-BIZ-CC' },
            { name: 'Business Savings Account', code: 'PRD-BIZ-SAV' },
            { name: 'Agro Escrow Account', code: 'PRD-AGRO-ESCROW' },
            { name: 'Trade Finance', code: 'PRD-TF' },
          ].map((p, i) => `
            <label class="form-checkbox"><input type="checkbox" ${i === 0 ? 'checked' : ''}> ${p.name}</label>
          `).join('')}
        </div>
      </div>
      <div class="form-row mt-4"><div class="form-group"><label class="form-label">Primary Currency</label><select class="form-select"><option>AED</option><option>USD</option><option>EUR</option></select></div><div class="form-group"><label class="form-label">Expected Monthly Turnover</label><select class="form-select"><option>Below AED 100,000</option><option>AED 100,000 - 500,000</option><option>AED 500,000 - 1,000,000</option><option>Above AED 1,000,000</option></select></div></div>`;

    case 4: return `
      <h3 class="mb-4">Signatory Setup</h3>
      <div class="card mb-4" style="background:var(--color-bg-secondary)"><div class="card__body">
        <div class="form-row"><div class="form-group"><label class="form-label">Signatory Name</label><input class="form-input" placeholder="Full name"></div><div class="form-group"><label class="form-label">Email</label><input type="email" class="form-input" placeholder="email@company.com"></div></div>
        <div class="form-row"><div class="form-group"><label class="form-label">Role</label><select class="form-select"><option>Primary Signatory</option><option>Secondary Signatory</option><option>Maker</option><option>Checker</option></select></div><div class="form-group"><label class="form-label">Approval Limit (AED)</label><input type="number" class="form-input" placeholder="500000"></div></div>
      </div></div>
      <button class="btn btn--secondary btn--sm">${icon('plus', 14)} Add Signatory</button>
      <div class="mt-6"><h4 class="mb-3">Approval Matrix</h4>
        <table class="data-table"><thead><tr><th>Payment Range</th><th>Required Signatories</th></tr></thead><tbody>
          <tr><td>Up to AED 10,000</td><td>1 signatory (any)</td></tr>
          <tr><td>AED 10,001 - 100,000</td><td>2 signatories</td></tr>
          <tr><td>Above AED 100,000</td><td>Primary + 1 secondary</td></tr>
        </tbody></table>
      </div>`;

    case 5: return `
      <h3 class="mb-4">Review Application</h3>
      <div style="display:grid;gap:12px">
        ${[
          { label: 'Company Name', value: 'New Business (Demo)' },
          { label: 'Type', value: 'LLC' },
          { label: 'Industry', value: 'Agriculture' },
          { label: 'Documents', value: '4 files uploaded' },
          { label: 'Products', value: 'Business Current, Agro Escrow' },
          { label: 'Signatories', value: '1 configured' },
        ].map(r => `<div class="flex items-center justify-between" style="padding:8px 0;border-bottom:1px solid var(--color-border-light)"><span class="text-sm text-secondary">${r.label}</span><span class="text-sm font-medium">${r.value}</span></div>`).join('')}
      </div>
      <label class="form-checkbox mt-6"><input type="checkbox" checked> I confirm all information is accurate</label>`;

    case 6: return `
      <div class="text-center" style="padding:3rem">
        <div style="width:64px;height:64px;border-radius:50%;background:var(--color-success-light);color:var(--color-success);display:flex;align-items:center;justify-content:center;margin:0 auto 1.5rem">${icon('checkCircle', 32)}</div>
        <h2 style="margin-bottom:0.5rem">Application Under Review</h2>
        <p class="text-secondary mb-6">The corporate account application has been submitted. Our compliance team will review the KYC documents.</p>
        <div class="progress mb-2" style="max-width:300px;margin:0 auto"><div class="progress__bar progress__bar--accent" style="width:65%"></div></div>
        <div class="text-xs text-tertiary mb-6">KYC Progress: 65%</div>
        <div class="flex justify-center gap-3"><a href="#admin/kyc" class="btn btn--secondary">View KYC Status</a><a href="#corporate/dashboard" class="btn btn--primary">Go to Dashboard</a></div>
      </div>`;

    default: return '';
  }
}