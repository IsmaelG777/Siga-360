import React from 'react';
import { MaterialIcon } from './MaterialIcon';

interface ToastProps {
  message: string | null;
  type?: 'success' | 'info' | 'warning';
}

export const Toast: React.FC<ToastProps> = ({ message, type = 'success' }) => {
  const iconName =
    type === 'warning' ? 'warning' : type === 'info' ? 'info' : 'check_circle';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-6 right-6 z-50 transition-all duration-200 pointer-events-none flex items-center gap-2.5 px-4 py-3 rounded-xl bg-primary-container text-on-primary shadow-xl max-w-md ${
        message ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
      }`}
    >
      <MaterialIcon name={iconName} className="text-secondary-fixed text-[20px] shrink-0" filled />
      <span className="text-[13px] font-medium leading-snug">{message}</span>
    </div>
  );
};
