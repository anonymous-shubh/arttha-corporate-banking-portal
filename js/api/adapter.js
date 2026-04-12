// ============================================
// API Adapter — Mock mode (swap-ready for Temenos)
// ============================================

const API_MODE = 'mock'; // Change to 'live' for real API
const STORAGE_KEY = 'arttha_mockdb_overrides';
const SIMULATE_DELAY = 200; // ms — simulate network latency

let mockData = null;
let initialized = false;

export const Adapter = {
  async init() {
    if (initialized) return;

    if (API_MODE === 'mock') {
      // Check for localStorage overrides first (persisted mutations)
      const overrides = localStorage.getItem(STORAGE_KEY);
      if (overrides) {
        try {
          mockData = JSON.parse(overrides);
          initialized = true;
          return;
        } catch { /* fall through to fetch */ }
      }

      const response = await fetch('./data/mockdb.json');
      mockData = await response.json();
      initialized = true;
    }
  },

  getData() {
    return mockData;
  },

  async query(entity, filters = {}) {
    await this.init();

    if (API_MODE === 'mock') {
      return this._mockQuery(entity, filters);
    }
    // Live mode: implement REST calls here
  },

  async getById(entity, id) {
    await this.init();

    if (API_MODE === 'mock') {
      const item = mockData[entity]?.find(item => item.id === id);
      return this._delay(item || null);
    }
  },

  async create(entity, data) {
    await this.init();

    if (API_MODE === 'mock') {
      if (!mockData[entity]) mockData[entity] = [];
      mockData[entity].push(data);
      this._persist();
      return this._delay(data);
    }
  },

  async update(entity, id, changes) {
    await this.init();

    if (API_MODE === 'mock') {
      const arr = mockData[entity];
      if (!arr) return this._delay(null);
      const index = arr.findIndex(item => item.id === id);
      if (index >= 0) {
        arr[index] = { ...arr[index], ...changes };
        this._persist();
        return this._delay(arr[index]);
      }
      return this._delay(null);
    }
  },

  async remove(entity, id) {
    await this.init();

    if (API_MODE === 'mock') {
      const arr = mockData[entity];
      if (!arr) return this._delay(false);
      const index = arr.findIndex(item => item.id === id);
      if (index >= 0) {
        arr.splice(index, 1);
        this._persist();
        return this._delay(true);
      }
      return this._delay(false);
    }
  },

  resetData() {
    localStorage.removeItem(STORAGE_KEY);
    initialized = false;
    mockData = null;
  },

  // ---- Internal helpers ----

  _mockQuery(entity, { where, sort, limit, offset, search, searchFields } = {}) {
    let results = [...(mockData[entity] || [])];

    // Filter by where conditions (skip undefined values — treated as "no filter on this key")
    if (where) {
      results = results.filter(item =>
        Object.entries(where).every(([key, val]) => {
          if (val === undefined || val === null) return true; // skip undefined/null filters
          if (Array.isArray(val)) return val.includes(item[key]);
          return item[key] === val;
        })
      );
    }

    // Text search
    if (search && searchFields) {
      const q = search.toLowerCase();
      results = results.filter(item =>
        searchFields.some(field => {
          const val = item[field];
          return val && String(val).toLowerCase().includes(q);
        })
      );
    }

    // Sort
    if (sort) {
      const { field, direction = 'asc' } = sort;
      results.sort((a, b) => {
        let aVal = a[field], bVal = b[field];
        if (typeof aVal === 'string') aVal = aVal.toLowerCase();
        if (typeof bVal === 'string') bVal = bVal.toLowerCase();
        if (aVal < bVal) return direction === 'asc' ? -1 : 1;
        if (aVal > bVal) return direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    const total = results.length;

    // Pagination
    if (offset) results = results.slice(offset);
    if (limit) results = results.slice(0, limit);

    return this._delay({ data: results, total });
  },

  _delay(data) {
    return new Promise(resolve =>
      setTimeout(() => resolve(data), SIMULATE_DELAY + Math.random() * 100)
    );
  },

  _persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(mockData));
    } catch { /* quota exceeded — silently fail */ }
  },
};