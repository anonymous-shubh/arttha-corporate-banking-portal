// ============================================
// Products Catalog
// ============================================

import { icon } from '../utils/icons.js';
import { getProducts } from '../api/endpoints.js';
import { setPageTitle } from '../components/topbar.js';
import { capitalize } from '../utils/format.js';
import { showToast } from '../components/toast.js';

const CATEGORIES = [
  { key: 'all',      label: 'All Products',    icon: 'package'    },
  { key: 'deposits', label: 'Deposits',         icon: 'wallet'     },
  { key: 'business', label: 'Business Banking', icon: 'building'   },
  { key: 'credit',   label: 'Credit',           icon: 'creditCard' },
  { key: 'treasury', label: 'Treasury',         icon: 'landmark'   },
  { key: 'trade',    label: 'Trade Finance',    icon: 'globe'      },
];

// Map category key → accent color CSS var or hex
const CATEGORY_COLOR = {
  deposits: 'var(--color-accent)',
  business: 'var(--color-primary)',
  credit:   '#8b5cf6',
  treasury: '#0ea5e9',
  trade:    '#f97316',
};

const CATEGORY_ICON = {
  deposits: 'wallet',
  business: 'building',
  credit:   'creditCard',
  treasury: 'landmark',
  trade:    'globe',
};

let currentCategory = 'all';

export async function render() {
  setPageTitle('Products & Services');

  const container = document.createElement('div');
  await renderProducts(container);

  container.addEventListener('click', (e) => {
    const tab = e.target.closest('[data-cat]');
    if (tab) {
      currentCategory = tab.dataset.cat;
      container.querySelectorAll('[data-cat]').forEach(t => t.classList.remove('is-active'));
      tab.classList.add('is-active');
      renderProducts(container, true);
    }

    const applyBtn = e.target.closest('[data-apply]');
    if (applyBtn) {
      const name = applyBtn.dataset.apply;
      showApplyModal(container, name);
    }
  });

  return container;
}

async function renderProducts(container, updateOnly = false) {
  const products = await getProducts(currentCategory === 'all' ? null : currentCategory);

  if (!updateOnly) {
    container.innerHTML = `
      <div class="page-header">
        <div>
          <div class="page-header__title">Products & Services</div>
          <div class="page-header__subtitle">Banking solutions designed for individuals and growing enterprises</div>
        </div>
      </div>

      <!-- Hero Stats Bar -->
      <div class="grid-4 mb-6">
        ${[
          { label: 'Products Available', value: '8', icon: 'package', color: 'var(--color-primary)' },
          { label: 'Max Savings APY', value: '4.85%', icon: 'trendingUp', color: 'var(--color-success)' },
          { label: 'Currencies Supported', value: '30+', icon: 'globe', color: 'var(--color-accent)' },
          { label: 'Countries Serviced', value: '120+', icon: 'map', color: '#8b5cf6' },
        ].map(s => `
          <div class="card">
            <div class="stat-card">
              <div class="stat-card__icon" style="background:${s.color}12;color:${s.color}">${icon(s.icon, 20)}</div>
              <div class="stat-card__label">${s.label}</div>
              <div class="stat-card__value" style="font-size:22px">${s.value}</div>
            </div>
          </div>
        `).join('')}
      </div>

      <!-- Category Tabs -->
      <div class="tabs mb-6">
        ${CATEGORIES.map(cat => `
          <button class="tab ${cat.key === currentCategory ? 'is-active' : ''}" data-cat="${cat.key}">
            ${icon(cat.icon, 14)} ${cat.label}
          </button>
        `).join('')}
      </div>

      <div class="grid-3" id="products-grid"></div>

      <!-- CTA Banner -->
      <div class="card mt-6" style="background:linear-gradient(135deg, var(--color-primary) 0%, #0d4d8a 100%);border:none;color:#fff">
        <div class="card__body" style="padding:32px;display:flex;align-items:center;gap:32px;flex-wrap:wrap">
          <div style="flex:1;min-width:220px">
            <div style="font-size:20px;font-weight:700;margin-bottom:6px">Not sure which product fits your needs?</div>
            <div style="font-size:14px;opacity:0.85">Speak with a dedicated Arttha relationship manager — no obligation, no sales pitch.</div>
          </div>
          <div style="display:flex;gap:12px;flex-wrap:wrap">
            <button class="btn" style="background:#fff;color:var(--color-primary);font-weight:600">${icon('phone', 16)} Schedule a Call</button>
            <button class="btn" style="background:rgba(255,255,255,0.15);color:#fff;border:1px solid rgba(255,255,255,0.3)">${icon('messageSquare', 16)} Chat Now</button>
          </div>
        </div>
      </div>
    `;
  }

  const grid = container.querySelector('#products-grid');
  if (!grid) return;

  if (products.length === 0) {
    grid.innerHTML = `
      <div style="grid-column:1/-1" class="empty-state">
        <div>${icon('package', 36)}</div>
        <div class="empty-state__title">No products in this category</div>
        <div class="empty-state__text">Check back soon as we expand our offerings.</div>
      </div>`;
    return;
  }

  grid.innerHTML = products.map(p => productCard(p)).join('');
}

function productCard(p) {
  const color = CATEGORY_COLOR[p.category] || 'var(--color-primary)';
  const catIcon = CATEGORY_ICON[p.category] || 'package';
  const isHighlighted = p.profit_rate && parseFloat(p.profit_rate) > 4;

  return `
    <div class="card card--hoverable" style="display:flex;flex-direction:column;${isHighlighted ? 'border-top:3px solid var(--color-success)' : ''}">
      ${isHighlighted ? `
        <div style="position:absolute;top:-1px;right:16px;background:var(--color-success);color:#fff;font-size:10px;font-weight:700;padding:2px 10px;border-radius:0 0 6px 6px;letter-spacing:0.05em">
          TOP RATE
        </div>
      ` : ''}
      <div class="card__body" style="flex:1">
        <!-- Header -->
        <div style="display:flex;align-items:flex-start;gap:12px;margin-bottom:16px">
          <div style="width:48px;height:48px;border-radius:12px;background:${color}12;color:${color};display:flex;align-items:center;justify-content:center;flex-shrink:0">
            ${icon(catIcon, 22)}
          </div>
          <div style="flex:1">
            <div style="font-size:15px;font-weight:700;line-height:1.3;margin-bottom:4px">${p.name}</div>
            <span class="badge badge--neutral" style="font-size:10px;text-transform:uppercase;letter-spacing:0.04em">${capitalize(p.category)}</span>
          </div>
        </div>

        <!-- Description -->
        <p class="text-sm text-secondary mb-4" style="line-height:1.55">${p.description}</p>

        <!-- Rate Banner (if applicable) -->
        ${p.profit_rate ? `
          <div style="display:flex;align-items:center;gap:8px;padding:10px 14px;background:${color}08;border:1px solid ${color}20;border-radius:8px;margin-bottom:14px">
            ${icon('trendingUp', 16)}
            <div>
              <div style="font-size:13px;font-weight:700;color:${color}">${p.profit_rate}</div>
              <div style="font-size:10px;color:var(--color-text-tertiary)">Current rate — subject to change</div>
            </div>
          </div>
        ` : ''}

        <!-- Features -->
        <div style="display:flex;flex-direction:column;gap:5px;margin-bottom:14px">
          ${(p.features || []).slice(0, 4).map(f => `
            <div style="display:flex;align-items:flex-start;gap:7px;font-size:12px;color:var(--color-text-secondary)">
              <span style="color:var(--color-success);flex-shrink:0;margin-top:1px">${icon('check', 13)}</span>
              <span>${f}</span>
            </div>
          `).join('')}
        </div>

        <!-- Currencies -->
        <div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:4px">
          ${(p.currencies || []).map(c => `
            <span style="font-size:10px;font-weight:600;padding:2px 7px;border-radius:4px;background:var(--color-bg-tertiary);color:var(--color-text-secondary)">${c}</span>
          `).join('')}
        </div>
      </div>

      <div class="card__footer">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
          <div style="font-size:11px;color:var(--color-text-tertiary);flex:1">${p.eligibility || ''}</div>
          <button class="btn btn--primary btn--sm" data-apply="${p.name}">Apply Now</button>
        </div>
      </div>
    </div>
  `;
}

function showApplyModal(container, productName) {
  const existing = container.querySelector('#apply-modal');
  if (existing) existing.remove();

  const modal = document.createElement('div');
  modal.id = 'apply-modal';
  modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.45);z-index:1000;display:flex;align-items:center;justify-content:center;padding:20px';
  modal.innerHTML = `
    <div class="card" style="width:100%;max-width:480px;margin:0">
      <div class="card__header">
        <span class="card__title">${icon('send', 16)} Apply — ${productName}</span>
        <button id="close-apply-modal" class="btn btn--ghost btn--sm">${icon('x', 16)}</button>
      </div>
      <div class="card__body">
        <div class="form-group">
          <label class="form-label">Full Legal Name</label>
          <input class="form-input" placeholder="As it appears on your ID" />
        </div>
        <div class="form-group">
          <label class="form-label">Email Address</label>
          <input class="form-input" type="email" placeholder="you@example.com" />
        </div>
        <div class="form-group">
          <label class="form-label">Phone Number</label>
          <input class="form-input" type="tel" placeholder="+1 (555) 000-0000" />
        </div>
        <div class="form-group">
          <label class="form-label">Intended Use</label>
          <select class="form-select">
            <option>Personal savings & everyday banking</option>
            <option>Business operations & payroll</option>
            <option>International trade & payments</option>
            <option>Treasury & cash management</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Anything else you'd like us to know?</label>
          <textarea class="form-input" rows="2" placeholder="Optional..."></textarea>
        </div>
        <button class="btn btn--primary btn--block" id="submit-apply">
          ${icon('send', 16)} Submit Application
        </button>
        <p class="text-xs text-tertiary mt-2" style="text-align:center">A relationship manager will contact you within 1 business day.</p>
      </div>
    </div>
  `;

  modal.querySelector('#close-apply-modal').addEventListener('click', () => modal.remove());
  modal.querySelector('#submit-apply').addEventListener('click', () => {
    modal.remove();
    showToast('Application Submitted', `Your application for ${productName} has been received. A relationship manager will contact you within 1 business day.`, 'success');
  });
  modal.addEventListener('click', (e) => { if (e.target === modal) modal.remove(); });

  container.appendChild(modal);
}
