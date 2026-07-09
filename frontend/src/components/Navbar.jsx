import { useState, useContext, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { FiSearch, FiBell, FiLogOut, FiUser, FiUsers, FiSettings } from 'react-icons/fi';
import AuthContext from '../context/AuthContext';
import NotificationCenter from './NotificationCenter';
import Avatar from './ui/Avatar';
import Badge from './ui/Badge';
import styles from './Navbar.module.css';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const searchRef = useRef(null);
  
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [pendingRequestsCount, setPendingRequestsCount] = useState(0);
  const menuRef = useRef(null);

  useEffect(() => {
    // Close dropdowns if clicking outside
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowProfileMenu(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchResults(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [user]);

  useEffect(() => {
    setSearchQuery('');
    setSearchResults(null);
    setShowProfileMenu(false);
  }, [location.pathname, location.search]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleSearchChange = async (e) => {
    const val = e.target.value;
    setSearchQuery(val);
    if (val.trim().length > 1) {
      setIsSearching(true);
      try {
        const { data } = await axios.get(`/api/search/global?q=${encodeURIComponent(val)}`);
        setSearchResults(data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsSearching(false);
      }
    } else {
      setSearchResults(null);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/discovery?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/discovery');
    }
    setSearchResults(null);
    setSearchQuery('');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className={styles.navbar}>
      <div className={`${styles.navContainer} container`}>
        <div className={styles.leftSection}>
          <Link to="/dashboard" className={styles.logo}>
            ICON <span className={styles.accent}>Idea-CONnect</span>
          </Link>
          
          <div className={styles.navLinks}>
            <Link to="/dashboard" className={`${styles.navLink} ${isActive('/dashboard') ? styles.active : ''}`}>Home</Link>
            <Link to="/discovery" className={`${styles.navLink} ${isActive('/discovery') ? styles.active : ''}`}>Discover</Link>
            <Link to="/projects" className={`${styles.navLink} ${isActive('/projects') ? styles.active : ''}`}>My Projects</Link>
            <Link to="/collaborators" className={`${styles.navLink} ${isActive('/collaborators') ? styles.active : ''}`}>Collaborators</Link>
            <Link to="/teams" className={`${styles.navLink} ${isActive('/teams') ? styles.active : ''}`}>Teams</Link>
          </div>
        </div>
        
        <div style={{ position: 'relative', flex: 1, maxWidth: '400px' }} ref={searchRef}>
          <form onSubmit={handleSearchSubmit} className={styles.searchBar}>
            <FiSearch className={styles.searchIcon} />
            <input 
              type="text" 
              placeholder="Search ICON..." 
              value={searchQuery}
              onChange={handleSearchChange}
            />
          </form>
          
          {searchResults && (
            <div className="card" style={{ 
              position: 'absolute', top: '100%', left: 0, right: 0, marginTop: '0.5rem', 
              maxHeight: '400px', overflowY: 'auto', zIndex: 1000, padding: '1rem',
              boxShadow: '0 10px 25px rgba(0,0,0,0.5)'
            }}>
              {isSearching ? <div style={{ color: 'var(--text-muted)' }}>Searching...</div> : (
                <>
                  {searchResults.users?.length > 0 && (
                    <div style={{ marginBottom: '1rem' }}>
                      <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Users</h4>
                      {searchResults.users.map(u => (
                        <Link key={u._id} to={`/profile/${u.username}`} onClick={() => setSearchResults(null)} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none', color: 'var(--text-primary)', padding: '0.5rem', borderRadius: '4px', cursor: 'pointer' }} className={styles.dropdownItem}>
                          <Avatar src={u.profilePicture} name={u.username} size="sm" />
                          <span>{u.name || u.username}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                  {searchResults.teams?.length > 0 && (
                    <div style={{ marginBottom: '1rem' }}>
                      <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Teams</h4>
                      {searchResults.teams.map(t => (
                        <Link key={t._id} to={`/teams/${t.username}`} onClick={() => setSearchResults(null)} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none', color: 'var(--text-primary)', padding: '0.5rem', borderRadius: '4px', cursor: 'pointer' }} className={styles.dropdownItem}>
                          <Avatar src={t.logo} name={t.teamName} size="sm" shape="square" />
                          <span>{t.teamName}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                  {searchResults.projects?.length > 0 && (
                    <div style={{ marginBottom: '1rem' }}>
                      <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Projects</h4>
                      {searchResults.projects.map(p => (
                        <Link key={p._id} to={`/project/${p._id}`} onClick={() => setSearchResults(null)} style={{ display: 'block', textDecoration: 'none', color: 'var(--text-primary)', padding: '0.5rem', borderRadius: '4px', cursor: 'pointer' }} className={styles.dropdownItem}>
                          <div style={{ fontWeight: '500' }}>{p.name}</div>
                        </Link>
                      ))}
                    </div>
                  )}
                  {searchResults.documents?.length > 0 && (
                    <div style={{ marginBottom: '1rem' }}>
                      <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Documents</h4>
                      {searchResults.documents.map(d => (
                        <Link key={d._id} to={`/project/${d.project}`} onClick={() => setSearchResults(null)} style={{ display: 'block', textDecoration: 'none', color: 'var(--text-primary)', padding: '0.5rem', borderRadius: '4px', cursor: 'pointer' }} className={styles.dropdownItem}>
                          <div style={{ fontWeight: '500' }}>📄 {d.title}</div>
                        </Link>
                      ))}
                    </div>
                  )}
                  {searchResults.tasks?.length > 0 && (
                    <div style={{ marginBottom: '1rem' }}>
                      <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Tasks</h4>
                      {searchResults.tasks.map(t => (
                        <Link key={t._id} to={`/project/${t.project}`} onClick={() => setSearchResults(null)} style={{ display: 'flex', justifyContent: 'space-between', textDecoration: 'none', color: 'var(--text-primary)', padding: '0.5rem', borderRadius: '4px', cursor: 'pointer' }} className={styles.dropdownItem}>
                          <div style={{ fontWeight: '500' }}>✅ {t.title}</div>
                          <Badge variant="secondary">{t.status}</Badge>
                        </Link>
                      ))}
                    </div>
                  )}
                  {(!searchResults.users?.length && !searchResults.teams?.length && !searchResults.projects?.length && !searchResults.documents?.length && !searchResults.tasks?.length) && (
                    <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '1rem 0' }}>No results found</div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
        
        <div className={styles.navActions} ref={menuRef}>
          <div className={styles.iconWrapper}>
            <NotificationCenter />
          </div>
          
          <div className={styles.iconWrapper}>
            <button 
              className={styles.profileBtn}
              onClick={() => { setShowProfileMenu(!showProfileMenu); }}
            >
              <Avatar src={user?.profilePicture} name={user?.name || user?.username} size="sm" />
            </button>
            
            {showProfileMenu && (
              <div className={styles.profileDropdown}>
                <div className={styles.dropdownHeader}>
                  <p className={styles.dropdownName}>{user?.name}</p>
                  <p className={styles.dropdownEmail}>@{user?.username}</p>
                </div>
                <div className={styles.dropdownDivider}></div>
                <Link to="/profile" className={styles.dropdownItem} onClick={() => setShowProfileMenu(false)}>
                  <FiUser /> My Profile
                </Link>
                <Link to="/teams" className={styles.dropdownItem} onClick={() => setShowProfileMenu(false)}>
                  <FiUsers /> My Teams
                </Link>
                <Link to="/profile" className={styles.dropdownItem} onClick={() => setShowProfileMenu(false)}>
                  <FiSettings /> Settings
                </Link>
                <div className={styles.dropdownDivider}></div>
                <button onClick={handleLogout} className={`${styles.dropdownItem} ${styles.danger}`}>
                  <FiLogOut /> Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
