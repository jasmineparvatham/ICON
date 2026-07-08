import { useState, useEffect } from 'react';
import axios from 'axios';
import { FiBell, FiCheck, FiX, FiCheckCircle } from 'react-icons/fi';
import Button from './ui/Button';
import Badge from './ui/Badge';

const NotificationCenter = () => {
  const [notifications, setNotifications] = useState([]);
  const [requests, setRequests] = useState([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const [notifRes, reqRes] = await Promise.all([
        axios.get('/api/users/notifications'),
        axios.get('/api/requests')
      ]);
      setNotifications(notifRes.data);
      setRequests(reqRes.data);
    } catch (err) {
      console.error('Failed to fetch notifications/requests', err);
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length + requests.length;

  const handleMarkAsRead = async (id) => {
    try {
      await axios.put(`/api/users/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await axios.put(`/api/users/notifications/read-all`);
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (err) {
      console.error(err);
    }
  };

  const handleRespondRequest = async (req, action) => {
    try {
      if (req.type === 'TeamInvite') {
        await axios.post(`/api/teams/requests/${req._id}/respond`, { action });
      } else {
        await axios.put(`/api/requests/${req._id}`, { action });
      }
      fetchNotifications();
    } catch (error) {
      console.error(`Failed to ${action} request`, error);
    }
  };

  const renderIcon = (type) => {
    switch(type) {
      case 'Message': return <span style={{color: 'var(--primary-color)'}}>💬</span>;
      case 'Invite': return <span style={{color: 'var(--success-color)'}}>✉️</span>;
      case 'Collab': return <span style={{color: 'var(--accent-color)'}}>🤝</span>;
      case 'Task': return <span style={{color: 'var(--warning-color)'}}>✅</span>;
      case 'Document': return <span style={{color: 'var(--text-secondary)'}}>📄</span>;
      case 'File': return <span style={{color: 'var(--text-secondary)'}}>📁</span>;
      case 'Mention': return <span style={{color: 'var(--danger-color)'}}>@</span>;
      default: return <span style={{color: 'var(--text-muted)'}}>🔔</span>;
    }
  };

  return (
    <div style={{ position: 'relative' }}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        style={{ 
          background: 'none', border: 'none', color: 'var(--text-primary)', 
          fontSize: '1.2rem', cursor: 'pointer', position: 'relative',
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}
      >
        <FiBell />
        {unreadCount > 0 && (
          <span style={{ 
            position: 'absolute', top: '-5px', right: '-5px', 
            backgroundColor: 'var(--danger-color)', color: 'white', 
            fontSize: '0.7rem', fontWeight: 'bold', padding: '2px 6px', 
            borderRadius: '10px' 
          }}>
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="card" style={{ 
          position: 'absolute', top: '100%', right: '0', marginTop: '1rem', 
          width: '350px', maxHeight: '500px', overflowY: 'auto', zIndex: 1000,
          boxShadow: '0 10px 25px rgba(0,0,0,0.5)'
        }}>
          <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'var(--bg-dark)' }}>
            <h3 style={{ margin: 0, fontSize: '1rem' }}>Notifications</h3>
            {unreadCount > 0 && (
              <Button variant="ghost" size="sm" onClick={handleMarkAllAsRead}>Mark all read</Button>
            )}
          </div>
          
          <div style={{ padding: '0.5rem 0' }}>
            {notifications.length === 0 && requests.length === 0 ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                No notifications yet.
              </div>
            ) : (
              <>
                {requests.map(req => (
                  <div 
                    key={req._id} 
                    style={{ 
                      padding: '1rem', 
                      borderBottom: '1px solid var(--border-color)',
                      backgroundColor: 'rgba(59, 130, 246, 0.1)',
                      display: 'flex', gap: '1rem', alignItems: 'flex-start'
                    }}
                  >
                    <div style={{ fontSize: '1.2rem', marginTop: '2px' }}>
                      <span style={{color: 'var(--success-color)'}}>✉️</span>
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                        {req.type === 'TeamInvite'
                          ? `${req.sender?.name} invited you to join team ${req.receiverTeam?.teamName}`
                          : req.type === 'Collab'
                          ? `${req.sender?.name} sent you a collaboration request`
                          : req.type === 'Invite' 
                          ? `${req.sender?.name} invited you to join project ${req.receiverProject?.name}`
                          : req.receiverTeam
                          ? `${req.sender?.name} wants to join team ${req.receiverTeam?.teamName}`
                          : `${req.sender?.name} wants to join project ${req.receiverProject?.name}`
                        }
                      </p>
                      {req.message && (
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontStyle: 'italic', margin: '0.25rem 0' }}>
                          "{req.message}"
                        </p>
                      )}
                      <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                        <Button variant="primary" size="sm" onClick={() => handleRespondRequest(req, 'Accept')}>Accept</Button>
                        <Button variant="secondary" size="sm" onClick={() => handleRespondRequest(req, 'Reject')}>Reject</Button>
                      </div>
                    </div>
                  </div>
                ))}
                
                {notifications.map(notification => (
                  <div 
                    key={notification._id} 
                    style={{ 
                      padding: '1rem', 
                      borderBottom: '1px solid var(--border-color)',
                      backgroundColor: notification.isRead ? 'transparent' : 'rgba(99, 102, 241, 0.05)',
                      display: 'flex', gap: '1rem', alignItems: 'flex-start'
                    }}
                  >
                    <div style={{ fontSize: '1.2rem', marginTop: '2px' }}>
                      {renderIcon(notification.type)}
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem', color: notification.isRead ? 'var(--text-secondary)' : 'var(--text-primary)' }}>
                        {notification.content}
                      </p>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {new Date(notification.createdAt).toLocaleDateString()} {new Date(notification.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </span>
                        {!notification.isRead && (
                          <button 
                            onClick={() => handleMarkAsRead(notification._id)}
                            style={{ background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '4px' }}
                          >
                            <FiCheckCircle /> Read
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationCenter;
