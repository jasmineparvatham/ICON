import { useState, useEffect } from 'react';
import axios from 'axios';
import { FiX, FiCheckCircle, FiCircle } from 'react-icons/fi';
import Button from '../ui/Button';

const MyTasksModal = ({ type, onClose }) => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const { data } = await axios.get('/api/users/me/tasks');
        setTasks(data);
      } catch (error) {
        console.error('Error fetching tasks', error);
      } finally {
        setLoading(false);
      }
    };
    fetchTasks();
  }, []);

  const handleToggleTaskStatus = async (task) => {
    try {
      const newStatus = task.status === 'Completed' ? 'Todo' : 'Completed';
      await axios.put(`/api/tasks/${task._id}`, { status: newStatus });
      setTasks(prev => prev.map(t => t._id === task._id ? { ...t, status: newStatus } : t));
    } catch (error) {
      console.error('Failed to update task', error);
      alert(error.response?.data?.message || 'Failed to update task');
    }
  };

  const filteredTasks = tasks.filter(t => {
    if (type === 'Pending') return t.status === 'Todo' || t.status === 'In Progress';
    if (type === 'Completed') return t.status === 'Completed';
    return true;
  });

  return (
    <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '1rem', overflowY: 'auto' }}>
      <div className="card" style={{ width: '100%', maxWidth: '600px', padding: '2rem', maxHeight: '80vh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2 style={{ margin: 0 }}>{type} Tasks</h2>
          <button className="btn btn-secondary" onClick={onClose} style={{ padding: '0.5rem' }}><FiX /></button>
        </div>

        {loading ? (
          <p style={{ color: 'var(--text-muted)' }}>Loading tasks...</p>
        ) : filteredTasks.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No {type.toLowerCase()} tasks found.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {filteredTasks.map(task => (
              <div key={task._id} style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', padding: '1rem', backgroundColor: 'var(--bg-tertiary)', borderRadius: '8px' }}>
                <button 
                  onClick={() => handleToggleTaskStatus(task)}
                  style={{ background: 'none', border: 'none', color: task.status === 'Completed' ? 'var(--success-color)' : 'var(--text-secondary)', cursor: 'pointer', fontSize: '1.2rem', padding: '0', marginTop: '0.2rem' }}
                >
                  {task.status === 'Completed' ? <FiCheckCircle /> : <FiCircle />}
                </button>
                <div style={{ flex: 1 }}>
                  <h4 style={{ margin: '0 0 0.25rem 0', textDecoration: task.status === 'Completed' ? 'line-through' : 'none', color: task.status === 'Completed' ? 'var(--text-muted)' : 'var(--text-primary)' }}>
                    {task.title}
                  </h4>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    Project: <span style={{ color: 'var(--primary-color)' }}>{task.project?.name || 'Unknown'}</span>
                    {' • '}
                    Priority: <span style={{ color: task.priority === 'Critical' || task.priority === 'High' ? 'var(--danger-color)' : 'var(--text-secondary)' }}>{task.priority}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyTasksModal;
