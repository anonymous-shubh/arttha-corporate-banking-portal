// ============================================
// Authentication Stub (localStorage session)
// ============================================

import { Store } from './store.js';

const SESSION_KEY = 'arttha_session';

export const Auth = {
  login(user) {
    const session = {
      userId: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      customerId: user.customerId,
      entities: user.entities || [],
      loggedInAt: Date.now(),
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    Store.set('currentUser', session);
    if (session.entities && session.entities.length > 0) {
      Store.set('currentEntity', session.entities[0]);
    }
  },

  logout() {
    localStorage.removeItem(SESSION_KEY);
    Store.set('currentUser', null);
    Store.set('currentEntity', null);
    window.location.hash = '#login';
  },

  isLoggedIn() {
    return !!this.getSession();
  },

  getSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },

  getRole() {
    return this.getSession()?.role || null;
  },

  getCurrentUser() {
    return this.getSession();
  },

  restoreSession() {
    const session = this.getSession();
    if (session) {
      Store.set('currentUser', session);
      if (session.entities && session.entities.length > 0) {
        Store.set('currentEntity', session.entities[0]);
      }
    }
    return session;
  },
};