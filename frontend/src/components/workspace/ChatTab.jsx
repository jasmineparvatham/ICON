import { FiMessageSquare, FiSend } from 'react-icons/fi';
import Avatar from '../ui/Avatar';
import Button from '../ui/Button';

const ChatTab = ({ messages, newMessage, setNewMessage, sendMessage, messagesEndRef, currentUser, onlineUsers = [], typingUser = null }) => {
  const renderMessage = (content) => {
    if (!content) return null;
    const parts = content.split(/(@\w+)/g);
    return parts.map((part, i) => {
      if (part.startsWith('@')) {
        return <span key={i} style={{ color: 'var(--accent-color)', fontWeight: 'bold' }}>{part}</span>;
      }
      return part;
    });
  };

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', height: '600px', maxWidth: '1000px', margin: '0 auto', width: '100%' }}>
      <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <FiMessageSquare style={{ color: 'var(--primary-color)', fontSize: '1.25rem' }} />
        <div>
          <h2 style={{ margin: 0, fontSize: '1.25rem' }}>Project Chat</h2>
          <span style={{ fontSize: '0.8rem', color: 'var(--success-color)' }}>{onlineUsers.length} online</span>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem', backgroundColor: 'var(--bg-dark)' }}>
        {messages.length === 0 ? (
          <div style={{ textAlign: 'center', margin: 'auto', color: 'var(--text-muted)' }}>
            <FiMessageSquare style={{ fontSize: '3rem', marginBottom: '1rem', opacity: 0.5 }} />
            <p>No messages yet. Say hello to your team!</p>
          </div>
        ) : (
          messages.map((msg, index) => {
            const isMe = msg.sender === currentUser?.username;
            // Attempt to find the user from the message sender to get their avatar. 
            // In a real app we'd map this, but for now we just use the username.
            return (
              <div key={index} style={{ display: 'flex', gap: '1rem', alignSelf: isMe ? 'flex-end' : 'flex-start', maxWidth: '80%', flexDirection: isMe ? 'row-reverse' : 'row' }}>
                <Avatar name={msg.sender} size="sm" />
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: isMe ? 'flex-end' : 'flex-start' }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', marginBottom: '0.25rem', flexDirection: isMe ? 'row-reverse' : 'row' }}>
                    <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-primary)' }}>{isMe ? 'You' : msg.sender}</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <div style={{ 
                    padding: '0.75rem 1rem', 
                    borderRadius: '12px', 
                    borderTopLeftRadius: isMe ? '12px' : '0px',
                    borderTopRightRadius: isMe ? '0px' : '12px',
                    backgroundColor: isMe ? 'var(--primary-color)' : 'var(--bg-card)', 
                    color: isMe ? 'white' : 'var(--text-primary)',
                    boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
                    lineHeight: '1.5'
                  }}>
                    {renderMessage(msg.content)}
                  </div>
                </div>
              </div>
            );
          })
        )}
        {typingUser && (
          <div style={{ alignSelf: 'flex-start', color: 'var(--text-muted)', fontSize: '0.85rem', fontStyle: 'italic', paddingLeft: '3.5rem' }}>
            {typingUser} is typing...
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div style={{ padding: '1.5rem', borderTop: '1px solid var(--border-color)', backgroundColor: 'var(--bg-card)' }}>
        <form onSubmit={sendMessage} style={{ display: 'flex', gap: '1rem' }}>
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
      </div>
    </div>
  );
};

export default ChatTab;
