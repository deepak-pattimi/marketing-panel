import React, { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { marketingAuth } from './authService';
import ErrorBoundary from './components/ErrorBoundary';
import { ProtectedRoute, PublicOnlyRoute } from './components/RouteGuards';
import DialogProvider from './context/DialogProvider';
import ToastProvider from './context/ToastProvider';
import MarketingLayout from './layouts/MarketingLayout';
import Login from './pages/Login';
import MarketingAdmin from './pages/MarketingAdmin';
import './css/App.css';
import './css/AdminGlass.css';
import './css/PortalGlass.css';

export default function App() {
  const [user, setUser] = useState(marketingAuth.currentUser);

  useEffect(() => {
    return marketingAuth.onAuthStateChanged((nextUser) => {
      setUser(nextUser);
    });
  }, []);

  const isAuthenticated = Boolean(user);

  return (
    <BrowserRouter>
      <ErrorBoundary>
        <ToastProvider>
          <DialogProvider>
            <Routes>
              <Route
                path="/login"
                element={
                  <PublicOnlyRoute isAuthenticated={isAuthenticated} redirectTo="/" allowedPrefix="/">
                    <Login />
                  </PublicOnlyRoute>
                }
              />
              <Route
                path="/"
                element={
                  <ProtectedRoute isAuthenticated={isAuthenticated} redirectTo="/login">
                    <MarketingLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<MarketingAdmin />} />
                <Route path="marketing" element={<MarketingAdmin />} />
              </Route>
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </DialogProvider>
        </ToastProvider>
      </ErrorBoundary>
    </BrowserRouter>
  );
}
