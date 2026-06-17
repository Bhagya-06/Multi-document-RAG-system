import React from 'react';

export const Loader = ({ message }) => {
  if (!message) return null;

  return (
    <div className="loader-overlay">
      <div className="loader">
        <div className="spinner"></div>
        <p>{message}</p>
      </div>
    </div>
  );
};

export default Loader;
