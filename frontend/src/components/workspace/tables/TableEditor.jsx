import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { FiSave, FiPlus, FiTrash2, FiDownload, FiColumns, FiAlertCircle } from 'react-icons/fi';
import Button from '../../ui/Button';
import ErrorHandler from '../../ui/ErrorHandler';

const TableEditor = ({ tableId, project, currentUser, userRole }) => {
  const [table, setTable] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  
  // Local state for edits
  const [columns, setColumns] = useState([]);
  const [rows, setRows] = useState([]);

  const canEdit = ['Admin', 'Owner', 'Lead', 'Editor', 'Member'].includes(userRole);

  useEffect(() => {
    fetchTable();
  }, [tableId]);

  const fetchTable = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get(`/api/tables/${tableId}`);
      setTable(data);
      setColumns(data.columns || []);
      setRows(data.rows || []);
      setError(null);
    } catch (err) {
      console.error(err);
      setError('Failed to load table data.');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!canEdit) return;
    try {
      setSaving(true);
      await axios.put(`/api/projects/${project._id}/tables/${tableId}`, {
        columns,
        rows
      });
      // In a real app we might rely on socket to sync, but we update locally here.
    } catch (err) {
      console.error(err);
      alert('Failed to save table.');
    } finally {
      setSaving(false);
    }
  };

  // Debounced auto-save could go here. For now we use manual save or onBlur.
  const handleCellChange = (rowIndex, colName, value) => {
    if (!canEdit) return;
    const newRows = [...rows];
    newRows[rowIndex] = { ...newRows[rowIndex], [colName]: value };
    setRows(newRows);
  };

  const handleAddRow = () => {
    if (!canEdit) return;
    setRows([...rows, {}]);
  };

  const handleDeleteRow = (index) => {
    if (!canEdit) return;
    const newRows = rows.filter((_, i) => i !== index);
    setRows(newRows);
  };

  const handleAddColumn = () => {
    if (!canEdit) return;
    const colName = prompt('Enter new column name:');
    if (!colName || columns.find(c => c.name === colName)) {
      if (colName) alert('Column name must be unique and non-empty.');
      return;
    }
    setColumns([...columns, { name: colName, type: 'text' }]);
  };

  const handleDeleteColumn = (colName) => {
    if (!canEdit) return;
    if (!window.confirm(`Delete column "${colName}" and all its data?`)) return;
    setColumns(columns.filter(c => c.name !== colName));
    const newRows = rows.map(r => {
      const newRow = { ...r };
      delete newRow[colName];
      return newRow;
    });
    setRows(newRows);
  };

  const handleExportCSV = async () => {
    try {
      const response = await axios.post(`/api/tables/${tableId}/export`, {}, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${table.name.replace(/\s+/g, '_')}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error(err);
      alert('Failed to export table');
    }
  };

  if (loading) return <div>Loading table data...</div>;
  if (error) return <ErrorHandler error={error} onRetry={fetchTable} />;
  if (!table) return null;

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 250px)' }}>
      {/* Editor Header */}
      <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'var(--bg-card)' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {table.name}
            {!canEdit && <span style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem', backgroundColor: 'var(--warning-color)', color: 'black', borderRadius: '4px', fontWeight: 'bold' }}>Read Only</span>}
          </h2>
          <p style={{ margin: '0.25rem 0 0 0', color: 'var(--text-muted)', fontSize: '0.85rem' }}>{table.description}</p>
        </div>
        
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <Button variant="ghost" icon={<FiDownload />} onClick={handleExportCSV}>Export</Button>
          {canEdit && (
            <Button variant="primary" icon={<FiSave />} onClick={handleSave} disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          )}
        </div>
      </div>

      {/* Spreadsheet Area */}
      <div style={{ flex: 1, overflow: 'auto', backgroundColor: 'var(--bg-base)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '800px' }}>
          <thead>
            <tr>
              {/* Row Number Column */}
              <th style={{ width: '50px', position: 'sticky', top: 0, left: 0, backgroundColor: 'var(--bg-dark)', borderBottom: '2px solid var(--border-color)', borderRight: '1px solid var(--border-color)', padding: '0.75rem', zIndex: 10 }}>#</th>
              
              {/* Dynamic Columns */}
              {columns.map((col, index) => (
                <th key={index} style={{ position: 'sticky', top: 0, backgroundColor: 'var(--bg-dark)', borderBottom: '2px solid var(--border-color)', borderRight: '1px solid var(--border-color)', padding: '0.75rem', minWidth: '150px', zIndex: 5 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>{col.name}</span>
                    {canEdit && (
                      <button onClick={() => handleDeleteColumn(col.name)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', opacity: 0.5 }}>
                        <FiTrash2 size={12} />
                      </button>
                    )}
                  </div>
                </th>
              ))}
              
              {/* Add Column Button */}
              {canEdit && (
                <th style={{ position: 'sticky', top: 0, backgroundColor: 'var(--bg-dark)', borderBottom: '2px solid var(--border-color)', padding: '0.75rem', width: '100px', zIndex: 5 }}>
                  <button onClick={handleAddColumn} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontWeight: '600' }}>
                    <FiPlus /> Col
                  </button>
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr key={rowIndex} style={{ borderBottom: '1px solid var(--border-color)' }}>
                {/* Row Actions */}
                <td style={{ position: 'sticky', left: 0, backgroundColor: 'var(--bg-card)', borderRight: '1px solid var(--border-color)', padding: '0.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                    <span>{rowIndex + 1}</span>
                    {canEdit && (
                      <button onClick={() => handleDeleteRow(rowIndex)} style={{ background: 'none', border: 'none', color: 'var(--danger-color)', cursor: 'pointer', padding: 0 }}>
                        <FiTrash2 size={14} />
                      </button>
                    )}
                  </div>
                </td>
                
                {/* Cells */}
                {columns.map((col, colIndex) => (
                  <td key={colIndex} style={{ borderRight: '1px solid var(--border-color)', padding: 0 }}>
                    <input 
                      type="text"
                      value={row[col.name] || ''}
                      onChange={(e) => handleCellChange(rowIndex, col.name, e.target.value)}
                      onBlur={() => { /* Optional Auto-save on blur */ }}
                      disabled={!canEdit}
                      style={{ 
                        width: '100%', height: '100%', padding: '0.75rem', 
                        border: 'none', backgroundColor: 'transparent', color: 'var(--text-primary)',
                        outline: 'none', boxSizing: 'border-box'
                      }}
                    />
                  </td>
                ))}
                
                {/* Empty cell for Add Column column */}
                {canEdit && <td style={{ backgroundColor: 'var(--bg-base)' }}></td>}
              </tr>
            ))}
            
            {/* Add Row Button */}
            {canEdit && (
              <tr>
                <td colSpan={columns.length + 2} style={{ padding: '1rem', textAlign: 'center' }}>
                  <Button variant="ghost" icon={<FiPlus />} onClick={handleAddRow} style={{ width: '100%' }}>
                    Add Row
                  </Button>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TableEditor;
