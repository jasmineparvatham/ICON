import { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { FiUser, FiBriefcase, FiFolder, FiMessageSquare } from 'react-icons/fi';
import AuthContext from '../context/AuthContext';
import ProjectCard from '../components/ProjectCard';
import Avatar from '../components/ui/Avatar';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';

const UserProfile = () => {
  const { username } = useParams();
  const { user: currentUser } = useContext(AuthContext);
  
  const [profileUser, setProfileUser] = useState(null);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [showCollabModal, setShowCollabModal] = useState(false);
  const [collabMessage, setCollabMessage] = useState('');
  const [sendingCollab, setSendingCollab] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      setError('');
      
      let fetchedUser = null;
      try {
        const { data: uData } = await axios.get(`/api/users/profile/${username}`);
        setProfileUser(uData);
        fetchedUser = uData;
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load profile');
        setLoading(false);
        return; // Don't fetch projects if user profile fails
      }
      
      try {
        if (fetchedUser) {
          const { data: pData } = await axios.get(`/api/projects?user=${fetchedUser._id}`);
          setProjects(pData);
        }
      } catch (err) {
        console.error('Failed to load projects for user', err);
        // Continue rendering even if projects fail
      } finally {
        setLoading(false);
      }
    };
    
    if (username) fetchProfile();
  }, [username]);

  const handleSendCollab = async (e) => {
    e.preventDefault();
    setSendingCollab(true);
    try {
      await axios.post(`/api/requests/collab`, { 
        targetUserId: profileUser._id,
        message: collabMessage 
      });
      setShowCollabModal(false);
      setCollabMessage('');
      alert('Collaboration request sent!');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to send request');
    } finally {
      setSendingCollab(false);
    }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '3rem' }}>Loading profile...</div>;
  if (error) return <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--danger-color)' }}>{error}</div>;
  if (!profileUser) return <div style={{ textAlign: 'center', padding: '3rem' }}>User not found.</div>;

  const isSelf = currentUser?._id === profileUser._id;

  return (
    <div className="container" style={{ paddingTop: '2rem' }}>
      
      <div className="card" style={{ padding: '2rem', display: 'flex', gap: '2rem', alignItems: 'flex-start', flexWrap: 'wrap', marginBottom: '2rem' }}>
        <Avatar src={profileUser.profilePicture} name={profileUser.name || profileUser.username} size="xl" />
        
        <div style={{ flex: 1, minWidth: '250px' }}>
          <h1 style={{ margin: '0 0 0.5rem 0', color: 'var(--text-primary)' }}>{profileUser.name}</h1>
          <p style={{ margin: '0 0 1rem 0', color: 'var(--primary-color)', fontSize: '1.1rem', fontWeight: 500 }}>@{profileUser.username}</p>
          
          {profileUser.motto && (
            <p style={{ fontStyle: 'italic', color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '1.05rem' }}>"{profileUser.motto}"</p>
          )}
          
          {profileUser.bio && (
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '1.5rem', whiteSpace: 'pre-wrap' }}>{profileUser.bio}</p>
          )}
          
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.5rem' }}>
            {profileUser.domain && <Badge variant="primary" icon={<FiBriefcase />}>{profileUser.domain}</Badge>}
            {profileUser.skills?.map((skill, i) => (
              <Badge key={i} variant="default">{skill}</Badge>
            ))}
          </div>
          
          {!isSelf && (
            <div style={{ display: 'flex', gap: '1rem' }}>
              <Button icon={<FiMessageSquare />} onClick={() => setShowCollabModal(true)}>Request Collaboration</Button>
            </div>
          )}
        </div>
      </div>
      
      <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
        <FiFolder /> Public Projects
      </h2>
      
      {projects.length === 0 ? (
        <div className="card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          This user has no public projects yet.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
          {projects.map(p => (
            <ProjectCard key={p._id} project={p} />
          ))}
        </div>
      )}

      {/* Collab Modal */}
      {showCollabModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="card" style={{ width: '90%', maxWidth: '500px', padding: '2rem' }}>
            <h2 style={{ marginTop: 0, marginBottom: '1rem' }}>Request Collaboration</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
              Send a collaboration request to @{profileUser.username}. Introduce yourself and explain how you'd like to work together!
            </p>
            <form onSubmit={handleSendCollab}>
              <div style={{ marginBottom: '1.5rem' }}>
                <textarea 
                  className="input-field" 
                  rows="4" 
                  placeholder="Hi! I have experience in robotics and I'd love to collaborate on your AI project..."
                  value={collabMessage}
                  onChange={e => setCollabMessage(e.target.value)}
                  required
                ></textarea>
              </div>
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                <Button variant="outline" type="button" onClick={() => setShowCollabModal(false)} disabled={sendingCollab}>Cancel</Button>
                <Button variant="primary" type="submit" disabled={sendingCollab}>
                  {sendingCollab ? 'Sending...' : 'Send Request'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserProfile;
