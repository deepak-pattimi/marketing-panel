const CACHE_PREFIX = '@qin_web_cache_v1:';
const DEFAULT_TTL_MS = 1000 * 60 * 15;

const STRICT_PATH_PATTERNS = [
  /\/auth(\/|$|\?)/i,
  /\/login(\/|$|\?)/i,
  /\/otp(\/|$|\?)/i,
];

const memoryCache = new Map();

export function isStrictEndpoint(endpoint = '') {
  return STRICT_PATH_PATTERNS.some((p) => p.test(String(endpoint || '')));
}

function storageKey(key) {
  return `${CACHE_PREFIX}${key}`;
}

export function getWebCache(key) {
  if (isStrictEndpoint(key)) return null;
  const mem = memoryCache.get(key);
  if (mem) return mem;
  if (typeof window === 'undefined' || !window.localStorage) return null;
  try {
    const raw = window.localStorage.getItem(storageKey(key));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    memoryCache.set(key, parsed);
    return parsed;
  } catch {
    return null;
  }
}

export function setWebCache(key, data, ttlMs = DEFAULT_TTL_MS) {
  if (isStrictEndpoint(key)) return;
  const entry = { data, updatedAt: Date.now(), expiresAt: Date.now() + ttlMs };
  memoryCache.set(key, entry);
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(storageKey(key), JSON.stringify(entry));
  } catch {
    // Ignore quota errors
  }
}

export function invalidateWebCachePrefix(prefix) {
  for (const k of memoryCache.keys()) {
    if (k.startsWith(prefix)) memoryCache.delete(k);
  }
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    const fullPrefix = storageKey(prefix);
    const toRemove = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith(fullPrefix)) toRemove.push(k);
    }
    toRemove.forEach((k) => window.localStorage.removeItem(k));
  } catch {
    // Ignore
  }
}

export function clearWebCache() {
  memoryCache.clear();
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    const toRemove = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith(CACHE_PREFIX)) toRemove.push(k);
    }
    toRemove.forEach((k) => window.localStorage.removeItem(k));
  } catch {
    // Ignore
  }
}
