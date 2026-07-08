import { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FiUsers, FiSearch, FiPlus } from 'react-icons/fi';
import AuthContext from '../context/AuthContext';
import TeamCard from '../components/TeamCard';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import ErrorHandler from '../components/ui/ErrorHandler';
import { SkeletonCard } from '../components/ui/Skeleton';

const Teams = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchTeams = async () => {
    try {
      setLoading(true);
      setError(null);
      const { data } = await axios.get('/api/teams/my-teams');
      setTeams(data);
    } catch (err) {
      console.error('Error fetching teams', err);
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeams();
  }, []);

  const handleLeaveTeam = async (teamId) => {
    if (!window.confirm('Are you sure you want to leave this team?')) return;
    try {
      // We haven't built leave team backend fully, but let's assume we refresh
      fetchTeams();
    } catch (error) {
      console.error('Failed to leave team');
    }
  };

  const handleDeleteTeam = async (teamId) => {
    if (!window.confirm('Are you sure you want to delete this team? This action is irreversible.')) return;
    try {
      await axios.delete(`/api/teams/${teamId}`);
      fetchTeams();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to delete team');
    }
  };

  const filteredTeams = teams.filter(team => 
    team.teamName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    team.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const createdTeams = filteredTeams.filter(team => team.owner === user?._id || team.members.find(m => m.user._id === user?._id)?.role === 'Owner');
  const joinedTeams = filteredTeams.filter(team => team.owner !== user?._id && team.members.find(m => m.user._id === user?._id)?.role !== 'Owner');

  if (error) {
    return (
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 1rem' }}>
        <ErrorHandler error={error} onRetry={fetchTeams} fullHeight />
      </div>
    );
  }

  if (loading) {
    return (
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div>
            <h1 style={{ margin: '0 0 0.5rem 0', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <FiUsers /> My Teams
            </h1>
            <p style={{ margin: 0, color: 'var(--text-secondary)' }}>Manage your workspaces and collaborations</p>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ margin: '0 0 0.5rem 0', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <FiUsers /> My Teams
          </h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>Manage your workspaces and collaborations</p>
        </div>
        
        <Link to="/teams/new" style={{ textDecoration: 'none' }}>
          <Button variant="primary" icon={<FiPlus />}>Create Team</Button>
        </Link>
      </div>

      <div style={{ position: 'relative', marginBottom: '2rem', maxWidth: '400px' }}>
        <FiSearch style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
        <input 
          type="text" 
          placeholder="Search your teams..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{ 
            width: '100%', padding: '0.75rem 1rem 0.75rem 2.5rem', 
            borderRadius: '8px', border: '1px solid var(--border-color)', 
            backgroundColor: 'var(--bg-dark)', color: 'var(--text-primary)' 
          }}
        />
      </div>

      {filteredTeams.length === 0 ? (
        <EmptyState 
          icon={<FiUsers />}
          title={searchQuery ? "No teams match your search" : "No teams yet"}
          description="Create a team to collaborate with others on multiple projects."
          actionText="Create Team"
          onAction={() => navigate('/teams/new')}
        />
      ) : (
        <>
          {createdTeams.length > 0 && (
            <div style={{ marginBottom: '3rem' }}>
              <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', color: 'var(--text-primary)', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                Teams You Manage
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                {createdTeams.map(team => (
                  <TeamCard key={team._id} team={team} onDelete={handleDeleteTeam} onLeave={handleLeaveTeam} />
                ))}
              </div>
            </div>
          )}

          {joinedTeams.length > 0 && (
            <div style={{ marginBottom: '3rem' }}>
              <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', color: 'var(--text-primary)', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                Teams You Joined
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                {joinedTeams.map(team => (
                  <TeamCard key={team._id} team={team} onDelete={handleDeleteTeam} onLeave={handleLeaveTeam} />
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Teams;
