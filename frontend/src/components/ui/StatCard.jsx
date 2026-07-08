import styles from './UI.module.css';

const StatCard = ({ icon, value, label, color = 'var(--primary-color)', onClick }) => {
  return (
    <div 
      className={styles.statCard} 
      onClick={onClick}
      style={{ cursor: onClick ? 'pointer' : 'default', transition: 'transform 0.2s ease, box-shadow 0.2s ease' }}
    >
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
