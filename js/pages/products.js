// ============================================
// Products Catalog
// ============================================

import { icon } from '../utils/icons.js';
import { getProducts } from '../api/endpoints.js';
import { setPageTitle } from '../components/topbar.js';
import { capitalize } from '../utils/format.js';

let currentCategory = 'all';

export async function render() {
  setPageTitle('Products');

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
  });

  return container;
}

async function renderProducts(container, updateOnly = false) {
  const products = await getProducts(currentCategory === 'all' ? null : currentCategory);

  const categories = ['all', 'savings', 'business', 'agro', 'aqua', 'dfi'];
  const categoryIcons = { savings: 'wallet', business: 'building', agro: 'leaf', aqua: 'fish', dfi: 'landmark' };

  if (!updateOnly) {
    container.innerHTML = `
      <div class="page-header">
        <div>
          <div class="page-header__title">Products & Services</div>
          <div class="page-header__subtitle">Shariah-compliant banking products for every need</div>
        </div>
      </div>
      <div class="tabs mb-6">
        ${categories.map(cat => `
          <button class="tab ${cat === currentCategory ? 'is-active' : ''}" data-cat="${cat}">
            ${cat === 'all' ? 'All Products' : capitalize(cat)}
          </button>
        `).join('')}
      </div>
      <div class="grid-3" id="products-grid"></div>
    `;
  }

  const grid = container.querySelector('#products-grid');
  grid.innerHTML = products.map(p => `
    <div class="card card--hoverable">
      <div class="card__body">
        <div class="flex items-center gap-3 mb-4">
          <div style="width:44px;height:44px;border-radius:12px;background:var(--color-primary-50);color:var(--color-primary);display:flex;align-items:center;justify-content:center">
            ${icon(categoryIcons[p.category] || 'package', 22)}
          </div>
          <div style="flex:1">
            <div style="font-size:15px;font-weight:600">${p.name}</div>
            <div class="flex gap-2 mt-1">
              <span class="badge badge--shariah">${icon('check', 10)} Shariah</span>
              <span class="badge badge--neutral">${p.shariah_structure}</span>
            </div>
          </div>
        </div>
        <p class="text-sm text-secondary mb-4">${p.description}</p>
        <div class="mb-4">
          ${(p.features || []).slice(0, 3).map(f => `
            <div style="display:flex;align-items:center;gap:6px;font-size:12px;color:var(--color-text-secondary);margin-bottom:4px">
              ${icon('check', 14)} ${f}
            </div>
          `).join('')}
        </div>
        ${p.profit_rate ? `
          <div style="padding:8px 12px;background:var(--color-accent-50);border-radius:8px;font-size:13px;color:var(--color-accent-dark);font-weight:500;margin-bottom:12px">
            ${p.profit_rate}
          </div>
        ` : ''}
        <div class="text-xs text-tertiary mb-3">Eligibility: ${p.eligibility || 'N/A'}</div>
      </div>
      <div class="card__footer">
        <div class="flex items-center justify-between">
          <span class="text-xs text-tertiary">${(p.currencies || []).join(', ')}</span>
          <button class="btn btn--primary btn--sm">Apply Now</button>
        </div>
      </div>
    </div>
  `).join('');
}