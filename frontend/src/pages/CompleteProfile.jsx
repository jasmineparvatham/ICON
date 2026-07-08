import { useState, useContext, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import styles from './CompleteProfile.module.css';

const CompleteProfile = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    name: user?.name || '',
    username: user?.username || '',
    skills: '',
    interests: '',
    bio: '',
    github: '',
    linkedin: '',
    portfolio: ''
  });

  const [avatarUrl, setAvatarUrl] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Calculate progress
    const totalFields = 11;
    let filled = 0;
    Object.values(formData).forEach(val => {
      if (val && val.toString().trim() !== '') filled++;
    });
    if (avatarUrl) filled++;
    
    // Scale to 100% (9 total trackable items)
    setProgress(Math.min(100, Math.floor((filled / 9) * 100)));
  }, [formData, avatarUrl]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const formPayload = new FormData();
      formPayload.append('file', file);
      const config = { headers: { 'Content-Type': 'multipart/form-data' } };
      const { data } = await axios.post('/api/upload', formPayload, config);
      setAvatarUrl(data.url);
    } catch (err) {
      console.error('Upload failed', err);
      // For fallback UI if upload endpoint isn't fully ready
      setAvatarUrl(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!formData.name || !formData.username) {
      setError('Please fill in all required fields.');
      setLoading(false);
      return;
    }

    try {
      const payload = {
        ...formData,
        avatar: avatarUrl,
        skills: formData.skills.split(',').map(s => s.trim()).filter(Boolean),
        interests: formData.interests.split(',').map(i => i.trim()).filter(Boolean),
        profileCompleted: true
      };

      await axios.put('/api/auth/profile', payload);
      
      // Strict redirect flow requested by user:
      // Invalidate auth completely, force user to login again.
      await logout();
      navigate('/login', { replace: true });

    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile');
      setLoading(false);
    }
  };

  const getInitials = () => {
    if (formData.name) return formData.name.charAt(0).toUpperCase();
    if (user?.name) return user.name.charAt(0).toUpperCase();
    return 'U';
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.header}>
          <h1>Complete Your Profile</h1>
          <p>Let's personalize your ICON experience before you dive in.</p>
        </div>

        <div className={styles.progressContainer}>
          <div className={styles.progressBar} style={{ width: `${progress}%` }}></div>
        </div>

        {error && <div className="alert alert-danger" style={{marginBottom: '2rem'}}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className={styles.profilePicSection}>
            <div className={styles.avatarPlaceholder}>
              {avatarUrl ? <img src={avatarUrl} alt="Avatar" /> : getInitials()}
            </div>
            <div>
              <h3 style={{ margin: '0 0 0.5rem 0', color: 'var(--text-primary)' }}>Profile Picture</h3>
              <p style={{ margin: '0 0 1rem 0', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Upload a professional photo or avatar</p>
              <button 
                type="button" 
                className={styles.uploadBtn}
                onClick={() => fileInputRef.current.click()}
              >
                Choose Image
              </button>
              <input 
                type="file" 
                ref={fileInputRef} 
                className={styles.fileInputHidden} 
                accept="image/*"
                onChange={handleFileChange}
              />
            </div>
          </div>

          <div className={styles.formGrid}>
            <div className={styles.formGroup}>
              <label>Full Name *</label>
              <input type="text" name="name" className={styles.input} value={formData.name} onChange={handleChange} required />
            </div>
            
            <div className={styles.formGroup}>
              <label>Username *</label>
              <input type="text" name="username" className={styles.input} value={formData.username} onChange={handleChange} required />
            </div>


            <div className={`${styles.formGroup} ${styles.fullWidth}`}>
              <label>Professional Bio</label>
              <textarea name="bio" className={`${styles.input} ${styles.textarea}`} value={formData.bio} onChange={handleChange} placeholder="Tell your future collaborators about your goals..."></textarea>
            </div>

            <div className={styles.formGroup}>
              <label>Skills (comma separated)</label>
              <input type="text" name="skills" className={styles.input} value={formData.skills} onChange={handleChange} placeholder="React, Node.js, Python" />
            </div>

            <div className={styles.formGroup}>
              <label>Interests (comma separated)</label>
              <input type="text" name="interests" className={styles.input} value={formData.interests} onChange={handleChange} placeholder="Machine Learning, Web Dev, UI/UX" />
            </div>

            <div className={`${styles.formGroup} ${styles.fullWidth}`}>
              <h3 style={{ margin: '1rem 0 0.5rem 0', color: 'var(--text-primary)', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '0.5rem' }}>Social Links</h3>
            </div>

            <div className={styles.formGroup}>
              <label>GitHub Profile</label>
              <input type="url" name="github" className={styles.input} value={formData.github} onChange={handleChange} placeholder="https://github.com/..." />
            </div>

            <div className={styles.formGroup}>
              <label>LinkedIn Profile</label>
              <input type="url" name="linkedin" className={styles.input} value={formData.linkedin} onChange={handleChange} placeholder="https://linkedin.com/in/..." />
            </div>

            <div className={`${styles.formGroup} ${styles.fullWidth}`}>
              <label>Personal Portfolio</label>
              <input type="url" name="portfolio" className={styles.input} value={formData.portfolio} onChange={handleChange} placeholder="https://..." />
            </div>
          </div>

          <button type="submit" className={styles.submitBtn} disabled={loading}>
            {loading ? 'Finalizing...' : 'Save Profile & Login'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CompleteProfile;
