// ============================================
// Lightweight Pub/Sub State Store
// ============================================

const _state = {
  currentUser: null,
  currentEntity: null,
  sidebarCollapsed: false,
  sidebarMobileOpen: false,
  notifications: [],
  pageTitle: 'Dashboard',
};

const _listeners = new Map();

export const Store = {
  get(key) {
    return _state[key];
  },

  set(key, value) {
    _state[key] = value;
    const listeners = _listeners.get(key) || [];
    listeners.forEach(fn => fn(value, key));
  },

  subscribe(key, callback) {
    if (!_listeners.has(key)) _listeners.set(key, []);
    _listeners.get(key).push(callback);
    return () => {
      const arr = _listeners.get(key);
      const idx = arr.indexOf(callback);
      if (idx > -1) arr.splice(idx, 1);
    };
  },

  getState() {
    return { ..._state };
  },
};