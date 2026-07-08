import styles from './UI.module.css';

const Button = ({ 
  children, 
  variant = 'primary', 
  onClick, 
  disabled, 
  icon, 
  type = 'button',
  fullWidth = false,
  className = ''
}) => {
  const variantClass = {
    primary: styles.btnPrimary,
    secondary: styles.btnSecondary,
    ghost: styles.btnGhost
  }[variant] || styles.btnPrimary;

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${styles.btn} ${variantClass} ${disabled ? styles.btnDisabled : ''} ${className}`}
      style={fullWidth ? { width: '100%' } : {}}
    >
      {icon && <span style={{ display: 'flex' }}>{icon}</span>}
      {children}
    </button>
  );
};

export default Button;
