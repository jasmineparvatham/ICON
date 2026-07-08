import Avatar from '../ui/Avatar';
import { FiActivity } from 'react-icons/fi';
import EmptyState from '../ui/EmptyState';

const ActivityTab = ({ activities }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', maxWidth: '800px', margin: '0 auto', width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <FiActivity style={{ color: 'var(--warning-color)' }} /> Project Activity
        </h2>
      </div>

      {!activities || activities.length === 0 ? (
        <EmptyState 
          icon={<FiActivity />}
          title="No activity yet"
          description="Activities like adding members, uploading files, and creating documentation will appear here."
        />
      ) : (
        <div className="card" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {activities.map((activity, index) => (
              <div key={activity._id} style={{ display: 'flex', gap: '1rem', position: 'relative' }}>
                {/* Timeline line */}
                {index !== activities.length - 1 && (
                  <div style={{ position: 'absolute', left: '20px', top: '40px', bottom: '-1.5rem', width: '2px', backgroundColor: 'var(--border-color)', zIndex: 0 }}></div>
                )}
                
                <div style={{ zIndex: 1, backgroundColor: 'var(--bg-card)', padding: '2px', borderRadius: '50%' }}>
                  <Avatar src={activity.user?.profilePicture} name={activity.user?.name || activity.user?.username} size="md" />
                </div>
                
                <div style={{ paddingBottom: '0.5rem' }}>
                  <div>
                    <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{activity.user?.name || activity.user?.username}</span>
                    <span style={{ color: 'var(--text-secondary)', marginLeft: '0.5rem' }}>{activity.action}</span>
                  </div>
                  
                  {activity.metadata?.title && !activity.action.includes('task') && !activity.action.includes('document') && (
                    <div style={{ marginTop: '0.5rem', padding: '0.75rem 1rem', backgroundColor: 'var(--bg-dark)', borderRadius: '8px', border: '1px solid var(--border-color)', color: 'var(--text-primary)', fontSize: '0.9rem' }}>
                      <span style={{ color: 'var(--primary-color)', fontWeight: '500' }}>📄 Item:</span> {activity.metadata.title}
                    </div>
                  )}

                  {activity.metadata?.title && activity.action.includes('document') && (
                    <div style={{ marginTop: '0.5rem', padding: '0.75rem 1rem', backgroundColor: 'var(--bg-dark)', borderRadius: '8px', border: '1px solid var(--border-color)', color: 'var(--text-primary)', fontSize: '0.9rem' }}>
                      <span style={{ color: 'var(--primary-color)', fontWeight: '500' }}>📄 Document:</span> {activity.metadata.title}
                    </div>
                  )}

                  {activity.metadata?.title && activity.action.includes('task') && (
                    <div style={{ marginTop: '0.5rem', padding: '0.75rem 1rem', backgroundColor: 'var(--bg-dark)', borderRadius: '8px', border: '1px solid var(--border-color)', color: 'var(--text-primary)', fontSize: '0.9rem' }}>
                      <span style={{ color: 'var(--warning-color)', fontWeight: '500' }}>✅ Task:</span> {activity.metadata.title}
                    </div>
                  )}
                  
                  {activity.metadata?.name && (
                    <div style={{ marginTop: '0.5rem', padding: '0.75rem 1rem', backgroundColor: 'var(--bg-dark)', borderRadius: '8px', border: '1px solid var(--border-color)', color: 'var(--text-primary)', fontSize: '0.9rem' }}>
                      <span style={{ color: 'var(--info-color)', fontWeight: '500' }}>📎 File:</span> {activity.metadata.name}
                    </div>
                  )}

                  {activity.metadata?.content && activity.action.includes('discussion') && (
                    <div style={{ marginTop: '0.5rem', padding: '0.75rem 1rem', backgroundColor: 'var(--bg-dark)', borderRadius: '8px', border: '1px solid var(--border-color)', color: 'var(--text-primary)', fontSize: '0.9rem', fontStyle: 'italic' }}>
                      "{activity.metadata.content}..."
                    </div>
                  )}
                  
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                    {new Date(activity.createdAt).toLocaleString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ActivityTab;
