import { Draggable } from '@hello-pangea/dnd';
import { FiClock } from 'react-icons/fi';
import Badge from '../../ui/Badge';
import Avatar from '../../ui/Avatar';

const getPriorityColor = (priority) => {
  switch (priority) {
    case 'Critical': return 'danger';
    case 'High': return 'warning';
    case 'Medium': return 'primary';
    case 'Low': return 'secondary';
    default: return 'secondary';
  }
};

const TaskCard = ({ task, index, onEdit }) => {
  const isOverdue = task.deadline && new Date(task.deadline) < new Date() && task.status !== 'Completed';

  return (
    <Draggable draggableId={task._id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className="card"
          style={{
            ...provided.draggableProps.style,
            padding: '1rem',
            marginBottom: '0.75rem',
            backgroundColor: snapshot.isDragging ? 'var(--bg-tertiary)' : 'var(--bg-card)',
            boxShadow: snapshot.isDragging ? '0 5px 15px rgba(0,0,0,0.3)' : '0 1px 3px rgba(0,0,0,0.1)',
            cursor: 'grab',
            border: snapshot.isDragging ? '1px solid var(--primary-color)' : '1px solid var(--border-color)',
            opacity: snapshot.isDragging ? 0.9 : 1
          }}
          onClick={() => onEdit(task)}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
            <Badge variant={getPriorityColor(task.priority)}>{task.priority}</Badge>
          </div>
          
          <h4 style={{ margin: '0 0 0.5rem 0', color: 'var(--text-primary)', fontSize: '0.95rem' }}>{task.title}</h4>
          
          {task.description && (
            <p style={{ margin: '0 0 1rem 0', color: 'var(--text-secondary)', fontSize: '0.85rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
              {task.description}
            </p>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-color)' }}>
            {task.assignedTo ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Avatar src={task.assignedTo.profilePicture} name={task.assignedTo.name || task.assignedTo.username} size="xs" />
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{task.assignedTo.username}</span>
              </div>
            ) : (
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>Unassigned</span>
            )}
            
            {task.deadline && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem', color: isOverdue ? 'var(--danger-color)' : 'var(--text-muted)' }}>
                <FiClock />
                {new Date(task.deadline).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
              </div>
            )}
          </div>
        </div>
      )}
    </Draggable>
  );
};

export default TaskCard;
