import styles from './UI.module.css';
import { FiUser } from 'react-icons/fi';

const Avatar = ({ src, name, size = 'md' }) => {
  const getInitials = (n) => n ? n.charAt(0).toUpperCase() : 'U';
  
  const sizeClass = {
    sm: styles.avatarSm,
    md: styles.avatarMd,
    lg: styles.avatarLg
  }[size];

  return (
    <div className={`${styles.avatar} ${sizeClass}`}>
      {src ? (
        <img src={src} alt={name || 'Avatar'} />
      ) : (
        <span>{name ? getInitials(name) : <FiUser />}</span>
      )}
    </div>
  );
};

export default Avatar;
