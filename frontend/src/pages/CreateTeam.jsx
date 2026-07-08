import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FiUsers, FiGlobe, FiLock } from 'react-icons/fi';
import Button from '../components/ui/Button';
import AuthContext from '../context/AuthContext';

const CreateTeam = () => {
  const [formData, setFormData] = useState({
    teamName: '',
    username: '',
    description: '',
    college: '',
    domain: '',
    visibility: 'Public',
    skillsRequired: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const skillsArray = formData.skillsRequired
        .split(',')
        .map(s => s.trim())
        .filter(s => s !== '');

      const payload = {
        ...formData,
        skillsRequired: skillsArray
      };

      const { data } = await axios.post('/api/teams', payload);
      navigate(`/teams/${data.username}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create team');
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Create a Team</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Establish an organization for your collaborations</p>
      </div>

      <div className="card" style={{ padding: '2rem' }}>
        {error && <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger-color)', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', border: '1px solid rgba(239, 68, 68, 0.2)' }}>{error}</div>}
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, color: 'var(--text-primary)' }}>Team Name *</label>
            <input 
              type="text" 
              name="teamName" 
              value={formData.teamName} 
              onChange={handleChange} 
              required 
              style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)' }}
              placeholder="e.g. RoboTech Labs"
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, color: 'var(--text-primary)' }}>Username (Unique URL) *</label>
            <input 
              type="text" 
              name="username" 
              value={formData.username} 
              onChange={handleChange} 
              required 
              style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)' }}
              placeholder="e.g. robotech"
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, color: 'var(--text-primary)' }}>Description *</label>
            <textarea 
              name="description" 
              value={formData.description} 
              onChange={handleChange} 
              required 
              rows="3"
              style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)', resize: 'vertical' }}
              placeholder="What does your team do?"
            ></textarea>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, color: 'var(--text-primary)' }}>College / University</label>
              <input 
                type="text" 
                name="college" 
                value={formData.college} 
                onChange={handleChange} 
                style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)' }}
                placeholder="Optional"
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, color: 'var(--text-primary)' }}>Domain</label>
              <input 
                type="text" 
                name="domain" 
                value={formData.domain} 
                onChange={handleChange} 
                style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)' }}
                placeholder="e.g. Robotics"
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, color: 'var(--text-primary)' }}>Skills Required (Comma separated)</label>
            <input 
              type="text" 
              name="skillsRequired" 
              value={formData.skillsRequired} 
              onChange={handleChange} 
              style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)' }}
              placeholder="e.g. React, Node.js, UI/UX"
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, color: 'var(--text-primary)' }}>Visibility</label>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button 
                type="button" 
                onClick={() => setFormData({ ...formData, visibility: 'Public' })}
                style={{ flex: 1, padding: '1rem', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', border: formData.visibility === 'Public' ? '2px solid var(--primary-color)' : '1px solid var(--border-color)', backgroundColor: formData.visibility === 'Public' ? 'rgba(99, 102, 241, 0.1)' : 'transparent', color: 'var(--text-primary)', cursor: 'pointer' }}
              >
                <FiGlobe /> Public
              </button>
              <button 
                type="button" 
                onClick={() => setFormData({ ...formData, visibility: 'Private' })}
                style={{ flex: 1, padding: '1rem', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', border: formData.visibility === 'Private' ? '2px solid var(--primary-color)' : '1px solid var(--border-color)', backgroundColor: formData.visibility === 'Private' ? 'rgba(99, 102, 241, 0.1)' : 'transparent', color: 'var(--text-primary)', cursor: 'pointer' }}
              >
                <FiLock /> Private
              </button>
            </div>
          </div>

          <div style={{ marginTop: '1rem' }}>
            <Button type="submit" variant="primary" disabled={loading} style={{ width: '100%' }}>
              {loading ? 'Creating...' : 'Create Team'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateTeam;
