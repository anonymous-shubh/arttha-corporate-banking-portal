// ============================================
// Arttha Marketplace — Partner Integrations
// ============================================

import { icon } from '../utils/icons.js';
import { setPageTitle } from '../components/topbar.js';
import { showToast } from '../components/toast.js';

const CATEGORIES = [
  { key: 'all',        label: 'All',         icon: 'package'   },
  { key: 'payments',   label: 'Payments',    icon: 'send'      },
  { key: 'insurance',  label: 'Insurance',   icon: 'shield'    },
  { key: 'investing',  label: 'Investing',   icon: 'barChart'  },
  { key: 'business',   label: 'Business',    icon: 'briefcase' },
  { key: 'lifestyle',  label: 'Lifestyle',   icon: 'star'      },
];

const PARTNERS = [
  // Payments
  {
    id: 'stripe',
    name: 'Stripe',
    tagline: 'Accept payments on your website and mobile app',
    description: 'Integrate Stripe with your Arttha account to automatically sweep card revenue into your operating account. Supports 135+ currencies and 50+ payment methods.',
    category: 'payments',
    icon: 'creditCard',
    color: '#635bff',
    status: 'live',
    rating: 4.9,
    reviews: 1840,
    highlight: 'Zero setup fees for Arttha customers',
    tags: ['Online Payments', 'Subscriptions', 'Invoicing'],
  },
  {
    id: 'paypal',
    name: 'PayPal Business',
    tagline: 'Send and receive business payments worldwide',
    description: 'Connect your PayPal Business account to enable instant settlement to your Arttha checking account. Reduce the time cash sits outside your banking ecosystem.',
    category: 'payments',
    icon: 'send',
    color: '#0070ba',
    status: 'live',
    rating: 4.6,
    reviews: 3200,
    highlight: 'Instant settlement available',
    tags: ['Global Payments', 'Invoicing', 'Refunds'],
  },
  {
    id: 'bill',
    name: 'BILL (formerly Bill.com)',
    tagline: 'Automated AP/AR built for businesses',
    description: 'Streamline your accounts payable and receivable with automated approval workflows, vendor management, and two-way sync to QuickBooks and NetSuite.',
    category: 'payments',
    icon: 'fileText',
    color: '#00a4e4',
    status: 'live',
    rating: 4.7,
    reviews: 920,
    highlight: 'Free 60-day trial for Arttha business customers',
    tags: ['AP Automation', 'AR Management', 'ERP Sync'],
  },
  // Insurance
  {
    id: 'hiscox',
    name: 'Hiscox Business Insurance',
    tagline: 'Tailored small business insurance, instant quotes',
    description: 'Get professional liability, general liability, and cyber insurance quotes in minutes. Policies can be financed directly through your Arttha account with monthly autopay.',
    category: 'insurance',
    icon: 'shield',
    color: '#b91c1c',
    status: 'live',
    rating: 4.5,
    reviews: 710,
    highlight: '10% discount when billed via Arttha',
    tags: ['Professional Liability', 'Cyber Insurance', 'General Liability'],
  },
  {
    id: 'chubb',
    name: 'Chubb Commercial',
    tagline: 'Enterprise risk solutions for mid-market companies',
    description: 'Access Chubb\'s full suite of commercial property, casualty, and D&O policies. As an Arttha corporate client, enjoy preferred underwriting and consolidated billing.',
    category: 'insurance',
    icon: 'umbrella',
    color: '#1e3a5f',
    status: 'live',
    rating: 4.8,
    reviews: 430,
    highlight: 'Preferred underwriting for Arttha corporate clients',
    tags: ['Property & Casualty', 'D&O', 'Workers Comp'],
  },
  {
    id: 'health-guard',
    name: 'Guardian Health Benefits',
    tagline: 'Group health & dental for your team',
    description: 'Offer your employees competitive health, dental, and vision benefits. Premiums are deducted directly from your Arttha payroll account after each payroll cycle.',
    category: 'insurance',
    icon: 'heart',
    color: '#16a34a',
    status: 'coming_soon',
    rating: null,
    reviews: null,
    highlight: 'Launching Q3 2026',
    tags: ['Health', 'Dental', 'Vision', 'Benefits'],
  },
  // Investing
  {
    id: 'betterment',
    name: 'Betterment for Business',
    tagline: 'Automated 401(k) and cash management',
    description: 'Offer employees a modern 401(k) with automatic rebalancing. Arttha business customers can set up payroll deductions and employer match rules directly in the portal.',
    category: 'investing',
    icon: 'barChart',
    color: '#0d9488',
    status: 'live',
    rating: 4.7,
    reviews: 560,
    highlight: 'No AUM fee for accounts under $500K',
    tags: ['401(k)', 'Automated Investing', 'ESG Portfolios'],
  },
  {
    id: 'wealthfront',
    name: 'Wealthfront Cash Account',
    tagline: 'Earn more on idle cash — 5.00% APY',
    description: 'Link your Wealthfront Cash Account to automatically sweep excess Arttha checking balances overnight. Earn up to 5.00% APY, FDIC insured across partner banks.',
    category: 'investing',
    icon: 'trendingUp',
    color: '#2563eb',
    status: 'live',
    rating: 4.8,
    reviews: 1120,
    highlight: '5.00% APY — beats most savings accounts',
    tags: ['Cash Management', 'High-Yield', 'Automated Sweep'],
  },
  {
    id: 'equity-zen',
    name: 'EquityZen Private Markets',
    tagline: 'Invest in pre-IPO company equity',
    description: 'Accredited investors can access secondary shares in growth-stage private companies. Fund investments directly from your Arttha account with wire or ACH.',
    category: 'investing',
    icon: 'layers',
    color: '#7c3aed',
    status: 'coming_soon',
    rating: null,
    reviews: null,
    highlight: 'Launching Q4 2026',
    tags: ['Pre-IPO', 'Accredited Investors', 'Equity'],
  },
  // Business Tools
  {
    id: 'quickbooks',
    name: 'QuickBooks Online',
    tagline: 'Real-time bank feed sync with your books',
    description: 'Every Arttha transaction syncs to QuickBooks automatically — categorized and ready for reconciliation. Say goodbye to manual bank statement imports.',
    category: 'business',
    icon: 'book',
    color: '#2ca01c',
    status: 'live',
    rating: 4.8,
    reviews: 5400,
    highlight: 'Real-time sync — no manual imports ever',
    tags: ['Accounting', 'Reconciliation', 'Tax Prep'],
  },
  {
    id: 'gusto',
    name: 'Gusto Payroll',
    tagline: 'Full-service payroll, benefits & HR in one',
    description: 'Run payroll in minutes and fund it directly from your Arttha operating account. Gusto handles federal, state, and local tax filings automatically.',
    category: 'business',
    icon: 'users',
    color: '#f87316',
    status: 'live',
    rating: 4.9,
    reviews: 3870,
    highlight: '1 month free for Arttha business customers',
    tags: ['Payroll', 'HR', 'Benefits', 'Tax Filing'],
  },
  {
    id: 'expensify',
    name: 'Expensify',
    tagline: 'Corporate card + expense management',
    description: 'Issue Expensify corporate cards to your team and automatically reconcile against your Arttha account. Real-time spend visibility and policy enforcement.',
    category: 'business',
    icon: 'creditCard',
    color: '#e63946',
    status: 'live',
    rating: 4.5,
    reviews: 2100,
    highlight: 'Free card program — pay only for reports',
    tags: ['Expense Reports', 'Corporate Cards', 'Receipts'],
  },
  // Lifestyle
  {
    id: 'delta-skymiles',
    name: 'Delta SkyMiles Shopping',
    tagline: 'Earn SkyMiles on everyday spending',
    description: 'Link your Arttha debit card and earn bonus SkyMiles at 1,000+ retailers. Redeem miles for flights, upgrades, and hotel stays.',
    category: 'lifestyle',
    icon: 'globe',
    color: '#003366',
    status: 'live',
    rating: 4.4,
    reviews: 890,
    highlight: 'Earn 2x miles at partner retailers',
    tags: ['Rewards', 'Travel', 'Shopping'],
  },
  {
    id: 'amazon-biz',
    name: 'Amazon Business',
    tagline: 'Business pricing & quantity discounts on Amazon',
    description: 'Connect your Amazon Business account to bill purchases directly to your Arttha checking account with consolidated monthly invoicing and spend analytics.',
    category: 'lifestyle',
    icon: 'package',
    color: '#ff9900',
    status: 'live',
    rating: 4.6,
    reviews: 2750,
    highlight: 'Net-30 billing available for eligible customers',
    tags: ['Procurement', 'Office Supplies', 'Tech Gear'],
  },
  {
    id: 'notion',
    name: 'Notion for Teams',
    tagline: 'All-in-one workspace for your business',
    description: 'Subscribe to Notion\'s Business plan and bill directly to your Arttha account. Consolidate all your SaaS subscriptions into a single statement.',
    category: 'lifestyle',
    icon: 'fileText',
    color: '#000000',
    status: 'coming_soon',
    rating: null,
    reviews: null,
    highlight: 'Coming Q2 2026',
    tags: ['Productivity', 'SaaS', 'Team Collaboration'],
  },
];

let activeCategory = 'all';

export async function render() {
  setPageTitle('Marketplace');

  const container = document.createElement('div');
  container.innerHTML = buildLayout();

  // Category filter + partner connect
  container.addEventListener('click', (e) => {
    const catBtn = e.target.closest('[data-category]');
    if (catBtn) {
      activeCategory = catBtn.dataset.category;
      container.querySelectorAll('[data-category]').forEach(b => b.classList.remove('is-active'));
      catBtn.classList.add('is-active');
      renderGrid(container);
      return;
    }

    const connectBtn = e.target.closest('[data-partner-connect]');
    if (connectBtn) {
      const name = connectBtn.dataset.partnerConnect;
      showToast('Integration Requested', `Connecting to ${name}. Our team will reach out to complete the setup within 24 hours.`, 'success');
    }
  });

  renderGrid(container);
  return container;
}

function buildLayout() {
  const liveCount = PARTNERS.filter(p => p.status === 'live').length;

  return `
    <div class="page-header">
      <div>
        <div class="page-header__title">Arttha Marketplace</div>
        <div class="page-header__subtitle">Curated fintech & business services — deeply integrated with your bank account</div>
      </div>
      <div class="page-header__actions">
        <span class="badge badge--active" style="font-size:13px;padding:6px 12px">${icon('zap', 13)} ${liveCount} Live Integrations</span>
      </div>
    </div>

    <!-- Value Proposition -->
    <div class="grid-3 mb-6">
      ${[
        { icon: 'link', label: 'Deep Integration', desc: 'Partners connect directly to your Arttha account — no manual transfers or CSV exports.' },
        { icon: 'shield', label: 'Bank-Grade Security', desc: 'Every integration is vetted by Arttha\'s security team and uses OAuth 2.0 authorization.' },
        { icon: 'tag', label: 'Exclusive Pricing', desc: 'Arttha customers unlock negotiated rates and promotions unavailable elsewhere.' },
      ].map(v => `
        <div class="card">
          <div class="card__body" style="display:flex;gap:14px;align-items:flex-start">
            <div style="width:40px;height:40px;border-radius:10px;background:var(--color-primary-50);color:var(--color-primary);display:flex;align-items:center;justify-content:center;flex-shrink:0">
              ${icon(v.icon, 20)}
            </div>
            <div>
              <div style="font-weight:600;font-size:14px;margin-bottom:3px">${v.label}</div>
              <div class="text-sm text-secondary">${v.desc}</div>
            </div>
          </div>
        </div>
      `).join('')}
    </div>

    <!-- Category Tabs -->
    <div class="tabs mb-6">
      ${CATEGORIES.map(c => `
        <button class="tab ${c.key === activeCategory ? 'is-active' : ''}" data-category="${c.key}">
          ${icon(c.icon, 13)} ${c.label}
        </button>
      `).join('')}
    </div>

    <!-- Partner Grid -->
    <div class="grid-3 mb-6" id="partner-grid"></div>

    <!-- Become a Partner -->
    <div class="card" style="border:2px dashed var(--color-border)">
      <div class="card__body" style="text-align:center;padding:36px">
        <div style="width:56px;height:56px;border-radius:16px;background:var(--color-bg-tertiary);display:flex;align-items:center;justify-content:center;margin:0 auto 14px">
          ${icon('plusCircle', 28)}
        </div>
        <div style="font-size:18px;font-weight:700;margin-bottom:6px">List Your Product on Arttha Marketplace</div>
        <div class="text-sm text-secondary" style="max-width:480px;margin:0 auto 20px">
          Reach thousands of Arttha business and retail customers. Our partner program offers revenue sharing, co-marketing, and priority API access.
        </div>
        <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap">
          <button class="btn btn--primary">${icon('send', 16)} Apply to Partner Program</button>
          <button class="btn btn--secondary">${icon('fileText', 16)} View Partner Docs</button>
        </div>
      </div>
    </div>
  `;
}

function renderGrid(container) {
  const grid = container.querySelector('#partner-grid');
  if (!grid) return;

  const filtered = activeCategory === 'all'
    ? PARTNERS
    : PARTNERS.filter(p => p.category === activeCategory);

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div style="grid-column:1/-1" class="empty-state">
        <div class="empty-state__icon">${icon('package', 40)}</div>
        <div class="empty-state__title">No partners in this category yet</div>
        <div class="empty-state__text">We're actively onboarding new partners. Check back soon.</div>
      </div>`;
    return;
  }
  grid.innerHTML = filtered.map(p => partnerCard(p)).join('');
}

function partnerCard(p) {
  const isLive = p.status === 'live';
  const stars = p.rating ? renderStars(p.rating) : '';

  return `
    <div class="card card--hoverable" style="display:flex;flex-direction:column;position:relative;${!isLive ? 'opacity:0.80' : ''}">
      ${!isLive ? `
        <div style="position:absolute;top:12px;right:12px;z-index:1">
          <span class="badge badge--warning">${icon('clock', 11)} ${p.highlight}</span>
        </div>
      ` : ''}

      <div class="card__body" style="flex:1">
        <!-- Partner Header -->
        <div style="display:flex;align-items:flex-start;gap:12px;margin-bottom:12px">
          <div style="width:48px;height:48px;border-radius:12px;background:${p.color}12;color:${p.color};display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:20px;font-weight:800">
            ${icon(p.icon, 22)}
          </div>
          <div style="flex:1;min-width:0">
            <div style="font-size:15px;font-weight:700">${p.name}</div>
            <div class="text-xs text-secondary" style="margin-top:2px">${p.tagline}</div>
          </div>
        </div>

        <!-- Rating -->
        ${stars ? `
          <div style="display:flex;align-items:center;gap:6px;margin-bottom:10px">
            <div style="color:#f59e0b;font-size:12px">${stars}</div>
            <span style="font-size:12px;font-weight:600">${p.rating}</span>
            <span class="text-xs text-tertiary">(${p.reviews?.toLocaleString()} reviews)</span>
          </div>
        ` : ''}

        <!-- Description -->
        <p class="text-sm text-secondary mb-3" style="line-height:1.55">${p.description}</p>

        <!-- Tags -->
        <div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:12px">
          ${(p.tags || []).map(t => `
            <span style="font-size:10px;padding:3px 8px;border-radius:4px;background:var(--color-bg-tertiary);color:var(--color-text-secondary);font-weight:500">${t}</span>
          `).join('')}
        </div>

        <!-- Highlight pill -->
        ${isLive && p.highlight ? `
          <div style="display:flex;align-items:center;gap:6px;padding:7px 10px;background:var(--color-success-light);border-radius:8px;font-size:12px;color:var(--color-success);font-weight:500">
            ${icon('star', 13)} ${p.highlight}
          </div>
        ` : ''}
      </div>

      <div class="card__footer">
        ${isLive
          ? `<button class="btn btn--primary btn--sm btn--block" data-partner-connect="${p.name}">${icon('externalLink', 14)} Connect ${p.name}</button>`
          : `<button class="btn btn--secondary btn--sm btn--block" disabled>${icon('bell', 14)} Notify Me When Live</button>`
        }
      </div>
    </div>
  `;
}

function renderStars(rating) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  let html = '';
  for (let i = 0; i < full; i++) html += '★';
  if (half) html += '½';
  return html;
}
