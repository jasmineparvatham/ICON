import { useState, useEffect, useContext } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import axios from 'axios';
import { FiUsers, FiFolder, FiSearch } from 'react-icons/fi';
import AuthContext from '../context/AuthContext';
import ProjectCard from '../components/ProjectCard';
import Avatar from '../components/ui/Avatar';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import ErrorHandler from '../components/ui/ErrorHandler';
import { SkeletonCard } from '../components/ui/Skeleton';
import styles from './Discovery.module.css';

const Discovery = () => {
  const { user } = useContext(AuthContext);
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const initialTab = searchParams.get('tab') || 'projects';
  
  const [activeTab, setActiveTab] = useState(initialTab); // projects, users, teams
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isCurrent = true;
    const fetchResults = async () => {
      setProjects([]);
      setUsers([]);
      setTeams([]);
      setLoading(true);
      setError(null);
      try {
        const { data: projData } = await axios.get('/api/projects?discover=true');
        
        const escapedQuery = query ? query.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\$&') : '';
        const searchRegex = new RegExp('\\b' + escapedQuery, 'i');

        const filteredProjects = projData.filter(p => {
          if (!p.isPublic) return false;
          if (!query) return true;
          return (
            (p.name && searchRegex.test(p.name)) ||
            (p.motto && searchRegex.test(p.motto)) ||
            (p.description && searchRegex.test(p.description)) ||
            (p.tags && p.tags.some(t => searchRegex.test(t)))
          );
        });

        const { data: userData } = await axios.get(`/api/users?search=${query}`);
        const { data: teamData } = await axios.get(`/api/teams/search?search=${query}`);

        if (isCurrent) {
          setProjects(filteredProjects);
          setUsers(userData);
          setTeams(teamData);
          setLoading(false);
        }
      } catch (err) {
        console.error('Error fetching discovery results', err);
        if (isCurrent) {
          setError(err);
          setLoading(false);
        }
      }
    };
    
    if (user) {
      fetchResults();
    }

    return () => { isCurrent = false; };
  }, [query, user]);

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab && ['projects', 'users', 'teams'].includes(tab)) {
      setActiveTab(tab);
    }
  }, [searchParams]);

  return (
    <div className={styles.discoveryContainer}>
      <div className={styles.header}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1>Discovery</h1>
            <p className={styles.subtitle}>Find new projects to collaborate on and people to connect with.</p>
          </div>
          {activeTab === 'teams' && (
            <Link to="/teams/new" style={{ textDecoration: 'none' }}>
              <button className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <FiUsers /> Create Team
              </button>
            </Link>
          )}
        </div>
        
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
          <button className={`${styles.tab} ${activeTab === 'teams' ? styles.active : ''}`} onClick={() => setActiveTab('teams')}>
            <FiUsers /> Teams
          </button>
        </div>
      </div>

      <div className={styles.resultsArea}>
        {error ? (
          <ErrorHandler error={error} onRetry={() => { setError(null); setLoading(true); /* Will re-fetch because of dependencies if we just let it or we can force trigger by updating a dummy state, but easier to just use window.location.reload() for a simple retry or rely on effect. Let's just use window.location.reload() */ window.location.reload(); }} />
        ) : loading ? (
          <div className={styles.grid}>
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : (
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
                  <Link key={u._id} to={`/profile/${u.username}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                    <div className="card" style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', padding: '1.5rem', transition: 'transform 0.2s', cursor: 'pointer' }}>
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
                  </Link>
                ))}
              </div>
            )}

            {activeTab === 'teams' && (
              <div className={styles.grid}>
                {teams.length === 0 ? (
                  <div style={{ gridColumn: '1 / -1' }}>
                    <EmptyState 
                      icon={<FiSearch />}
                      title="No teams found"
                      description={`We couldn't find any public teams matching your criteria.`}
                    />
                  </div>
                ) : teams.map(t => (
                  <Link key={t._id} to={`/teams/${t.username}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                    <div className="card" style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', padding: '1.5rem', transition: 'transform 0.2s', cursor: 'pointer' }}>
                      <Avatar src={t.logo} name={t.teamName} size="lg" />
                      <div style={{ flex: 1 }}>
                        <h3 style={{ margin: '0 0 0.25rem 0', fontSize: '1.25rem', color: 'var(--text-primary)' }}>{t.teamName}</h3>
                        <p style={{ margin: '0 0 0.75rem 0', color: 'var(--primary-color)', fontSize: '0.9rem', fontWeight: 500 }}>@{t.username}</p>
                        
                        {t.description && <p style={{ margin: '0 0 1rem 0', color: 'var(--text-secondary)', fontSize: '0.9rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{t.description}</p>}
                        
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                          {t.domain && <Badge variant="primary">{t.domain}</Badge>}
                          <Badge variant="default">{t.visibility}</Badge>
                        </div>
                      </div>
                    </div>
                  </Link>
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
