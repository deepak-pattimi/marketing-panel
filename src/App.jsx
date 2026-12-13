import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import ErrorBoundary from './components/ErrorBoundary';
import DialogProvider from './context/DialogProvider';
import ToastProvider from './context/ToastProvider';
import MarketingLayout from './layouts/MarketingLayout';
import MarketingAdmin from './pages/MarketingAdmin';
import './css/App.css';
import './css/AdminGlass.css';
import './css/PortalGlass.css';

export default function App() {
  return (
    <BrowserRouter>
      <ErrorBoundary>
        <ToastProvider>
          <DialogProvider>
            <Routes>
              <Route path="/" element={<MarketingLayout />}>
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
