import { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FiFolder, FiSearch, FiPlus } from 'react-icons/fi';
import AuthContext from '../context/AuthContext';
import ProjectCard from '../components/ProjectCard';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import ErrorHandler from '../components/ui/ErrorHandler';
import { SkeletonCard } from '../components/ui/Skeleton';

const MyProjects = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchProjects = async () => {
    try {
      setLoading(true);
      setError(null);
      const { data } = await axios.get('/api/projects');
      setProjects(data);
    } catch (err) {
      console.error('Error fetching projects', err);
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchProjects();
    }
  }, [user]);

  const handleTogglePin = async (projectId) => {
    try {
      const isPinned = user.pinnedProjects && user.pinnedProjects.includes(projectId);
      if (isPinned) {
        await axios.delete(`/api/users/pin/${projectId}`);
      } else {
        await axios.post(`/api/users/pin/${projectId}`);
      }
      // Assuming context update or page refresh is needed to reflect pinned status visually
      // In a real app we'd dispatch to context. For now, it will be reflected on reload.
    } catch (error) {
      console.error('Error toggling pin status', error);
    }
  };

  const handleDeleteProject = async (projectId) => {
    if (!window.confirm('Are you sure you want to delete this project? This will permanently delete the workspace and cannot be undone.')) return;
    
    try {
      await axios.delete(`/api/projects/${projectId}`);
      setProjects(prev => prev.filter(p => p._id !== projectId));
    } catch (err) {
      console.error('Failed to delete project', err);
      alert('Failed to delete project');
    }
  };

  const filteredProjects = projects.filter(project => 
    project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (project.description && project.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  if (error) {
    return (
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 1rem' }}>
        <ErrorHandler error={error} onRetry={fetchProjects} fullHeight />
      </div>
    );
  }

  if (loading) {
    return (
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div>
            <h1 style={{ margin: '0 0 0.5rem 0', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <FiFolder /> My Projects
            </h1>
            <p style={{ margin: 0, color: 'var(--text-secondary)' }}>Manage your personal and collaborative projects</p>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ margin: '0 0 0.5rem 0', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <FiFolder /> My Projects
          </h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>Manage your personal and collaborative projects</p>
        </div>
        
        <Link to="/project/new" style={{ textDecoration: 'none' }}>
          <Button variant="primary" icon={<FiPlus />}>New Project</Button>
        </Link>
      </div>

      <div style={{ position: 'relative', marginBottom: '2rem', maxWidth: '400px' }}>
        <FiSearch style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
        <input 
          type="text" 
          placeholder="Search your projects..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{ 
            width: '100%', padding: '0.75rem 1rem 0.75rem 2.5rem', 
            borderRadius: '8px', border: '1px solid var(--border-color)', 
            backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)' 
          }}
        />
      </div>

      {filteredProjects.length === 0 ? (
        <EmptyState 
          icon={<FiFolder />}
          title={searchQuery ? "No projects match your search" : "No projects yet"}
          description="Create a project to start collaborating."
          actionText="New Project"
          onAction={() => navigate('/project/new')}
        />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
          {filteredProjects.map(project => (
            <ProjectCard 
              key={project._id} 
              project={project} 
              user={user}
              onDelete={handleDeleteProject}
              actionText="Open Workspace" 
              actionLink={`/project/${project._id}/workspace`}
              showUpdatedTime={true} 
              isPinned={user?.pinnedProjects?.includes(project._id)}
              onTogglePin={handleTogglePin}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default MyProjects;
