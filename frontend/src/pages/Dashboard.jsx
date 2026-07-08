import { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FiPlus, FiFolder, FiUsers, FiSearch, FiFileText, FiClock, FiActivity, FiEdit3 } from 'react-icons/fi';
import AuthContext from '../context/AuthContext';
import ProjectCard from '../components/ProjectCard';
import StatCard from '../components/ui/StatCard';
import EmptyState from '../components/ui/EmptyState';
import Button from '../components/ui/Button';
import Avatar from '../components/ui/Avatar';
import styles from './Dashboard.module.css';

const Dashboard = () => {
  const { user, setUser } = useContext(AuthContext);
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const [projRes, teamsRes] = await Promise.all([
          axios.get('/api/projects'),
          axios.get('/api/teams/my-teams')
        ]);
        setProjects(projRes.data);
        setTeams(teamsRes.data);
      } catch (error) {
        console.error('Error fetching projects', error);
      } finally {
        setLoading(false);
      }
    };
    if (user) fetchProjects();
  }, [user]);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  const handleTogglePin = async (projectId) => {
    try {
      const isPinned = user.pinnedProjects?.includes(projectId);
      if (isPinned) {
        const { data } = await axios.delete(`/api/users/pin/${projectId}`);
        setUser(data);
        showToast('Project unpinned');
      } else {
        const { data } = await axios.post(`/api/users/pin/${projectId}`);
        setUser(data);
        showToast('Project pinned');
      }
    } catch (error) {
      if (error.response?.status === 400) {
        showToast(error.response.data.message);
      } else {
        console.error('Failed to toggle pin', error);
        showToast('Error updating pin status');
      }
    }
  };

  // Calculate unique collaborators across all projects
  const collaboratorsCount = projects.reduce((acc, proj) => {
    return acc + (proj.members?.length || 1);
  }, 0) - projects.length; // rough estimate minus self

  const pinnedProjectsList = projects.filter(p => user.pinnedProjects?.includes(p._id));
  const recentProjectsList = projects.filter(p => !user.pinnedProjects?.includes(p._id));

  return (
    <div className={styles.dashboardContainer}>
      <div className={styles.header}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          <h1 className={styles.title}>{getGreeting()}, {user?.name?.split(' ')[0]}!</h1>
          <p className={styles.subtitle}>Here is what's happening in your workspace today.</p>
        </div>
      </div>

      <div className={styles.statsGrid}>
        <StatCard icon={<FiFolder />} value={projects.length} label="Active Projects" color="var(--primary-color)" />
        <StatCard icon={<FiUsers />} value={Math.max(0, collaboratorsCount)} label="Collaborators" color="var(--success-color)" />
        <StatCard icon={<FiActivity />} value="0" label="Pending Invitations" color="var(--warning-color)" />
      </div>

      <div className={styles.contentLayout}>
        <div className={styles.mainColumn}>
          
          {pinnedProjectsList.length > 0 && (
            <div style={{ marginBottom: '3rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 className={styles.sectionTitle} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ color: 'var(--warning-color)' }}>⭐</span> Pinned Projects
                </h2>
              </div>
              <div className={styles.projectGrid}>
                {pinnedProjectsList.map(project => (
                  <ProjectCard 
                    key={project._id} 
                    project={project} 
                    actionText="Open Workspace" 
                    actionLink={`/project/${project._id}/workspace`} 
                    showUpdatedTime={true} 
                    isPinned={true}
                    onTogglePin={handleTogglePin}
                  />
                ))}
              </div>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2 className={styles.sectionTitle}>
               🤝 My Teams
            </h2>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '1rem', color: 'var(--text-muted)' }}>Loading teams...</div>
          ) : teams.length === 0 ? (
            <EmptyState 
              icon={<FiUsers />}
              title="No teams yet"
              description="Create a team to collaborate with others on multiple projects."
              actionText="Create Team"
              onAction={() => navigate('/teams/new')}
            />
          ) : (
            <div className={styles.projectGrid} style={{ marginBottom: '3rem' }}>
              {teams.map(team => (
                <div key={team._id} className="card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', height: '100%' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                    <div style={{ width: '48px', height: '48px', borderRadius: '8px', backgroundColor: 'var(--bg-lighter)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', color: 'var(--primary-color)' }}>
                      {team.logo ? <img src={team.logo} alt={team.teamName} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px' }} /> : team.teamName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h3 style={{ margin: '0 0 0.25rem 0', fontSize: '1.25rem', color: 'var(--text-primary)' }}>{team.teamName}</h3>
                      <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>@{team.username}</p>
                    </div>
                  </div>
                  
                  <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <FiUsers /> {team.members?.length || 0} Members
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <FiFolder /> {team.projects?.length || 0} Projects
                    </div>
                  </div>
                  
                  <div style={{ marginTop: 'auto' }}>
                    <Button variant="outline" style={{ width: '100%' }} onClick={() => navigate(`/teams/${team.username}`)}>Open Team</Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2 className={styles.sectionTitle}>
               🕒 {pinnedProjectsList.length > 0 ? 'Recent Projects' : 'Continue Working'}
            </h2>
            <Link to="/project/new" style={{ textDecoration: 'none' }}>
              <Button icon={<FiPlus />} variant="primary">New Project</Button>
            </Link>
          </div>
          
          {loading ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>Loading projects...</div>
          ) : projects.length === 0 ? (
            <EmptyState 
              icon={<FiFolder />}
              title="No projects yet"
              description="Create your first project to start organizing your ideas and collaborating with others."
              actionText="Create Project"
              onAction={() => navigate('/project/new')}
            />
          ) : recentProjectsList.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>No other recent projects.</div>
          ) : (
            <div className={styles.projectGrid}>
              {recentProjectsList.slice(0, 4).map(project => (
                <ProjectCard 
                  key={project._id} 
                  project={project} 
                  actionText="Open Workspace" 
                  actionLink={`/project/${project._id}/workspace`} 
                  showUpdatedTime={true} 
                  isPinned={false}
                  onTogglePin={handleTogglePin}
                />
              ))}
            </div>
          )}
        </div>

        <div className={styles.sideColumn}>
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <h2 className={styles.sectionTitle} style={{ fontSize: '1.1rem' }}>Quick Actions</h2>
            <div className={styles.actionList}>
              <button className={styles.actionItem} onClick={() => navigate('/project/new')}>
                <div className={styles.actionIcon} style={{ color: 'var(--primary-color)', background: 'rgba(99, 102, 241, 0.1)' }}><FiPlus /></div>
                <span>Create Project</span>
              </button>
              <button className={styles.actionItem} onClick={() => navigate('/discovery')}>
                <div className={styles.actionIcon} style={{ color: 'var(--success-color)', background: 'rgba(16, 185, 129, 0.1)' }}><FiSearch /></div>
                <span>Discover Projects</span>
              </button>
              <button className={styles.actionItem} onClick={() => navigate('/discovery?q=users')}>
                <div className={styles.actionIcon} style={{ color: 'var(--warning-color)', background: 'rgba(245, 158, 11, 0.1)' }}><FiUsers /></div>
                <span>Discover People</span>
              </button>
              <button className={styles.actionItem} onClick={() => navigate('/profile')}>
                <div className={styles.actionIcon} style={{ color: 'var(--text-secondary)', background: 'rgba(255, 255, 255, 0.05)' }}><FiEdit3 /></div>
                <span>Edit Profile</span>
              </button>
            </div>
          </div>

          <div className="card">
            <h2 className={styles.sectionTitle} style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FiActivity /> Recent Activity
            </h2>
            <div className={styles.activityTimeline}>
              <div className={styles.activityItem}>
                <div className={styles.activityDot} style={{ background: 'var(--success-color)' }}></div>
                <div className={styles.activityContent}>
                  <p>Logged in successfully</p>
                  <span>Just now</span>
                </div>
              </div>
              {projects.length > 0 && (
                <div className={styles.activityItem}>
                  <div className={styles.activityDot} style={{ background: 'var(--primary-color)' }}></div>
                  <div className={styles.activityContent}>
                    <p>Viewed <strong>{projects[0]?.name}</strong></p>
                    <span>Today</span>
                  </div>
                </div>
              )}
              <div className={styles.activityItem}>
                <div className={styles.activityDot} style={{ background: 'var(--text-muted)' }}></div>
                <div className={styles.activityContent}>
                  <p>Profile updated</p>
                  <span>Recently</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {toast && (
        <div className={styles.toast}>
          {toast}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
