import { useEffect, useRef } from 'react';
import { LogOut, X } from 'lucide-react';
import '../css/SignOutConfirmModal.css';

/**
 * Confirmation dialog shown before ending the user's portal session.
 */
export default function SignOutConfirmModal({
  isOpen,
  userName,
  portalName = 'Master Admin',
  isSubmitting = false,
  error = '',
  onCancel,
  onConfirm,
}) {
  const cancelBtnRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    cancelBtnRef.current?.focus();

    const onKeyDown = (event) => {
      if (event.key === 'Escape' && !isSubmitting) {
        onCancel();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isSubmitting, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      className="signout-modal-overlay"
      onClick={() => { if (!isSubmitting) onCancel(); }}
      role="presentation"
    >
      <div
        className="signout-modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="signout-modal-title"
        aria-describedby="signout-modal-desc"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="signout-modal-top">
          <span className="signout-modal-icon" aria-hidden="true">
            <LogOut size={20} strokeWidth={2} />
          </span>
          <button
            type="button"
            className="signout-modal-close"
            onClick={onCancel}
            disabled={isSubmitting}
            aria-label="Close confirmation"
          >
            <X size={16} />
          </button>
        </div>

        <h2 id="signout-modal-title" className="signout-modal-title">
          Sign out of {portalName}?
        </h2>
        <p id="signout-modal-desc" className="signout-modal-message">
          You will be returned to the sign-in screen and will need to sign in again to access the workspace.
        </p>

        {userName && (
          <div className="signout-modal-user" title={userName}>
            Signed in as {userName}
          </div>
        )}

        {error && (
          <p role="alert" className="signout-modal-error">
            {error}
          </p>
        )}

        <div className="signout-modal-actions">
          <button
            ref={cancelBtnRef}
            type="button"
            className="signout-btn-cancel"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="signout-btn-confirm"
            onClick={onConfirm}
            disabled={isSubmitting}
          >
            <LogOut size={15} />
            {isSubmitting ? 'Signing out...' : 'Yes, Sign out'}
          </button>
        </div>
      </div>
    </div>
  );
}
