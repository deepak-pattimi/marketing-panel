/**
 * Resolves a safe intra-portal destination from router state, preventing cross-portal
 * or external redirects when a user signs in.
 */
export function resolveSafePortalRedirect(state, fallbackPath, allowedPrefix = fallbackPath) {
  const from = state?.from;
  if (!from || typeof from.pathname !== 'string') {
    return fallbackPath;
  }

  const candidate = `${from.pathname}${from.search || ''}${from.hash || ''}`;
  if (!candidate.startsWith('/') || candidate.startsWith('//')) {
    return fallbackPath;
  }

  const basePrefix = allowedPrefix === '/' ? '' : allowedPrefix.replace(/\/+$/, '');
  const loginPath = `${basePrefix}/login`;
  const signupPath = `${basePrefix}/signup`;
  if (candidate.startsWith(loginPath) || candidate.startsWith(signupPath)) {
    return fallbackPath;
  }

  if (basePrefix && !from.pathname.startsWith(basePrefix)) {
    return fallbackPath;
  }

  return candidate;
}
