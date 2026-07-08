import { useState, useRef, useEffect, useContext } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate } from 'react-router-dom';
import { FiUsers, FiFolder, FiMoreVertical, FiEdit, FiPlus, FiTrash2, FiLogOut } from 'react-icons/fi';
import Button from './ui/Button';
import AuthContext from '../context/AuthContext';
import axios from 'axios';
import styles from './TeamCard.module.css';

const TeamCard = ({ team, onDelete, onLeave }) => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [showMenu, setShowMenu] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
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

  useEffect(() => {
    if (showDeleteModal) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [showDeleteModal]);

  const memberInfo = team.members?.find(m => m.user._id === user?._id || m.user === user?._id);
  const role = memberInfo?.role || 'Member';
  const isOwner = role === 'Owner';
  const isAdmin = isOwner || role === 'Admin';

  const handleAction = (e, action) => {
    e.stopPropagation();
    e.preventDefault();
    setShowMenu(false);
    switch (action) {
      case 'open':
        navigate(`/teams/${team.username}`);
        break;
      case 'edit':
        navigate(`/teams/${team.username}?action=edit`);
        break;
      case 'invite':
        navigate(`/teams/${team.username}?action=invite`);
        break;
      case 'create_project':
        navigate(`/project/new?teamId=${team._id}`);
        break;
      case 'leave':
        if (onLeave) onLeave(team._id);
        break;
      case 'delete':
        setShowDeleteModal(true);
        break;
      default:
        break;
    }
  };

  const confirmDelete = async (e) => {
    e.stopPropagation();
    setIsDeleting(true);
    try {
      await axios.delete(`/api/teams/${team._id}`);
      if (onDelete) {
        onDelete(team._id); // optional callback
      }
      navigate('/teams');
      window.location.reload(); // Hard refresh to ensure state clears across all components if needed
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to delete team');
      setIsDeleting(false);
    }
  };

  return (
    <div className="card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', height: '100%', position: 'relative' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '8px', backgroundColor: 'var(--bg-lighter)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', color: 'var(--primary-color)' }}>
            {team.logo ? <img src={team.logo} alt={team.teamName} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px' }} /> : team.teamName.charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 style={{ margin: '0 0 0.25rem 0', fontSize: '1.25rem', color: 'var(--text-primary)' }}>{team.teamName}</h3>
            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>@{team.username}</p>
          </div>
        </div>
        
        <div style={{ position: 'relative' }} ref={menuRef}>
          <button 
            onClick={(e) => { e.stopPropagation(); e.preventDefault(); setShowMenu(!showMenu); }}
            style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '0.5rem', borderRadius: '4px' }}
          >
            <FiMoreVertical size={20} />
          </button>
          
          {showMenu && (
            <div className={styles.dropdownMenu}>
              <button className={styles.dropdownItem} onClick={(e) => handleAction(e, 'open')}>
                Open Team
              </button>
              
              {isAdmin && (
                <>
                  <button className={styles.dropdownItem} onClick={(e) => handleAction(e, 'edit')}>
                    <FiEdit /> Edit Team
                  </button>
                  <button className={styles.dropdownItem} onClick={(e) => handleAction(e, 'invite')}>
                    <FiUsers /> Invite Members
                  </button>
                  <button className={styles.dropdownItem} onClick={(e) => handleAction(e, 'create_project')}>
                    <FiPlus /> Create Team Project
                  </button>
                </>
              )}
              
              <div className={styles.dropdownDivider}></div>
              
              {!isOwner && (
                <button className={`${styles.dropdownItem} ${styles.danger}`} onClick={(e) => handleAction(e, 'leave')}>
                  <FiLogOut /> Leave Team
                </button>
              )}
              
              {isOwner && (
                <button className={`${styles.dropdownItem} ${styles.danger}`} onClick={(e) => handleAction(e, 'delete')}>
                  <FiTrash2 /> Delete Team
                </button>
              )}
            </div>
          )}
        </div>
      </div>
      
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <FiUsers /> {team.members?.length || 0} Members
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <FiFolder /> {team.projects?.length || 0} Projects
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--bg-lighter)', padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.8rem' }}>
          Role: {role}
        </div>
      </div>
      
      <div style={{ marginTop: 'auto' }}>
        <Button variant="outline" style={{ width: '100%' }} onClick={(e) => handleAction(e, 'open')}>Open Team</Button>
      </div>

      {/* Delete Confirmation Modal using Portal */}
      {showDeleteModal && createPortal(
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={(e) => e.stopPropagation()}>
          <div className="card" style={{ width: '90%', maxWidth: '400px', padding: '2rem', textAlign: 'center' }}>
            <h2 style={{ marginTop: 0, color: 'var(--text-primary)', marginBottom: '1rem' }}>Delete Team</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
              Are you sure you want to delete this team? This action is irreversible.
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
              <Button variant="outline" onClick={(e) => { e.stopPropagation(); setShowDeleteModal(false); }} disabled={isDeleting}>Cancel</Button>
              <Button variant="danger" onClick={confirmDelete} disabled={isDeleting}>
                {isDeleting ? 'Deleting...' : 'Delete Team'}
              </Button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default TeamCard;
