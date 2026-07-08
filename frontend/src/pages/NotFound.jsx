import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiHome, FiArrowLeft } from 'react-icons/fi';
import Button from '../components/ui/Button';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      justifyContent: 'center', 
      height: '60vh', 
      textAlign: 'center',
      padding: '0 1rem'
    }}>
      <h1 style={{ fontSize: '6rem', margin: '0', color: 'var(--primary-color)', lineHeight: '1' }}>404</h1>
      <h2 style={{ fontSize: '2rem', margin: '1rem 0', color: 'var(--text-primary)' }}>Page Not Found</h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', maxWidth: '400px' }}>
        We couldn't find the page you're looking for. It might have been removed, renamed, or didn't exist in the first place.
      </p>
      
      <div style={{ display: 'flex', gap: '1rem' }}>
        <Button variant="outline" icon={<FiArrowLeft />} onClick={() => navigate(-1)}>
          Go Back
        </Button>
        <Link to="/dashboard" style={{ textDecoration: 'none' }}>
          <Button variant="primary" icon={<FiHome />}>
            Back to Dashboard
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
