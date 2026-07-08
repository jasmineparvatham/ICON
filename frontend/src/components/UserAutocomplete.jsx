import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { FiSearch, FiX } from 'react-icons/fi';
import Avatar from './ui/Avatar';

const UserAutocomplete = ({ onSelect, placeholder = 'Search username or domain...', value = '' }) => {
  const [query, setQuery] = useState(value);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    setQuery(value);
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const fetchUsers = async () => {
      if (query.trim().length < 2) {
        setResults([]);
        return;
      }
      setLoading(true);
      try {
        const { data } = await axios.get(`/api/users?search=${query}`);
        setResults(data);
      } catch (error) {
        console.error('Failed to search users', error);
      } finally {
        setLoading(false);
      }
    };

    const delayDebounceFn = setTimeout(() => {
      fetchUsers();
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  const handleSelect = (user) => {
    setQuery(user.username);
    setShowDropdown(false);
    if (onSelect) onSelect(user);
  };

  const handleClear = () => {
    setQuery('');
    setResults([]);
    if (onSelect) onSelect(null);
  };

  return (
    <div ref={wrapperRef} style={{ position: 'relative', width: '100%' }}>
      <div style={{ position: 'relative' }}>
        <FiSearch style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
        <input
          type="text"
          className="input-field"
          placeholder={placeholder}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setShowDropdown(true);
          }}
          onFocus={() => setShowDropdown(true)}
          style={{ paddingLeft: '2.5rem', paddingRight: '2.5rem', width: '100%', boxSizing: 'border-box' }}
        />
        {query && (
          <button 
            type="button"
            onClick={handleClear}
            style={{ 
              position: 'absolute', right: '0.5rem', top: '50%', transform: 'translateY(-50%)', 
              background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer',
              padding: '0.5rem'
            }}
          >
            <FiX />
          </button>
        )}
      </div>

      {showDropdown && query.trim().length >= 2 && (
        <div style={{ 
          position: 'absolute', top: '100%', left: 0, right: 0, 
          background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', 
          borderRadius: '8px', marginTop: '0.25rem', zIndex: 100,
          boxShadow: '0 4px 20px rgba(0,0,0,0.5)', maxHeight: '300px', overflowY: 'auto'
        }}>
          {loading ? (
            <div style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)' }}>Searching...</div>
          ) : results.length === 0 ? (
            <div style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)' }}>No users found</div>
          ) : (
            results.map(u => (
              <div 
                key={u._id} 
                onClick={() => handleSelect(u)}
                style={{ 
                  display: 'flex', alignItems: 'center', gap: '0.75rem', 
                  padding: '0.75rem 1rem', cursor: 'pointer', borderBottom: '1px solid rgba(255,255,255,0.05)'
                }}
                onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-lighter)'}
                onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                <Avatar src={u.profilePicture} name={u.name} size="sm" />
                <div>
                  <div style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{u.name}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>@{u.username} • {u.domain || 'No domain'}</div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default UserAutocomplete;
