import React from 'react';
import { Spinner } from 'react-bootstrap';

const LoadingSpinner = ({ message = "Loading...", size = "lg" }) => {
  return (
    <div className="loading-container">
      <div className="text-center">
        <Spinner 
          animation="border" 
          role="status" 
          size={size}
          style={{ color: '#667eea' }}
          className="mb-3"
        >
          <span className="visually-hidden">Loading...</span>
        </Spinner>
        <div className="loading-text">{message}</div>
      </div>
    </div>
  );
};

export default LoadingSpinner;