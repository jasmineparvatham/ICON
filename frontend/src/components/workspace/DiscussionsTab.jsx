import { useState, useEffect } from 'react';
import axios from 'axios';
import { FiMessageCircle, FiTrash2, FiSend } from 'react-icons/fi';
import Avatar from '../ui/Avatar';
import Button from '../ui/Button';

const DiscussionsTab = ({ project, currentUser, userRole }) => {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchComments();
  }, [project._id]);

  const fetchComments = async () => {
    try {
      const { data } = await axios.get(`/api/projects/${project._id}/comments`);
      setComments(data);
    } catch (error) {
      console.error('Error fetching comments', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePostComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    try {
      const { data } = await axios.post(`/api/projects/${project._id}/comments`, { content: newComment });
      setComments([...comments, data]);
      setNewComment('');
    } catch (error) {
      console.error('Error posting comment', error);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm('Delete this comment?')) return;
    try {
      await axios.delete(`/api/projects/${project._id}/comments/${commentId}`);
      setComments(comments.filter(c => c._id !== commentId));
    } catch (error) {
      console.error('Error deleting comment', error);
      alert('Not authorized to delete this comment.');
    }
  };

  const renderContent = (content) => {
    if (!content) return null;
    const parts = content.split(/(@\w+)/g);
    return parts.map((part, i) => {
      if (part.startsWith('@')) {
        return <span key={i} style={{ color: 'var(--accent-color)', fontWeight: 'bold' }}>{part}</span>;
      }
      return part;
    });
  };

  if (loading) return <div>Loading discussions...</div>;

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: '600px' }}>
      <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <FiMessageCircle style={{ color: 'var(--primary-color)', fontSize: '1.25rem' }} />
        <h2 style={{ margin: 0, fontSize: '1.25rem' }}>Project Discussions</h2>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', backgroundColor: 'var(--bg-dark)' }}>
        {comments.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
            <FiMessageCircle style={{ fontSize: '3rem', marginBottom: '1rem', opacity: 0.5 }} />
            <p>No discussions yet. Start a conversation!</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {comments.map(comment => (
              <div key={comment._id} style={{ display: 'flex', gap: '1rem' }}>
                <Avatar name={comment.user?.username} src={comment.user?.profilePicture} size="md" />
                <div style={{ flex: 1, backgroundColor: 'var(--bg-card)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
                      <span style={{ fontWeight: '600' }}>{comment.user?.name}</span>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>@{comment.user?.username}</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: '0.5rem' }}>
                        {new Date(comment.createdAt).toLocaleDateString()} {new Date(comment.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </span>
                    </div>
                    {(comment.user?._id === currentUser._id || ['Owner', 'Admin'].includes(userRole)) && (
                      <button 
                        onClick={() => handleDeleteComment(comment._id)}
                        style={{ background: 'none', border: 'none', color: 'var(--danger-color)', cursor: 'pointer' }}
                        title="Delete Comment"
                      >
                        <FiTrash2 />
                      </button>
                    )}
                  </div>
                  <div style={{ color: 'var(--text-primary)', lineHeight: '1.5' }}>
                    {renderContent(comment.content)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{ padding: '1.5rem', borderTop: '1px solid var(--border-color)', backgroundColor: 'var(--bg-card)' }}>
        <form onSubmit={handlePostComment} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
          <Avatar name={currentUser?.username} src={currentUser?.profilePicture} size="md" />
          <div style={{ flex: 1 }}>
            <textarea
              placeholder="Add a comment... Use @username to mention someone."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              style={{ 
                width: '100%', padding: '0.75rem', borderRadius: '8px', 
                border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', 
                color: 'var(--text-primary)', minHeight: '80px', resize: 'vertical'
              }}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
              <Button type="submit" variant="primary" icon={<FiSend />}>Post Comment</Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DiscussionsTab;
