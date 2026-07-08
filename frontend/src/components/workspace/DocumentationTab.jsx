import { useState } from 'react';
import { FiFileText, FiPlus, FiX, FiEdit3, FiTrash2 } from 'react-icons/fi';
import Button from '../ui/Button';
import Avatar from '../ui/Avatar';
import EmptyState from '../ui/EmptyState';

const DocumentationTab = ({ notes, onAddNote, onUpdateNote, onDeleteNote }) => {
  const [showForm, setShowForm] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedNote, setSelectedNote] = useState(null);

  const handleOpenCreate = () => {
    setTitle('');
    setContent('');
    setEditingNote(null);
    setShowForm(true);
    setSelectedNote(null);
  };

  const handleOpenEdit = (note) => {
    setTitle(note.title);
    setContent(note.content);
    setEditingNote(note);
    setShowForm(true);
    setSelectedNote(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (editingNote) {
      if (onUpdateNote) onUpdateNote(editingNote._id, title, content);
    } else {
      if (onAddNote) onAddNote(title, content);
    }
    setShowForm(false);
  };

  if (showForm) {
    return (
      <div className="card" style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto', width: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <h2 style={{ margin: 0 }}>{editingNote ? 'Edit Document' : 'Create New Document'}</h2>
          <Button variant="ghost" icon={<FiX />} onClick={() => setShowForm(false)}>Cancel</Button>
        </div>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: 'var(--text-secondary)' }}>Document Title</label>
            <input 
              type="text" 
              placeholder="e.g. Architecture Overview" 
              value={title} 
              onChange={(e) => setTitle(e.target.value)} 
              required 
              style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: 'var(--text-secondary)' }}>Content</label>
            <textarea 
              placeholder="Write your documentation here..." 
              value={content} 
              onChange={(e) => setContent(e.target.value)} 
              rows="12"
              style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)', resize: 'vertical' }}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
            <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button>
            <Button type="submit" variant="primary">{editingNote ? 'Save Changes' : 'Publish Document'}</Button>
          </div>
        </form>
      </div>
    );
  }

  if (selectedNote) {
    return (
      <div className="card" style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto', width: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
          <div>
            <Button variant="ghost" onClick={() => setSelectedNote(null)} style={{ marginBottom: '1rem', padding: 0 }}>← Back to Documentation</Button>
            <h1 style={{ margin: '0 0 0.5rem 0', color: 'var(--text-primary)' }}>{selectedNote.title}</h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              <Avatar src={selectedNote.createdBy?.profilePicture} name={selectedNote.createdBy?.name || selectedNote.createdBy?.username} size="sm" />
              <span>{selectedNote.createdBy?.name || selectedNote.createdBy?.username}</span>
              <span>•</span>
              <span>Last updated: {new Date(selectedNote.updatedAt).toLocaleDateString()}</span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Button variant="outline" size="sm" icon={<FiEdit3 />} onClick={() => handleOpenEdit(selectedNote)}>Edit</Button>
          </div>
        </div>
        <div style={{ backgroundColor: 'var(--bg-dark)', padding: '1.5rem', borderRadius: '8px', border: '1px solid var(--border-color)', minHeight: '300px', whiteSpace: 'pre-wrap', lineHeight: '1.6', color: 'var(--text-secondary)' }}>
          {selectedNote.content || <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>No content provided.</span>}
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', maxWidth: '1000px', margin: '0 auto', width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <FiFileText style={{ color: 'var(--primary-color)' }} /> Project Documentation
        </h2>
        <Button variant="primary" icon={<FiPlus />} onClick={handleOpenCreate}>Create Document</Button>
      </div>

      {!notes || notes.length === 0 ? (
        <EmptyState 
          icon={<FiFileText />}
          title="No documentation found"
          description="Create your first document to share knowledge, guidelines, and important information with your team."
          actionText="Create Document"
          onAction={handleOpenCreate}
        />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
          {notes.map(note => (
            <div 
              key={note._id} 
              className="card" 
              style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', cursor: 'pointer', transition: 'transform 0.2s', position: 'relative' }}
              onClick={() => setSelectedNote(note)}
              onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
              onMouseOut={(e) => e.currentTarget.style.transform = 'none'}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <h3 style={{ margin: 0, color: 'var(--text-primary)', fontSize: '1.1rem', paddingRight: '2rem' }}>{note.title}</h3>
                <div style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', display: 'flex', gap: '0.5rem' }}>
                  <button 
                    onClick={(e) => { e.stopPropagation(); handleOpenEdit(note); }}
                    style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '0.2rem' }}
                    title="Edit"
                  >
                    <FiEdit3 />
                  </button>
                  {onDeleteNote && (
                    <button 
                      onClick={(e) => { e.stopPropagation(); onDeleteNote(note._id); }}
                      style={{ background: 'none', border: 'none', color: 'var(--danger-color)', cursor: 'pointer', padding: '0.2rem' }}
                      title="Delete"
                    >
                      <FiTrash2 />
                    </button>
                  )}
                </div>
              </div>
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                {note.content || <span style={{ fontStyle: 'italic', color: 'var(--text-muted)' }}>Empty document...</span>}
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid var(--border-color)', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                <Avatar src={note.createdBy?.profilePicture} name={note.createdBy?.name || note.createdBy?.username} size="xs" />
                <span>By {note.createdBy?.name || note.createdBy?.username}</span>
                <span style={{ marginLeft: 'auto' }}>{new Date(note.updatedAt).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DocumentationTab;
