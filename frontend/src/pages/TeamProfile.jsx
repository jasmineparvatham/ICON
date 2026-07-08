import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { FiUsers, FiFolder, FiGlobe, FiLock, FiSettings, FiPlus, FiSend } from 'react-icons/fi';
import AuthContext from '../context/AuthContext';
import Avatar from '../components/ui/Avatar';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import ProjectCard from '../components/ProjectCard';
import EmptyState from '../components/ui/EmptyState';
import StatCard from '../components/ui/StatCard';
import styles from './Discovery.module.css'; // Reusing Discovery styles for tabs/grid

const TeamProfile = () => {
  const { username } = useParams();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  
  const [team, setTeam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [activeTab, setActiveTab] = useState('members'); // members, projects
  
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteUsername, setInviteUsername] = useState('');
  const [inviteMessage, setInviteMessage] = useState('');
  const [inviteStatus, setInviteStatus] = useState('');

  useEffect(() => {
    const fetchTeam = async () => {
      try {
        const { data } = await axios.get(`/api/teams/${username}`);
        setTeam(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Team not found');
      } finally {
        setLoading(false);
      }
    };
    fetchTeam();
  }, [username]);

  const handleInvite = async (e) => {
    e.preventDefault();
    setInviteStatus('sending');
    try {
      await axios.post(`/api/teams/${team._id}/invite`, {
        username: inviteUsername,
        message: inviteMessage
      });
      setInviteStatus('success');
      setTimeout(() => {
        setShowInviteModal(false);
        setInviteStatus('');
        setInviteUsername('');
        setInviteMessage('');
      }, 2000);
    } catch (err) {
      setInviteStatus(err.response?.data?.message || 'Failed to send invite');
    }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '4rem' }}>Loading team profile...</div>;
  if (error) return <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--danger-color)' }}>{error}</div>;
  if (!team) return null;

  const isOwner = user && team.owner._id === user._id;
  const currentUserMember = user && team.members.find(m => m.user._id === user._id);
  const isAdmin = isOwner || (currentUserMember && currentUserMember.role === 'Admin');

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
      
      {/* Header */}
      <div className="card" style={{ padding: '2rem', marginBottom: '2rem', display: 'flex', gap: '2rem', alignItems: 'flex-start' }}>
        <Avatar src={team.logo} name={team.teamName} size="xl" />
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <h1 style={{ margin: '0 0 0.5rem 0', fontSize: '2rem', color: 'var(--text-primary)' }}>{team.teamName}</h1>
              <p style={{ margin: '0 0 1rem 0', fontSize: '1rem', color: 'var(--primary-color)' }}>@{team.username}</p>
            </div>
            
            <div style={{ display: 'flex', gap: '1rem' }}>
              {isAdmin && (
                <>
                  <Button variant="outline" icon={<FiSettings />}>Edit Team</Button>
                </>
              )}
            </div>
          </div>
          
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '1.1rem', lineHeight: 1.6 }}>
            {team.description}
          </p>
          
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
            {team.domain && <Badge variant="primary">{team.domain}</Badge>}
            {team.college && <Badge variant="default">{team.college}</Badge>}
            <Badge variant="default">{team.visibility === 'Public' ? <><FiGlobe style={{marginRight:'0.25rem'}}/> Public</> : <><FiLock style={{marginRight:'0.25rem'}}/> Private</>}</Badge>
          </div>
          
          {team.skillsRequired?.length > 0 && (
            <div style={{ marginTop: '1.5rem' }}>
              <h4 style={{ margin: '0 0 0.5rem 0', color: 'var(--text-primary)' }}>Required Skills:</h4>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {team.skillsRequired.map((skill, i) => <Badge key={i} variant="default">{skill}</Badge>)}
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        <StatCard icon={<FiUsers />} value={team.members.length} label="Members" color="var(--primary-color)" />
        <StatCard icon={<FiFolder />} value={team.projects.length} label="Projects" color="var(--success-color)" />
      </div>
      
      {/* Tabs */}
      <div className={styles.tabs} style={{ marginBottom: '2rem' }}>
        <button className={`${styles.tab} ${activeTab === 'members' ? styles.active : ''}`} onClick={() => setActiveTab('members')}>
          <FiUsers /> Members
        </button>
        <button className={`${styles.tab} ${activeTab === 'projects' ? styles.active : ''}`} onClick={() => setActiveTab('projects')}>
          <FiFolder /> Projects
        </button>
      </div>
      
      {/* Tab Content */}
      <div>
        {activeTab === 'members' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.25rem', color: 'var(--text-primary)', margin: 0 }}>Team Members</h2>
              {isAdmin && (
                <Button variant="primary" icon={<FiPlus />} onClick={() => setShowInviteModal(true)}>Invite Member</Button>
              )}
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1.5rem' }}>
              {team.members.map(member => (
                <div key={member.user._id} className="card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <Avatar src={member.user.profilePicture} name={member.user.name || member.user.username} size="md" />
                  <div>
                    <p style={{ margin: '0 0 0.25rem 0', fontWeight: '500', color: 'var(--text-primary)' }}>{member.user.name || member.user.username}</p>
                    <Badge variant={member.role === 'Owner' ? 'primary' : member.role === 'Admin' ? 'success' : 'default'}>{member.role}</Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {activeTab === 'projects' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.25rem', color: 'var(--text-primary)', margin: 0 }}>Team Projects</h2>
              {isAdmin && (
                <Link to={`/project/new?teamId=${team._id}`} style={{ textDecoration: 'none' }}>
                  <Button variant="primary" icon={<FiPlus />}>Create Project</Button>
                </Link>
              )}
            </div>
            
            <div className={styles.grid}>
              {team.projects.length === 0 ? (
                <div style={{ gridColumn: '1 / -1' }}>
                  <EmptyState icon={<FiFolder />} title="No Projects" description="This team hasn't created any projects yet." />
                </div>
              ) : (
                team.projects.map(project => (
                  <ProjectCard key={project._id} project={project} />
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Invite Modal */}
      {showInviteModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
          <div className="card" style={{ width: '100%', maxWidth: '500px', padding: '2rem' }}>
            <h2 style={{ marginTop: 0, color: 'var(--text-primary)', marginBottom: '1.5rem' }}>Invite to Team</h2>
            
            {inviteStatus === 'success' ? (
              <div style={{ color: 'var(--success-color)', padding: '1rem', backgroundColor: 'rgba(16, 185, 129, 0.1)', borderRadius: '8px', textAlign: 'center' }}>
                Invitation sent successfully!
              </div>
            ) : (
              <form onSubmit={handleInvite}>
                {inviteStatus && inviteStatus !== 'sending' && (
                  <div style={{ color: 'var(--danger-color)', marginBottom: '1rem', padding: '0.5rem', backgroundColor: 'rgba(239, 68, 68, 0.1)', borderRadius: '4px' }}>
                    {inviteStatus}
                  </div>
                )}
                
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Username</label>
                  <input 
                    type="text" 
                    value={inviteUsername}
                    onChange={(e) => setInviteUsername(e.target.value)}
                    required
                    placeholder="Enter username to invite"
                    style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)' }}
                  />
                </div>
                
                <div style={{ marginBottom: '1.5rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Message</label>
                  <textarea 
                    value={inviteMessage}
                    onChange={(e) => setInviteMessage(e.target.value)}
                    required
                    rows="3"
                    placeholder="e.g., We're building an autonomous drone simulation platform and are looking for a backend developer."
                    style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)', resize: 'vertical' }}
                  ></textarea>
                </div>
                
                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                  <Button type="button" variant="outline" onClick={() => setShowInviteModal(false)}>Cancel</Button>
                  <Button type="submit" variant="primary" disabled={inviteStatus === 'sending'} icon={<FiSend />}>
                    {inviteStatus === 'sending' ? 'Sending...' : 'Send Invite'}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default TeamProfile;
