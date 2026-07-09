import React, { useState } from 'react';
import axios from 'axios';
import { FiX } from 'react-icons/fi';
import Button from '../ui/Button';

const ROLES = ['Owner', 'Admin', 'Lead', 'Editor', 'Member', 'Viewer'];

const ChannelModal = ({ project, type, editMode, editingChannel, onClose, onCreated }) => {
  const [name, setName] = useState(editMode && editingChannel ? (editingChannel.name || editingChannel.title) : '');
  const [description, setDescription] = useState(editMode && editingChannel ? (editingChannel.description || '') : '');
  
  // By default, everyone can view and send (except Viewer for send)
  const [allowedRoles, setAllowedRoles] = useState(editMode && editingChannel?.allowedRoles ? editingChannel.allowedRoles : ROLES);
  const [canSendRoles, setCanSendRoles] = useState(editMode && editingChannel?.canSendRoles ? editingChannel.canSendRoles : ROLES.filter(r => r !== 'Viewer'));
  
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const payload = type === 'chat' ? {
        name,
        description,
        channelType: 'Text',
        allowedRoles,
        canSendRoles
      } : {
        title: name,
        description,
        allowedRoles,
        canSendRoles,
        visibility: 'Public'
      };

      const endpoint = type === 'chat' ? 'chat' : 'discussion';
      if (editMode) {
        await axios.put(`/api/${endpoint}-channels/${editingChannel._id}`, payload);
      } else {
        await axios.post(`/api/projects/${project._id}/${endpoint}-channels`, payload);
      }
      onCreated();
    } catch (error) {
      console.error('Error saving channel', error);
      alert(error.response?.data?.message || 'Failed to save channel');
    } finally {
      setLoading(false);
    }
  };

  const toggleRole = (role, list, setList) => {
    if (list.includes(role)) {
      setList(list.filter(r => r !== role));
    } else {
      setList([...list, role]);
    }
  };

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000,
      display: 'flex', alignItems: 'center', justifyContent: 'center'
    }}>
      <div className="card" style={{ width: '500px', padding: '2rem', backgroundColor: 'var(--bg-card)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2 style={{ margin: 0 }}>{editMode ? 'Edit' : 'Create'} {type === 'chat' ? 'Channel' : 'Discussion Space'}</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-primary)' }}>
            <FiX size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>{type === 'chat' ? 'Channel Name' : 'Title'}</label>
            <input 
              type="text" 
              required
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder={type === 'chat' ? "e.g., Development" : "e.g., Design Decisions"}
              style={{ width: '100%', padding: '0.75rem', borderRadius: '4px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>Description (Optional)</label>
            <textarea 
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="What's this about?"
              style={{ width: '100%', padding: '0.75rem', borderRadius: '4px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)', resize: 'vertical', minHeight: '80px' }}
            />
          </div>

          <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
            <h4 style={{ margin: '0 0 1rem 0' }}>Access Control</h4>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Who can view?</label>
                {ROLES.map(role => (
                  <label key={`view-${role}`} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem', fontSize: '0.9rem' }}>
                    <input 
                      type="checkbox" 
                      checked={allowedRoles.includes(role)}
                      onChange={() => toggleRole(role, allowedRoles, setAllowedRoles)}
                    />
                    {role}
                  </label>
                ))}
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Who can send/comment?</label>
                {ROLES.map(role => (
                  <label key={`send-${role}`} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem', fontSize: '0.9rem' }}>
                    <input 
                      type="checkbox" 
                      checked={canSendRoles.includes(role)}
                      onChange={() => toggleRole(role, canSendRoles, setCanSendRoles)}
                    />
                    {role}
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
            <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
            <Button type="submit" variant="primary" disabled={loading}>
              {loading ? 'Saving...' : (editMode ? 'Save Changes' : 'Create')}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChannelModal;
