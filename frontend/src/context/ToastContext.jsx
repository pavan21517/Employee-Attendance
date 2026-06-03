import React, { createContext, useState, useContext, useCallback } from 'react';
import { FiCheckCircle, FiAlertCircle, FiInfo, FiX } from 'react-icons/Fi';

const ToastContext = createContext();

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'info', duration = 4000) => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts((prevToasts) => [...prevToasts, { id, message, type }]);

    setTimeout(() => {
      removeToast(id);
    }, duration);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prevToasts) => prevToasts.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {/* Toast Overlay Portal Container */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col space-y-2 max-w-sm w-full">
        {toasts.map((toast) => {
          let bgClass = 'bg-blue-600';
          let icon = <FiInfo className="h-5 w-5 text-white" />;
          
          if (toast.type === 'success') {
            bgClass = 'bg-emerald-600';
            icon = <FiCheckCircle className="h-5 w-5 text-white" />;
          } else if (toast.type === 'error') {
            bgClass = 'bg-red-600';
            icon = <FiAlertCircle className="h-5 w-5 text-white" />;
          } else if (toast.type === 'warning') {
            bgClass = 'bg-amber-500';
            icon = <FiAlertCircle className="h-5 w-5 text-white" />;
          }

          return (
            <div
              key={toast.id}
              className={`${bgClass} text-white px-4 py-3 rounded-lg shadow-xl flex items-center justify-between space-x-3 transform translate-y-0 transition-all duration-300 animate-bounce`}
              style={{
                animationDuration: '0.4s',
                animationIterationCount: 1
              }}
            >
              <div className="flex items-center space-x-2">
                {icon}
                <span className="text-sm font-medium">{toast.message}</span>
              </div>
              <button
                onClick={() => removeToast(toast.id)}
                className="text-white hover:text-slate-200 transition-colors focus:outline-none"
              >
                <FiX className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => useContext(ToastContext);
