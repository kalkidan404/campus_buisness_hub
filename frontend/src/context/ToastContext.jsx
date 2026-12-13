import { createContext, useCallback, useContext, useState } from 'react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (message, variant = 'success') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, message, variant }]);
      if (variant !== 'error') {
        setTimeout(() => {
          dismissToast(id);
        }, 5000);
      }
    },
    [dismissToast]
  );

  return (
    <ToastContext.Provider value={{ addToast, dismissToast }}>
      {children}
      <div className="cbh-toast-stack" aria-live="polite">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`cbh-toast ${t.variant === 'error' ? 'cbh-toast-error' : ''}`}
            role={t.variant === 'error' ? 'alert' : 'status'}
          >
            <span className="small">{t.message}</span>
            <button
              type="button"
              className="cbh-icon-btn"
              style={{ width: 28, height: 28 }}
              aria-label="Dismiss notification"
              onClick={() => dismissToast(t.id)}
            >
              <i className="bi bi-x-lg" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
