import React from 'react';

export const ErrorMessage = ({ message, onClose }) => {
  if (!message) return null;

  return (
    <div className="error-banner">
      <div className="error-content">
        <span className="error-icon">❌</span>
        <span>{message}</span>
      </div>
      {onClose && (
        <button className="close-btn" onClick={onClose}>×</button>
      )}
    </div>
  );
};

export default ErrorMessage;
