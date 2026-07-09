import { useState, useEffect, useContext } from 'react';
import { createPortal } from 'react-dom';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FiUsers, FiLock, FiGlobe, FiFolder, FiSettings, FiX } from 'react-icons/fi';
import AuthContext from '../context/AuthContext';
import UserAutocomplete from '../components/UserAutocomplete';
import ErrorHandler from '../components/ui/ErrorHandler';
import Skeleton, { SkeletonCard } from '../components/ui/Skeleton';
import { hasPermission, PERMISSIONS } from '../utils/permissions';
import styles from './ProjectPage.module.css';

const ProjectPage = () => {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [projectTasks, setProjectTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Settings Modal State
  const [showSettings, setShowSettings] = useState(false);
  const [settingsForm, setSettingsForm] = useState(null);

  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [inviteMessage, setInviteMessage] = useState('');
  const [inviteRole, setInviteRole] = useState('Member');
  const [joinMessage, setJoinMessage] = useState('');
  const [sendingJoin, setSendingJoin] = useState(false);
  const [outgoingRequests, setOutgoingRequests] = useState([]);

  const fetchProject = async () => {
    setLoading(true);
    setError(null);
    try {
      const [projectRes, tasksRes] = await Promise.all([
        axios.get(`/api/projects/${id}`),
        axios.get(`/api/projects/${id}/tasks`).catch(() => ({ data: [] }))
      ]);
      setProject(projectRes.data);
      setProjectTasks(tasksRes.data);
      
      setSettingsForm({
        name: projectRes.data.name,
        motto: projectRes.data.motto,
        description: projectRes.data.description,
        domain: projectRes.data.domain,
        tags: projectRes.data.tags.join(', '),
        isPublic: projectRes.data.isPublic
      });
      
      try {
        if (user) {
          const requestsRes = await axios.get('/api/requests/outgoing');
          setOutgoingRequests(requestsRes.data);
        }
      } catch (reqError) {
        console.error('Failed to load outgoing requests', reqError);
        // Continue rendering Project Page
        setOutgoingRequests([]);
      }
      
    } catch (err) {
      console.error('Error fetching project', err);
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && id) fetchProject();
  }, [id, user, navigate]);

  const handleSettingsChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setSettingsForm({ ...settingsForm, [e.target.name]: value });
  };

  const saveSettings = async (e) => {
    e.preventDefault();
    try {
      const submitData = {
        ...settingsForm,
        tags: settingsForm.tags.split(',').map(tag => tag.trim()).filter(Boolean)
      };
      await axios.put(`/api/projects/${id}`, submitData);
      setShowSettings(false);
      fetchProject();
    } catch (error) {
      console.error('Failed to update settings', error);
      alert('Failed to save settings');
    }
  };

  const handleRequestToJoin = async (e) => {
    e.preventDefault();
    setSendingJoin(true);
    try {
      const { data } = await axios.post('/api/requests/join', { projectId: id, message: joinMessage });
      setOutgoingRequests(prev => [...prev, data]);
      setShowJoinModal(false);
      setJoinMessage('');
      alert('Join request sent!');
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to send request');
    } finally {
      setSendingJoin(false);
    }
  };

  const sendInvite = async (e) => {
    e.preventDefault();
    if (!selectedUser) return alert('Please select a user');
    try {
      await axios.post('/api/requests/invite', { projectId: id, targetUserId: selectedUser._id, message: inviteMessage, role: inviteRole });
      alert('Invite sent!');
      setShowInviteModal(false);
      setSelectedUser(null);
      setInviteMessage('');
      setInviteRole('Member');
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to send invite');
    }
  };

  if (error) {
    return (
      <div className={styles.projectPage}>
        <ErrorHandler error={error} onRetry={fetchProject} fullHeight />
      </div>
    );
  }

  if (loading) {
    return (
      <div className={styles.projectPage}>
        <div className={`${styles.headerCard} card`}>
          <Skeleton height="2rem" width="40%" style={{ marginBottom: '1rem' }} />
          <Skeleton height="1rem" width="60%" style={{ marginBottom: '2rem' }} />
          <div style={{ display: 'flex', gap: '1rem' }}>
            <Skeleton height="36px" width="120px" style={{ borderRadius: '4px' }} />
            <Skeleton height="36px" width="120px" style={{ borderRadius: '4px' }} />
          </div>
        </div>
        <div className={styles.contentGrid}>
          <div className={styles.mainColumn}>
            <SkeletonCard />
          </div>
          <div className={styles.sideColumn}>
            <SkeletonCard />
            <SkeletonCard />
          </div>
        </div>
      </div>
    );
  }

  if (!project) return (
    <div className={styles.projectPage}>
      <ErrorHandler message="Project not found" onRetry={() => navigate('/projects')} />
    </div>
  );

  const isMember = user && project.members.some(m => m.user?._id === user._id || m.user === user._id);
  const canManageMembers = hasPermission(user, project, PERMISSIONS.MANAGE_MEMBERS);
  const canEditProject = hasPermission(user, project, PERMISSIONS.EDIT_PROJECT);
  
  const handleAddMemberClick = () => {
    setShowInviteModal(true);
  };

  return (
    <div className={styles.projectPage}>
      {/* Settings Modal */}
      {showSettings && createPortal(
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="card" style={{ width: '90%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <h2>Project Settings</h2>
              <button className="btn btn-secondary" onClick={() => setShowSettings(false)}><FiX /></button>
            </div>
            <form onSubmit={saveSettings} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label>Name</label>
                <input type="text" name="name" className="input-field" value={settingsForm.name} onChange={handleSettingsChange} required />
              </div>
              <div>
                <label>Motto</label>
                <input type="text" name="motto" className="input-field" value={settingsForm.motto} onChange={handleSettingsChange} />
              </div>
              <div>
                <label>Description</label>
                <textarea name="description" className="input-field" rows="4" value={settingsForm.description} onChange={handleSettingsChange}></textarea>
              </div>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <label>Domain</label>
                  <input type="text" name="domain" className="input-field" value={settingsForm.domain} onChange={handleSettingsChange} />
                </div>
                <div style={{ flex: 1 }}>
                  <label>Tags</label>
                  <input type="text" name="tags" className="input-field" value={settingsForm.tags} onChange={handleSettingsChange} />
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <input type="checkbox" name="isPublic" id="isPublic" checked={settingsForm.isPublic} onChange={handleSettingsChange} />
                <label htmlFor="isPublic" style={{ cursor: 'pointer' }}>Public Project</label>
              </div>
              <button type="submit" className="btn btn-primary" style={{ marginTop: '1rem' }}>Save Changes</button>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* Invite Modal */}
      {showInviteModal && createPortal(
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="card" style={{ width: '90%', maxWidth: '500px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <h2>Add Member</h2>
              <button className="btn btn-secondary" onClick={() => setShowInviteModal(false)}><FiX /></button>
            </div>
            <form onSubmit={sendInvite}>
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Search User</label>
                {selectedUser ? (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', backgroundColor: 'var(--bg-dark)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                    <span>{selectedUser.name || selectedUser.username}</span>
                    <button type="button" onClick={() => setSelectedUser(null)} className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem' }}>Change</button>
                  </div>
                ) : (
                  <UserAutocomplete 
                    value={searchQuery}
                    onSelect={(user) => {
                      if (user) {
                        setSelectedUser(user);
                        setSearchQuery('');
                      }
                    }}
                  />
                )}
              </div>
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Role</label>
                <select 
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)' }}
                >
                  <option value="Admin">Admin</option>
                  <option value="Lead">Lead</option>
                  <option value="Editor">Editor</option>
                  <option value="Member">Member</option>
                  <option value="Viewer">Viewer</option>
                </select>
              </div>
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Message</label>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                  Tell the invited user what your project is building, what role you're looking for, and why you'd like them to join.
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
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Send Invite</button>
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
              <h2 style={{ margin: 0 }}>Request to Join {project.name}</h2>
              <button className="btn btn-secondary" onClick={() => setShowJoinModal(false)} disabled={sendingJoin} style={{ padding: '0.5rem' }}><FiX /></button>
            </div>
            <p style={{ margin: 0, color: 'var(--text-secondary)' }}>{project.domain}</p>
            
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', marginTop: '1.5rem' }}>
              Send a request to the project owner. Introduce yourself and explain why you'd be a good fit!
            </p>
            <form onSubmit={handleRequestToJoin}>
              <div style={{ marginBottom: '1.5rem' }}>
                <textarea 
                  rows="4" 
                  placeholder="Hi! I have experience in robotics and I'd love to contribute..."
                  value={joinMessage}
                  onChange={e => setJoinMessage(e.target.value)}
                  required
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)', resize: 'vertical' }}
                ></textarea>
              </div>
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowJoinModal(false)} disabled={sendingJoin}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={sendingJoin}>
                  {sendingJoin ? 'Sending...' : 'Send Request'}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      <div className={`${styles.headerCard} card`}>
        <div className={styles.headerTop}>
          <div>
            <h1 className={styles.title}>{project.name}</h1>
            <p className={styles.motto}>{project.motto}</p>
          </div>
          <div className={styles.visibilityBadge}>
            {project.isPublic ? <><FiGlobe /> Public</> : <><FiLock /> Private</>}
          </div>
        </div>
        
        <p className={styles.description}>{project.description}</p>
        
        <div className={styles.tags}>
          {project.tags.map((tag, i) => (
            <span key={i} className={styles.tag}>{tag}</span>
          ))}
        </div>
        
        <div className={styles.actions}>
          {isMember ? (
            <Link to={`/project/${project._id}/workspace`} className="btn btn-primary">
              <FiFolder /> Enter Workspace
            </Link>
          ) : user ? (
            outgoingRequests.some(r => r.type === 'Join' && r.receiverProject === project._id) ? (
              <button className="btn btn-secondary" disabled>Request Pending</button>
            ) : (
              <button className="btn btn-primary" onClick={() => setShowJoinModal(true)}>Request to Join</button>
            )
          ) : null}
          {canEditProject && (
            <button className="btn btn-secondary" onClick={() => setShowSettings(true)}>
              <FiSettings /> Settings
            </button>
          )}
        </div>
      </div>

      <div className={styles.contentGrid}>
        <div className={styles.mainColumn}>
          <div className="card">
            <h2 className={styles.sectionTitle}>Recent Activity</h2>
            <div className={styles.emptyState}>
              <p>No recent activity.</p>
            </div>
          </div>
        </div>
        
        <div className={styles.sideColumn}>
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <h2 className={styles.sectionTitle}>Project Progress</h2>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: '500' }}>Completed</span>
              <span style={{ fontSize: '0.9rem', color: 'var(--primary-color)', fontWeight: '600' }}>
                {projectTasks.length > 0 
                  ? `${Math.round((projectTasks.filter(t => t.status === 'Completed').length / projectTasks.length) * 100)}%` 
                  : '0%'}
              </span>
            </div>
            <div style={{ width: '100%', height: '8px', backgroundColor: 'var(--bg-tertiary)', borderRadius: '4px', overflow: 'hidden' }}>
              <div style={{ 
                height: '100%', 
                backgroundColor: 'var(--primary-color)', 
                width: projectTasks.length > 0 ? `${(projectTasks.filter(t => t.status === 'Completed').length / projectTasks.length) * 100}%` : '0%',
                transition: 'width 0.3s ease'
              }}></div>
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.5rem', textAlign: 'right' }}>
              {projectTasks.filter(t => t.status === 'Completed').length} / {projectTasks.length} Tasks Completed
            </div>
          </div>

          <div className="card">
            <h2 className={styles.sectionTitle}>
              <FiUsers /> Members ({project.members.length})
            </h2>
            <div className={styles.memberList}>
              {project.members.map((member) => (
                <div key={member.user._id} className={styles.memberRow}>
                  <div className={styles.memberAvatar}>
                    {member.user.username.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className={styles.memberName}>{member.user.name}</p>
                    <p className={styles.memberRole}>{member.role}</p>
                  </div>
                </div>
              ))}
            </div>
            {canManageMembers && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <button className={`btn btn-secondary ${styles.addMemberBtn}`} onClick={handleAddMemberClick}>
                  Add Member
                </button>
                {!project.team && project.members.length > 1 && canEditProject && (
                  <button className="btn btn-primary" onClick={() => navigate(`/teams/new?convertProjectId=${project._id}`)}>
                    Convert to Team
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectPage;
