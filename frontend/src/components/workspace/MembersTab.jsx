import Avatar from '../ui/Avatar';
import Badge from '../ui/Badge';
import { FiUser, FiClock } from 'react-icons/fi';

const MembersTab = ({ project }) => {
  if (!project) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <FiUser style={{ color: 'var(--primary-color)' }} /> Project Members
        </h2>
        <Badge variant="secondary">{project.members?.length || 0} Members</Badge>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
        {project.members && project.members.map(member => (
          <div key={member._id || member.user._id} className="card" style={{ padding: '1.5rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <Avatar src={member.user?.profilePicture} name={member.user?.name || member.user?.username} size="lg" />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: '600', color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {member.user?.name || member.user?.username}
              </div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                @{member.user?.username}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Badge variant={member.role === 'Admin' || member.role === 'Owner' ? 'primary' : 'secondary'}>
                  {member.role}
                </Badge>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MembersTab;
