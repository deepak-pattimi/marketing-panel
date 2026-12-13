import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { DialogContext } from './dialogContext';
import { inferDialogMeta, registerDialogHandlers } from './dialogBridge';
import '../css/DialogModal.css';

const ICON_BY_TONE = {
  error: AlertCircle,
  danger: AlertTriangle,
  warning: AlertTriangle,
  success: CheckCircle2,
  info: Info,
};

/**
 * Global frosted-glass modal provider that replaces native browser alert()/confirm()
 * dialogs across Admin, Host, Staff, Agent, and Support portals.
 */
export default function DialogProvider({ children }) {
  const [queue, setQueue] = useState([]);
  const confirmBtnRef = useRef(null);
  const counterRef = useRef(0);

  const enqueueDialog = useCallback((mode, message, options = {}) => {
    const text = String(message ?? '').trim();
    const meta = inferDialogMeta(text, options, mode);
    const id = `dialog-${Date.now()}-${++counterRef.current}`;

    return new Promise((resolve) => {
      setQueue((prev) => [
        ...prev,
        {
          id,
          mode,
          message: text,
          ...meta,
          resolve,
        },
      ]);
    });
  }, []);

  const showAlert = useCallback(
    (message, options) => enqueueDialog('alert', message, options),
    [enqueueDialog]
  );

  const showConfirm = useCallback(
    (message, options) => enqueueDialog('confirm', message, options),
    [enqueueDialog]
  );

  useEffect(() => {
    registerDialogHandlers({ showAlert, showConfirm });
    return () => registerDialogHandlers({ showAlert: null, showConfirm: null });
  }, [showAlert, showConfirm]);

  const activeDialog = queue[0] || null;

  const resolveActive = useCallback((accepted) => {
    setQueue((prev) => {
      if (prev.length === 0) return prev;
      const [current, ...rest] = prev;
      current.resolve(Boolean(accepted));
      return rest;
    });
  }, []);

  useEffect(() => {
    if (!activeDialog) return;
    confirmBtnRef.current?.focus();

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        resolveActive(activeDialog.mode === 'alert');
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [activeDialog, resolveActive]);

  const contextValue = useMemo(
    () => ({ showAlert, showConfirm }),
    [showAlert, showConfirm]
  );

  const Icon = activeDialog ? (ICON_BY_TONE[activeDialog.tone] || Info) : Info;

  return (
    <DialogContext.Provider value={contextValue}>
      {children}
      {activeDialog && (
        <div
          className="app-dialog-overlay"
          onClick={() => resolveActive(activeDialog.mode === 'alert')}
          role="presentation"
        >
          <div
            className="app-dialog-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="app-dialog-title"
            aria-describedby="app-dialog-message"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="app-dialog-top">
              <span className={`app-dialog-icon tone-${activeDialog.tone}`} aria-hidden="true">
                <Icon size={20} strokeWidth={2.2} />
              </span>
              <button
                type="button"
                className="app-dialog-close"
                onClick={() => resolveActive(activeDialog.mode === 'alert')}
                aria-label="Close dialog"
              >
                <X size={16} />
              </button>
            </div>

            <h2 id="app-dialog-title" className="app-dialog-title">
              {activeDialog.title}
            </h2>

            <p id="app-dialog-message" className="app-dialog-message">
              {activeDialog.message}
            </p>

            <div className="app-dialog-actions">
              {activeDialog.mode === 'confirm' && (
                <button
                  type="button"
                  className="app-dialog-btn-cancel"
                  onClick={() => resolveActive(false)}
                >
                  {activeDialog.cancelText}
                </button>
              )}
              <button
                ref={confirmBtnRef}
                type="button"
                className={`app-dialog-btn-confirm tone-${activeDialog.tone}`}
                onClick={() => resolveActive(true)}
              >
                {activeDialog.confirmText}
              </button>
            </div>
          </div>
        </div>
      )}
    </DialogContext.Provider>
  );
}
