import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { ToastContext } from './toastContext';
import '../css/Toast.css';

const DEFAULT_DURATION_MS = 3800;
const EXIT_ANIMATION_MS = 220;
const MAX_VISIBLE_TOASTS = 4;

const ICON_BY_TYPE = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
};

export default function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Map());
  const counterRef = useRef(0);

  const clearTimer = useCallback((id) => {
    const existing = timersRef.current.get(id);
    if (existing) {
      clearTimeout(existing);
      timersRef.current.delete(id);
    }
  }, []);

  const removeToastImmediately = useCallback((id) => {
    clearTimer(id);
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, [clearTimer]);

  const dismissToast = useCallback((id) => {
    clearTimer(id);
    setToasts((prev) => prev.map((item) => (
      item.id === id ? { ...item, exiting: true } : item
    )));
    const exitTimer = setTimeout(() => {
      removeToastImmediately(id);
    }, EXIT_ANIMATION_MS);
    timersRef.current.set(id, exitTimer);
  }, [clearTimer, removeToastImmediately]);

  const scheduleAutoDismiss = useCallback((id, duration) => {
    if (!duration || duration <= 0) return;
    clearTimer(id);
    const timer = setTimeout(() => {
      dismissToast(id);
    }, duration);
    timersRef.current.set(id, timer);
  }, [clearTimer, dismissToast]);

  const showToast = useCallback((message, options = {}) => {
    const text = String(message ?? '').trim();
    if (!text) return null;

    const type = options.type || 'success';
    const title = options.title || '';
    const duration = typeof options.duration === 'number' ? options.duration : DEFAULT_DURATION_MS;
    const id = `toast-${Date.now()}-${++counterRef.current}`;

    setToasts((prev) => {
      const next = [
        ...prev,
        { id, type, title, message: text, duration, exiting: false },
      ];
      return next.length > MAX_VISIBLE_TOASTS
        ? next.slice(next.length - MAX_VISIBLE_TOASTS)
        : next;
    });

    scheduleAutoDismiss(id, duration);
    return id;
  }, [scheduleAutoDismiss]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const contextValue = useMemo(() => ({
    showToast,
    success: (message, options) => showToast(message, { ...options, type: 'success' }),
    error: (message, options) => showToast(message, { ...options, type: 'error' }),
    info: (message, options) => showToast(message, { ...options, type: 'info' }),
    dismissToast,
  }), [showToast, dismissToast]);

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      <div className="qin-toast-viewport" aria-live="polite" aria-relevant="additions text">
        {toasts.map((item) => {
          const Icon = ICON_BY_TYPE[item.type] || CheckCircle2;
          return (
            <div
              key={item.id}
              role={item.type === 'error' ? 'alert' : 'status'}
              className={`qin-toast qin-toast--${item.type} ${item.exiting ? 'is-exiting' : ''}`}
              onMouseEnter={() => clearTimer(item.id)}
              onMouseLeave={() => scheduleAutoDismiss(item.id, Math.min(item.duration || DEFAULT_DURATION_MS, 2000))}
            >
              <span className="qin-toast-icon" aria-hidden="true">
                <Icon size={18} strokeWidth={2.25} />
              </span>
              <div className="qin-toast-body">
                {item.title && <div className="qin-toast-title">{item.title}</div>}
                <div className="qin-toast-message">{item.message}</div>
              </div>
              <button
                type="button"
                className="qin-toast-close"
                aria-label="Dismiss notification"
                onClick={() => dismissToast(item.id)}
              >
                <X size={14} strokeWidth={2.25} />
              </button>
              {item.duration > 0 && !item.exiting && (
                <span
                  className="qin-toast-progress"
                  style={{ animationDuration: `${item.duration}ms` }}
                  aria-hidden="true"
                />
              )}
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}
