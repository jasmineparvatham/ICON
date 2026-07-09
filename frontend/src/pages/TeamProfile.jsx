import { useState, useEffect, useContext } from 'react';
import { createPortal } from 'react-dom';
import { useParams, useNavigate, Link, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { FiUsers, FiFolder, FiGlobe, FiLock, FiSettings, FiPlus, FiSend, FiX } from 'react-icons/fi';
import AuthContext from '../context/AuthContext';
import Avatar from '../components/ui/Avatar';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import UserAutocomplete from '../components/UserAutocomplete';
import ProjectCard from '../components/ProjectCard';
import EmptyState from '../components/ui/EmptyState';
import StatCard from '../components/ui/StatCard';
import ErrorHandler from '../components/ui/ErrorHandler';
import Skeleton from '../components/ui/Skeleton';
import styles from './Discovery.module.css'; // Reusing Discovery styles for tabs/grid

const TeamProfile = () => {
  const { username } = useParams();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  
  const [team, setTeam] = useState(null);
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [outgoingRequests, setOutgoingRequests] = useState([]);
  
  const [activeTab, setActiveTab] = useState('members'); // members, projects
  const [searchParams, setSearchParams] = useSearchParams();
  
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [editForm, setEditForm] = useState({
    teamName: '', description: '', college: '', domain: '', visibility: 'Public', skillsRequired: ''
  });
  const [inviteUsername, setInviteUsername] = useState('');
  const [inviteMessage, setInviteMessage] = useState('');
  const [inviteRole, setInviteRole] = useState('Member');
  const [inviteStatus, setInviteStatus] = useState('');
  const [joinMessage, setJoinMessage] = useState('');
  const [sendingJoin, setSendingJoin] = useState(false);

  useEffect(() => {
    const fetchTeamAndRequests = async () => {
      try {
        const results = await Promise.allSettled([
          axios.get(`/api/teams/${username}`),
          axios.get(`/api/teams/${username}/insights`),
          user ? axios.get('/api/requests/outgoing') : Promise.resolve({ data: [] })
        ]);
        
        const teamResult = results[0];
        const insightsResult = results[1];
        const reqResult = results[2];

        if (teamResult.status === 'fulfilled') {
          setTeam(teamResult.value.data);
          if (insightsResult.status === 'fulfilled') setInsights(insightsResult.value.data);
          setError('');
        } else {
          setError(teamResult.reason.response?.data?.message || 'Team not found');
        }

        if (reqResult.status === 'fulfilled') {
          setOutgoingRequests(reqResult.value.data);
        } else {
          console.error('Failed to fetch outgoing requests:', reqResult.reason);
        }
      } catch (err) {
        setError('Error fetching team profile');
      } finally {
        setLoading(false);
      }
    };
    fetchTeamAndRequests();
  }, [username]);

  useEffect(() => {
    if (team && searchParams.get('action') === 'edit') {
      const isOwner = user && team.owner._id === user._id;
      const currentUserMember = user && team.members.find(m => m.user._id === user._id);
      const isAdmin = isOwner || (currentUserMember && currentUserMember.role === 'Admin');
      
      if (isAdmin) {
        setEditForm({
          teamName: team.teamName,
          description: team.description,
          college: team.college || '',
          domain: team.domain || '',
          visibility: team.visibility,
          skillsRequired: team.skillsRequired?.join(', ') || ''
        });
        setShowEditModal(true);
        // Clean URL
        searchParams.delete('action');
        setSearchParams(searchParams);
      }
    }
    if (team && searchParams.get('action') === 'invite') {
      const isOwner = user && team.owner._id === user._id;
      const currentUserMember = user && team.members.find(m => m.user._id === user._id);
      const isAdmin = isOwner || (currentUserMember && currentUserMember.role === 'Admin');
      
      if (isAdmin) {
        setShowInviteModal(true);
        searchParams.delete('action');
        setSearchParams(searchParams);
      }
    }
  }, [searchParams, team, user, setSearchParams]);

  const handleEditChange = (e) => {
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...editForm,
        skillsRequired: editForm.skillsRequired.split(',').map(s => s.trim()).filter(Boolean)
      };
      await axios.put(`/api/teams/${team._id}`, payload);
      setShowEditModal(false);
      // Refresh team
      const { data } = await axios.get(`/api/teams/${username}`);
      setTeam(data);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update team');
    }
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    if (!inviteUsername) {
      setInviteStatus('Please select a user to invite.');
      return;
    }
    setInviteStatus('sending');
    try {
      await axios.post(`/api/teams/${team._id}/invite`, {
        username: inviteUsername,
        message: inviteMessage,
        role: inviteRole
      });
      setInviteStatus('success');
      setTimeout(() => {
        setShowInviteModal(false);
        setInviteStatus('');
        setInviteUsername('');
        setInviteMessage('');
        setInviteRole('Member');
      }, 2000);
    } catch (err) {
      setInviteStatus(err.response?.data?.message || 'Failed to send invite');
    }
  };

  const handleSendJoinRequest = async (e) => {
    e.preventDefault();
    setSendingJoin(true);
    try {
      const res = await axios.post(`/api/teams/${team._id}/join-request`, { message: joinMessage });
      // Update local state instantly so UI shows pending
      setOutgoingRequests(prev => [...prev, res.data]);
      setShowJoinModal(false);
      setJoinMessage('');
      alert('Join request sent to team owner!');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to send request');
    } finally {
      setSendingJoin(false);
    }
  };

  const handleDeleteProject = async (projectId) => {
    if (!window.confirm('Are you sure you want to delete this project? This will permanently delete the workspace and cannot be undone.')) return;
    
    try {
      await axios.delete(`/api/projects/${projectId}`);
      // Remove project from local team state
      setTeam(prev => ({
        ...prev,
        projects: prev.projects.filter(p => p._id !== projectId)
      }));
    } catch (err) {
      console.error('Failed to delete project', err);
      alert('Failed to delete project');
    }
  };

  if (error) {
    return (
      <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '0 1rem' }}>
        <ErrorHandler error={error} onRetry={() => window.location.reload()} fullHeight />
      </div>
    );
  }

  if (loading) {
    return (
      <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '0 1rem' }}>
        <div className="card" style={{ padding: '2rem', marginBottom: '2rem', display: 'flex', gap: '2rem' }}>
          <Skeleton variant="circular" width="96px" height="96px" />
          <div style={{ flex: 1 }}>
            <Skeleton width="40%" height="2rem" style={{ marginBottom: '0.5rem' }} />
            <Skeleton width="20%" height="1rem" style={{ marginBottom: '1.5rem' }} />
            <Skeleton width="100%" height="4rem" style={{ marginBottom: '1.5rem' }} />
            <div style={{ display: 'flex', gap: '1rem' }}>
              <Skeleton width="80px" height="24px" style={{ borderRadius: '12px' }} />
              <Skeleton width="80px" height="24px" style={{ borderRadius: '12px' }} />
            </div>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
          <Skeleton height="100px" />
          <Skeleton height="100px" />
          <Skeleton height="100px" />
        </div>
      </div>
    );
  }

  if (!team) return null;

  const isOwner = user && team.owner._id === user._id;
  const isMember = user && team.members.some(m => m.user?._id === user._id || m.user === user._id);
  const isAdmin = isOwner || (isMember && team.members.find(m => m.user?._id === user._id || m.user === user._id)?.role === 'Admin');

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
                <Button variant="outline" icon={<FiSettings />} onClick={() => {
                  setEditForm({
                    teamName: team.teamName,
                    description: team.description,
                    college: team.college || '',
                    domain: team.domain || '',
                    visibility: team.visibility,
                    skillsRequired: team.skillsRequired?.join(', ') || ''
                  });
                  setShowEditModal(true);
                }}>Edit Team</Button>
              )}
              {isOwner || isAdmin ? null : isMember ? null : user && team.visibility === 'Public' ? (
                outgoingRequests.some(r => r.type === 'Join' && r.receiverTeam === team._id) ? (
                  <Button variant="secondary" disabled>Request Pending</Button>
                ) : (
                  <Button variant="primary" onClick={() => setShowJoinModal(true)}>Request to Join</Button>
                )
              ) : null}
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
      {insights && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
          <StatCard icon={<FiUsers />} value={team.members.length} label="Members" color="var(--primary-color)" />
          <StatCard icon={<FiFolder />} value={insights.totalProjects} label="Total Projects" color="var(--success-color)" />
          <StatCard icon={<FiSettings />} value={insights.completedTasks} label="Completed Tasks" color="var(--accent-color)" />
        </div>
      )}

      {/* Leaderboard */}
      {insights && insights.leaderboard && (
        <div className="card" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Top Contributors</h2>
          {insights.leaderboard.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {insights.leaderboard.map((lb, index) => (
                <div key={lb.user._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem', backgroundColor: 'var(--bg-dark)', borderRadius: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ fontWeight: 'bold', color: 'var(--primary-color)', fontSize: '1.2rem', width: '20px' }}>#{index + 1}</div>
                    <Avatar src={lb.user.profilePicture} name={lb.user.name || lb.user.username} size="sm" />
                    <div>
                      <div style={{ fontWeight: '600' }}>{lb.user.name || lb.user.username}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>@{lb.user.username}</div>
                    </div>
                  </div>
                  <div style={{ fontWeight: 'bold', color: 'var(--success-color)' }}>
                    {lb.completedCount} Tasks
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', backgroundColor: 'var(--bg-dark)', borderRadius: '8px' }}>
              No tasks completed yet. Complete tasks to see the leaderboard!
            </div>
          )}
        </div>
      )}
      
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
                  <ProjectCard key={project._id} project={project} user={user} onDelete={handleDeleteProject} />
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Invite Modal */}
      {showInviteModal && createPortal(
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
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Search User</label>
                  <UserAutocomplete 
                    value={inviteUsername}
                    onSelect={(user) => setInviteUsername(user ? user.username : '')}
                  />
                </div>
                
                <div style={{ marginBottom: '1.5rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Role</label>
                  <select 
                    value={inviteRole}
                    onChange={(e) => setInviteRole(e.target.value)}
                    style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)' }}
                  >
                    <option value="Admin">Admin</option>
                    <option value="Member">Member</option>
                  </select>
                </div>

                <div style={{ marginBottom: '1.5rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Message</label>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                    Tell the invited user what your team is building, what role you're looking for, and why you'd like them to join.
                  </p>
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
        </div>,
        document.body
      )}

      {/* Edit Modal */}
      {showEditModal && createPortal(
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
          <div className="card" style={{ width: '100%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto', padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ margin: 0, color: 'var(--text-primary)' }}>Edit Team</h2>
            </div>
            
            <form onSubmit={handleEditSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Team Name</label>
                <input 
                  type="text" name="teamName" value={editForm.teamName} onChange={handleEditChange} required 
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Description</label>
                <textarea 
                  name="description" value={editForm.description} onChange={handleEditChange} required rows="3"
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)', resize: 'vertical' }}
                ></textarea>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>College</label>
                  <input 
                    type="text" name="college" value={editForm.college} onChange={handleEditChange} 
                    style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Domain</label>
                  <input 
                    type="text" name="domain" value={editForm.domain} onChange={handleEditChange} 
                    style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Skills Required (comma separated)</label>
                <input 
                  type="text" name="skillsRequired" value={editForm.skillsRequired} onChange={handleEditChange} 
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)' }}
                />
              </div>
              
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Visibility</label>
                <select 
                  name="visibility" value={editForm.visibility} onChange={handleEditChange}
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)' }}
                >
                  <option value="Public">Public</option>
                  <option value="Private">Private</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
                <Button type="button" variant="outline" onClick={() => setShowEditModal(false)}>Cancel</Button>
                <Button type="submit" variant="primary">Save Changes</Button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* Join Request Modal */}
      {showJoinModal && createPortal(
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '1rem', overflowY: 'auto' }}>
          <div className="card" style={{ width: '100%', maxWidth: '500px', padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <h2 style={{ margin: 0 }}>Request to Join {team.teamName}</h2>
              <Button variant="outline" onClick={() => setShowJoinModal(false)} disabled={sendingJoin}><FiX /></Button>
            </div>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
              Send a request to the team owner. Introduce yourself and explain why you'd be a good fit!
            </p>
            <form onSubmit={handleSendJoinRequest}>
              <div style={{ marginBottom: '1.5rem' }}>
                <textarea 
                  rows="4" 
                  placeholder="Hi! I have experience in robotics and I'd love to contribute..."
                  value={joinMessage}
                  onChange={e => setJoinMessage(e.target.value)}
                  required
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)' }}
                ></textarea>
              </div>
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                <Button type="button" variant="outline" onClick={() => setShowJoinModal(false)} disabled={sendingJoin}>Cancel</Button>
                <Button type="submit" variant="primary" disabled={sendingJoin}>
                  {sendingJoin ? 'Sending...' : 'Send Request'}
                </Button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default TeamProfile;
