import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FiMessageSquare, FiHash, FiPlus, FiSettings, FiTrash2, FiLock, FiMoreVertical } from 'react-icons/fi';
import ChatTab from './ChatTab';
import DiscussionsTab from './DiscussionsTab';
import ChannelModal from './ChannelModal';
import { hasPermission, PERMISSIONS } from '../../utils/permissions';

const CommunicationTab = ({ project, currentUser, socket }) => {
  const [chatChannels, setChatChannels] = useState([]);
  const [discussionChannels, setDiscussionChannels] = useState([]);
  const [activeChannel, setActiveChannel] = useState(null);
  const [activeType, setActiveType] = useState('chat'); // 'chat' or 'discussion'
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState('chat');
  const [editMode, setEditMode] = useState(false);
  const [editingChannel, setEditingChannel] = useState(null);
  const [hoveredChannel, setHoveredChannel] = useState(null);

  useEffect(() => {
    fetchChannels();
  }, [project._id]);

  const fetchChannels = async () => {
    try {
      const [chatRes, discRes] = await Promise.all([
        axios.get(`/api/projects/${project._id}/chat-channels`),
        axios.get(`/api/projects/${project._id}/discussion-channels`)
      ]);
      setChatChannels(chatRes.data);
      setDiscussionChannels(discRes.data);

      if (!activeChannel) {
        if (chatRes.data.length > 0) {
          setActiveChannel(chatRes.data[0]);
          setActiveType('chat');
        } else if (discRes.data.length > 0) {
          setActiveChannel(discRes.data[0]);
          setActiveType('discussion');
        }
      }
    } catch (error) {
      console.error('Error fetching channels', error);
    }
  };

  const handleChannelSelect = (channel, type) => {
    setActiveChannel(channel);
    setActiveType(type);
  };

  const openCreateModal = (type) => {
    setModalType(type);
    setEditMode(false);
    setEditingChannel(null);
    setIsModalOpen(true);
  };

  const openEditModal = (e, channel, type) => {
    e.stopPropagation();
    setModalType(type);
    setEditMode(true);
    setEditingChannel(channel);
    setIsModalOpen(true);
  };

  const handleDeleteChannel = async (e, channel, type) => {
    e.stopPropagation();
    if (!window.confirm(`Are you sure you want to delete ${channel.name || channel.title}?`)) return;
    try {
      const endpoint = type === 'chat' 
        ? `/api/chat-channels/${channel._id}` 
        : `/api/discussion-channels/${channel._id}`;
      await axios.delete(endpoint);
      if (activeChannel?._id === channel._id) {
        setActiveChannel(null);
      }
      fetchChannels();
    } catch (error) {
      console.error('Error deleting channel', error);
      alert(error.response?.data?.message || 'Failed to delete channel');
    }
  };

  const handleChannelCreated = () => {
    fetchChannels();
    setIsModalOpen(false);
  };

  const canManageChannels = hasPermission(currentUser, project, PERMISSIONS.MANAGE_TASKS); // Admin/Owner/Lead proxy

  return (
    <>
      <div className="card" style={{ display: 'flex', height: '700px', padding: 0, overflow: 'hidden', borderRadius: '12px' }}>
      
      {/* Sidebar for Channels */}
      <div style={{ width: '260px', backgroundColor: 'var(--bg-dark)', borderRight: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <FiMessageSquare style={{ color: 'var(--primary-color)' }} />
          <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Communication</h3>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '1rem 0' }}>
          
          {/* Chats Section */}
          <div style={{ marginBottom: '1.5rem' }}>
            <div style={{ padding: '0 1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Text Channels</span>
              {canManageChannels && (
                <button onClick={() => openCreateModal('chat')} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                  <FiPlus />
                </button>
              )}
            </div>
            {chatChannels.map(channel => (
              <div 
                key={channel._id}
                onClick={() => handleChannelSelect(channel, 'chat')}
                onMouseEnter={() => setHoveredChannel(channel._id)}
                onMouseLeave={() => setHoveredChannel(null)}
                style={{
                  padding: '0.5rem 1rem',
                  display: 'flex', alignItems: 'center', gap: '0.5rem',
                  cursor: 'pointer',
                  backgroundColor: activeChannel?._id === channel._id ? 'var(--bg-card)' : 'transparent',
                  borderLeft: activeChannel?._id === channel._id ? '3px solid var(--primary-color)' : '3px solid transparent',
                  color: activeChannel?._id === channel._id ? 'var(--text-primary)' : 'var(--text-secondary)',
                  position: 'relative'
                }}
              >
                <FiHash style={{ opacity: 0.6 }} />
                <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', flex: 1 }}>{channel.name}</span>
                {channel.allowedRoles?.length < 6 && <FiLock style={{ fontSize: '0.7rem', opacity: 0.5 }} />}
                
                {canManageChannels && hoveredChannel === channel._id && channel.name !== 'General Chat' && (
                  <div style={{ display: 'flex', gap: '0.25rem', backgroundColor: 'var(--bg-dark)', padding: '0.2rem', borderRadius: '4px' }}>
                    <FiSettings onClick={(e) => openEditModal(e, channel, 'chat')} style={{ cursor: 'pointer' }} />
                    <FiTrash2 onClick={(e) => handleDeleteChannel(e, channel, 'chat')} style={{ cursor: 'pointer', color: 'var(--danger-color)' }} />
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Discussions Section */}
          <div>
            <div style={{ padding: '0 1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Discussions</span>
              {canManageChannels && (
                <button onClick={() => openCreateModal('discussion')} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                  <FiPlus />
                </button>
              )}
            </div>
            {discussionChannels.map(channel => (
              <div 
                key={channel._id}
                onClick={() => handleChannelSelect(channel, 'discussion')}
                onMouseEnter={() => setHoveredChannel(channel._id)}
                onMouseLeave={() => setHoveredChannel(null)}
                style={{
                  padding: '0.5rem 1rem',
                  display: 'flex', alignItems: 'center', gap: '0.5rem',
                  cursor: 'pointer',
                  backgroundColor: activeChannel?._id === channel._id ? 'var(--bg-card)' : 'transparent',
                  borderLeft: activeChannel?._id === channel._id ? '3px solid var(--secondary-color)' : '3px solid transparent',
                  color: activeChannel?._id === channel._id ? 'var(--text-primary)' : 'var(--text-secondary)',
                  position: 'relative'
                }}
              >
                <FiMessageSquare style={{ opacity: 0.6 }} />
                <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', flex: 1 }}>{channel.title}</span>
                {channel.allowedRoles?.length < 6 && <FiLock style={{ fontSize: '0.7rem', opacity: 0.5 }} />}
                
                {canManageChannels && hoveredChannel === channel._id && channel.title !== 'General Discussion' && (
                  <div style={{ display: 'flex', gap: '0.25rem', backgroundColor: 'var(--bg-dark)', padding: '0.2rem', borderRadius: '4px' }}>
                    <FiSettings onClick={(e) => openEditModal(e, channel, 'discussion')} style={{ cursor: 'pointer' }} />
                    <FiTrash2 onClick={(e) => handleDeleteChannel(e, channel, 'discussion')} style={{ cursor: 'pointer', color: 'var(--danger-color)' }} />
                  </div>
                )}
              </div>
            ))}
          </div>

        </div>
      </div>

      {/* Main Channel Area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: 'var(--bg-card)', minWidth: 0 }}>
        {activeChannel ? (
          activeType === 'chat' ? (
            <ChatTab key={activeChannel._id} project={project} currentUser={currentUser} channel={activeChannel} socket={socket} />
          ) : (
            <DiscussionsTab key={activeChannel._id} project={project} currentUser={currentUser} channel={activeChannel} />
          )
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)' }}>
            <p>Select a channel to start communicating.</p>
          </div>
        )}
      </div>
    </div>
    
    {isModalOpen && (
      <ChannelModal 
        project={project} 
        type={modalType} 
        editMode={editMode}
        editingChannel={editingChannel}
        onClose={() => setIsModalOpen(false)} 
        onCreated={handleChannelCreated} 
      />
    )}
    </>
  );
};

export default CommunicationTab;
