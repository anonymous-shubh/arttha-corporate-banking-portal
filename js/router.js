// ============================================
// Hash-Based SPA Router
// ============================================

import { Auth } from './auth.js';
import { Store } from './store.js';

// Cache-bust version — incremented on each app load so fresh files are always used
const _V = Date.now();

const routes = {
  'login':                { page: 'login',                auth: false,  layout: 'none'    },
  'retail/dashboard':     { page: 'dashboard-retail',     auth: true,   layout: 'shell', roles: ['retail']         },
  'corporate/dashboard':  { page: 'dashboard-corporate',  auth: true,   layout: 'shell', roles: ['corporate','admin'] },
  'accounts':             { page: 'accounts',             auth: true,   layout: 'shell'  },
  'accounts/:id':         { page: 'account-detail',       auth: true,   layout: 'shell'  },
  'payments':             { page: 'payments',             auth: true,   layout: 'shell'  },
  'payments/bulk':        { page: 'payment-bulk',         auth: true,   layout: 'shell', roles: ['corporate','admin'] },
  'approvals':            { page: 'approvals',            auth: true,   layout: 'shell', roles: ['corporate','admin'] },
  'onboarding/retail':    { page: 'onboarding-retail',    auth: true,   layout: 'shell', roles: ['admin']          },
  'onboarding/corporate': { page: 'onboarding-corporate', auth: true,   layout: 'shell', roles: ['admin']          },
  'cash-management':      { page: 'cash-management',      auth: true,   layout: 'shell', roles: ['corporate','admin'] },
  'products':             { page: 'products',             auth: true,   layout: 'shell'  },
  'admin/audit':          { page: 'admin-audit',          auth: true,   layout: 'shell', roles: ['admin']          },
  'admin/kyc':            { page: 'admin-kyc',            auth: true,   layout: 'shell', roles: ['admin']          },
  'signatories':          { page: 'signatory',            auth: true,   layout: 'shell', roles: ['corporate','admin'] },
  'notifications':        { page: 'notifications',        auth: true,   layout: 'shell'  },
  'wallet':               { page: 'wallet',               auth: true,   layout: 'shell', roles: ['retail']         },
  'marketplace':          { page: 'marketplace',          auth: true,   layout: 'shell', roles: ['retail']         },
};

// Module cache
const pageCache = {};

export class Router {
  constructor() {
    this._currentPage = null;
    this._shellRendered = false;
    window.addEventListener('hashchange', () => this.resolve());
  }

  resolve() {
    const hash = window.location.hash.slice(1) || '';

    // Default route
    if (!hash || hash === '/') {
      if (Auth.isLoggedIn()) {
        this._redirectToDashboard();
        return;
      }
      window.location.hash = '#login';
      return;
    }

    // Match route
    const matched = this._matchRoute(hash);
    if (!matched) {
      this._renderNotFound();
      return;
    }

    const { route, params } = matched;

    // Auth guard
    if (route.auth && !Auth.isLoggedIn()) {
      window.location.hash = '#login';
      return;
    }

    // If logged in and going to login, redirect to dashboard
    if (route.page === 'login' && Auth.isLoggedIn()) {
      this._redirectToDashboard();
      return;
    }

    // Role guard
    if (route.roles) {
      const userRole = Auth.getRole();
      if (!route.roles.includes(userRole)) {
        this._redirectToDashboard();
        return;
      }
    }

    // Render
    this._renderRoute(route, params);
  }

  _matchRoute(hash) {
    // Exact match first
    if (routes[hash]) {
      return { route: routes[hash], params: {} };
    }

    // Parameterized match
    const parts = hash.split('/');
    for (const [pattern, route] of Object.entries(routes)) {
      const patternParts = pattern.split('/');
      if (patternParts.length !== parts.length) continue;

      const params = {};
      let match = true;
      for (let i = 0; i < patternParts.length; i++) {
        if (patternParts[i].startsWith(':')) {
          params[patternParts[i].slice(1)] = parts[i];
        } else if (patternParts[i] !== parts[i]) {
          match = false;
          break;
        }
      }
      if (match) return { route, params };
    }

    return null;
  }

  async _renderRoute(route, params) {
    if (route.layout === 'none') {
      // Full-page render (login)
      this._shellRendered = false;
      await this._loadAndRender(route.page, params, 'app');
    } else {
      // Shell layout
      if (!this._shellRendered) {
        await this._renderShell();
      }
      await this._loadAndRender(route.page, params, 'main-content');
      this._updateActiveNav(route.page);
    }
    this._currentPage = route.page;
  }

  async _renderShell() {
    const { renderShell } = await import('./components/sidebar.js');
    const { renderTopbar } = await import('./components/topbar.js');

    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="sidebar-overlay" id="sidebar-overlay"></div>
      <div class="shell">
        <aside class="sidebar" id="sidebar"></aside>
        <div class="main-area" id="main-area">
          <header class="topbar" id="topbar"></header>
          <main class="content" id="main-content"></main>
        </div>
      </div>
    `;

    renderShell();
    renderTopbar();

    // Sidebar overlay click (mobile)
    document.getElementById('sidebar-overlay').addEventListener('click', () => {
      Store.set('sidebarMobileOpen', false);
      document.getElementById('sidebar').classList.remove('is-mobile-open');
      document.getElementById('sidebar-overlay').classList.remove('is-visible');
    });

    this._shellRendered = true;
  }

  async _loadAndRender(pageName, params, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    // Show loading skeleton while page loads
    container.classList.add('is-transitioning');
    if (containerId === 'main-content') {
      container.innerHTML = `
        <div style="padding:24px">
          <div class="skeleton" style="width:200px;height:24px;margin-bottom:8px"></div>
          <div class="skeleton" style="width:300px;height:14px;margin-bottom:32px"></div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-bottom:24px">
            <div class="skeleton" style="height:100px;border-radius:12px"></div>
            <div class="skeleton" style="height:100px;border-radius:12px"></div>
            <div class="skeleton" style="height:100px;border-radius:12px"></div>
          </div>
          <div class="skeleton" style="height:300px;border-radius:12px"></div>
        </div>
      `;
    }

    try {
      // Dynamic import with cache-busting so updated files are always loaded fresh
      if (!pageCache[pageName]) {
        pageCache[pageName] = await import(`./pages/${pageName}.js?v=${_V}`);
      }

      const module = pageCache[pageName];
      if (module.render) {
        const result = await module.render(params);
        if (typeof result === 'string') {
          container.innerHTML = result;
        } else if (result instanceof Node) {
          container.innerHTML = '';
          container.appendChild(result);
        }
      }
    } catch (err) {
      console.error(`Failed to load page: ${pageName}`, err);
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state__title">Page Not Found</div>
          <div class="empty-state__text">The page "${pageName}" could not be loaded.</div>
        </div>
      `;
    }

    // Remove transition
    requestAnimationFrame(() => {
      container.classList.remove('is-transitioning');
    });

    // Scroll to top
    container.scrollTop = 0;
  }

  _updateActiveNav(pageName) {
    document.querySelectorAll('.sidebar__link').forEach(link => {
      link.classList.toggle('is-active', link.dataset.page === pageName);
    });
  }

  _redirectToDashboard() {
    const role = Auth.getRole();
    if (role === 'retail') window.location.hash = '#retail/dashboard';
    else if (role === 'admin') window.location.hash = '#admin/audit';
    else window.location.hash = '#corporate/dashboard';
  }

  _renderNotFound() {
    const container = document.getElementById('main-content') || document.getElementById('app');
    if (container) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state__title">404 — Page Not Found</div>
          <div class="empty-state__text">The page you're looking for doesn't exist.</div>
          <a href="#" class="btn btn--primary mt-4">Go to Dashboard</a>
        </div>
      `;
    }
  }

  navigate(hash) {
    window.location.hash = '#' + hash;
  }
}