import { useState, useContext, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import styles from './Auth.module.css';

const Signup = () => {
  const [formData, setFormData] = useState({
    username: '',
    name: '',
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [passwordValidations, setPasswordValidations] = useState({
    length: false,
    upper: false,
    lower: false,
    number: false,
    special: false
  });
  
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    const pw = formData.password;
    setPasswordValidations({
      length: pw.length >= 8,
      upper: /[A-Z]/.test(pw),
      lower: /[a-z]/.test(pw),
      number: /\d/.test(pw),
      special: /[@$!%*?&]/.test(pw)
    });
  }, [formData.password]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const allValid = Object.values(passwordValidations).every(Boolean);
    if (!allValid) {
      setError('Please ensure your password meets all requirements.');
      return;
    }
    
    try {
      await register(formData);
      navigate('/complete-profile');
    } catch (err) {
      setError(err);
    }
  };

  return (
    <div className={styles.authContainer}>
      <div className={`${styles.authCard} card`}>
        <h1 className={styles.title}>Join ICON</h1>
        <p className={styles.subtitle}>Create an account to start collaborating.</p>
        
        {error && <div className={styles.error}>{error}</div>}
        
        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.row}>
            <div className={styles.inputGroup}>
              <label>Name</label>
              <input type="text" name="name" className="input-field" value={formData.name} onChange={handleChange} required />
            </div>
            <div className={styles.inputGroup}>
              <label>Username</label>
              <input type="text" name="username" className="input-field" value={formData.username} onChange={handleChange} required />
            </div>
          </div>
          
          <div className={styles.inputGroup}>
            <label>Email</label>
            <input type="email" name="email" className="input-field" value={formData.email} onChange={handleChange} required />
          </div>
          <div className={styles.inputGroup}>
            <label>Password</label>
            <input type="password" name="password" className="input-field" value={formData.password} onChange={handleChange} required />
          </div>
          
          {formData.password && (
            <div className={styles.passwordValidations} style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '1rem', display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
              <div style={{ color: passwordValidations.length ? 'var(--success-color)' : 'inherit' }}>
                {passwordValidations.length ? '✓' : '○'} At least 8 characters
              </div>
              <div style={{ color: passwordValidations.upper ? 'var(--success-color)' : 'inherit' }}>
                {passwordValidations.upper ? '✓' : '○'} 1 uppercase letter
              </div>
              <div style={{ color: passwordValidations.lower ? 'var(--success-color)' : 'inherit' }}>
                {passwordValidations.lower ? '✓' : '○'} 1 lowercase letter
              </div>
              <div style={{ color: passwordValidations.number ? 'var(--success-color)' : 'inherit' }}>
                {passwordValidations.number ? '✓' : '○'} 1 number
              </div>
              <div style={{ color: passwordValidations.special ? 'var(--success-color)' : 'inherit' }}>
                {passwordValidations.special ? '✓' : '○'} 1 special character (@$!%*?&)
              </div>
            </div>
          )}

          <button type="submit" className="btn btn-primary" style={{width: '100%', marginTop: '1rem'}}>
            Sign Up
          </button>
        </form>
        
        <p className={styles.switchText}>
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
    </div>
  );
};

export default Signup;
