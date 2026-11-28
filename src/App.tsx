import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import ThemeToggle from './components/ThemeToggle';
import LandingPage from './pages/LandingPage';
import RegistrationPage from './pages/RegistrationPage';
import ConfirmationPage from './pages/ConfirmationPage';
import LegalPage from './pages/LegalPage';
import { rememberReferral } from './services/onboardingService';

rememberReferral();

function App() {
  return (
    <Router>
      <div className="theme-float"><ThemeToggle /></div>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/registro" element={<RegistrationPage />} />
        <Route path="/step3" element={<ConfirmationPage />} />
        <Route path="/legal" element={<LegalPage />} />
      </Routes>
    </Router>
  )
}

export default App;
