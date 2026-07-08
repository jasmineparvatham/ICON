import { useState } from 'react';
import { FiX } from 'react-icons/fi';
import axios from 'axios';
import Button from '../../ui/Button';

const CreateTaskModal = ({ project, onClose, onSuccess }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [deadline, setDeadline] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await axios.post(`/api/projects/${project._id}/tasks`, {
        title,
        description,
        assignedTo: assignedTo || null,
        priority,
        deadline: deadline || null
      });
      onSuccess();
    } catch (error) {
      console.error('Failed to create task', error);
      alert(error.response?.data?.message || 'Failed to create task');
    } finally {
      setLoading(false);
    }
  };

  // Build the list of assignable members
  // For a team project, project.members might contain the full list or we need team members.
  // The current phase passes project.members containing all people added to the project.
  const assignableUsers = project.members ? project.members.map(m => m.user) : [];
  if (project.creator) {
    // Ensure creator is in the list
    if (!assignableUsers.find(u => u._id === project.creator._id)) {
      assignableUsers.push(project.creator);
    }
  }

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.7)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="card" style={{ width: '100%', maxWidth: '500px', padding: '2rem', backgroundColor: 'var(--bg-card)', borderRadius: '12px', boxShadow: '0 10px 25px rgba(0,0,0,0.5)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2 style={{ margin: 0 }}>Create Task</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '1.2rem' }}><FiX /></button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: 'var(--text-secondary)' }}>Task Title *</label>
            <input 
              type="text" 
              value={title} 
              onChange={(e) => setTitle(e.target.value)} 
              required 
              placeholder="e.g. Design Database Schema"
              style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: 'var(--text-secondary)' }}>Description</label>
            <textarea 
              value={description} 
              onChange={(e) => setDescription(e.target.value)} 
              rows="3"
              placeholder="Add details about this task..."
              style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)', resize: 'vertical' }}
            />
          </div>

          <div style={{ display: 'flex', gap: '1rem' }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: 'var(--text-secondary)' }}>Assign To</label>
              <select 
                value={assignedTo} 
                onChange={(e) => setAssignedTo(e.target.value)}
                style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)' }}
              >
                <option value="" style={{ backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)' }}>Unassigned</option>
                {assignableUsers.map(user => (
                  <option key={user._id} value={user._id} style={{ backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)' }}>{user.name || user.username}</option>
                ))}
              </select>
            </div>

            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: 'var(--text-secondary)' }}>Priority</label>
              <select 
                value={priority} 
                onChange={(e) => setPriority(e.target.value)}
                style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)' }}
              >
                <option value="Low" style={{ backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)' }}>Low</option>
                <option value="Medium" style={{ backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)' }}>Medium</option>
                <option value="High" style={{ backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)' }}>High</option>
                <option value="Critical" style={{ backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)' }}>Critical</option>
              </select>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: 'var(--text-secondary)' }}>Deadline</label>
            <input 
              type="date" 
              value={deadline} 
              onChange={(e) => setDeadline(e.target.value)} 
              style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)' }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
            <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
            <Button type="submit" variant="primary" disabled={loading}>{loading ? 'Creating...' : 'Create Task'}</Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateTaskModal;
