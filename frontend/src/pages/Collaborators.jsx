import { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FiUsers, FiSearch } from 'react-icons/fi';
import AuthContext from '../context/AuthContext';
import Avatar from '../components/ui/Avatar';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';

const Collaborators = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [collaborators, setCollaborators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchCollaborators = async () => {
      try {
        const [projectsRes, teamsRes] = await Promise.all([
          axios.get('/api/projects'),
          axios.get('/api/teams/my-teams')
        ]);
        
        const collabsMap = new Map();

        // Extract from projects
        projectsRes.data.forEach(project => {
          project.members?.forEach(m => {
            if (m.user && m.user._id !== user._id) {
              if (!collabsMap.has(m.user._id)) {
                collabsMap.set(m.user._id, {
                  ...m.user,
                  sharedProjects: 1,
                  sharedTeams: 0
                });
              } else {
                collabsMap.get(m.user._id).sharedProjects += 1;
              }
            }
          });
        });

        // Extract from teams
        teamsRes.data.forEach(team => {
          team.members?.forEach(m => {
            if (m.user && m.user._id !== user._id) {
              if (!collabsMap.has(m.user._id)) {
                collabsMap.set(m.user._id, {
                  ...m.user,
                  sharedProjects: 0,
                  sharedTeams: 1
                });
              } else {
                collabsMap.get(m.user._id).sharedTeams += 1;
              }
            }
          });
        });

        setCollaborators(Array.from(collabsMap.values()));
      } catch (error) {
        console.error('Error fetching collaborators', error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchCollaborators();
    }
  }, [user]);

  const filteredCollaborators = collaborators.filter(c => 
    (c.name && c.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
    (c.username && c.username.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>Loading collaborators...</div>;
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 1rem', marginTop: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ margin: '0 0 0.5rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FiUsers /> My Collaborators
          </h1>
          <p style={{ color: 'var(--text-secondary)', margin: 0 }}>People you are working with across projects and teams.</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
        <div style={{ flex: 1, position: 'relative' }}>
          <FiSearch style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input 
            type="text" 
            placeholder="Search collaborators by name or username..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ width: '100%', padding: '0.75rem 1rem 0.75rem 2.5rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)' }}
          />
        </div>
      </div>

      {filteredCollaborators.length === 0 ? (
        <EmptyState 
          icon={<FiUsers />}
          title={searchQuery ? "No matching collaborators" : "No collaborators yet"}
          description={searchQuery ? "Try a different search term." : "Join teams or add members to your projects to start collaborating."}
          actionText={searchQuery ? "Clear Search" : "Discover People"}
          onAction={() => searchQuery ? setSearchQuery('') : navigate('/discovery?tab=users')}
        />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
          {filteredCollaborators.map(collaborator => (
            <div 
              key={collaborator._id} 
              className="card" 
              onClick={() => navigate(`/profile/${collaborator.username}`)}
              style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1.5rem', cursor: 'pointer', transition: 'transform 0.2s' }}
              onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
              onMouseOut={(e) => e.currentTarget.style.transform = 'none'}
            >
              <Avatar src={collaborator.profilePicture} name={collaborator.name || collaborator.username} size="lg" />
              <div>
                <h3 style={{ margin: '0 0 0.25rem 0', color: 'var(--text-primary)' }}>{collaborator.name || collaborator.username}</h3>
                <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>@{collaborator.username}</p>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {collaborator.sharedProjects > 0 && (
                    <Badge variant="primary">{collaborator.sharedProjects} Project{collaborator.sharedProjects !== 1 ? 's' : ''}</Badge>
                  )}
                  {collaborator.sharedTeams > 0 && (
                    <Badge variant="success">{collaborator.sharedTeams} Team{collaborator.sharedTeams !== 1 ? 's' : ''}</Badge>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Collaborators;
