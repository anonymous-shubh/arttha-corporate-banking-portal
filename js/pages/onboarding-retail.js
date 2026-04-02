// ============================================
// Retail Customer Onboarding Wizard
// ============================================

import { icon } from '../utils/icons.js';
import { setPageTitle } from '../components/topbar.js';
import { showToast } from '../components/toast.js';

let currentStep = 0;
const steps = ['Personal Info', 'KYC Documents', 'Contact Details', 'Account Type', 'Review', 'Complete'];

export async function render() {
  setPageTitle('Onboard Retail Customer');

  const container = document.createElement('div');
  renderWizard(container);

  container.addEventListener('click', (e) => {
    if (e.target.closest('#btn-next')) {
      if (currentStep < steps.length - 1) { currentStep++; renderWizard(container); }
    }
    if (e.target.closest('#btn-prev')) {
      if (currentStep > 0) { currentStep--; renderWizard(container); }
    }
    if (e.target.closest('#btn-submit-onboard')) {
      currentStep = 5;
      renderWizard(container);
      showToast('Customer Onboarded', 'Retail account created successfully', 'success');
    }
  });

  return container;
}

function renderWizard(container) {
  container.innerHTML = `
    <div class="page-header">
      <div>
        <a href="#admin/kyc" style="display:flex;align-items:center;gap:4px;font-size:13px;color:var(--color-text-secondary);margin-bottom:4px">
          ${icon('arrowLeft', 14)} Back
        </a>
        <div class="page-header__title">New Retail Customer</div>
      </div>
    </div>

    <!-- Stepper -->
    <div class="stepper mb-6">
      ${steps.map((s, i) => `
        ${i > 0 ? `<div class="stepper__line ${i <= currentStep ? 'is-completed' : ''}"></div>` : ''}
        <div class="stepper__step ${i === currentStep ? 'is-active' : i < currentStep ? 'is-completed' : ''}">
          <div class="stepper__circle">${i < currentStep ? icon('check', 16) : i + 1}</div>
          <div class="stepper__label">${s}</div>
        </div>
      `).join('')}
    </div>

    <!-- Step Content -->
    <div class="card">
      <div class="card__body">
        ${getStepContent(currentStep)}
      </div>
      ${currentStep < 5 ? `
        <div class="card__footer">
          <div class="flex items-center justify-between">
            <button class="btn btn--secondary ${currentStep === 0 ? 'is-disabled' : ''}" id="btn-prev" ${currentStep === 0 ? 'disabled' : ''}>
              ${icon('arrowLeft', 16)} Previous
            </button>
            ${currentStep === 4 ? `
              <button class="btn btn--primary" id="btn-submit-onboard">${icon('check', 16)} Submit Application</button>
            ` : `
              <button class="btn btn--primary" id="btn-next">Next ${icon('arrowRight', 16)}</button>
            `}
          </div>
        </div>
      ` : ''}
    </div>
  `;
}

function getStepContent(step) {
  switch (step) {
    case 0: return `
      <h3 class="mb-4">Personal Information</h3>
      <div class="form-row">
        <div class="form-group"><label class="form-label">First Name</label><input class="form-input" placeholder="Enter first name"></div>
        <div class="form-group"><label class="form-label">Last Name</label><input class="form-input" placeholder="Enter last name"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label class="form-label">Date of Birth</label><input type="date" class="form-input"></div>
        <div class="form-group"><label class="form-label">Nationality</label>
          <select class="form-select"><option>UAE</option><option>Saudi Arabia</option><option>India</option><option>Pakistan</option><option>Other</option></select>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group"><label class="form-label">ID Type</label>
          <select class="form-select"><option>Emirates ID</option><option>Passport</option><option>National ID</option></select>
        </div>
        <div class="form-group"><label class="form-label">ID Number</label><input class="form-input" placeholder="Enter ID number"></div>
      </div>`;

    case 1: return `
      <h3 class="mb-4">KYC Document Upload</h3>
      <div class="grid-2 mb-4">
        <div>
          <label class="form-label mb-2">ID Front Side</label>
          <div class="upload-zone" style="padding:2rem">
            <div class="upload-zone__icon">${icon('upload', 24)}</div>
            <div class="upload-zone__text">Upload front of ID</div>
            <div class="upload-zone__hint">JPG, PNG up to 5MB</div>
          </div>
        </div>
        <div>
          <label class="form-label mb-2">ID Back Side</label>
          <div class="upload-zone" style="padding:2rem">
            <div class="upload-zone__icon">${icon('upload', 24)}</div>
            <div class="upload-zone__text">Upload back of ID</div>
            <div class="upload-zone__hint">JPG, PNG up to 5MB</div>
          </div>
        </div>
      </div>
      <div>
        <label class="form-label mb-2">Selfie / Live Photo</label>
        <div class="upload-zone" style="padding:2rem">
          <div class="upload-zone__icon">${icon('user', 24)}</div>
          <div class="upload-zone__text">Take a selfie or upload photo</div>
          <div class="upload-zone__hint">Clear, well-lit face photo required</div>
        </div>
      </div>`;

    case 2: return `
      <h3 class="mb-4">Contact Details</h3>
      <div class="form-row">
        <div class="form-group"><label class="form-label">Email Address</label><input type="email" class="form-input" placeholder="email@example.com"></div>
        <div class="form-group"><label class="form-label">Mobile Number</label><input type="tel" class="form-input" placeholder="+971 50 123 4567"></div>
      </div>
      <div class="form-group"><label class="form-label">Residential Address</label><textarea class="form-textarea" rows="3" placeholder="Enter full address"></textarea></div>
      <div class="form-row">
        <div class="form-group"><label class="form-label">City</label><input class="form-input" placeholder="City"></div>
        <div class="form-group"><label class="form-label">Emirates</label>
          <select class="form-select"><option>Abu Dhabi</option><option>Dubai</option><option>Sharjah</option><option>Ajman</option><option>Fujairah</option><option>RAK</option><option>UAQ</option></select>
        </div>
      </div>`;

    case 3: return `
      <h3 class="mb-4">Select Account Type</h3>
      <div class="grid-2">
        ${[
          { name: 'KAF Al-Wafra Savings', desc: 'Mudarabah-based savings with profit sharing', rate: '4.25% p.a.', icon: 'wallet' },
          { name: 'KAF Daily Current', desc: 'Everyday current account for daily needs', rate: 'No profit', icon: 'creditCard' },
        ].map((p, i) => `
          <div class="card card--hoverable ${i === 0 ? 'border' : ''}" style="border:2px solid ${i === 0 ? 'var(--color-primary)' : 'var(--color-border)'};cursor:pointer">
            <div class="card__body">
              <div class="flex items-center gap-3 mb-3">
                <div style="width:40px;height:40px;border-radius:10px;background:var(--color-accent-50);color:var(--color-accent);display:flex;align-items:center;justify-content:center">${icon(p.icon, 20)}</div>
                <div>
                  <div style="font-weight:600">${p.name}</div>
                  <span class="badge badge--shariah">${icon('check', 10)} Shariah</span>
                </div>
              </div>
              <div class="text-sm text-secondary mb-2">${p.desc}</div>
              ${p.rate !== 'No profit' ? `<div class="text-sm font-semibold text-accent">${p.rate} indicative</div>` : `<div class="text-sm text-tertiary">${p.rate}</div>`}
            </div>
          </div>
        `).join('')}
      </div>`;

    case 4: return `
      <h3 class="mb-4">Review Application</h3>
      <div style="display:grid;gap:16px">
        ${[
          { label: 'Full Name', value: 'New Customer (Demo)' },
          { label: 'ID Type', value: 'Emirates ID' },
          { label: 'Documents', value: '3 files uploaded' },
          { label: 'Account Type', value: 'KAF Al-Wafra Savings' },
          { label: 'Currency', value: 'AED' },
        ].map(r => `
          <div class="flex items-center justify-between" style="padding:8px 0;border-bottom:1px solid var(--color-border-light)">
            <span class="text-sm text-secondary">${r.label}</span>
            <span class="text-sm font-medium">${r.value}</span>
          </div>
        `).join('')}
      </div>
      <label class="form-checkbox mt-6">
        <input type="checkbox" checked> I confirm that all information is accurate and agree to the Terms & Conditions
      </label>`;

    case 5: return `
      <div class="text-center" style="padding:3rem">
        <div style="width:64px;height:64px;border-radius:50%;background:var(--color-success-light);color:var(--color-success);display:flex;align-items:center;justify-content:center;margin:0 auto 1.5rem">
          ${icon('checkCircle', 32)}
        </div>
        <h2 style="margin-bottom:0.5rem">Application Submitted!</h2>
        <p class="text-secondary mb-6">The customer account is being created. KYC verification is in progress.</p>
        <div class="card" style="max-width:300px;margin:0 auto">
          <div class="card__body text-center">
            <div class="text-xs text-tertiary">Generated Account Number</div>
            <div style="font-size:1.25rem;font-weight:700;letter-spacing:0.05em;margin-top:4px">1001 2001 0000 5</div>
          </div>
        </div>
        <div class="flex justify-center gap-3 mt-6">
          <a href="#admin/kyc" class="btn btn--secondary">View KYC Status</a>
          <a href="#onboarding/retail" class="btn btn--primary" onclick="location.reload()">Onboard Another</a>
        </div>
      </div>`;

    default: return '';
  }
}