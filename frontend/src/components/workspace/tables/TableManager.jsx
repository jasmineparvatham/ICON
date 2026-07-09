import { useState, useEffect } from 'react';
import axios from 'axios';
import { FiLayout, FiPlus, FiSearch, FiMoreVertical, FiTrash2, FiEdit2, FiArrowLeft, FiDownload } from 'react-icons/fi';
import Button from '../../ui/Button';
import Badge from '../../ui/Badge';
import SkeletonCard from '../../ui/Skeleton';
import ErrorHandler from '../../ui/ErrorHandler';
import TableEditor from './TableEditor';
import EmptyState from '../../ui/EmptyState';
import { hasPermission, PERMISSIONS } from '../../../utils/permissions';

const TableManager = ({ project, currentUser, userRole }) => {
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Create Modal State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTableName, setNewTableName] = useState('');
  const [newTableDesc, setNewTableDesc] = useState('');
  const [newTableVis, setNewTableVis] = useState('Public');

  // Active Table State
  const [activeTableId, setActiveTableId] = useState(null);

  const canManage = hasPermission(currentUser, project, PERMISSIONS.EDIT_TABLES);

  useEffect(() => {
    fetchTables();
  }, [project._id]);

  const fetchTables = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get(`/api/projects/${project._id}/tables`);
      setTables(data);
      setError(null);
    } catch (err) {
      console.error(err);
      setError(`Failed to load tables: ${err.response?.status} - ${err.response?.data?.message || err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTable = async (e) => {
    e.preventDefault();
    if (!newTableName.trim()) return;
    try {
      const { data } = await axios.post(`/api/projects/${project._id}/tables`, {
        name: newTableName,
        description: newTableDesc,
        visibility: newTableVis,
        columns: [
          { name: 'ID', type: 'text' },
          { name: 'Name', type: 'text' }
        ],
        rows: []
      });
      setTables([data, ...tables]);
      setShowCreateModal(false);
      setNewTableName('');
      setNewTableDesc('');
      setNewTableVis('Public');
      setActiveTableId(data._id); // Open immediately
    } catch (err) {
      console.error(err);
      alert('Failed to create table');
    }
  };

  const handleDeleteTable = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Delete this table permanently?')) return;
    try {
      await axios.delete(`/api/projects/${project._id}/tables/${id}`);
      setTables(tables.filter(t => t._id !== id));
    } catch (err) {
      console.error(err);
      alert('Failed to delete table');
    }
  };

  const handleExportCSV = async (id, name, e) => {
    e.stopPropagation();
    try {
      const response = await axios.post(`/api/tables/${id}/export`, {}, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${name.replace(/\s+/g, '_')}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error(err);
      alert('Failed to export table');
    }
  };

  const filteredTables = tables.filter(t => t.name.toLowerCase().includes(searchQuery.toLowerCase()));

  if (activeTableId) {
    return (
      <div>
        <Button variant="ghost" icon={<FiArrowLeft />} onClick={() => setActiveTableId(null)} style={{ marginBottom: '1rem' }}>
          Back to Tables
        </Button>
        <TableEditor tableId={activeTableId} project={project} currentUser={currentUser} userRole={userRole} />
      </div>
    );
  }

  if (error) return <ErrorHandler error={error} onRetry={fetchTables} />;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', margin: '0 0 0.5rem 0' }}>Data Tables</h2>
          <p style={{ color: 'var(--text-secondary)', margin: 0 }}>Collaborative spreadsheets and CSV datasets.</p>
        </div>
        
        <div style={{ display: 'flex', gap: '1rem' }}>
          <div style={{ position: 'relative' }}>
            <FiSearch style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              placeholder="Search tables..." 
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{
                padding: '0.75rem 1rem 0.75rem 2.5rem',
                borderRadius: '8px',
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-card)',
                color: 'var(--text-primary)',
                width: '250px'
              }}
            />
          </div>
          {canManage && (
            <Button variant="primary" icon={<FiPlus />} onClick={() => setShowCreateModal(true)}>
              New Table
            </Button>
          )}
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : filteredTables.length === 0 ? (
        <EmptyState 
          icon={<FiLayout />} 
          title={searchQuery ? "No tables found" : "No tables yet"} 
          message={searchQuery ? `No results for "${searchQuery}"` : "Create a table to manage structured data collaboratively."}
        />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
          {filteredTables.map(table => (
            <div 
              key={table._id} 
              className="card"
              onClick={() => setActiveTableId(table._id)}
              style={{ 
                padding: '1.5rem', cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s',
                display: 'flex', flexDirection: 'column', height: '200px'
              }}
              onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 10px 20px rgba(0,0,0,0.2)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ padding: '0.75rem', backgroundColor: 'rgba(99, 102, 241, 0.1)', borderRadius: '12px', color: 'var(--primary-color)' }}>
                    <FiLayout size={20} />
                  </div>
                  <h3 style={{ margin: 0, fontSize: '1.1rem' }}>{table.name}</h3>
                </div>
                
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button onClick={(e) => handleExportCSV(table._id, table.name, e)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }} title="Export CSV">
                    <FiDownload />
                  </button>
                  {canManage && (
                    <button onClick={(e) => handleDeleteTable(table._id, e)} style={{ background: 'none', border: 'none', color: 'var(--danger-color)', cursor: 'pointer' }} title="Delete">
                      <FiTrash2 />
                    </button>
                  )}
                </div>
              </div>
              
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', flex: 1, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', margin: '0 0 1rem 0' }}>
                {table.description || 'No description provided.'}
              </p>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {table.rows?.length || 0} rows
                </span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Updated {new Date(table.updatedAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.75)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
          <div className="card" style={{ width: '100%', maxWidth: '500px', padding: '2rem' }}>
            <h2 style={{ marginTop: 0 }}>Create Data Table</h2>
            <form onSubmit={handleCreateTable}>
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Table Name</label>
                <input 
                  type="text" required value={newTableName} onChange={e => setNewTableName(e.target.value)}
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)' }}
                />
              </div>
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Description (Optional)</label>
                <textarea 
                  value={newTableDesc} onChange={e => setNewTableDesc(e.target.value)}
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)', minHeight: '80px' }}
                />
              </div>
              <div style={{ marginBottom: '2rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Visibility</label>
                <select 
                  value={newTableVis} onChange={e => setNewTableVis(e.target.value)}
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)' }}
                >
                  <option value="Public">Public (Team can view)</option>
                  <option value="Private">Private (Only you & admins)</option>
                </select>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                <Button type="button" variant="ghost" onClick={() => setShowCreateModal(false)}>Cancel</Button>
                <Button type="submit" variant="primary">Create Table</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TableManager;
