import styles from './UI.module.css';

const Badge = ({ children, variant = 'default', icon }) => {
  const variantClass = {
    primary: styles.badgePrimary,
    success: styles.badgeSuccess,
    warning: styles.badgeWarning,
    danger: styles.badgeDanger,
    default: styles.badgeDefault
  }[variant] || styles.badgeDefault;

  return (
    <span className={`${styles.badge} ${variantClass}`}>
      {icon && icon}
      {children}
    </span>
  );
};

export default Badge;
