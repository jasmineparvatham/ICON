import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import styles from './Login.module.css'; // Reusing Login styles for consistency

const CompleteProfile = () => {
  const { user, setUser } = useContext(AuthContext);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: user?.name || '',
    username: user?.username || '',
    college: '',
    department: '',
    year: '',
    skills: '',
    interests: '',
    bio: '',
    github: '',
    linkedin: '',
    portfolio: ''
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!formData.name || !formData.username || !formData.college || !formData.department || !formData.year) {
      setError('Please fill in all required fields.');
      setLoading(false);
      return;
    }

    try {
      const payload = {
        ...formData,
        skills: formData.skills.split(',').map(s => s.trim()).filter(s => s),
        interests: formData.interests.split(',').map(i => i.trim()).filter(i => i),
        profileCompleted: true
      };

      const { data } = await axios.put('http://localhost:5000/api/auth/profile', payload);
      setUser(data);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.authContainer} style={{ minHeight: '80vh', padding: '2rem 0' }}>
      <div className={styles.authCard} style={{ maxWidth: '800px', width: '100%' }}>
        <div className={styles.authHeader}>
          <h2>Complete Your Profile</h2>
          <p>Welcome to ICON! Let's get your profile set up so you can start collaborating.</p>
        </div>

        {error && <div className={styles.errorAlert}>{error}</div>}

        <form onSubmit={handleSubmit} className={styles.authForm}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className={styles.formGroup}>
              <label>Full Name *</label>
              <input type="text" name="name" value={formData.name} onChange={handleChange} required />
            </div>
            
            <div className={styles.formGroup}>
              <label>Username *</label>
              <input type="text" name="username" value={formData.username} onChange={handleChange} required />
            </div>

            <div className={styles.formGroup}>
              <label>College/University *</label>
              <input type="text" name="college" value={formData.college} onChange={handleChange} placeholder="e.g., NITK Surathkal" required />
            </div>

            <div className={styles.formGroup}>
              <label>Department *</label>
              <input type="text" name="department" value={formData.department} onChange={handleChange} placeholder="e.g., Information Technology" required />
            </div>
          </div>

          <div className={styles.formGroup}>
            <label>Graduation Year *</label>
            <input type="text" name="year" value={formData.year} onChange={handleChange} placeholder="e.g., 2026" required />
          </div>

          <div className={styles.formGroup}>
            <label>Bio</label>
            <textarea name="bio" value={formData.bio} onChange={handleChange} rows="3" placeholder="Tell us a bit about yourself..."></textarea>
          </div>

          <div className={styles.formGroup}>
            <label>Skills (comma separated)</label>
            <input type="text" name="skills" value={formData.skills} onChange={handleChange} placeholder="React, Node.js, Python" />
          </div>

          <div className={styles.formGroup}>
            <label>Interests (comma separated)</label>
            <input type="text" name="interests" value={formData.interests} onChange={handleChange} placeholder="Machine Learning, Web Dev, UI/UX" />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
            <div className={styles.formGroup}>
              <label>GitHub URL</label>
              <input type="url" name="github" value={formData.github} onChange={handleChange} placeholder="https://github.com/..." />
            </div>
            <div className={styles.formGroup}>
              <label>LinkedIn URL</label>
              <input type="url" name="linkedin" value={formData.linkedin} onChange={handleChange} placeholder="https://linkedin.com/in/..." />
            </div>
            <div className={styles.formGroup}>
              <label>Portfolio URL</label>
              <input type="url" name="portfolio" value={formData.portfolio} onChange={handleChange} placeholder="https://..." />
            </div>
          </div>

          <button type="submit" className={styles.submitBtn} disabled={loading} style={{ marginTop: '2rem' }}>
            {loading ? 'Saving...' : 'Complete Setup & Go to Dashboard'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CompleteProfile;
