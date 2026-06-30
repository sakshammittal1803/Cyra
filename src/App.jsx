import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { UserProvider } from './context/UserContext';
import ErrorBoundary from './components/ErrorBoundary';
import BottomNav from './components/BottomNav';
import { Toaster } from 'react-hot-toast';
import Home from './pages/Home';
import HomeSimple from './pages/HomeSimple';
import Dashboard from './pages/Dashboard';
import Calendar from './pages/Calendar';
import RemediesFixed from './pages/RemediesFixed';
import Partner from './pages/Partner';
import Menu from './pages/Menu';
import Login from './pages/Login';
import Chat from './pages/Chat';
import LogSymptoms from './pages/LogSymptoms';
import Consultant from './pages/Consultant';
import ConsultChat from './pages/ConsultChat';
import MyConsultations from './pages/MyConsultations';
import Onboarding from './pages/Onboarding';

function AppContent() {
  const location = useLocation();
  const hideNavigation = location.pathname === '/' || location.pathname === '/chat' || location.pathname === '/log-symptoms' || location.pathname === '/dashboard' || location.pathname === '/consultant' || location.pathname === '/consult-chat' || location.pathname === '/home' || location.pathname === '/my-consultations' || location.pathname === '/onboarding';

  // Force light mode by default on app load
  useEffect(() => {
    // Clear any saved dark mode preference to ensure it always opens in normal mode
    localStorage.setItem('darkMode', 'false');
    document.documentElement.classList.remove('dark');
    console.log('✅ App.jsx: Forced Light Mode by default');
  }, []);

  return (
    <div className="min-h-screen bg-cyra-bg dark:bg-slate-900 text-cyra-text dark:text-slate-100 font-sans selection:bg-cyra-text/10 selection:text-cyra-text">
      <Toaster 
        position="top-center"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#363636',
            color: '#fff',
          },
        }}
      />
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/home" element={<Home />} />
        <Route path="/home-simple" element={<HomeSimple />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/calendar" element={<Calendar />} />
        <Route path="/remedies" element={<RemediesFixed />} />
        <Route path="/partner" element={<Partner />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="/consultant" element={<Consultant />} />
        <Route path="/consult-chat" element={<ConsultChat />} />
        <Route path="/my-consultations" element={<MyConsultations />} />
        <Route path="/menu" element={<Menu />} />
        <Route path="/log-symptoms" element={<LogSymptoms />} />
      </Routes>
      {!hideNavigation && <BottomNav />}
    </div>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <UserProvider>
        <Router>
          <AppContent />
        </Router>
      </UserProvider>
    </ErrorBoundary>
  );
}

export default App;
