// ============================================
// Super-App Marketplace (Placeholder)
// ============================================

import { icon } from '../utils/icons.js';
import { setPageTitle } from '../components/topbar.js';

export async function render() {
  setPageTitle('Marketplace');

  return `
    <div class="page-header">
      <div>
        <div class="page-header__title">KAF Marketplace</div>
        <div class="page-header__subtitle">Banking-integrated services and partner offers</div>
      </div>
    </div>

    <!-- Categories -->
    <div class="grid-4 mb-6">
      ${[
        { label: 'Insurance', icon: 'shield', color: 'primary', count: 3 },
        { label: 'Investments', icon: 'barChart', color: 'accent', count: 2 },
        { label: 'Utilities', icon: 'globe', color: 'success', count: 5 },
        { label: 'Lifestyle', icon: 'star', color: 'warning', count: 4 },
      ].map(cat => `
        <div class="card card--hoverable" style="cursor:pointer">
          <div class="card__body" style="text-align:center;padding:20px">
            <div style="width:48px;height:48px;border-radius:12px;background:var(--color-${cat.color}-50);color:var(--color-${cat.color});display:flex;align-items:center;justify-content:center;margin:0 auto 10px">
              ${icon(cat.icon, 24)}
            </div>
            <div style="font-size:14px;font-weight:600">${cat.label}</div>
            <div style="font-size:11px;color:var(--color-text-tertiary)">${cat.count} partners</div>
          </div>
        </div>
      `).join('')}
    </div>

    <!-- Featured Partners -->
    <div class="card mb-6">
      <div class="card__header">
        <span class="card__title">Featured Partners</span>
        <span style="font-size:12px;color:var(--color-text-tertiary)">Shariah-compliant services</span>
      </div>
    </div>

    <div class="grid-3 mb-6">
      ${[
        {
          name: 'Takaful Insurance',
          desc: 'Shariah-compliant insurance solutions for personal and business coverage.',
          icon: 'shield',
          color: 'primary',
          category: 'Insurance',
          status: 'live',
        },
        {
          name: 'Wahed Invest',
          desc: 'Halal investment portfolios with automated wealth management.',
          icon: 'barChart',
          color: 'accent',
          category: 'Investments',
          status: 'live',
        },
        {
          name: 'DEWA Bill Pay',
          desc: 'Pay your Dubai Electricity & Water Authority bills instantly.',
          icon: 'globe',
          color: 'success',
          category: 'Utilities',
          status: 'live',
        },
        {
          name: 'Etisalat Recharge',
          desc: 'Mobile top-up and bill payment for Etisalat subscribers.',
          icon: 'globe',
          color: 'success',
          category: 'Utilities',
          status: 'live',
        },
        {
          name: 'Gold Investment',
          desc: 'Buy and sell Shariah-certified gold with instant settlement.',
          icon: 'star',
          color: 'warning',
          category: 'Investments',
          status: 'coming_soon',
        },
        {
          name: 'Travel Booking',
          desc: 'Book flights and hotels with exclusive KAF customer discounts.',
          icon: 'globe',
          color: 'primary',
          category: 'Lifestyle',
          status: 'coming_soon',
        },
        {
          name: 'Car Financing',
          desc: 'Murabahah-based vehicle financing with competitive rates.',
          icon: 'activity',
          color: 'accent',
          category: 'Lifestyle',
          status: 'coming_soon',
        },
        {
          name: 'Education Fund',
          desc: 'Shariah-compliant education savings and financing plans.',
          icon: 'layers',
          color: 'warning',
          category: 'Lifestyle',
          status: 'coming_soon',
        },
        {
          name: 'Health Insurance',
          desc: 'Comprehensive Takaful health coverage for families and individuals.',
          icon: 'shield',
          color: 'danger',
          category: 'Insurance',
          status: 'coming_soon',
        },
      ].map(p => `
        <div class="card card--hoverable" style="position:relative;${p.status === 'coming_soon' ? 'opacity:0.75' : ''}">
          ${p.status === 'coming_soon' ? `
            <div style="position:absolute;top:12px;right:12px">
              <span class="badge badge--warning">Coming Soon</span>
            </div>
          ` : ''}
          <div class="card__body">
            <div class="flex items-center gap-3 mb-3">
              <div style="width:44px;height:44px;border-radius:12px;background:var(--color-${p.color}-50);color:var(--color-${p.color});display:flex;align-items:center;justify-content:center">
                ${icon(p.icon, 22)}
              </div>
              <div>
                <div style="font-size:15px;font-weight:600">${p.name}</div>
                <span class="badge badge--neutral" style="font-size:10px">${p.category}</span>
              </div>
            </div>
            <p class="text-sm text-secondary mb-4">${p.desc}</p>
          </div>
          <div class="card__footer">
            ${p.status === 'live'
              ? `<button class="btn btn--primary btn--sm btn--block">Open ${icon('externalLink', 14)}</button>`
              : `<button class="btn btn--secondary btn--sm btn--block" disabled>Notify Me ${icon('bell', 14)}</button>`
            }
          </div>
        </div>
      `).join('')}
    </div>

    <!-- Bottom Banner -->
    <div class="card" style="border:2px dashed var(--color-border)">
      <div class="card__body" style="text-align:center;padding:32px">
        <div style="font-size:32px;margin-bottom:8px">${icon('package', 32)}</div>
        <div style="font-size:18px;font-weight:600;margin-bottom:4px">Become a Partner</div>
        <div style="font-size:14px;color:var(--color-text-secondary);max-width:500px;margin:0 auto;margin-bottom:16px">
          Interested in listing your Shariah-compliant service on the KAF Marketplace? Get in touch with our partnerships team.
        </div>
        <button class="btn btn--accent">${icon('send', 16)} Contact Partnerships</button>
      </div>
    </div>
  `;
}