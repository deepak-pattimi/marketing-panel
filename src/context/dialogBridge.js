let dialogHandlers = {
  showAlert: null,
  showConfirm: null,
};

export function registerDialogHandlers(handlers) {
  dialogHandlers = handlers || { showAlert: null, showConfirm: null };
}

/**
 * Infers visual tone and default title from a dialog message when not passed explicitly.
 */
export function inferDialogMeta(message, options = {}, mode = 'alert') {
  const text = String(message ?? '').trim();
  const lower = text.toLowerCase();

  if (mode === 'confirm') {
    const isDanger = /\b(delete|remove|revoke|deny|reset|completely)\b/.test(lower);
    return {
      tone: options.tone || (isDanger ? 'danger' : 'warning'),
      title: options.title || (isDanger ? 'Confirm Action' : 'Please Confirm'),
      confirmText: options.confirmText || (isDanger ? 'Yes, Continue' : 'Confirm'),
      cancelText: options.cancelText || 'Cancel',
    };
  }

  let tone = options.tone;
  if (!tone) {
    if (/\b(copied|success|created|updated|saved|new password)\b/.test(lower) && !/\bfailed\b/.test(lower)) {
      tone = 'success';
    } else if (/\b(fail|failed|error|crash|invalid|required|denied|minimum|exceeds|cannot|unable|must|incorrect|missing)\b/.test(lower)) {
      tone = 'error';
    } else {
      tone = 'info';
    }
  }

  const defaultTitle =
    tone === 'error'
      ? 'Action Could Not Complete'
      : tone === 'success'
        ? 'Done'
        : tone === 'warning'
          ? 'Please Note'
          : 'Notice';

  return {
    tone,
    title: options.title || defaultTitle,
    confirmText: options.confirmText || 'OK',
    cancelText: options.cancelText || 'Cancel',
  };
}

export function showAlertModal(message, options = {}) {
  if (typeof dialogHandlers.showAlert === 'function') {
    return dialogHandlers.showAlert(message, options);
  }
  return Promise.resolve(true);
}

export function showConfirmModal(message, options = {}) {
  if (typeof dialogHandlers.showConfirm === 'function') {
    return dialogHandlers.showConfirm(message, options);
  }
  return Promise.resolve(false);
}
