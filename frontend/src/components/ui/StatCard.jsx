import styles from './UI.module.css';

const StatCard = ({ icon, value, label, color = 'var(--primary-color)' }) => {
  return (
    <div className={styles.statCard}>
      <div 
        className={styles.statIconWrapper} 
        style={{ 
          background: `color-mix(in srgb, ${color} 15%, transparent)`,
          color: color
        }}
      >
        {icon}
      </div>
      <div className={styles.statContent}>
        <h3>{value}</h3>
        <p>{label}</p>
      </div>
    </div>
  );
};

export default StatCard;
