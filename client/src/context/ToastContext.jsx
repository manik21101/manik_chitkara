import { createContext, useCallback, useContext, useState } from 'react';
import {
  AlertCircleIcon,
  AlertTriangleIcon,
  CheckCircleIcon,
  InfoIcon
} from '../components/common/Icons';

const ToastContext = createContext(null);

const TOAST_STYLES = {
  success: { cls: 'hs-toast-success', Icon: CheckCircleIcon },
  error: { cls: 'hs-toast-error', Icon: AlertCircleIcon },
  warning: { cls: 'hs-toast-warning', Icon: AlertTriangleIcon },
  info: { cls: 'hs-toast-info', Icon: InfoIcon }
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = 'info', duration = 4000) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, message, type }]);
      if (duration > 0) {
        setTimeout(() => removeToast(id), duration);
      }
    },
    [removeToast]
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="no-print position-fixed bottom-4 right-4 z-index-50 d-flex flex-column gap-2 width-limit-sm w-100 pointer-events-none px-3 px-sm-0">
        {toasts.map((toast) => {
          const style = TOAST_STYLES[toast.type] || TOAST_STYLES.info;
          const Icon = style.Icon;
          return (
            <div
              key={toast.id}
              className={`pointer-events-auto hs-toast d-flex align-items-center justify-content-between gap-3 small fw-medium transition-all ${style.cls}`}
            >
              <div className="d-flex align-items-center gap-2 min-w-0">
                <Icon className="icon-size-4 shrink-0" />
                <span>{toast.message}</span>
              </div>
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                className="btn btn-sm p-0 border-0 bg-transparent text-reset opacity-80 hover-opacity-full fw-bold"
                aria-label="Close notification"
              >
                ✕
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
};
