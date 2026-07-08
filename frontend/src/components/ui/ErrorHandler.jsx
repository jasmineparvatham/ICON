import React from 'react';
import { FiAlertTriangle, FiRefreshCw } from 'react-icons/fi';
import Button from './Button';

const ErrorHandler = ({ error, onRetry, message = 'Something went wrong', fullHeight = false }) => {
  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      justifyContent: 'center', 
      padding: '3rem', 
      textAlign: 'center',
      minHeight: fullHeight ? '60vh' : 'auto',
      backgroundColor: 'var(--bg-card)',
      borderRadius: 'var(--radius-lg)',
      border: '1px solid var(--border-color)',
      margin: '1rem 0'
    }}>
      <div style={{ 
        width: '64px', 
        height: '64px', 
        borderRadius: '50%', 
        backgroundColor: 'rgba(239, 68, 68, 0.1)', 
        color: 'var(--danger-color)', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        fontSize: '2rem',
        marginBottom: '1.5rem'
      }}>
        <FiAlertTriangle />
      </div>
      <h3 style={{ margin: '0 0 0.5rem 0', color: 'var(--text-primary)', fontSize: '1.25rem' }}>
        {message}
      </h3>
      {error && (
        <p style={{ margin: '0 0 1.5rem 0', color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: '400px' }}>
          {typeof error === 'string' ? error : error?.response?.data?.message || error.message || 'An unexpected error occurred.'}
        </p>
      )}
      {onRetry && (
        <Button variant="outline" onClick={onRetry} icon={<FiRefreshCw />}>
          Try Again
        </Button>
      )}
    </div>
  );
};

export default ErrorHandler;
