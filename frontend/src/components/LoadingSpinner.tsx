import React from 'react';
import './LoadingSpinner.css';

const LoadingSpinner: React.FC = () => {
  return (
    <div className="spinner-wrapper">
      <div className="spinner" />
      <p>Chargement...</p>
    </div>
  );
};

export default LoadingSpinner;
