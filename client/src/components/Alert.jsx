// Alert Component for Notifications
import React from 'react';

export default function Alert({ type = 'info', message, onClose }) {
  const styles = {
    success: 'bg-green-900 border-green-500 text-green-200',
    error: 'bg-red-900 border-red-500 text-red-200',
    warning: 'bg-yellow-900 border-yellow-500 text-yellow-200',
    info: 'bg-blue-900 border-blue-500 text-blue-200',
  };

  const icons = {
    success: '✓',
    error: '✕',
    warning: '⚠',
    info: 'ℹ',
  };

  return (
    <div className={`border-l-4 p-4 rounded ${styles[type]} mb-4 flex items-center justify-between`}>
      <div className="flex items-center">
        <span className="text-xl mr-3">{icons[type]}</span>
        <span>{message}</span>
      </div>
      {onClose && (
        <button onClick={onClose} className="ml-4 text-xl hover:opacity-75">
          ×
        </button>
      )}
    </div>
  );
}
