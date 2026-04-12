// ============================================
// Arttha Digital Bank — App Bootstrap
// ============================================

import { Adapter } from './api/adapter.js';
import { Router } from './router.js';
import { Auth } from './auth.js';
import { Store } from './store.js';

async function init() {
  try {
    // 1. Load mock data
    await Adapter.init();

    // 2. Restore existing session
    Auth.restoreSession();

    // 3. Initialize router
    window.Arttha = { Router: null, Auth, Store, Adapter };
    const router = new Router();
    window.Arttha.Router = router;

    // 4. Resolve current route
    router.resolve();

    // 5. Render floating demo toolbar (role switcher + reset)
    renderDemoToolbar();

  } catch (err) {
    console.error('Arttha Portal initialization failed:', err);
    document.getElementById('app').innerHTML = `
      <div style="display:flex;align-items:center;justify-content:center;min-height:100vh;font-family:Inter,sans-serif;color:#475569;text-align:center;padding:2rem">
        <div>
          <h2 style="color:#0b3b66;margin-bottom:1rem">Arttha Digital Bank</h2>
          <p>Failed to initialize the application.</p>
          <p style="font-size:0.875rem;margin-top:0.5rem">Please ensure you're running this from a local HTTP server.</p>
          <code style="display:block;margin-top:1rem;padding:0.5rem;background:#f1f5f9;border-radius:6px;font-size:0.8rem">python -m http.server 8000</code>
        </div>
      </div>
    `;
  }
}

function renderDemoToolbar() {
  // Skip if already rendered or on login page
  if (document.getElementById('demo-toolbar')) return;

  const toolbar = document.createElement('div');
  toolbar.id = 'demo-toolbar';
  toolbar.className = 'role-switcher';
  toolbar.innerHTML = `
    <button class="role-switcher__toggle" id="demo-toggle" title="Demo Controls">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
    </button>
    <div class="role-switcher__panel" id="demo-panel" style="display:none">
      <div style="font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.08em;color:var(--color-text-tertiary);margin-bottom:8px">Switch Role</div>
      <button class="role-switcher__btn" data-role="retail">
        <span style="font-size:14px">&#128100;</span> Retail (Sarah)
      </button>
      <button class="role-switcher__btn" data-role="corporate">
        <span style="font-size:14px">&#127970;</span> Corporate (James)
      </button>
      <button class="role-switcher__btn" data-role="admin">
        <span style="font-size:14px">&#128737;</span> Admin (Elena)
      </button>
      <div style="border-top:1px solid var(--color-border);margin:8px 0;padding-top:8px">
        <button class="role-switcher__btn" id="btn-reset-data" style="color:var(--color-danger)">
          <span style="font-size:14px">&#128260;</span> Reset Demo Data
        </button>
      </div>
    </div>
  `;
  document.body.appendChild(toolbar);

  // Toggle panel
  document.getElementById('demo-toggle').addEventListener('click', () => {
    const panel = document.getElementById('demo-panel');
    panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
  });

  // Role switch buttons
  toolbar.addEventListener('click', async (e) => {
    const roleBtn = e.target.closest('[data-role]');
    if (roleBtn) {
      const role = roleBtn.dataset.role;
      const data = Adapter.getData();
      const userMap = { retail: 'USR-001', corporate: 'USR-002', admin: 'USR-003' };
      const user = data.users.find(u => u.id === userMap[role]);
      if (user) {
        Auth.login(user);
        const dest = role === 'retail' ? '#retail/dashboard' : role === 'admin' ? '#admin/audit' : '#corporate/dashboard';
        window.location.hash = dest;
        // Force shell re-render
        if (window.Arttha.Router) {
          window.Arttha.Router._shellRendered = false;
          window.Arttha.Router.resolve();
        }
      }
      document.getElementById('demo-panel').style.display = 'none';
    }
  });

  // Reset data
  document.getElementById('btn-reset-data').addEventListener('click', () => {
    Adapter.resetData();
    Auth.logout();
    window.location.hash = '#login';
    window.location.reload();
  });

  // Close panel on outside click
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#demo-toolbar')) {
      const panel = document.getElementById('demo-panel');
      if (panel) panel.style.display = 'none';
    }
  });
}

// Wait for DOM
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}