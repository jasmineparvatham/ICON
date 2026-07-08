import React from 'react';

const Skeleton = ({ variant = 'text', width, height, style = {}, className = '' }) => {
  const baseStyle = {
    backgroundColor: 'var(--bg-tertiary)',
    borderRadius: variant === 'circular' ? '50%' : '4px',
    animation: 'pulse 1.5s infinite ease-in-out',
    width: width || (variant === 'text' ? '100%' : 'auto'),
    height: height || (variant === 'text' ? '1rem' : 'auto'),
    ...style
  };

  return <div style={baseStyle} className={className} />;
};

export const SkeletonCard = () => (
  <div className="card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
      <Skeleton variant="circular" width="48px" height="48px" />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        <Skeleton width="60%" height="1.2rem" />
        <Skeleton width="40%" height="0.8rem" />
      </div>
    </div>
    <Skeleton height="3rem" />
    <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto' }}>
      <Skeleton width="60px" height="24px" style={{ borderRadius: '12px' }} />
      <Skeleton width="80px" height="24px" style={{ borderRadius: '12px' }} />
    </div>
  </div>
);

export const SkeletonList = ({ count = 3 }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', backgroundColor: 'var(--bg-dark)', borderRadius: '8px' }}>
        <Skeleton variant="circular" width="40px" height="40px" />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <Skeleton width="40%" height="1rem" />
          <Skeleton width="20%" height="0.8rem" />
        </div>
        <Skeleton width="80px" height="32px" style={{ borderRadius: '4px' }} />
      </div>
    ))}
  </div>
);

export const SkeletonTable = ({ rows = 5, cols = 4 }) => (
  <div className="card" style={{ overflow: 'hidden' }}>
    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
      <thead>
        <tr style={{ borderBottom: '1px solid var(--border-color)', backgroundColor: 'var(--bg-dark)' }}>
          {Array.from({ length: cols }).map((_, i) => (
            <th key={i} style={{ padding: '1rem' }}>
              <Skeleton width="60%" height="1rem" />
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: rows }).map((_, r) => (
          <tr key={r} style={{ borderBottom: '1px solid var(--border-color)' }}>
            {Array.from({ length: cols }).map((_, c) => (
              <td key={c} style={{ padding: '1rem' }}>
                <Skeleton width={c === 0 ? "80%" : "50%"} height="1rem" />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export default Skeleton;
