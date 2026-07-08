import { Droppable } from '@hello-pangea/dnd';
import TaskCard from './TaskCard';

const getColumnColor = (status) => {
  switch (status) {
    case 'Todo': return 'var(--text-secondary)';
    case 'In Progress': return 'var(--warning-color)';
    case 'Completed': return 'var(--success-color)';
    default: return 'var(--text-secondary)';
  }
};

const TaskColumn = ({ title, tasks, onEditTask }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: '300px', backgroundColor: 'var(--bg-secondary)', borderRadius: '12px', padding: '1rem', border: '1px solid var(--border-color)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: `2px solid ${getColumnColor(title)}` }}>
        <h3 style={{ margin: 0, fontSize: '1rem', color: 'var(--text-primary)', textTransform: 'uppercase', letterSpacing: '1px' }}>{title}</h3>
        <span style={{ backgroundColor: 'var(--bg-tertiary)', padding: '0.1rem 0.6rem', borderRadius: '12px', fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 'bold' }}>
          {tasks.length}
        </span>
      </div>

      <Droppable droppableId={title}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            style={{
              flex: 1,
              minHeight: '200px',
              transition: 'background-color 0.2s ease',
              backgroundColor: snapshot.isDraggingOver ? 'rgba(255, 255, 255, 0.03)' : 'transparent',
              borderRadius: '8px',
              padding: '0.2rem'
            }}
          >
            {tasks.map((task, index) => (
              <TaskCard key={task._id} task={task} index={index} onEdit={onEditTask} />
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  );
};

export default TaskColumn;
