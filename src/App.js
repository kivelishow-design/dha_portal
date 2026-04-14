import { AuthProvider } from './AuthContext';
import DHARecruitmentPortal from './DHARecruitmentPortal';
import './App.css';

function MainApp() {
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