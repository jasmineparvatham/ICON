import { useState, useEffect } from 'react';
import axios from 'axios';
import { FiFolder, FiFile, FiUploadCloud, FiTrash2, FiDownload, FiSearch, FiFilter } from 'react-icons/fi';
import Button from '../../ui/Button';
import Avatar from '../../ui/Avatar';
import EmptyState from '../../ui/EmptyState';

const FileManager = ({ project, legacyResources, userRole, uploading, onLegacyUpload }) => {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFolder, setSelectedFolder] = useState('All');
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    const fetchFiles = async () => {
      try {
        const { data } = await axios.get(`/api/projects/${project._id}/files`);
        
        // Merge legacy resources with new files
        const legacyFormatted = (legacyResources || []).map(res => ({
          ...res,
          isLegacy: true,
          originalName: res.name,
          size: 0, // Legacy didn't store size
          folder: 'Legacy Uploads'
        }));
        
        setFiles([...data, ...legacyFormatted]);
      } catch (err) {
        console.error('Failed to fetch files', err);
      } finally {
        setLoading(false);
      }
    };
    fetchFiles();
  }, [project._id, legacyResources]);

  const canEdit = userRole === 'Admin' || userRole === 'Owner' || userRole === 'Lead' || userRole === 'Editor' || userRole === 'Member';

  const handleDelete = async (fileId, isLegacy) => {
    if (isLegacy) {
      alert("Legacy files cannot be deleted through this interface.");
      return;
    }
    if (!window.confirm("Are you sure you want to delete this file?")) return;
    try {
      await axios.delete(`/api/files/${fileId}`);
      setFiles(prev => prev.filter(f => f._id !== fileId));
    } catch (err) {
      console.error(err);
      alert('Failed to delete file');
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      alert('File size exceeds 10MB limit');
      return;
    }

    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      // 1. Upload to storage
      const uploadRes = await axios.post('/api/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      const fileUrl = uploadRes.data.url;

      // 2. Create File database record
      const folderName = window.prompt("Enter folder name (or leave empty for 'Uncategorized'):", "Uncategorized") || "Uncategorized";
      
      const fileData = {
        name: file.name,
        originalName: file.name,
        size: file.size,
        type: file.type || 'unknown',
        folder: folderName,
        url: fileUrl
      };

      const { data } = await axios.post(`/api/projects/${project._id}/files`, fileData);
      setFiles([data, ...files]);
      
      // Also trigger legacy upload if needed for backward compatibility? 
      // The prompt says "Existing Workspace notes/resources must continue working... Frontend should support both". 
      // By creating the new File record, we support the new system.
      // If we want it in the old system too, we could call onLegacyUpload. 
      // But we are replacing the FilesTab completely with FileManager.
    } catch (err) {
      console.error(err);
      alert('Failed to upload file');
    } finally {
      setIsUploading(false);
      e.target.value = null;
    }
  };

  // Derive unique folders
  const folders = ['All', ...new Set(files.map(f => f.folder || 'Uncategorized'))];

  // Filter files
  const filteredFiles = files.filter(f => {
    const matchesSearch = f.originalName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFolder = selectedFolder === 'All' || (f.folder || 'Uncategorized') === selectedFolder;
    return matchesSearch && matchesFolder;
  });

  const formatSize = (bytes) => {
    if (!bytes) return 'Unknown size';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', maxWidth: '1200px', margin: '0 auto', width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <FiFolder style={{ color: 'var(--primary-color)' }} /> Project Files
        </h2>
        
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <div style={{ position: 'relative', width: '250px' }}>
            <FiSearch style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              placeholder="Search files..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ width: '100%', padding: '0.6rem 1rem 0.6rem 2.5rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)' }}
            />
          </div>
          
          <select 
            value={selectedFolder} 
            onChange={(e) => setSelectedFolder(e.target.value)}
            style={{ padding: '0.6rem 1rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)', cursor: 'pointer' }}
          >
            {folders.map(folder => (
              <option key={folder} value={folder}>{folder}</option>
            ))}
          </select>

          {canEdit && (
            <div>
              <input 
                type="file" 
                id="file-upload" 
                style={{ display: 'none' }} 
                onChange={handleFileUpload} 
                disabled={isUploading || uploading}
              />
              <label htmlFor="file-upload">
                <Button 
                  variant="primary" 
                  icon={<FiUploadCloud />} 
                  disabled={isUploading || uploading}
                  onClick={() => document.getElementById('file-upload').click()}
                >
                  {isUploading || uploading ? 'Uploading...' : 'Upload File'}
                </Button>
              </label>
            </div>
          )}
        </div>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Loading files...</p>
      ) : files.length === 0 ? (
        <EmptyState 
          icon={<FiFolder />}
          title="No files found"
          description="Upload documents, images, and resources to share with your team."
          actionText={canEdit ? "Upload File" : undefined}
          onAction={canEdit ? () => document.getElementById('file-upload').click() : undefined}
        />
      ) : (
        <div className="card" style={{ overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)' }}>
                <th style={{ padding: '1rem', color: 'var(--text-secondary)', fontWeight: '500' }}>Name</th>
                <th style={{ padding: '1rem', color: 'var(--text-secondary)', fontWeight: '500' }}>Folder</th>
                <th style={{ padding: '1rem', color: 'var(--text-secondary)', fontWeight: '500' }}>Size</th>
                <th style={{ padding: '1rem', color: 'var(--text-secondary)', fontWeight: '500' }}>Uploaded By</th>
                <th style={{ padding: '1rem', color: 'var(--text-secondary)', fontWeight: '500' }}>Date</th>
                <th style={{ padding: '1rem', textAlign: 'right' }}></th>
              </tr>
            </thead>
            <tbody>
              {filteredFiles.map(file => (
                <tr key={file._id} style={{ borderBottom: '1px solid var(--border-color)', transition: 'background-color 0.2s' }} onMouseOver={e => e.currentTarget.style.backgroundColor = 'var(--bg-dark)'} onMouseOut={e => e.currentTarget.style.backgroundColor = 'transparent'}>
                  <td style={{ padding: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div style={{ width: '36px', height: '36px', borderRadius: '8px', backgroundColor: 'var(--bg-tertiary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary-color)' }}>
                        <FiFile />
                      </div>
                      <div>
                        <div style={{ color: 'var(--text-primary)', fontWeight: '500' }}>
                          {file.originalName} {file.isLegacy && <span style={{ fontSize: '0.7rem', color: 'var(--warning-color)', border: '1px solid var(--warning-color)', padding: '2px 4px', borderRadius: '4px', marginLeft: '0.5rem' }}>Legacy</span>}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{file.type || 'Unknown type'}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>{file.folder || 'Uncategorized'}</td>
                  <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>{formatSize(file.size)}</td>
                  <td style={{ padding: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Avatar src={file.uploadedBy?.profilePicture} name={file.uploadedBy?.name || file.uploadedBy?.username} size="xs" />
                      <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{file.uploadedBy?.name || file.uploadedBy?.username}</span>
                    </div>
                  </td>
                  <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>
                    {new Date(file.createdAt).toLocaleDateString()}
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                      <a href={file.url} target="_blank" rel="noreferrer" style={{ display: 'inline-flex' }}>
                        <Button variant="ghost" size="sm" icon={<FiDownload />} title="Download"></Button>
                      </a>
                      {canEdit && !file.isLegacy && (
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          icon={<FiTrash2 style={{ color: 'var(--danger-color)' }} />} 
                          onClick={() => handleDelete(file._id, file.isLegacy)}
                          title="Delete"
                        ></Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filteredFiles.length === 0 && (
                <tr>
                  <td colSpan="6" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    No files match your search criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default FileManager;
