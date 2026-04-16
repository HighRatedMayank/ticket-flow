"use client";
import { createContext, useState, useContext, useCallback } from 'react';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';

const ToastContext = createContext();

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'info') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);

    // Auto remove after 3s
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        zIndex: 50,
      }}>
        {toasts.map((toast) => (
          <div key={toast.id} style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            backgroundColor: 'var(--bg-card)',
            backdropFilter: 'blur(10px)',
            border: '1px solid var(--border-color)',
            padding: '12px 16px',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            borderLeft: `4px solid ${
              toast.type === 'success' ? 'var(--status-resolved)' : 
              toast.type === 'error' ? 'var(--priority-urgent)' : 
              'var(--primary)'
            }`,
            animation: 'slideIn 0.3s ease-out forwards',
            color: 'white',
            maxWidth: '300px'
          }}>
            {toast.type === 'success' && <CheckCircle size={20} color="var(--status-resolved)" />}
            {toast.type === 'error' && <AlertCircle size={20} color="var(--priority-urgent)" />}
            {toast.type === 'info' && <Info size={20} color="var(--primary)" />}
            
            <span style={{flex: 1, fontSize: '0.875rem'}}>{toast.message}</span>
            <button onClick={() => removeToast(toast.id)} style={{color: 'var(--text-secondary)'}}>
              <X size={16} />
            </button>
          </div>
        ))}
      </div>
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes slideIn {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
      `}} />
    </ToastContext.Provider>
  );
};

export const useToast = () => useContext(ToastContext);
