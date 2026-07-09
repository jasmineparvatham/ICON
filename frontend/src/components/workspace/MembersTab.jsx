import { useState, useContext } from 'react';
import { createPortal } from 'react-dom';
import axios from 'axios';
import Avatar from '../ui/Avatar';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { FiUser, FiPlus, FiTrash2, FiX } from 'react-icons/fi';
import AuthContext from '../../context/AuthContext';
import { hasPermission, PERMISSIONS } from '../../utils/permissions';
import UserAutocomplete from '../UserAutocomplete';

const MembersTab = ({ project, onProjectUpdate }) => {
  const { user } = useContext(AuthContext);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [inviteRole, setInviteRole] = useState('Member');
  const [inviteMessage, setInviteMessage] = useState('');

  if (!project) return null;

  const canManageMembers = hasPermission(user, project, PERMISSIONS.MANAGE_MEMBERS);

  const handleRoleChange = async (memberId, newRole) => {
    try {
      await axios.put(`/api/projects/${project._id}/members/${memberId}`, { role: newRole });
      if (onProjectUpdate) onProjectUpdate();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to update role');
    }
  };

  const handleRemoveMember = async (memberId) => {
    if (!window.confirm("Are you sure you want to remove this member?")) return;
    try {
      await axios.delete(`/api/projects/${project._id}/members/${memberId}`);
      if (onProjectUpdate) onProjectUpdate();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to remove member');
    }
  };

  const sendInvite = async (e) => {
    e.preventDefault();
    if (!selectedUser) return alert('Please select a user');
    try {
      await axios.post('/api/requests/invite', { 
        projectId: project._id, 
        targetUserId: selectedUser._id, 
        message: inviteMessage,
        role: inviteRole 
      });
      alert('Invite sent!');
      setShowInviteModal(false);
      setSelectedUser(null);
      setInviteMessage('');
      setInviteRole('Member');
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to send invite');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-primary)' }}>
          <FiUser style={{ color: 'var(--primary-color)' }} /> Project Members
        </h2>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <Badge variant="secondary">{project.members?.length || 0} Members</Badge>
          {canManageMembers && (
            <Button variant="primary" icon={<FiPlus />} onClick={() => setShowInviteModal(true)}>
              Invite Member
            </Button>
          )}
        </div>
      </div>

      <div style={{ backgroundColor: 'var(--bg-dark)', borderRadius: '12px', border: '1px solid var(--border-color)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead style={{ backgroundColor: 'var(--bg-tertiary)', borderBottom: '1px solid var(--border-color)' }}>
            <tr>
              <th style={{ padding: '1rem', color: 'var(--text-secondary)', fontWeight: '600' }}>Member</th>
              <th style={{ padding: '1rem', color: 'var(--text-secondary)', fontWeight: '600' }}>Joined</th>
              <th style={{ padding: '1rem', color: 'var(--text-secondary)', fontWeight: '600' }}>Role</th>
              {canManageMembers && <th style={{ padding: '1rem', color: 'var(--text-secondary)', fontWeight: '600', width: '100px', textAlign: 'center' }}>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {project.members && project.members.map(member => (
              <tr key={member._id || member.user._id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                <td style={{ padding: '1rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <Avatar src={member.user?.profilePicture} name={member.user?.name || member.user?.username} size="sm" />
                  <div>
                    <div style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{member.user?.name || member.user?.username}</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>@{member.user?.username}</div>
                  </div>
                </td>
                <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>
                  {member.joinedAt ? new Date(member.joinedAt).toLocaleDateString() : 'N/A'}
                </td>
                <td style={{ padding: '1rem' }}>
                  {canManageMembers && member.user?._id !== project.creator?._id && member.user?._id !== user._id ? (
                    <select 
                      value={member.role}
                      onChange={(e) => handleRoleChange(member.user._id, e.target.value)}
                      style={{ padding: '0.5rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-primary)' }}
                    >
                      <option value="Admin">Admin</option>
                      <option value="Lead">Lead</option>
                      <option value="Editor">Editor</option>
                      <option value="Member">Member</option>
                      <option value="Viewer">Viewer</option>
                    </select>
                  ) : (
                    <Badge variant={member.role === 'Admin' || member.role === 'Owner' ? 'primary' : 'secondary'}>
                      {member.role}
                    </Badge>
                  )}
                </td>
                {canManageMembers && (
                  <td style={{ padding: '1rem', textAlign: 'center' }}>
                    {member.user?._id !== project.creator?._id && member.user?._id !== user._id && (
                      <Button variant="danger" icon={<FiTrash2 />} onClick={() => handleRemoveMember(member.user._id)} style={{ padding: '0.5rem' }}>
                      </Button>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Invite Modal */}
      {showInviteModal && createPortal(
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="card" style={{ width: '90%', maxWidth: '500px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <h2>Add Member</h2>
              <button className="btn btn-secondary" onClick={() => setShowInviteModal(false)}><FiX /></button>
            </div>
            <form onSubmit={sendInvite}>
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Search User</label>
                {selectedUser ? (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', backgroundColor: 'var(--bg-dark)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                    <span>{selectedUser.name || selectedUser.username}</span>
                    <button type="button" onClick={() => setSelectedUser(null)} className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem' }}>Change</button>
                  </div>
                ) : (
                  <UserAutocomplete 
                    value={searchQuery}
                    onSelect={(u) => {
                      if (u) {
                        setSelectedUser(u);
                        setSearchQuery('');
                      }
                    }}
                  />
                )}
              </div>
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Role</label>
                <select 
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)' }}
                >
                  <option value="Admin">Admin</option>
                  <option value="Lead">Lead</option>
                  <option value="Editor">Editor</option>
                  <option value="Member">Member</option>
                  <option value="Viewer">Viewer</option>
                </select>
              </div>
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Message</label>
                <textarea 
                  value={inviteMessage}
                  onChange={(e) => setInviteMessage(e.target.value)}
                  required
                  rows="3"
                  placeholder="e.g., Join our project..."
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)', resize: 'vertical' }}
                ></textarea>
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Send Invite</button>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default MembersTab;
