import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { FiMessageSquare, FiSend, FiCornerUpLeft, FiX, FiSmile } from 'react-icons/fi';
import Avatar from '../ui/Avatar';
import Button from '../ui/Button';

const emojis = ['👍', '❤️', '😂', '🎉', '🚀', '🔥'];

const ChatTab = ({ project, currentUser, channel, socket }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [replyingTo, setReplyingTo] = useState(null);
  const [hoveredMessage, setHoveredMessage] = useState(null);
  const messagesEndRef = useRef(null);

  const isCreator = String(project.creator?._id || project.creator) === String(currentUser._id);
  const member = project.members?.find(m => String(m.user?._id || m.user) === String(currentUser._id));
  const userRole = isCreator ? 'Owner' : (member?.role || 'Viewer');
    
  const canSend = ['Owner', 'Admin'].includes(userRole) || (channel?.canSendRoles ? channel.canSendRoles.includes(userRole) : true);

  useEffect(() => {
    if (!socket || !channel) return;

    socket.emit('join_channel', { projectId: project._id, channelId: channel._id });

    const handleLoadMessages = (history) => {
      setMessages(history);
    };

    const handleReceiveMessage = (message) => {
      // Make sure the message belongs to this channel
      if (message.channelId === channel._id) {
        setMessages((prev) => [...prev, message]);
      }
    };

    const handleErrorMessage = (error) => {
      alert(error.message || 'An error occurred with the chat server');
    };

    socket.on('load_messages', handleLoadMessages);
    socket.on('receive_message', handleReceiveMessage);
    socket.on('error_message', handleErrorMessage);

    return () => {
      socket.emit('leave_channel', { projectId: project._id, channelId: channel._id });
      socket.off('load_messages', handleLoadMessages);
      socket.off('receive_message', handleReceiveMessage);
      socket.off('error_message', handleErrorMessage);
    };
  }, [socket, channel, project._id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Group reactions by emoji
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

  const handleToggleReaction = async (messageId, emoji) => {
    try {
      const targetMessage = messages.find(m => m._id === messageId);
      if (!targetMessage) return;

      const existing = targetMessage.reactions?.find(r => r.emoji === emoji && (r.user?._id === currentUser._id || r.user === currentUser._id));
      
      if (existing) {
        await axios.delete(`/api/messages/${messageId}/reaction/${emoji}`);
      } else {
        await axios.post(`/api/messages/${messageId}/reaction`, { emoji });
      }
    } catch (error) {
      console.error('Failed to toggle reaction', error);
    }
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !socket || !channel) return;

    const messageData = {
      projectId: project._id,
      channelId: channel._id,
      sender: currentUser.username,
      content: newMessage,
      parentMessage: replyingTo?._id || null,
      timestamp: new Date().toISOString()
    };

    socket.emit('send_message', messageData);
    setNewMessage('');
    setReplyingTo(null);
  };

  const renderMessageContent = (content) => {
    if (!content) return null;
    const parts = content.split(/(@\w+)/g);
    return parts.map((part, i) => {
      if (part.startsWith('@')) {
        return <span key={i} style={{ color: 'var(--accent-color)', fontWeight: 'bold' }}>{part}</span>;
      }
      return part;
    });
  };

  const MessageBubble = ({ msg }) => {
    const isMe = msg.sender === currentUser?.username;
    const summary = getReactionSummary(msg.reactions);

    return (
      <div 
        onMouseEnter={() => setHoveredMessage(msg._id)}
        onMouseLeave={() => setHoveredMessage(null)}
        style={{ 
          display: 'flex', gap: '1rem', 
          alignSelf: isMe ? 'flex-end' : 'flex-start', 
          maxWidth: '85%', 
          flexDirection: isMe ? 'row-reverse' : 'row',
          position: 'relative'
        }}
      >
        <Avatar name={msg.sender} src={msg.senderAvatar} size="sm" />
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: isMe ? 'flex-end' : 'flex-start', position: 'relative', width: '100%' }}>
          
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', marginBottom: '0.25rem', flexDirection: isMe ? 'row-reverse' : 'row' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-primary)' }}>{isMe ? 'You' : msg.sender}</span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{new Date(msg.timestamp || msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          </div>
          
          <div style={{ position: 'relative', display: 'flex', alignItems: 'flex-start', gap: '0.5rem', flexDirection: isMe ? 'row-reverse' : 'row', width: '100%' }}>
            <div style={{ 
              borderRadius: '12px', 
              borderTopLeftRadius: isMe ? '12px' : '0px',
              borderTopRightRadius: isMe ? '0px' : '12px',
              backgroundColor: isMe ? 'var(--primary-color)' : 'var(--bg-card)', 
              color: isMe ? 'white' : 'var(--text-primary)',
              boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
              lineHeight: '1.5',
              maxWidth: '100%',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden'
            }}>
              {/* Inline Reply Preview */}
              {msg.parentMessage && (
                <div style={{ 
                  backgroundColor: 'rgba(0,0,0,0.15)', 
                  padding: '0.5rem 0.75rem',
                  borderLeft: isMe ? 'none' : '3px solid var(--primary-color)',
                  borderRight: isMe ? '3px solid white' : 'none',
                  fontSize: '0.8rem',
                  marginBottom: '1px'
                }}>
                  <div style={{ fontWeight: 'bold', color: isMe ? 'white' : 'var(--primary-color)', marginBottom: '0.2rem' }}>
                    {msg.parentMessage.sender}
                  </div>
                  <div style={{ opacity: 0.9, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '300px' }}>
                    {msg.parentMessage.content}
                  </div>
                </div>
              )}
              
              <div style={{ padding: '0.75rem 1rem' }}>
                {renderMessageContent(msg.content)}
              </div>
            </div>

            {/* Hover Actions */}
            {hoveredMessage === msg._id && msg._id && (
              <div style={{ 
                display: 'flex', gap: '0.25rem', 
                backgroundColor: 'var(--bg-dark)', border: '1px solid var(--border-color)', 
                borderRadius: '8px', padding: '0.25rem',
                position: 'absolute', top: '-1.5rem', [isMe ? 'right' : 'left']: 0,
                zIndex: 10, boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
              }}>
                <div style={{ display: 'flex', gap: '0.25rem' }}>
                  {emojis.map(e => (
                    <button key={e} onClick={() => handleToggleReaction(msg._id, e)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '0.2rem', fontSize: '1.1rem' }} title={`React ${e}`}>
                      {e}
                    </button>
                  ))}
                </div>
                <button onClick={() => setReplyingTo(msg)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '0.2rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center' }} title="Reply">
                  <FiCornerUpLeft />
                </button>
              </div>
            )}
          </div>

          {/* Reactions Display */}
          {summary.length > 0 && (
            <div style={{ display: 'flex', gap: '0.25rem', marginTop: '0.25rem', flexWrap: 'wrap', justifyContent: isMe ? 'flex-end' : 'flex-start' }}>
              {summary.map(s => {
                const iReacted = s.users.includes(currentUser.username);
                return (
                  <div key={s.emoji} 
                    onClick={() => handleToggleReaction(msg._id, s.emoji)}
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
    );
  };

  return (
    <div className="card" style={{ display: 'flex', height: '650px', maxWidth: '1200px', margin: '0 auto', width: '100%', overflow: 'hidden' }}>
      
      {/* Main Chat Area */}
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: '0' }}>
        <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <FiMessageSquare style={{ color: 'var(--primary-color)', fontSize: '1.25rem' }} />
          <div>
            <h2 style={{ margin: 0, fontSize: '1.25rem' }}>{channel ? channel.name : 'Project Chat'}</h2>
            {channel?.description && <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{channel.description}</span>}
          </div>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem', backgroundColor: 'var(--bg-dark)' }}>
          {messages.length === 0 ? (
            <div style={{ textAlign: 'center', margin: 'auto', color: 'var(--text-muted)' }}>
              <FiMessageSquare style={{ fontSize: '3rem', marginBottom: '1rem', opacity: 0.5 }} />
              <p>No messages yet. Say hello to your team!</p>
            </div>
          ) : (
            messages.map((msg, index) => <MessageBubble key={msg._id || index} msg={msg} />)
          )}
          <div ref={messagesEndRef} />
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
                  <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>Replying to {replyingTo.sender}</span>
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
              <form onSubmit={handleSend} style={{ display: 'flex', gap: '1rem' }}>
                <input 
                  type="text" 
                  placeholder="Type your message..." 
                  value={newMessage} 
                  onChange={(e) => setNewMessage(e.target.value)}
                  style={{ 
                    flex: 1, 
                    padding: '0.75rem 1.25rem', 
                    borderRadius: '999px', 
                    border: '1px solid var(--border-color)', 
                    backgroundColor: 'var(--bg-dark)', 
                    color: 'var(--text-primary)',
                    outline: 'none'
                  }}
                />
                <Button type="submit" variant="primary" icon={<FiSend />} style={{ borderRadius: '999px', padding: '0.75rem 1.5rem' }}>Send</Button>
              </form>
            ) : (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '0.75rem', backgroundColor: 'var(--bg-dark)', borderRadius: '999px', border: '1px solid var(--border-color)' }}>
                You do not have permission to send messages in this channel.
              </div>
            )}
          </div>
        </div>
      </div>

    </div>
  );
};

export default ChatTab;
