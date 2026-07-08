import { useState, useContext, useRef } from 'react';
import axios from 'axios';
import { FiMail, FiStar, FiEdit3, FiSave, FiX, FiGithub, FiLinkedin, FiLink, FiMapPin, FiBriefcase, FiCamera, FiTrash2 } from 'react-icons/fi';
import AuthContext from '../context/AuthContext';
import Button from '../components/ui/Button';
import Avatar from '../components/ui/Avatar';
import Badge from '../components/ui/Badge';
import styles from './Profile.module.css';

const Profile = () => {
  const { user, setUser } = useContext(AuthContext); 
  
  const [isEditing, setIsEditing] = useState(false);
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    name: user?.name || '',
    username: user?.username || '',
    motto: user?.motto || '',
    bio: user?.bio || '',
    college: user?.college || '',
    department: user?.department || '',
    year: user?.year || '',
    domain: user?.domain || '',
    github: user?.github || '',
    linkedin: user?.linkedin || '',
    portfolio: user?.portfolio || '',
    profilePicture: user?.profilePicture || ''
  });

  const [skills, setSkills] = useState(user?.skills || []);
  const [interests, setInterests] = useState(user?.interests || []);
  
  const [skillInput, setSkillInput] = useState('');
  const [interestInput, setInterestInput] = useState('');
  
  const [loading, setLoading] = useState(false);

  if (!user) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Temporary local preview (DataURL) fallback
    const reader = new FileReader();
    reader.onload = (event) => {
      setFormData(prev => ({ ...prev, profilePicture: event.target.result }));
    };
    reader.readAsDataURL(file);

    // Attempt upload to backend
    const uploadData = new FormData();
    uploadData.append('file', file);
    try {
      const res = await axios.post('/api/upload', uploadData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data.url) {
        setFormData(prev => ({ ...prev, profilePicture: res.data.url }));
      }
    } catch (err) {
      console.warn('Backend upload failed, using local DataURL preview.', err);
    }
  };

  const handleAddTag = (e, type) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      if (type === 'skill' && skillInput.trim()) {
        if (!skills.includes(skillInput.trim())) setSkills([...skills, skillInput.trim()]);
        setSkillInput('');
      } else if (type === 'interest' && interestInput.trim()) {
        if (!interests.includes(interestInput.trim())) setInterests([...interests, interestInput.trim()]);
        setInterestInput('');
      }
    }
  };

  const removeTag = (tagToRemove, type) => {
    if (type === 'skill') setSkills(skills.filter(s => s !== tagToRemove));
    if (type === 'interest') setInterests(interests.filter(s => s !== tagToRemove));
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const submitData = {
        ...formData,
        skills,
        interests,
        profileCompleted: true // Ensure this remains true
      };

      const { data } = await axios.put('/api/auth/profile', submitData);
      
      setUser(data);
      setIsEditing(false);
    } catch (error) {
      console.error('Failed to update profile', error);
      alert('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.profileContainer}>
      <div className={styles.layout}>
        {/* Left Column: Identity Card */}
        <div className={styles.leftColumn}>
          <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
            
            <div style={{ position: 'relative', marginBottom: '1rem' }}>
              <Avatar src={formData.profilePicture || user.profilePicture} name={formData.name || user.name || user.username} size="lg" />
              {isEditing && (
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  style={{ position: 'absolute', bottom: 0, right: 0, background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 2px 5px rgba(0,0,0,0.2)' }}
                >
                  <FiCamera size={16} />
                </button>
              )}
              <input type="file" ref={fileInputRef} style={{ display: 'none' }} onChange={handleFileChange} accept="image/*" />
            </div>
            
            {isEditing ? (
              <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <input type="text" name="name" className={styles.inputField} value={formData.name} onChange={handleChange} placeholder="Full Name" style={{ textAlign: 'center' }} />
                <input type="text" name="username" className={styles.inputField} value={formData.username} onChange={handleChange} placeholder="Username" style={{ textAlign: 'center' }} />
                <input type="text" name="motto" className={styles.inputField} value={formData.motto} onChange={handleChange} placeholder="Motto" style={{ textAlign: 'center' }} />
              </div>
            ) : (
              <div>
                <h1 className={styles.name}>{user.name}</h1>
                <p className={styles.username}>@{user.username}</p>
                <p className={styles.motto}>{user.motto || 'Software Engineer'}</p>
              </div>
            )}

            <div className={styles.divider}></div>

            <div className={styles.socialLinks}>
              <div className={styles.socialItem}>
                <FiMail /> <span>{user.email}</span>
              </div>
              
              {isEditing ? (
                <>
                  <div className={styles.socialInputItem}>
                    <FiGithub />
                    <input type="text" name="github" className={styles.inputField} value={formData.github} onChange={handleChange} placeholder="GitHub URL" />
                  </div>
                  <div className={styles.socialInputItem}>
                    <FiLinkedin />
                    <input type="text" name="linkedin" className={styles.inputField} value={formData.linkedin} onChange={handleChange} placeholder="LinkedIn URL" />
                  </div>
                  <div className={styles.socialInputItem}>
                    <FiLink />
                    <input type="text" name="portfolio" className={styles.inputField} value={formData.portfolio} onChange={handleChange} placeholder="Portfolio URL" />
                  </div>
                </>
              ) : (
                <>
                  {user.github && user.github !== 'github.com' && (
                    <div className={styles.socialItem}>
                      <FiGithub /> <a href={user.github.startsWith('http') ? user.github : `https://${user.github}`} target="_blank" rel="noreferrer">GitHub</a>
                    </div>
                  )}
                  {user.linkedin && user.linkedin !== 'linkedin.com' && (
                    <div className={styles.socialItem}>
                      <FiLinkedin /> <a href={user.linkedin.startsWith('http') ? user.linkedin : `https://${user.linkedin}`} target="_blank" rel="noreferrer">LinkedIn</a>
                    </div>
                  )}
                  {user.portfolio && (
                    <div className={styles.socialItem}>
                      <FiLink /> <a href={user.portfolio.startsWith('http') ? user.portfolio : `https://${user.portfolio}`} target="_blank" rel="noreferrer">Portfolio</a>
                    </div>
                  )}
                </>
              )}
            </div>
            
            <div className={styles.divider}></div>

            <div style={{ width: '100%' }}>
              {isEditing ? (
                <div style={{ display: 'flex', gap: '0.5rem', flexDirection: 'column' }}>
                  <Button variant="primary" onClick={handleSave} disabled={loading} fullWidth icon={<FiSave />}>
                    {loading ? 'Saving...' : 'Save Changes'}
                  </Button>
                  <Button variant="ghost" onClick={() => setIsEditing(false)} disabled={loading} fullWidth>
                    Cancel
                  </Button>
                </div>
              ) : (
                <Button variant="secondary" onClick={() => setIsEditing(true)} fullWidth icon={<FiEdit3 />}>
                  Edit Profile
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Bio & Skills */}
        <div className={styles.rightColumn}>
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <h2 className={styles.sectionTitle}>About Me</h2>
            {isEditing ? (
              <textarea name="bio" className={styles.inputField} value={formData.bio} onChange={handleChange} rows="4" placeholder="Write a short professional bio..."></textarea>
            ) : (
              <p className={styles.bioText}>{user.bio || 'This user has not written a bio yet. They prefer to let their code do the talking.'}</p>
            )}
            
            <div className={styles.metaGrid}>
              <div className={styles.metaItem}>
                <div className={styles.metaIcon}><FiBriefcase /></div>
                <div style={{ width: '100%' }}>
                  <p className={styles.metaLabel}>Domain</p>
                  {isEditing ? (
                    <input type="text" name="domain" className={styles.inputField} value={formData.domain} onChange={handleChange} placeholder="e.g. AI / Web Dev" />
                  ) : (
                    <p className={styles.metaValue}>{user.domain || 'Not specified'}</p>
                  )}
                </div>
              </div>
              <div className={styles.metaItem}>
                <div className={styles.metaIcon}><FiMapPin /></div>
                <div style={{ width: '100%' }}>
                  <p className={styles.metaLabel}>Education</p>
                  {isEditing ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      <input type="text" name="college" className={styles.inputField} value={formData.college} onChange={handleChange} placeholder="College/University" />
                      <input type="text" name="department" className={styles.inputField} value={formData.department} onChange={handleChange} placeholder="Department" />
                      <input type="text" name="year" className={styles.inputField} value={formData.year} onChange={handleChange} placeholder="Graduation Year" />
                    </div>
                  ) : (
                    <p className={styles.metaValue}>
                      {user.college ? `${user.college} ${user.department ? `(${user.department})` : ''} ${user.year ? `- ${user.year}` : ''}` : 'Not specified'}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <h2 className={styles.sectionTitle}>Skills & Expertise</h2>
            
            <div className={styles.tagsGroup}>
              <h4 className={styles.subTitle}>Technical Skills</h4>
              {isEditing && (
                <input 
                  type="text" 
                  className={styles.inputField} 
                  value={skillInput} 
                  onChange={(e) => setSkillInput(e.target.value)} 
                  onKeyDown={(e) => handleAddTag(e, 'skill')}
                  placeholder="Type a skill and press Enter..." 
                  style={{ marginBottom: '1rem' }}
                />
              )}
              {skills.length > 0 ? (
                <div className={styles.tagsContainer}>
                  {skills.map((skill, i) => (
                    <div key={i} className={isEditing ? styles.tagEditWrapper : ''}>
                      <Badge variant="primary">{skill}</Badge>
                      {isEditing && (
                        <button className={styles.tagRemoveBtn} onClick={() => removeTag(skill, 'skill')}><FiX /></button>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                !isEditing && <p className={styles.emptyText}>No skills listed.</p>
              )}
            </div>
            
            <div className={styles.divider}></div>
            
            <div className={styles.tagsGroup}>
              <h4 className={styles.subTitle}>Interests</h4>
              {isEditing && (
                <input 
                  type="text" 
                  className={styles.inputField} 
                  value={interestInput} 
                  onChange={(e) => setInterestInput(e.target.value)} 
                  onKeyDown={(e) => handleAddTag(e, 'interest')}
                  placeholder="Type an interest and press Enter..." 
                  style={{ marginBottom: '1rem' }}
                />
              )}
              {interests.length > 0 ? (
                <div className={styles.tagsContainer}>
                  {interests.map((interest, i) => (
                    <div key={i} className={isEditing ? styles.tagEditWrapper : ''}>
                      <Badge variant="default">{interest}</Badge>
                      {isEditing && (
                        <button className={styles.tagRemoveBtn} onClick={() => removeTag(interest, 'interest')}><FiX /></button>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                !isEditing && <p className={styles.emptyText}>No interests listed.</p>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
