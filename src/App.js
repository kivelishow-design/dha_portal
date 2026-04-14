import { useState } from 'react';
import { AuthProvider } from './AuthContext';
import DHARecruitmentPortal from './DHARecruitmentPortal';
import './App.css';

function MainApp() {
  const [view, setView] = useState('jobs');

  return <DHARecruitmentPortal />;
}

function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}

export default App;