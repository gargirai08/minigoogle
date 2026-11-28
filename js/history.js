// ========================================================
// MiniGoogle - Search History (LocalStorage Manager)
// ========================================================

const SearchHistory = {
  STORAGE_KEY: 'minigoogle_search_history',
  MAX_ITEMS: 15,

  getHistory() {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      console.warn('Failed to parse search history:', e);
      return [];
    }
  },

  add(query) {
    if (!query || typeof query !== 'string') return;
    const clean = query.trim();
    if (!clean) return;

    let history = this.getHistory();
    // Remove if already exists so we can move it to the top
    history = history.filter(item => item.query.toLowerCase() !== clean.toLowerCase());

    history.unshift({
      query: clean,
      timestamp: Date.now(),
      dateStr: new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
    });

    if (history.length > this.MAX_ITEMS) {
      history = history.slice(0, this.MAX_ITEMS);
    }

    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(history));
    } catch (e) {
      console.warn('Failed to save search history:', e);
    }
  },

  remove(query) {
    let history = this.getHistory();
    history = history.filter(item => item.query.toLowerCase() !== query.toLowerCase());
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(history));
    } catch (e) {}
  },

  clear() {
    try {
      localStorage.removeItem(this.STORAGE_KEY);
    } catch (e) {}
  }
};

