import { useState, useEffect, useContext, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { io } from 'socket.io-client';
import { FiMessageSquare, FiFileText, FiUpload, FiUsers, FiActivity, FiArrowLeft, FiLock, FiGlobe, FiLayout, FiCheckSquare, FiMessageCircle } from 'react-icons/fi';
import AuthContext from '../context/AuthContext';
import styles from './Workspace.module.css';

import OverviewTab from '../components/workspace/OverviewTab';
import DocumentManager from '../components/workspace/docs/DocumentManager';
import FileManager from '../components/workspace/files/FileManager';
import TableManager from '../components/workspace/tables/TableManager';
import ChatTab from '../components/workspace/ChatTab';
import DiscussionsTab from '../components/workspace/DiscussionsTab';
import MembersTab from '../components/workspace/MembersTab';
import ActivityTab from '../components/workspace/ActivityTab';
import TaskBoard from '../components/workspace/tasks/TaskBoard';

import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import ErrorHandler from '../components/ui/ErrorHandler';
import Skeleton, { SkeletonCard } from '../components/ui/Skeleton';

const Workspace = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [workspace, setWorkspace] = useState(null);
  const [activities, setActivities] = useState([]);
  const [activeTab, setActiveTab] = useState('overview'); 
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Chat state
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const socketRef = useRef();
  const messagesEndRef = useRef(null);

  // File state
  const [uploading, setUploading] = useState(false);

  const fetchWorkspace = async () => {
    try {
      const { data } = await axios.get(`/api/projects/${id}/workspace`);
      setWorkspace(data);
      
      const activityRes = await axios.get(`/api/projects/${id}/activities`);
      setActivities(activityRes.data);
      
      setError('');
    } catch (error) {
      console.error('Error fetching workspace', error);
      if (error.response?.status === 404) {
        setError('Workspace is being initialized by the server. Please ensure the backend is running the latest code and refresh.');
      } else {
        setError(error.response?.data?.message || 'Error fetching workspace');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && id) fetchWorkspace();
  }, [id, user]);

  useEffect(() => {
    if (!id || !user) return;
    
    socketRef.current = io('http://localhost:5000');
    socketRef.current.emit('join_project', id);

    socketRef.current.on('load_messages', (history) => {
      setMessages(history);
    });

    socketRef.current.on('receive_message', (message) => {
      setMessages((prev) => [...prev, message]);
    });

    socketRef.current.on('message_updated', (data) => {
      setMessages((prev) => prev.map(m => m._id === data.messageId ? { ...m, reactions: data.reactions } : m));
    });

    socketRef.current.on('refresh_workspace', () => {
      fetchWorkspace();
    });

    return () => {
      socketRef.current.disconnect();
    };
  }, [id, user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, activeTab]);

  const sendMessage = (e, parentMessageId = null) => {
    if (e) e.preventDefault();
    if (!newMessage.trim()) return;

    const messageData = {
      projectId: id,
      sender: user.username,
      content: newMessage,
      parentMessage: parentMessageId,
      timestamp: new Date().toISOString()
    };

    socketRef.current.emit('send_message', messageData);
    setNewMessage('');
  };

  const handleAddNote = async (title, content) => {
    try {
      await axios.post(`/api/projects/${id}/workspace/notes`, { title, content });
      fetchWorkspace();
      socketRef.current.emit('trigger_workspace_refresh', id);
    } catch (error) {
      console.error('Failed to add note', error);
    }
  };

  const handleUpdateNote = async (noteId, title, content) => {
    try {
      await axios.put(`/api/projects/${id}/workspace/notes`, { noteId, title, content });
      fetchWorkspace();
      socketRef.current.emit('trigger_workspace_refresh', id);
    } catch (error) {
      console.error('Failed to update note', error);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    setUploading(true);
    try {
      const config = { headers: { 'Content-Type': 'multipart/form-data' } };
      const { data: uploadData } = await axios.post('/api/upload', formData, config);
      
      await axios.post(`/api/projects/${id}/workspace/resources`, {
        name: uploadData.name,
        url: uploadData.url,
        type: uploadData.type
      });

      fetchWorkspace();
      socketRef.current.emit('trigger_workspace_refresh', id);
    } catch (error) {
      console.error('Failed to upload file', error);
      alert('Upload failed. Ensure backend is running and limit is 10MB.');
    } finally {
      setUploading(false);
    }
  };

  if (error) return <ErrorHandler error={error} onRetry={fetchWorkspace} fullHeight />;
  if (loading) {
    return (
      <div className={styles.workspaceContainer} style={{ padding: '0', display: 'flex', flexDirection: 'column', height: 'calc(100vh - 70px)' }}>
        <div style={{ backgroundColor: 'var(--bg-dark)', borderBottom: '1px solid var(--border-color)', padding: '2rem 5% 0 5%' }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <Skeleton width="120px" height="24px" style={{ marginBottom: '1rem' }} />
            <Skeleton width="40%" height="2rem" style={{ marginBottom: '0.5rem' }} />
            <Skeleton width="60%" height="1rem" style={{ marginBottom: '2rem' }} />
            <div style={{ display: 'flex', gap: '2rem' }}>
              <Skeleton width="80px" height="20px" />
              <Skeleton width="80px" height="20px" />
              <Skeleton width="80px" height="20px" />
            </div>
          </div>
        </div>
        <div style={{ flex: 1, padding: '2rem 5%' }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <SkeletonCard />
            <br />
            <SkeletonCard />
          </div>
        </div>
      </div>
    );
  }
  if (!workspace || !workspace.project) return <ErrorHandler message="Workspace unavailable." onRetry={() => navigate(`/project/${id}`)} fullHeight />;

  const project = workspace.project;

  return (
    <div className={styles.workspaceContainer} style={{ padding: '0', display: 'flex', flexDirection: 'column', height: 'calc(100vh - 70px)' }}>
      {/* Header Area */}
      <div style={{ backgroundColor: 'var(--bg-dark)', borderBottom: '1px solid var(--border-color)', padding: '2rem 5% 0 5%' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <Button variant="ghost" size="sm" icon={<FiArrowLeft />} onClick={() => navigate(`/project/${id}`)} style={{ marginBottom: '1rem', padding: '0' }}>
            Back to Project
          </Button>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                <h1 style={{ margin: 0, fontSize: '2rem', color: 'var(--text-primary)' }}>{project.name}</h1>
                <Badge variant={project.isPublic ? 'success' : 'warning'} icon={project.isPublic ? <FiGlobe /> : <FiLock />}>
                  {project.isPublic ? 'Public' : 'Private'}
                </Badge>
              </div>
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '1.1rem', maxWidth: '800px' }}>{project.motto || 'Workspace Collaboration Environment'}</p>
            </div>
            
            <div style={{ display: 'flex', gap: '1rem' }}>
              {project.team && (
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Team</div>
                  <div style={{ fontWeight: '600' }}>{project.team.teamName}</div>
                </div>
              )}
            </div>
          </div>

          {/* Navigation Tabs */}
          <div style={{ display: 'flex', gap: '2rem', marginTop: '2rem' }}>
            <button className={`${styles.navTab} ${activeTab === 'overview' ? styles.activeTab : ''}`} onClick={() => setActiveTab('overview')}>
              <FiLayout /> Overview
            </button>
            <button className={`${styles.navTab} ${activeTab === 'documentation' ? styles.activeTab : ''}`} onClick={() => setActiveTab('documentation')}>
              <FiFileText /> Documentation
            </button>
            <button className={`${styles.navTab} ${activeTab === 'files' ? styles.activeTab : ''}`} onClick={() => setActiveTab('files')}>
              <FiUpload /> Files
            </button>
            <button className={`${styles.navTab} ${activeTab === 'tables' ? styles.activeTab : ''}`} onClick={() => setActiveTab('tables')}>
              <FiLayout /> Tables
            </button>
            <button className={`${styles.navTab} ${activeTab === 'chat' ? styles.activeTab : ''}`} onClick={() => setActiveTab('chat')}>
              <FiMessageSquare /> Chat
            </button>
            <button className={`${styles.navTab} ${activeTab === 'discussions' ? styles.activeTab : ''}`} onClick={() => setActiveTab('discussions')}>
              <FiMessageCircle /> Discussions
            </button>
            <button className={`${styles.navTab} ${activeTab === 'members' ? styles.activeTab : ''}`} onClick={() => setActiveTab('members')}>
              <FiUsers /> Members
            </button>
            <button className={`${styles.navTab} ${activeTab === 'activity' ? styles.activeTab : ''}`} onClick={() => setActiveTab('activity')}>
              <FiActivity /> Activity
            </button>
            <button className={`${styles.navTab} ${activeTab === 'tasks' ? styles.activeTab : ''}`} onClick={() => setActiveTab('tasks')}>
              <FiCheckSquare /> Tasks
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '2rem 5%', backgroundColor: 'var(--bg-base)' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          {activeTab === 'overview' && (
            <OverviewTab project={project} activities={activities} setActiveTab={setActiveTab} />
          )}
          {activeTab === 'documentation' && (
            <DocumentManager 
              project={project} 
              legacyNotes={workspace.notes} 
              userRole={project.creator?._id === user._id ? 'Owner' : project.members?.find(m => m.user._id === user._id)?.role || 'Viewer'}
              currentUser={user}
            />
          )}
          {activeTab === 'files' && (
            <FileManager 
              project={project} 
              legacyResources={workspace.resources} 
              userRole={project.creator?._id === user._id ? 'Owner' : project.members?.find(m => m.user._id === user._id)?.role || 'Viewer'}
              currentUser={user}
              uploading={uploading}
            />
          )}
          {activeTab === 'tables' && (
            <TableManager 
              project={project} 
              currentUser={user} 
              userRole={project.creator?._id === user._id ? 'Owner' : project.members?.find(m => m.user._id === user._id)?.role || 'Viewer'} 
            />
          )}
          {activeTab === 'chat' && (
            <ChatTab messages={messages} newMessage={newMessage} setNewMessage={setNewMessage} sendMessage={sendMessage} messagesEndRef={messagesEndRef} currentUser={user} />
          )}
          {activeTab === 'discussions' && (
            <DiscussionsTab project={project} currentUser={user} userRole={project.creator?._id === user._id ? 'Owner' : project.members?.find(m => m.user._id === user._id)?.role || 'Viewer'} />
          )}
          {activeTab === 'members' && (
            <MembersTab project={project} onProjectUpdate={fetchWorkspace} />
          )}
          {activeTab === 'activity' && (
            <ActivityTab activities={activities} />
          )}
          {activeTab === 'tasks' && (
            <TaskBoard 
              project={project} 
              userRole={project.creator?._id === user._id ? 'Owner' : project.members?.find(m => m.user._id === user._id)?.role || 'Viewer'} 
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default Workspace;
