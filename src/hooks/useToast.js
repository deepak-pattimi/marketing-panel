import { useContext } from 'react';
import { ToastContext } from '../context/toastContext';

const NOOP_TOAST = {
  showToast: () => null,
  success: () => null,
  error: () => null,
  info: () => null,
  dismissToast: () => {},
};

export function useToast() {
  const ctx = useContext(ToastContext);
  return ctx || NOOP_TOAST;
}
