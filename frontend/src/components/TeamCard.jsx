import { useState, useRef, useEffect, useContext } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate } from 'react-router-dom';
import { FiUsers, FiFolder, FiMoreVertical, FiEdit, FiPlus, FiTrash2, FiLogOut, FiGlobe, FiLock, FiX } from 'react-icons/fi';
import Button from './ui/Button';
import Badge from './ui/Badge';
import UserAutocomplete from './UserAutocomplete';
import CreateProject from '../pages/CreateProject';
import AuthContext from '../context/AuthContext';
import axios from 'axios';
import styles from './TeamCard.module.css';

const TeamCard = ({ team, onDelete, onLeave }) => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [showMenu, setShowMenu] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showCreateProjectModal, setShowCreateProjectModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const menuRef = useRef(null);

  // Form states
  const [inviteUsername, setInviteUsername] = useState('');
  const [inviteMessage, setInviteMessage] = useState('');
  const [inviteStatus, setInviteStatus] = useState('');
  
  const [editForm, setEditForm] = useState({
    teamName: team.teamName,
    description: team.description,
    college: team.college || '',
    domain: team.domain || '',
    visibility: team.visibility,
    skillsRequired: team.skillsRequired?.join(', ') || ''
  });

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
    if (showDeleteModal || showInviteModal || showEditModal) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [showDeleteModal, showInviteModal, showEditModal]);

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
        setShowEditModal(true);
        break;
      case 'invite':
        setShowInviteModal(true);
        break;
      case 'create_project':
        setShowCreateProjectModal(true);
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

  const handleInvite = async (e) => {
    e.preventDefault();
    if (!inviteUsername) return setInviteStatus('Please select a user');
    setInviteStatus('sending');
    try {
      const userRes = await axios.get(`/api/users?search=${inviteUsername}`);
      const targetUser = userRes.data.find(u => u.username === inviteUsername);
      if (!targetUser) return setInviteStatus('User not found');
      await axios.post(`/api/teams/${team._id}/invite`, { targetUserId: targetUser._id, message: inviteMessage });
      setInviteStatus('success');
      setTimeout(() => {
        setShowInviteModal(false);
        setInviteStatus('');
        setInviteUsername('');
        setInviteMessage('');
      }, 2000);
    } catch (err) {
      setInviteStatus(err.response?.data?.message || 'Failed to send invite');
    }
  };

  const handleEditChange = (e) => {
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...editForm,
        skillsRequired: editForm.skillsRequired.split(',').map(s => s.trim()).filter(Boolean)
      };
      await axios.put(`/api/teams/${team._id}`, payload);
      setShowEditModal(false);
      window.location.reload(); 
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to update team');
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
    <div 
      className={`card ${styles.card}`} 
      onClick={(e) => handleAction(e, 'open')}
      style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '1.5rem', cursor: 'pointer', position: 'relative', zIndex: showMenu ? 100 : 1 }}
    >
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
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {team.visibility && (
            <Badge variant={team.visibility === 'Public' ? 'success' : 'warning'} icon={team.visibility === 'Public' ? <FiGlobe /> : <FiLock />}>
              {team.visibility}
            </Badge>
          )}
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
      </div>
      
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)', flexWrap: 'wrap' }}>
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

      {/* Invite Modal */}
      {showInviteModal && createPortal(
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '1rem' }} onClick={(e) => e.stopPropagation()}>
          <div className="card" style={{ width: '100%', maxWidth: '500px', padding: '2rem' }}>
            <h2 style={{ marginTop: 0, color: 'var(--text-primary)', marginBottom: '1.5rem' }}>Invite to Team</h2>
            {inviteStatus === 'success' ? (
              <div style={{ color: 'var(--success-color)', padding: '1rem', backgroundColor: 'rgba(16, 185, 129, 0.1)', borderRadius: '8px', textAlign: 'center' }}>
                Invitation sent successfully!
              </div>
            ) : (
              <form onSubmit={handleInvite}>
                {inviteStatus && inviteStatus !== 'sending' && (
                  <div style={{ color: 'var(--danger-color)', marginBottom: '1rem', padding: '0.5rem', backgroundColor: 'rgba(239, 68, 68, 0.1)', borderRadius: '4px' }}>
                    {inviteStatus}
                  </div>
                )}
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Search User</label>
                  <UserAutocomplete value={inviteUsername} onSelect={(u) => setInviteUsername(u ? u.username : '')} />
                </div>
                <div style={{ marginBottom: '1.5rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Message</label>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                    Tell the invited user what your team is building, what role you're looking for, and why you'd like them to join.
                  </p>
                  <textarea 
                    value={inviteMessage} onChange={(e) => setInviteMessage(e.target.value)} required rows="3"
                    placeholder="e.g., We're building an autonomous drone simulation platform and are looking for a backend developer."
                    style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)', resize: 'vertical' }}
                  ></textarea>
                </div>
                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                  <Button type="button" variant="outline" onClick={() => setShowInviteModal(false)}>Cancel</Button>
                  <Button type="submit" variant="primary" disabled={inviteStatus === 'sending'}>
                    {inviteStatus === 'sending' ? 'Sending...' : 'Send Invite'}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>,
        document.body
      )}

      {/* Edit Modal */}
      {showEditModal && createPortal(
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '1rem' }} onClick={(e) => e.stopPropagation()}>
          <div className="card" style={{ width: '100%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto', padding: '2rem' }}>
            <h2 style={{ margin: 0, color: 'var(--text-primary)', marginBottom: '1.5rem' }}>Edit Team</h2>
            <form onSubmit={handleEditSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Team Name</label>
                <input type="text" name="teamName" value={editForm.teamName} onChange={handleEditChange} required className="input-field" />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Description</label>
                <textarea name="description" value={editForm.description} onChange={handleEditChange} required rows="3" className="input-field"></textarea>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>College</label>
                  <input type="text" name="college" value={editForm.college} onChange={handleEditChange} className="input-field" />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Domain</label>
                  <input type="text" name="domain" value={editForm.domain} onChange={handleEditChange} className="input-field" />
                </div>
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Skills Required (comma separated)</label>
                <input type="text" name="skillsRequired" value={editForm.skillsRequired} onChange={handleEditChange} className="input-field" />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Visibility</label>
                <select name="visibility" value={editForm.visibility} onChange={handleEditChange} className="input-field">
                  <option value="Public">Public</option>
                  <option value="Private">Private</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
                <Button type="button" variant="outline" onClick={() => setShowEditModal(false)}>Cancel</Button>
                <Button type="submit" variant="primary">Save Changes</Button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* Create Team Project Modal */}
      {showCreateProjectModal && createPortal(
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '1rem', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
          <div style={{ position: 'relative', width: '100%', maxWidth: '600px' }}>
            <button 
              onClick={() => setShowCreateProjectModal(false)}
              style={{ position: 'absolute', top: '10px', right: '10px', background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', zIndex: 10000 }}
            >
              <FiX size={24} />
            </button>
            <CreateProject modalTeamId={team._id} />
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default TeamCard;
