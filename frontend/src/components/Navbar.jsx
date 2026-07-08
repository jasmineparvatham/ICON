import { useState, useContext, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { FiSearch, FiBell, FiLogOut, FiUser } from 'react-icons/fi';
import AuthContext from '../context/AuthContext';
import NotificationsPanel from './NotificationsPanel';
import Avatar from './ui/Avatar';
import styles from './Navbar.module.css';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modals / Dropdowns
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  
  const menuRef = useRef();

  useEffect(() => {
    // Close dropdowns if clicking outside
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowProfileMenu(false);
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/discovery?q=${encodeURIComponent(searchQuery)}`);
    }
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
            <Link to="/dashboard" className={`${styles.navLink} ${isActive('/projects') ? styles.active : ''}`}>My Projects</Link>
            <Link to="/dashboard" className={`${styles.navLink} ${isActive('/teams') ? styles.active : ''}`}>Teams</Link>
          </div>
        </div>
        
        <form onSubmit={handleSearch} className={styles.searchBar}>
          <FiSearch className={styles.searchIcon} />
          <input 
            type="text" 
            placeholder="Search projects, users..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </form>
        
        <div className={styles.navActions} ref={menuRef}>
          <div className={styles.iconWrapper}>
            <button 
              className={`${styles.iconBtn} ${showNotifications ? styles.iconBtnActive : ''}`}
              onClick={() => { setShowNotifications(!showNotifications); setShowProfileMenu(false); }}
            >
              <FiBell />
              {/* Optional: Add a red badge here if unread notifications exist */}
            </button>
            {showNotifications && (
              <div className={styles.dropdownContainer}>
                <NotificationsPanel />
              </div>
            )}
          </div>
          
          <div className={styles.iconWrapper}>
            <button 
              className={styles.profileBtn}
              onClick={() => { setShowProfileMenu(!showProfileMenu); setShowNotifications(false); }}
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
                  <FiUser /> Profile Settings
                </Link>
                <Link to="/teams/new" className={styles.dropdownItem} onClick={() => setShowProfileMenu(false)}>
                  <FiUsers /> Create Team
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
