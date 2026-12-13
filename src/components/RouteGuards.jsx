import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { resolveSafePortalRedirect } from '../utils/portalRedirect';

/**
 * Restricts routes to authenticated users, redirecting guests to the portal login route.
 */
export function ProtectedRoute({ isAuthenticated, redirectTo, children }) {
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to={redirectTo} replace state={{ from: location }} />;
  }

  return children || <Outlet />;
}

/**
 * Restricts login/signup pages to unauthenticated users so browser back navigation
 * never returns an authenticated user to the sign-in screen.
 */
export function PublicOnlyRoute({ isAuthenticated, redirectTo, allowedPrefix = redirectTo, children }) {
  const location = useLocation();

  if (isAuthenticated) {
    const target = resolveSafePortalRedirect(location.state, redirectTo, allowedPrefix);
    return <Navigate to={target} replace />;
  }

  return children || <Outlet />;
}
