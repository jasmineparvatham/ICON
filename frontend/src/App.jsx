import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useContext } from 'react';
import AuthContext from './context/AuthContext';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Navbar from './components/Navbar';
import CreateProject from './pages/CreateProject';
import ProjectPage from './pages/ProjectPage';
import Workspace from './pages/Workspace';
import Profile from './pages/Profile';
import Discovery from './pages/Discovery';
import MyProjects from './pages/MyProjects';
import CompleteProfile from './pages/CompleteProfile';
import CreateTeam from './pages/CreateTeam';
import TeamProfile from './pages/TeamProfile';
import Teams from './pages/Teams';
import UserProfile from './pages/UserProfile';
import Collaborators from './pages/Collaborators';
import NotFound from './pages/NotFound';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);
  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (user && !user.profileCompleted) return <Navigate to="/complete-profile" />;
  return children;
};

const ProfileCompletionRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);
  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (user && user.profileCompleted) return <Navigate to="/dashboard" />;
  return children;
};

const PublicRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);
  if (loading) return <div>Loading...</div>;
  if (user) {
    return user.profileCompleted ? <Navigate to="/dashboard" /> : <Navigate to="/complete-profile" />;
  }
  return children;
};

function App() {
  return (
    <Router>
      <div className="app-container">
        <Routes>
          <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
          <Route path="/signup" element={<PublicRoute><Signup /></PublicRoute>} />
          
          {/* Profile Completion Flow */}
          <Route 
            path="/complete-profile" 
            element={
              <ProfileCompletionRoute>
                <Navbar />
                <main className="container" style={{ marginTop: '2rem', paddingBottom: '4rem' }}>
                  <CompleteProfile />
                </main>
              </ProfileCompletionRoute>
            } 
          />

          <Route 
            path="/collaborators" 
            element={
              <PrivateRoute>
                <Navbar />
                <Collaborators />
              </PrivateRoute>
            } 
          />

          {/* Standard Protected Routes */}
          <Route 
            path="/*" 
            element={
              <PrivateRoute>
                <Navbar />
                <main className="container" style={{ marginTop: '2rem', paddingBottom: '4rem' }}>
                  <Routes>
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/projects" element={<MyProjects />} />
                    <Route path="/discovery" element={<Discovery />} />
                    <Route path="/profile" element={<Profile />} />
                    <Route path="/profile/:username" element={<UserProfile />} />
                    <Route path="/project/new" element={<CreateProject />} />
                    <Route path="/project/:id" element={<ProjectPage />} />
                    <Route path="/project/:id/workspace" element={<Workspace />} />
                    <Route path="/teams" element={<Teams />} />
                    <Route path="/teams/new" element={<CreateTeam />} />
                    <Route path="/teams/:username" element={<TeamProfile />} />
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </main>
              </PrivateRoute>
            } 
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
