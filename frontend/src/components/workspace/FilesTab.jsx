import { useRef } from 'react';
import { FiFolder, FiUpload, FiDownload, FiTrash2, FiFile, FiImage, FiVideo, FiFileText } from 'react-icons/fi';
import Button from '../ui/Button';
import Avatar from '../ui/Avatar';
import EmptyState from '../ui/EmptyState';

const getFileIcon = (type) => {
  if (type.includes('image')) return <FiImage />;
  if (type.includes('video')) return <FiVideo />;
  if (type.includes('pdf') || type.includes('document')) return <FiFileText />;
  return <FiFile />;
};

const FilesTab = ({ resources, onFileUpload, uploading, onDeleteResource }) => {
  const fileInputRef = useRef(null);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', maxWidth: '1000px', margin: '0 auto', width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <FiFolder style={{ color: 'var(--info-color)' }} /> Project Files
        </h2>
        <div>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={onFileUpload} 
            style={{ display: 'none' }} 
            disabled={uploading}
          />
          <Button 
            variant="primary" 
            icon={<FiUpload />} 
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
          >
            {uploading ? 'Uploading...' : 'Upload File'}
          </Button>
        </div>
      </div>

      {!resources || resources.length === 0 ? (
        <EmptyState 
          icon={<FiUpload />}
          title="No files uploaded"
          description="Upload documents, images, or assets to share them with your team."
          actionText="Upload File"
          onAction={() => fileInputRef.current?.click()}
        />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
          {resources.map(resource => (
            <div key={resource._id} className="card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                <div style={{ padding: '1rem', backgroundColor: 'var(--bg-dark)', borderRadius: '8px', color: 'var(--info-color)', fontSize: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {getFileIcon(resource.type)}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h3 style={{ margin: '0 0 0.25rem 0', fontSize: '1rem', color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={resource.name}>
                    {resource.name}
                  </h3>
                  <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {resource.type.split('/')[1]?.toUpperCase() || resource.type}
                  </p>
                </div>
              </div>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                <Avatar src={resource.uploadedBy?.profilePicture} name={resource.uploadedBy?.name || resource.uploadedBy?.username} size="xs" />
                <span>Uploaded by {resource.uploadedBy?.name || resource.uploadedBy?.username}</span>
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                {new Date(resource.createdAt).toLocaleString()}
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
                <a 
                  href={`http://localhost:5000${resource.url}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  style={{ flex: 1, textDecoration: 'none' }}
                >
                  <Button variant="outline" size="sm" icon={<FiDownload />} style={{ width: '100%' }}>Download</Button>
                </a>
                {onDeleteResource && (
                  <Button variant="ghost" size="sm" onClick={() => onDeleteResource(resource._id)} style={{ color: 'var(--danger-color)' }} icon={<FiTrash2 />} />
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FilesTab;
