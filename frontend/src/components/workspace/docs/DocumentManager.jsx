import { useState, useEffect } from 'react';
import axios from 'axios';
import { FiFileText, FiPlus, FiEdit3, FiTrash2, FiEye } from 'react-icons/fi';
import Button from '../../ui/Button';
import Avatar from '../../ui/Avatar';
import EmptyState from '../../ui/EmptyState';
import DocumentEditor from './DocumentEditor';

const DocumentManager = ({ project, legacyNotes, userRole, currentUser }) => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewingDoc, setViewingDoc] = useState(null);
  const [editingDoc, setEditingDoc] = useState(null);
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    const fetchDocuments = async () => {
      try {
        const { data } = await axios.get(`/api/projects/${project._id}/documents`);
        // Merge legacy notes with new documents
        const legacyFormatted = (legacyNotes || []).map(note => ({
          ...note,
          isLegacy: true,
          visibility: 'Public' // Legacy notes are public by default
        }));
        setDocuments([...data, ...legacyFormatted]);
      } catch (err) {
        console.error('Failed to fetch documents', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDocuments();
  }, [project._id, legacyNotes]);

  const canEdit = userRole === 'Admin' || userRole === 'Owner' || userRole === 'Lead' || userRole === 'Editor' || userRole === 'Member';

  const handleDelete = async (docId, isLegacy) => {
    if (isLegacy) {
      alert("Legacy notes cannot be deleted through this interface. Please migrate them first.");
      return;
    }
    if (!window.confirm("Are you sure you want to delete this document?")) return;
    try {
      await axios.delete(`/api/documents/${docId}`);
      setDocuments(prev => prev.filter(d => d._id !== docId));
    } catch (err) {
      console.error(err);
      alert('Failed to delete document');
    }
  };

  const handleSaveDocument = async (docData) => {
    try {
      if (editingDoc && !editingDoc.isLegacy) {
        // Update
        const { data } = await axios.put(`/api/documents/${editingDoc._id}`, docData);
        setDocuments(prev => prev.map(d => d._id === data._id ? data : d));
      } else if (editingDoc && editingDoc.isLegacy) {
        // Legacy edit uses old API
        const { data } = await axios.put(`/api/projects/${project._id}/workspace/notes`, {
          noteId: editingDoc._id,
          title: docData.title,
          content: docData.content
        });
        // We just reload the page or update state locally for legacy note since it returns the whole notes array
        window.location.reload();
      } else {
        // Create
        const { data } = await axios.post(`/api/projects/${project._id}/documents`, docData);
        setDocuments([data, ...documents]);
      }
      setIsCreating(false);
      setEditingDoc(null);
      setViewingDoc(null);
    } catch (err) {
      console.error(err);
      alert('Failed to save document');
    }
  };

  if (isCreating || editingDoc) {
    return (
      <DocumentEditor 
        document={editingDoc}
        onSave={handleSaveDocument}
        onCancel={() => { setIsCreating(false); setEditingDoc(null); }}
      />
    );
  }

  if (viewingDoc) {
    return (
      <DocumentEditor 
        document={viewingDoc}
        readOnly={true}
        onCancel={() => setViewingDoc(null)}
        onEdit={canEdit ? () => { setEditingDoc(viewingDoc); setViewingDoc(null); } : null}
      />
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', maxWidth: '1000px', margin: '0 auto', width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <FiFileText style={{ color: 'var(--primary-color)' }} /> Project Documentation
        </h2>
        {canEdit && (
          <Button variant="primary" icon={<FiPlus />} onClick={() => setIsCreating(true)}>Create Document</Button>
        )}
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Loading documentation...</p>
      ) : documents.length === 0 ? (
        <EmptyState 
          icon={<FiFileText />}
          title="No documentation found"
          description="Create your first document to share knowledge, guidelines, and important information with your team."
          actionText={canEdit ? "Create Document" : undefined}
          onAction={canEdit ? () => setIsCreating(true) : undefined}
        />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
          {documents.map(doc => (
            <div 
              key={doc._id} 
              className="card" 
              style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', cursor: 'pointer', transition: 'transform 0.2s', position: 'relative' }}
              onClick={() => setViewingDoc(doc)}
              onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
              onMouseOut={(e) => e.currentTarget.style.transform = 'none'}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <h3 style={{ margin: 0, color: 'var(--text-primary)', fontSize: '1.1rem', paddingRight: '3rem' }}>
                  {doc.title} {doc.isLegacy && <span style={{ fontSize: '0.7rem', color: 'var(--warning-color)', border: '1px solid var(--warning-color)', padding: '2px 4px', borderRadius: '4px', marginLeft: '0.5rem' }}>Legacy</span>}
                </h3>
                {canEdit && (
                  <div style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', display: 'flex', gap: '0.5rem' }}>
                    <button 
                      onClick={(e) => { e.stopPropagation(); setEditingDoc(doc); }}
                      style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '0.2rem' }}
                      title="Edit"
                    >
                      <FiEdit3 />
                    </button>
                    {!doc.isLegacy && (
                      <button 
                        onClick={(e) => { e.stopPropagation(); handleDelete(doc._id, doc.isLegacy); }}
                        style={{ background: 'none', border: 'none', color: 'var(--danger-color)', cursor: 'pointer', padding: '0.2rem' }}
                        title="Delete"
                      >
                        <FiTrash2 />
                      </button>
                    )}
                  </div>
                )}
              </div>
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                {doc.content || <span style={{ fontStyle: 'italic', color: 'var(--text-muted)' }}>Empty document...</span>}
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid var(--border-color)', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                <Avatar src={doc.createdBy?.profilePicture} name={doc.createdBy?.name || doc.createdBy?.username} size="xs" />
                <span>By {doc.createdBy?.name || doc.createdBy?.username}</span>
                <span style={{ marginLeft: 'auto' }}>{new Date(doc.updatedAt || doc.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DocumentManager;
