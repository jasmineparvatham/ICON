import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiUsers, FiLock, FiGlobe, FiFolder, FiClock, FiUser, FiStar, FiMoreVertical, FiTrash2 } from 'react-icons/fi';
import Badge from './ui/Badge';
import Button from './ui/Button';

const ProjectCard = ({ project, user, showActions = true, actionText = "Open", actionLink = null, showUpdatedTime = false, isPinned = false, onTogglePin = null, onDelete = null }) => {
  const isPublic = project.isPublic;
  const linkTo = actionLink || `/project/${project._id}`;
  const navigate = useNavigate();
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isOwner = user && project.creator && (
    project.creator === user._id || 
    project.creator._id === user._id || 
    project.creator === user.id
  );

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div 
      className="card" 
      onClick={() => navigate(`/project/${project._id}`)}
      style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '1.5rem', gap: '1rem', transition: 'transform 0.2s ease, box-shadow 0.2s ease', position: 'relative', cursor: 'pointer' }}
    >
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ 
            width: '40px', height: '40px', borderRadius: '8px', 
            background: 'linear-gradient(135deg, var(--primary-color), var(--secondary-color))', 
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold', fontSize: '1.2rem' 
          }}>
            {project.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--text-primary)' }}>{project.name}</h3>
            {showUpdatedTime && project.updatedAt ? (
              <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <FiClock /> {formatDate(project.updatedAt)}
              </p>
            ) : project.motto ? (
              <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>{project.motto}</p>
            ) : null}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Badge variant={isPublic ? 'success' : 'warning'} icon={isPublic ? <FiGlobe /> : <FiLock />}>
            {isPublic ? 'Public' : 'Private'}
          </Badge>
          {onTogglePin && (
            <button 
              onClick={(e) => { e.stopPropagation(); e.preventDefault(); onTogglePin(project._id); }}
              style={{ 
                background: 'transparent', border: 'none', cursor: 'pointer', padding: '0.25rem',
                color: isPinned ? 'var(--warning-color)' : 'var(--text-muted)',
                transition: 'transform 0.2s, color 0.2s',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}
              className="pin-btn"
              title={isPinned ? "Unpin Project" : "Pin Project"}
            >
              <FiStar size={18} fill={isPinned ? "currentColor" : "none"} />
            </button>
          )}
          {isOwner && onDelete && (
            <div style={{ position: 'relative' }} ref={menuRef}>
              <button
                onClick={(e) => { e.stopPropagation(); setShowMenu(!showMenu); }}
                style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '0.25rem', display: 'flex', alignItems: 'center' }}
              >
                <FiMoreVertical size={20} />
              </button>
              {showMenu && (
                <div style={{
                  position: 'absolute', top: '100%', right: '0', background: 'var(--surface-color)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '0.5rem', zIndex: 10, minWidth: '150px', boxShadow: '0 4px 12px rgba(0,0,0,0.2)', marginTop: '0.5rem'
                }}>
                  <button 
                    onClick={(e) => { e.stopPropagation(); setShowMenu(false); onDelete(project._id); }}
                    style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem', background: 'none', border: 'none', color: 'var(--danger-color)', cursor: 'pointer', borderRadius: '4px', textAlign: 'left', fontSize: '0.9rem' }}
                    onMouseOver={(e) => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)'}
                    onMouseOut={(e) => e.currentTarget.style.background = 'none'}
                  >
                    <FiTrash2 /> Delete Project
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <p style={{ margin: '0', fontSize: '0.9rem', color: 'var(--text-secondary)', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden', flex: 1 }}>
        {project.description || 'No description provided.'}
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
        {project.tags?.slice(0, 3).map((tag, i) => (
          <Badge key={i} variant="default">{tag}</Badge>
        ))}
        {project.tags?.length > 3 && <Badge variant="default">+{project.tags.length - 3}</Badge>}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
          <FiUsers /> {project.members?.length || 1} Members
        </div>
        
        {showActions && (
          <div onClick={(e) => e.stopPropagation()}>
            <Link to={linkTo} style={{ textDecoration: 'none' }}>
              <Button variant="secondary" icon={<FiFolder />}>{actionText}</Button>
            </Link>
          </div>
        )}
      </div>
      
    </div>
  );
};

export default ProjectCard;
