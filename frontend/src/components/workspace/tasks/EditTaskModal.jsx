import { useState } from 'react';
import { FiX, FiTrash2 } from 'react-icons/fi';
import axios from 'axios';
import Button from '../../ui/Button';

const EditTaskModal = ({ task, project, userRole, onClose, onSuccess }) => {
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description || '');
  const [assignedTo, setAssignedTo] = useState(task.assignedTo?._id || '');
  const [priority, setPriority] = useState(task.priority);
  const [status, setStatus] = useState(task.status);
  const [deadline, setDeadline] = useState(task.deadline ? new Date(task.deadline).toISOString().split('T')[0] : '');
  const [loading, setLoading] = useState(false);

  // Define permissions
  const isOwnerAdmin = userRole === 'Admin' || userRole === 'Owner' || userRole === 'Lead';
  // A regular member can only edit the task if they are assigned to it, and they can only edit the status.
  // We check this via task.assignedTo?._id === user._id on the backend, but on frontend we just check userRole.
  // Wait, we don't have the current user's ID directly here unless we pass it. We'll rely on the backend enforcing it, 
  // but we can lock fields in the UI based on userRole.
  const isReadOnly = userRole === 'Viewer';
  const canEditDetails = isOwnerAdmin;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const payload = {};
      if (canEditDetails) {
        payload.title = title;
        payload.description = description;
        payload.assignedTo = assignedTo || null;
        payload.priority = priority;
        payload.deadline = deadline || null;
      }
      payload.status = status; // Members can update status

      await axios.put(`/api/tasks/${task._id}`, payload);
      onSuccess();
    } catch (error) {
      console.error('Failed to update task', error);
      alert(error.response?.data?.message || 'Failed to update task');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    
    setLoading(true);
    try {
      await axios.delete(`/api/tasks/${task._id}`);
      onSuccess();
    } catch (error) {
      console.error('Failed to delete task', error);
      alert(error.response?.data?.message || 'Failed to delete task');
      setLoading(false);
    }
  };

  const assignableUsers = project.members ? project.members.map(m => m.user) : [];
  if (project.creator) {
    if (!assignableUsers.find(u => u._id === project.creator._id)) {
      assignableUsers.push(project.creator);
    }
  }

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.7)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="card" style={{ width: '100%', maxWidth: '500px', padding: '2rem', backgroundColor: 'var(--bg-card)', borderRadius: '12px', boxShadow: '0 10px 25px rgba(0,0,0,0.5)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
          <h2 style={{ margin: 0 }}>Edit Task</h2>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            {isOwnerAdmin && (
              <button onClick={handleDelete} disabled={loading} style={{ background: 'none', border: 'none', color: 'var(--danger-color)', cursor: 'pointer', fontSize: '1.1rem' }} title="Delete Task">
                <FiTrash2 />
              </button>
            )}
            <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '1.2rem' }}>
              <FiX />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: 'var(--text-secondary)' }}>Task Title *</label>
            <input 
              type="text" 
              value={title} 
              onChange={(e) => setTitle(e.target.value)} 
              required 
              disabled={!canEditDetails}
              style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: canEditDetails ? 'var(--bg-dark)' : 'var(--bg-tertiary)', color: 'var(--text-primary)' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: 'var(--text-secondary)' }}>Description</label>
            <textarea 
              value={description} 
              onChange={(e) => setDescription(e.target.value)} 
              rows="3"
              disabled={!canEditDetails}
              style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: canEditDetails ? 'var(--bg-dark)' : 'var(--bg-tertiary)', color: 'var(--text-primary)', resize: 'vertical' }}
            />
          </div>

          <div style={{ display: 'flex', gap: '1rem' }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: 'var(--text-secondary)' }}>Status</label>
              <select 
                value={status} 
                onChange={(e) => setStatus(e.target.value)}
                disabled={isReadOnly}
                style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: !isReadOnly ? 'var(--bg-dark)' : 'var(--bg-tertiary)', color: 'var(--text-primary)' }}
              >
                <option value="Todo">Todo</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>

            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: 'var(--text-secondary)' }}>Priority</label>
              <select 
                value={priority} 
                onChange={(e) => setPriority(e.target.value)}
                disabled={!canEditDetails}
                style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: canEditDetails ? 'var(--bg-dark)' : 'var(--bg-tertiary)', color: 'var(--text-primary)' }}
              >
                <option value="Low" style={{ backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)' }}>Low</option>
                <option value="Medium" style={{ backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)' }}>Medium</option>
                <option value="High" style={{ backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)' }}>High</option>
                <option value="Critical" style={{ backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)' }}>Critical</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem' }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: 'var(--text-secondary)' }}>Assign To</label>
              <select 
                value={assignedTo} 
                onChange={(e) => setAssignedTo(e.target.value)}
                disabled={!canEditDetails}
                style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: canEditDetails ? 'var(--bg-dark)' : 'var(--bg-tertiary)', color: 'var(--text-primary)' }}
              >
                <option value="" style={{ backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)' }}>Unassigned</option>
                {assignableUsers.map(u => (
                  <option key={u._id} value={u._id} style={{ backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)' }}>{u.name || u.username}</option>
                ))}
              </select>
            </div>

            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: 'var(--text-secondary)' }}>Deadline</label>
              <input 
                type="date" 
                value={deadline} 
                onChange={(e) => setDeadline(e.target.value)} 
                disabled={!canEditDetails}
                style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: canEditDetails ? 'var(--bg-dark)' : 'var(--bg-tertiary)', color: 'var(--text-primary)' }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
            <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
            {!isReadOnly && (
              <Button type="submit" variant="primary" disabled={loading}>{loading ? 'Saving...' : 'Save Changes'}</Button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditTaskModal;
