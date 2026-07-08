import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { FiCheck, FiX } from 'react-icons/fi';
import AuthContext from '../context/AuthContext';
import styles from './Navbar.module.css'; // Reusing some dropdown styles

const NotificationsPanel = () => {
  const { user } = useContext(AuthContext);
  const [requests, setRequests] = useState([]);

  const fetchRequests = async () => {
    try {
      const { data } = await axios.get('/api/requests');
      setRequests(data);
    } catch (error) {
      console.error('Error fetching requests', error);
    }
  };

  useEffect(() => {
    if (user) fetchRequests();
  }, [user]);

  const handleRespond = async (req, action) => {
    try {
      if (req.type === 'TeamInvite') {
        await axios.post(`/api/teams/requests/${req._id}/respond`, { action });
      } else {
        await axios.put(`/api/requests/${req._id}`, { action });
      }
      fetchRequests(); // Refresh list
    } catch (error) {
      console.error(`Failed to ${action} request`, error);
    }
  };

  return (
    <div className={styles.dropdown} style={{ right: 0, width: '300px', padding: '1rem', cursor: 'default' }}>
      <h4 style={{ marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>Notifications</h4>
      {requests.length === 0 ? (
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No new notifications.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {requests.map(req => (
            <div key={req._id} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', background: 'var(--bg-tertiary)', padding: '0.75rem', borderRadius: 'var(--radius-md)' }}>
              <p style={{ fontSize: '0.875rem' }}>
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
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button className="btn btn-primary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }} onClick={() => handleRespond(req, 'Accept')}><FiCheck /> Accept</button>
                <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }} onClick={() => handleRespond(req, 'Reject')}><FiX /> Reject</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NotificationsPanel;
