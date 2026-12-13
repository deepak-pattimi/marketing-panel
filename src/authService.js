const TOKEN_KEY = 'marketingPanelToken';
const USER_KEY = 'marketingPanelUser';

class MarketingPanelAuth {
  constructor() {
    this.currentUser = null;
    this.listeners = [];
    this._initializeFromStorage();
  }

  _initializeFromStorage() {
    try {
      const token = localStorage.getItem(TOKEN_KEY);
      const rawUser = localStorage.getItem(USER_KEY);
      if (token && rawUser) {
        const parsed = JSON.parse(rawUser);
        this.currentUser = { ...parsed, token };
      } else {
        this.currentUser = null;
      }
    } catch {
      this.clearSession();
    }
  }

  saveSession(token, user) {
    if (!token || !user) return;
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    this.currentUser = { ...user, token };
    this._notify();
  }

  clearSession() {
    this.currentUser = null;
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    } catch {
      // ignore storage errors
    }
    this._notify();
  }

  async signOut() {
    this.clearSession();
  }

  _notify() {
    this.listeners.forEach((cb) => {
      try {
        cb(this.currentUser);
      } catch (err) {
        console.error('Error in marketing auth listener:', err);
      }
    });
  }

  onAuthStateChanged(callback) {
    this.listeners.push(callback);
    callback(this.currentUser);
    return () => {
      const idx = this.listeners.indexOf(callback);
      if (idx > -1) this.listeners.splice(idx, 1);
    };
  }
}

export const marketingAuth = new MarketingPanelAuth();
export const getMarketingToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};
