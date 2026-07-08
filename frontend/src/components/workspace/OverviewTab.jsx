import { useState, useEffect } from 'react';
import axios from 'axios';
import { FiFileText, FiUpload, FiMessageSquare, FiUsers, FiActivity, FiStar, FiPieChart } from 'react-icons/fi';
import Button from '../ui/Button';
import Avatar from '../ui/Avatar';
import Badge from '../ui/Badge';
import EmptyState from '../ui/EmptyState';

const OverviewTab = ({ project, activities, setActiveTab }) => {
  const [metrics, setMetrics] = useState(null);

  useEffect(() => {
    if (project && project._id) {
      axios.get(`/api/projects/${project._id}/overview`)
        .then(res => setMetrics(res.data))
        .catch(err => console.error(err));
    }
  }, [project]);

  if (!project) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '2rem' }}>
        
        {/* Left Column: Summary and Members Preview */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          <div className="card" style={{ padding: '2rem' }}>
            <h2 style={{ margin: '0 0 1rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FiFileText style={{ color: 'var(--primary-color)' }} /> Project Overview
            </h2>
            <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6' }}>
              {project.description}
            </p>
            {project.tags && project.tags.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '1rem' }}>
                {project.tags.map((tag, idx) => (
                  <Badge key={idx} variant="secondary">#{tag}</Badge>
                ))}
              </div>
            )}
          </div>

          {metrics && (
            <div className="card" style={{ padding: '2rem' }}>
              <h2 style={{ margin: '0 0 1rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <FiPieChart style={{ color: 'var(--accent-color)' }} /> Project Intelligence
              </h2>
              
              <div style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span style={{ fontSize: '0.9rem', fontWeight: 'bold' }}>Task Progress</span>
                  <span style={{ fontSize: '0.9rem', fontWeight: 'bold' }}>
                    {metrics.totalTasks > 0 ? Math.round((metrics.completedTasks / metrics.totalTasks) * 100) : 0}%
                  </span>
                </div>
                <div style={{ width: '100%', height: '10px', backgroundColor: 'var(--bg-dark)', borderRadius: '5px', overflow: 'hidden' }}>
                  <div style={{ 
                    width: `${metrics.totalTasks > 0 ? (metrics.completedTasks / metrics.totalTasks) * 100 : 0}%`, 
                    height: '100%', 
                    backgroundColor: 'var(--success-color)',
                    transition: 'width 0.3s ease'
                  }}></div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div style={{ padding: '1rem', backgroundColor: 'var(--bg-dark)', borderRadius: '8px', textAlign: 'center' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>{metrics.completedTasks}/{metrics.totalTasks}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Tasks Completed</div>
                </div>
                <div style={{ padding: '1rem', backgroundColor: 'var(--bg-dark)', borderRadius: '8px', textAlign: 'center' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--accent-color)' }}>{metrics.documentCount}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Documents</div>
                </div>
                <div style={{ padding: '1rem', backgroundColor: 'var(--bg-dark)', borderRadius: '8px', textAlign: 'center' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--warning-color)' }}>{metrics.fileCount}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Files</div>
                </div>
                <div style={{ padding: '1rem', backgroundColor: 'var(--bg-dark)', borderRadius: '8px', textAlign: 'center' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>{metrics.tableCount || 0}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Data Tables</div>
                </div>
                <div style={{ padding: '1rem', backgroundColor: 'var(--bg-dark)', borderRadius: '8px', textAlign: 'center' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--success-color)' }}>{metrics.memberCount}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Members</div>
                </div>
              </div>
            </div>
          )}

          <div className="card" style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <FiUsers style={{ color: 'var(--success-color)' }} /> Members Preview
              </h2>
              <Button variant="ghost" size="sm" onClick={() => setActiveTab('members')}>View All</Button>
            </div>
            <div style={{ display: 'flex', gap: '1rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
              {project.members && project.members.slice(0, 5).map(m => (
                <div key={m.user._id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', minWidth: '80px' }}>
                  <Avatar src={m.user.profilePicture} name={m.user.name || m.user.username} size="lg" />
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-primary)', textAlign: 'center', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '80px' }}>
                    {m.user.name || m.user.username}
                  </span>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{m.role}</span>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column: Quick Actions, Owner, Activity */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <div className="card" style={{ padding: '1.5rem' }}>
            <h3 style={{ margin: '0 0 1rem 0' }}>Quick Actions</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <Button variant="outline" onClick={() => setActiveTab('documentation')} style={{ width: '100%', justifyContent: 'flex-start' }} icon={<FiFileText />}>
                Create Documentation
              </Button>
              <Button variant="outline" onClick={() => setActiveTab('files')} style={{ width: '100%', justifyContent: 'flex-start' }} icon={<FiUpload />}>
                Upload File
              </Button>
              <Button variant="primary" onClick={() => setActiveTab('chat')} style={{ width: '100%', justifyContent: 'flex-start' }} icon={<FiMessageSquare />}>
                Open Chat
              </Button>
            </div>
          </div>

          <div className="card" style={{ padding: '1.5rem' }}>
            <h3 style={{ margin: '0 0 1rem 0' }}>Project Details</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Owner</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '0.5rem' }}>
                  <Avatar src={project.creator?.profilePicture} name={project.creator?.name || project.creator?.username} />
                  <div>
                    <div style={{ fontWeight: '600' }}>{project.creator?.name || project.creator?.username}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>@{project.creator?.username}</div>
                  </div>
                </div>
              </div>
              
              {project.team && (
                <div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Team</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '0.5rem' }}>
                    <Avatar src={project.team?.logo} name={project.team?.teamName} shape="square" />
                    <div>
                      <div style={{ fontWeight: '600' }}>{project.team?.teamName}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{project.team?.domain}</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="card" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <FiActivity style={{ color: 'var(--warning-color)' }} /> Recent Activity
              </h3>
            </div>
            
            {activities && activities.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {activities.slice(0, 3).map(activity => (
                  <div key={activity._id} style={{ display: 'flex', gap: '0.75rem', fontSize: '0.9rem' }}>
                    <Avatar src={activity.user?.profilePicture} name={activity.user?.name || activity.user?.username} size="sm" />
                    <div>
                      <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{activity.user?.name || activity.user?.username}</span>
                      <span style={{ color: 'var(--text-secondary)', marginLeft: '0.25rem' }}>{activity.action}</span>
                      {activity.metadata?.title && <div style={{ color: 'var(--primary-color)', fontSize: '0.85rem', marginTop: '0.2rem' }}>"{activity.metadata.title}"</div>}
                      {activity.metadata?.name && <div style={{ color: 'var(--primary-color)', fontSize: '0.85rem', marginTop: '0.2rem' }}>{activity.metadata.name}</div>}
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                        {new Date(activity.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                ))}
                {activities.length > 3 && (
                  <Button variant="ghost" size="sm" onClick={() => setActiveTab('activity')} style={{ width: '100%', marginTop: '0.5rem' }}>
                    View All Activity
                  </Button>
                )}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '1rem 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                No recent activity.
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default OverviewTab;
