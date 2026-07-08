import { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FiPlus, FiFolder, FiUsers, FiSearch, FiFileText, FiClock, FiActivity, FiEdit3 } from 'react-icons/fi';
import AuthContext from '../context/AuthContext';
import ProjectCard from '../components/ProjectCard';
import TeamCard from '../components/TeamCard';
import StatCard from '../components/ui/StatCard';
import EmptyState from '../components/ui/EmptyState';
import Button from '../components/ui/Button';
import Avatar from '../components/ui/Avatar';
import ErrorHandler from '../components/ui/ErrorHandler';
import { SkeletonCard } from '../components/ui/Skeleton';
import MyTasksModal from '../components/dashboard/MyTasksModal';
import styles from './Dashboard.module.css';
import { createPortal } from 'react-dom';

const Dashboard = () => {
  const { user, setUser } = useContext(AuthContext);
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [teams, setTeams] = useState([]);
  const [pendingRequestsCount, setPendingRequestsCount] = useState(0);
  const [taskStats, setTaskStats] = useState({ activeTasks: 0, pendingTasks: 0, completedTasks: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);
  const [showTasksModal, setShowTasksModal] = useState(null);

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 3000);
  };

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [projectsRes, teamsRes, requestsRes, statsRes] = await Promise.all([
        axios.get('/api/projects'),
        axios.get('/api/teams/my-teams'),
        axios.get('/api/requests'),
        axios.get('/api/users/me/tasks/stats').catch(() => ({ data: { activeTasks: 0, pendingTasks: 0, completedTasks: 0 } }))
      ]);
      setProjects(projectsRes.data);
      setTeams(teamsRes.data);
      setPendingRequestsCount(requestsRes.data.length);
      setTaskStats(statsRes.data);
    } catch (err) {
      console.error('Error fetching dashboard data', err);
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchDashboardData();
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
        showToast('Project pinned!');
      }
    } catch (err) {
      console.error('Failed to toggle pin status', err);
      showToast('Failed to update pinned status');
    }
  };

  const handleDeleteProject = async (projectId) => {
    if (!window.confirm('Are you sure you want to delete this project? This will permanently delete the workspace and cannot be undone.')) return;
    
    try {
      await axios.delete(`/api/projects/${projectId}`);
      setProjects(prev => prev.filter(p => p._id !== projectId));
      
      // Update pinned projects list in user if deleted
      if (user.pinnedProjects?.includes(projectId)) {
        const updatedPinned = user.pinnedProjects.filter(id => id !== projectId);
        setUser({ ...user, pinnedProjects: updatedPinned });
      }
      showToast('Project deleted successfully');
    } catch (err) {
      console.error('Failed to delete project', err);
      showToast('Failed to delete project');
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

      {error ? (
        <ErrorHandler error={error} onRetry={fetchDashboardData} fullHeight />
      ) : (
        <>
          <div className={styles.statsGrid}>
        <StatCard 
          icon={<FiFolder />} 
          value={projects.length} 
          label="Active Projects" 
          color="var(--primary-color)" 
          onClick={() => navigate('/projects')}
        />
        <StatCard 
          icon={<FiUsers />} 
          value={Math.max(0, collaboratorsCount)} 
          label="Collaborators" 
          color="var(--success-color)" 
          onClick={() => navigate('/collaborators')}
        />
        <StatCard 
          icon={<FiUsers />} 
          value={teams.length} 
          label="Teams" 
          color="var(--warning-color)" 
          onClick={() => navigate('/teams')}
        />
        <StatCard 
          icon={<FiActivity />} 
          label="Pending Invitations" 
          value={pendingRequestsCount} 
        />
        <StatCard 
          icon={<FiFileText />} 
          label="Pending Tasks" 
          value={taskStats.pendingTasks || 0} 
          color="var(--warning-color)"
          onClick={() => setShowTasksModal('Pending')}
        />
        <StatCard 
          icon={<FiFileText />} 
          label="Completed Tasks" 
          value={taskStats.completedTasks || 0} 
          color="var(--success-color)"
          onClick={() => setShowTasksModal('Completed')}
        />
      </div>

      {showTasksModal && createPortal(
        <MyTasksModal type={showTasksModal} onClose={() => {
          setShowTasksModal(null);
          // Refresh stats
          axios.get('/api/users/me/tasks/stats')
            .then(res => setTaskStats(res.data))
            .catch(err => console.error(err));
        }} />,
        document.body
      )}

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
                    user={user}
                    onDelete={handleDeleteProject}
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
            <Link to="/teams/new" style={{ textDecoration: 'none' }}>
              <Button icon={<FiPlus />} variant="outline">New Team</Button>
            </Link>
          </div>

          {loading ? (
            <div className={styles.projectGrid} style={{ marginBottom: '3rem' }}>
              <SkeletonCard />
              <SkeletonCard />
            </div>
          ) : teams.length === 0 ? (
            <EmptyState 
              icon={<FiUsers />}
              title="Create Your First Team"
              description="Create a team to collaborate with others on multiple projects."
              actionText="Create Team"
              onAction={() => navigate('/teams/new')}
            />
          ) : (
            <div className={styles.projectGrid} style={{ marginBottom: '3rem' }}>
              {teams.map(team => (
                <TeamCard key={team._id} team={team} />
              ))}
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2 className={styles.sectionTitle}>
               🕒 {pinnedProjectsList.length > 0 ? 'Recent Projects' : 'Continue Working'}
            </h2>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <Link to="/project/new" style={{ textDecoration: 'none' }}>
                <Button icon={<FiPlus />} variant="primary">New Project</Button>
              </Link>
            </div>
          </div>
          
          {loading ? (
            <div className={styles.projectGrid}>
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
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
              {recentProjectsList.map(project => (
                  <ProjectCard 
                    key={project._id} 
                    project={project} 
                    user={user}
                    onDelete={handleDeleteProject}
                    actionText="Open Workspace" 
                    actionLink={`/project/${project._id}/workspace`} 
                    showUpdatedTime={true} 
                    isPinned={user.pinnedProjects?.includes(project._id)}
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
              <button className={styles.actionItem} onClick={() => navigate('/discovery?tab=users')}>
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
      </>
      )}
      
      {toast && (
        <div className={styles.toast}>
          {toast}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
