import { useState, useEffect, useContext } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import axios from 'axios';
import { FiUsers, FiFolder, FiSearch } from 'react-icons/fi';
import AuthContext from '../context/AuthContext';
import ProjectCard from '../components/ProjectCard';
import Avatar from '../components/ui/Avatar';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import styles from './Discovery.module.css';

const Discovery = () => {
  const { user } = useContext(AuthContext);
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  
  const [activeTab, setActiveTab] = useState('projects'); // projects, users
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchResults = async () => {
      setLoading(true);
      try {
        // Fetch projects - only public projects for discovery
        const { data: projData } = await axios.get('/api/projects?discover=true');
        
        // Filter public projects that match query
        const filteredProjects = projData.filter(p => {
          if (!p.isPublic) return false;
          const searchStr = query.toLowerCase();
          return (
            (p.name && p.name.toLowerCase().includes(searchStr)) ||
            (p.motto && p.motto.toLowerCase().includes(searchStr)) ||
            (p.description && p.description.toLowerCase().includes(searchStr)) ||
            (p.tags && p.tags.some(t => t.toLowerCase().includes(searchStr)))
          );
        });
        setProjects(filteredProjects);

        // Fetch users
        const { data: userData } = await axios.get(`/api/users?search=${query}`);
        setUsers(userData);
      } catch (error) {
        console.error('Error fetching discovery results', error);
      } finally {
        setLoading(false);
      }
    };
    
    if (user) fetchResults();
  }, [query, user]);

  return (
    <div className={styles.discoveryContainer}>
      <div className={styles.header}>
        <h1>Discovery</h1>
        <p className={styles.subtitle}>Find new projects to collaborate on and people to connect with.</p>
        
        {query && (
          <div style={{ marginBottom: '1.5rem', color: 'var(--text-secondary)' }}>
            Showing results for <strong style={{ color: 'var(--text-primary)' }}>"{query}"</strong>
          </div>
        )}

        <div className={styles.tabs}>
          <button className={`${styles.tab} ${activeTab === 'projects' ? styles.active : ''}`} onClick={() => setActiveTab('projects')}>
            <FiFolder /> Public Projects
          </button>
          <button className={`${styles.tab} ${activeTab === 'users' ? styles.active : ''}`} onClick={() => setActiveTab('users')}>
            <FiUsers /> Users
          </button>
        </div>
      </div>

      <div className={styles.resultsArea}>
        {loading ? <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>Loading results...</div> : (
          <>
            {activeTab === 'projects' && (
              <div className={styles.grid}>
                {projects.length === 0 ? (
                  <div style={{ gridColumn: '1 / -1' }}>
                    <EmptyState 
                      icon={<FiSearch />}
                      title="No projects found"
                      description={`We couldn't find any public projects matching your criteria.`}
                    />
                  </div>
                ) : projects.map(p => (
                  <ProjectCard key={p._id} project={p} />
                ))}
              </div>
            )}

            {activeTab === 'users' && (
              <div className={styles.grid}>
                {users.length === 0 ? (
                  <div style={{ gridColumn: '1 / -1' }}>
                    <EmptyState 
                      icon={<FiSearch />}
                      title="No users found"
                      description={`We couldn't find any users matching your criteria.`}
                    />
                  </div>
                ) : users.map(u => (
                  <div key={u._id} className="card" style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', padding: '1.5rem', transition: 'transform 0.2s' }}>
                    <Avatar src={u.profilePicture} name={u.name || u.username} size="lg" />
                    <div style={{ flex: 1 }}>
                      <h3 style={{ margin: '0 0 0.25rem 0', fontSize: '1.25rem', color: 'var(--text-primary)' }}>{u.name}</h3>
                      <p style={{ margin: '0 0 0.75rem 0', color: 'var(--primary-color)', fontSize: '0.9rem', fontWeight: 500 }}>@{u.username}</p>
                      
                      {u.motto && <p style={{ margin: '0 0 1rem 0', color: 'var(--text-secondary)', fontSize: '0.9rem', fontStyle: 'italic' }}>"{u.motto}"</p>}
                      
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                        {u.domain && <Badge variant="primary">{u.domain}</Badge>}
                        {u.skills?.slice(0, 2).map((skill, i) => (
                          <Badge key={i} variant="default">{skill}</Badge>
                        ))}
                        {u.skills?.length > 2 && <Badge variant="default">+{u.skills.length - 2}</Badge>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Discovery;
