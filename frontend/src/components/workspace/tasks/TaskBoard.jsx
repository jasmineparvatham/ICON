import { useState, useEffect } from 'react';
import { DragDropContext } from '@hello-pangea/dnd';
import { FiPlus, FiCheckSquare } from 'react-icons/fi';
import axios from 'axios';
import Button from '../../ui/Button';
import TaskColumn from './TaskColumn';
import CreateTaskModal from './CreateTaskModal';
import EditTaskModal from './EditTaskModal';
import { hasPermission, PERMISSIONS } from '../../../utils/permissions';
import AuthContext from '../../../context/AuthContext';
import { useContext } from 'react';

const TaskBoard = ({ project, userRole }) => {
  const { user } = useContext(AuthContext);
  const [tasks, setTasks] = useState({
    'Todo': [],
    'In Progress': [],
    'Completed': []
  });
  const [loading, setLoading] = useState(true);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const fetchTasks = async () => {
    try {
      const { data } = await axios.get(`/api/projects/${project._id}/tasks`);
      
      const groupedTasks = {
        'Todo': data.filter(t => t.status === 'Todo'),
        'In Progress': data.filter(t => t.status === 'In Progress'),
        'Completed': data.filter(t => t.status === 'Completed')
      };
      
      setTasks(groupedTasks);
    } catch (error) {
      console.error('Failed to fetch tasks', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (project) {
      fetchTasks();
    }
  }, [project]);

  const onDragEnd = async (result) => {
    const { destination, source, draggableId } = result;

    // Dropped outside a valid droppable area
    if (!destination) return;

    // Dropped in the same place
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    // Find the task being moved
    const sourceColumn = tasks[source.droppableId];
    const destinationColumn = tasks[destination.droppableId];
    const taskToMove = sourceColumn[source.index];

    // Optimistically update UI
    const newTasks = { ...tasks };
    
    // Remove from source
    newTasks[source.droppableId].splice(source.index, 1);
    
    // Update status if column changed
    if (source.droppableId !== destination.droppableId) {
      taskToMove.status = destination.droppableId;
    }
    
    // Insert into destination
    newTasks[destination.droppableId].splice(destination.index, 0, taskToMove);
    setTasks(newTasks);

    // Only update backend if status actually changed
    if (source.droppableId !== destination.droppableId) {
      try {
        await axios.put(`/api/tasks/${draggableId}`, { status: destination.droppableId, projectId: project._id });
      } catch (error) {
        console.error('Failed to update task status', error);
        // Revert on failure
        fetchTasks();
        alert(error.response?.data?.message || 'Failed to update task status');
      }
    }
  };

  if (loading) return <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>Loading tasks...</div>;

  const canManageTasks = hasPermission(user, project, PERMISSIONS.CREATE_TASK);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h2 style={{ margin: '0 0 0.5rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FiCheckSquare style={{ color: 'var(--success-color)' }} /> Project Tasks
          </h2>
          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>Manage and track your project's progress.</p>
        </div>
        
        {canManageTasks && (
          <Button variant="primary" icon={<FiPlus />} onClick={() => setIsCreateModalOpen(true)}>
            Create Task
          </Button>
        )}
      </div>

      <div style={{ display: 'flex', gap: '1.5rem', overflowX: 'auto', paddingBottom: '1rem', flex: 1 }}>
        <DragDropContext onDragEnd={onDragEnd}>
          <TaskColumn title="Todo" tasks={tasks['Todo']} onEditTask={setEditingTask} />
          <TaskColumn title="In Progress" tasks={tasks['In Progress']} onEditTask={setEditingTask} />
          <TaskColumn title="Completed" tasks={tasks['Completed']} onEditTask={setEditingTask} />
        </DragDropContext>
      </div>

      {isCreateModalOpen && (
        <CreateTaskModal 
          project={project} 
          onClose={() => setIsCreateModalOpen(false)} 
          onSuccess={() => { setIsCreateModalOpen(false); fetchTasks(); }} 
        />
      )}

      {editingTask && (
        <EditTaskModal 
          task={editingTask} 
          project={project} 
          userRole={userRole}
          onClose={() => setEditingTask(null)} 
          onSuccess={() => { setEditingTask(null); fetchTasks(); }} 
        />
      )}
    </div>
  );
};

export default TaskBoard;
