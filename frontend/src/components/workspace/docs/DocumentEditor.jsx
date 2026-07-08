import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { FiX, FiSave, FiEdit3, FiEye } from 'react-icons/fi';
import Button from '../../ui/Button';

const DocumentEditor = ({ document, readOnly, onSave, onCancel, onEdit }) => {
  const [title, setTitle] = useState(document ? document.title : '');
  const [content, setContent] = useState(document ? document.content : '');
  const [visibility, setVisibility] = useState(document ? document.visibility : 'Private');
  const [previewMode, setPreviewMode] = useState(readOnly);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave({ title, content, visibility });
  };

  return (
    <div className="card" style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto', width: '100%', display: 'flex', flexDirection: 'column', height: 'calc(100vh - 200px)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        {readOnly ? (
          <div>
            <Button variant="ghost" onClick={onCancel} style={{ marginBottom: '1rem', padding: 0 }}>← Back to Documentation</Button>
            <h2 style={{ margin: 0 }}>{title}</h2>
          </div>
        ) : (
          <h2 style={{ margin: 0 }}>{document ? 'Edit Document' : 'Create New Document'}</h2>
        )}
        
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {readOnly && onEdit && (
            <Button variant="outline" icon={<FiEdit3 />} onClick={onEdit}>Edit</Button>
          )}
          {!readOnly && (
            <>
              <Button 
                variant="outline" 
                icon={previewMode ? <FiEdit3 /> : <FiEye />} 
                onClick={() => setPreviewMode(!previewMode)}
              >
                {previewMode ? 'Write' : 'Preview'}
              </Button>
              <Button variant="primary" icon={<FiSave />} onClick={handleSubmit}>Save</Button>
              <Button variant="ghost" icon={<FiX />} onClick={onCancel}>Cancel</Button>
            </>
          )}
        </div>
      </div>

      {!readOnly && (
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
          <input 
            type="text" 
            placeholder="Document Title" 
            value={title} 
            onChange={(e) => setTitle(e.target.value)} 
            required 
            style={{ flex: 1, padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)', fontSize: '1.1rem' }}
          />
          {!document?.isLegacy && (
            <select
              value={visibility}
              onChange={(e) => setVisibility(e.target.value)}
              style={{ padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)' }}
            >
              <option value="Private">Private</option>
              <option value="Public">Public</option>
            </select>
          )}
        </div>
      )}

      <div style={{ flex: 1, display: 'flex', border: '1px solid var(--border-color)', borderRadius: '8px', overflow: 'hidden', backgroundColor: 'var(--bg-dark)' }}>
        {previewMode || readOnly ? (
          <div style={{ flex: 1, padding: '1.5rem', overflowY: 'auto', color: 'var(--text-primary)' }} className="markdown-preview">
            {content ? (
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {content}
              </ReactMarkdown>
            ) : (
              <p style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>No content...</p>
            )}
          </div>
        ) : (
          <textarea 
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your documentation in Markdown..."
            style={{ flex: 1, padding: '1.5rem', border: 'none', backgroundColor: 'transparent', color: 'var(--text-primary)', resize: 'none', outline: 'none', fontFamily: 'monospace', fontSize: '0.95rem', lineHeight: '1.6' }}
          />
        )}
      </div>
      
      {!readOnly && (
        <div style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          Supports Markdown: **bold**, *italic*, # headings, - lists, `code`, and [links](url).
        </div>
      )}
    </div>
  );
};

export default DocumentEditor;
