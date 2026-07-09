import { useState, useEffect } from 'react';
import axios from 'axios';
import { FiMessageCircle, FiTrash2, FiSend, FiCornerUpLeft, FiX } from 'react-icons/fi';
import Avatar from '../ui/Avatar';
import Button from '../ui/Button';
import { hasPermission, PERMISSIONS } from '../../utils/permissions';

const emojis = ['👍', '❤️', '😂', '🎉', '🚀', '🔥'];

const DiscussionsTab = ({ project, currentUser, channel }) => {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  
  const [replyingTo, setReplyingTo] = useState(null);
  const [hoveredComment, setHoveredComment] = useState(null);

  const isCreator = String(project.creator?._id || project.creator) === String(currentUser._id);
  const member = project.members?.find(m => String(m.user?._id || m.user) === String(currentUser._id));
  const userRole = isCreator ? 'Owner' : (member?.role || 'Viewer');
    
  const canSend = ['Owner', 'Admin'].includes(userRole) || (channel?.canSendRoles ? channel.canSendRoles.includes(userRole) : true);

  useEffect(() => {
    fetchComments();
  }, [project._id]);

  const fetchComments = async () => {
    try {
      const url = channel 
        ? `/api/projects/${project._id}/comments?channelId=${channel._id}`
        : `/api/projects/${project._id}/comments`;
      const { data } = await axios.get(url);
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
      const payload = { content: newComment };
      if (replyingTo) {
        payload.parentComment = replyingTo._id;
      }
      if (channel) {
        payload.channelId = channel._id;
      }
      
      const { data } = await axios.post(`/api/projects/${project._id}/comments`, payload);
      setComments([...comments, data]);
      setNewComment('');
      setReplyingTo(null);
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

  const getReactionSummary = (reactions) => {
    if (!reactions) return [];
    const grouped = reactions.reduce((acc, curr) => {
      if (!acc[curr.emoji]) acc[curr.emoji] = { count: 0, users: [] };
      acc[curr.emoji].count += 1;
      acc[curr.emoji].users.push(curr.user?.username || curr.user);
      return acc;
    }, {});
    return Object.entries(grouped).map(([emoji, data]) => ({ emoji, ...data }));
  };

  const handleToggleReaction = async (commentId, emoji) => {
    try {
      const targetComment = comments.find(c => c._id === commentId);
      if (!targetComment) return;

      const existing = targetComment.reactions?.find(r => r.emoji === emoji && (r.user?._id === currentUser._id || r.user === currentUser._id));
      
      let updatedReactions;
      if (existing) {
        const { data } = await axios.delete(`/api/projects/${project._id}/comments/${commentId}/reaction/${emoji}`);
        updatedReactions = data;
      } else {
        const { data } = await axios.post(`/api/projects/${project._id}/comments/${commentId}/reaction`, { emoji });
        updatedReactions = data;
      }

      setComments(prev => prev.map(c => c._id === commentId ? { ...c, reactions: updatedReactions } : c));
    } catch (error) {
      console.error('Failed to toggle reaction', error);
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

  const CommentCard = ({ comment }) => {
    const summary = getReactionSummary(comment.reactions);
    const isMe = comment.user?._id === currentUser._id;
    
    return (
      <div 
        onMouseEnter={() => setHoveredComment(comment._id)}
        onMouseLeave={() => setHoveredComment(null)}
        style={{ display: 'flex', gap: '1rem', position: 'relative' }}
      >
        <Avatar name={comment.user?.username} src={comment.user?.profilePicture} size="md" />
        <div style={{ flex: 1, backgroundColor: 'var(--bg-card)', borderRadius: '8px', border: '1px solid var(--border-color)', position: 'relative', overflow: 'hidden' }}>
          
          {/* Inline Reply Preview Box */}
          {comment.parentComment && (
            <div style={{ 
              backgroundColor: 'rgba(0,0,0,0.15)', 
              padding: '0.75rem 1rem',
              borderLeft: '4px solid var(--primary-color)',
              borderBottom: '1px solid var(--border-color)',
              fontSize: '0.85rem'
            }}>
              <div style={{ fontWeight: 'bold', color: 'var(--primary-color)', marginBottom: '0.2rem' }}>
                {comment.parentComment.user?.name || comment.parentComment.user?.username || 'Someone'}
              </div>
              <div style={{ opacity: 0.9, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '600px' }}>
                {comment.parentComment.content}
              </div>
            </div>
          )}

          <div style={{ padding: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
                <span style={{ fontWeight: '600' }}>{comment.user?.name}</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>@{comment.user?.username}</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: '0.5rem' }}>
                  {new Date(comment.createdAt).toLocaleDateString()} {new Date(comment.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                </span>
              </div>
              
              {(isMe || hasPermission(currentUser, project, PERMISSIONS.DELETE_RESOURCES)) && (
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

            {/* Hover Actions */}
            {hoveredComment === comment._id && (
              <div style={{ 
                display: 'flex', gap: '0.25rem', 
                backgroundColor: 'var(--bg-dark)', border: '1px solid var(--border-color)', 
                borderRadius: '8px', padding: '0.25rem',
                position: 'absolute', top: '1rem', right: '3rem',
                zIndex: 10, boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
              }}>
                <div style={{ display: 'flex', gap: '0.25rem' }}>
                  {emojis.map(e => (
                    <button key={e} onClick={() => handleToggleReaction(comment._id, e)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '0.2rem', fontSize: '1.1rem' }} title={`React ${e}`}>
                      {e}
                    </button>
                  ))}
                </div>
                <button onClick={() => setReplyingTo(comment)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '0.2rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center' }} title="Reply">
                  <FiCornerUpLeft />
                </button>
              </div>
            )}

            {/* Reactions */}
            {summary.length > 0 && (
              <div style={{ display: 'flex', gap: '0.25rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
                {summary.map(s => {
                  const iReacted = s.users.includes(currentUser.username);
                  return (
                    <div key={s.emoji} 
                      onClick={() => handleToggleReaction(comment._id, s.emoji)}
                      style={{ 
                        display: 'flex', alignItems: 'center', gap: '0.25rem',
                        padding: '0.1rem 0.4rem', borderRadius: '12px', fontSize: '0.75rem',
                        backgroundColor: iReacted ? 'rgba(99, 102, 241, 0.2)' : 'var(--bg-dark)',
                        border: `1px solid ${iReacted ? 'var(--primary-color)' : 'var(--border-color)'}`,
                        cursor: 'pointer', userSelect: 'none'
                      }}
                      title={s.users.join(', ')}
                    >
                      <span>{s.emoji}</span>
                      <span style={{ color: iReacted ? 'var(--primary-color)' : 'var(--text-secondary)' }}>{s.count}</span>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  if (loading) return <div>Loading discussions...</div>;

  return (
    <div className="card" style={{ display: 'flex', height: '650px', maxWidth: '1200px', margin: '0 auto', width: '100%', overflow: 'hidden' }}>
      
      {/* Main Discussions Area */}
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: '0' }}>
        <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <FiMessageCircle style={{ color: 'var(--secondary-color)', fontSize: '1.25rem' }} />
          <div>
            <h2 style={{ margin: 0, fontSize: '1.25rem' }}>{channel ? channel.title : 'Project Discussions'}</h2>
            {channel?.description && <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{channel.description}</span>}
          </div>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', backgroundColor: 'var(--bg-dark)' }}>
          {comments.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
              <FiMessageCircle style={{ fontSize: '3rem', marginBottom: '1rem', opacity: 0.5 }} />
              <p>No discussions yet. Start a conversation!</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {comments.map(comment => <CommentCard key={comment._id} comment={comment} />)}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', borderTop: '1px solid var(--border-color)', backgroundColor: 'var(--bg-card)' }}>
          
          {/* Reply Preview Box */}
          {replyingTo && (
            <div style={{ 
              display: 'flex', justifyContent: 'space-between', alignItems: 'center', 
              padding: '0.75rem 1.5rem', backgroundColor: 'var(--bg-dark)', 
              borderBottom: '1px solid var(--border-color)' 
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', overflow: 'hidden' }}>
                <FiCornerUpLeft style={{ color: 'var(--primary-color)' }} />
                <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>Replying to {replyingTo.user?.name || replyingTo.user?.username}</span>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '500px' }}>
                    {replyingTo.content}
                  </span>
                </div>
              </div>
              <button onClick={() => setReplyingTo(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                <FiX size={18} />
              </button>
            </div>
          )}

          <div style={{ padding: '1.5rem' }}>
            {canSend ? (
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
            ) : (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '1rem', backgroundColor: 'var(--bg-dark)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                You do not have permission to post in this discussion space.
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default DiscussionsTab;
