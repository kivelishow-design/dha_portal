import { useState } from 'react';
import { AuthProvider, useAuth } from './AuthContext';
import AuthPage from './AuthPage';
import Dashboard from './Dashboard';
import DHARecruitmentPortal from './DHARecruitmentPortal';
import ResetPassword from './ResetPassword';
import ChangePassword from './ChangePassword';
import './App.css';

function MainApp() {
  const { user, loading, mustChangePassword } = useAuth();
  const [showJobs, setShowJobs] = useState(false);

  if (window.location.pathname === '/reset-password') {
    return <ResetPassword />;
  }

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0d1b2a', color: '#fff' }}>
        Loading...
      </div>
    );
  }

  if (!user && !showJobs) {
    return <AuthPage mode="login" />;
  }

  if (mustChangePassword) {
    return <ChangePassword onComplete={() => {}} />;
  }

  return (
    <>
      {showJobs ? (
        <DHARecruitmentPortal onBackToDashboard={() => setShowJobs(false)} />
      ) : (
        <Dashboard onBrowseJobs={() => setShowJobs(true)} />
      )}
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}

export default App;