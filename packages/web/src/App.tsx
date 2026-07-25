import React, { useState, useEffect } from 'react';
import { Header, ScreenView } from './components/Header';
import { IndividualScreen } from './components/IndividualScreen';
import { CaregiverScreen } from './components/CaregiverScreen';
import { ResourcesScreen } from './components/ResourcesScreen';
import { SafetyPlanScreen } from './components/SafetyPlanScreen';
import { EmergencyModal } from './components/EmergencyModal';
import { LandingPage } from './components/LandingPage';
import { WelcomeModal } from './components/WelcomeModal';

// ---- Session Persistence (Local-First Privacy) ----
const SESSION_KEY = 'rc_session_v1';

function loadSession(): { view: ScreenView; isLanding: boolean } {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return { view: 'caregiver', isLanding: true };
}

function saveSession(view: ScreenView, isLanding: boolean): void {
  localStorage.setItem(
    SESSION_KEY,
    JSON.stringify({ view, isLanding, lastAccessed: new Date().toISOString() })
  );
}

export const App: React.FC = () => {
  const session = loadSession();
  const [activeView, setActiveView] = useState<ScreenView>(session.view);
  const [isLandingOpen, setIsLandingOpen] = useState<boolean>(session.isLanding ?? true);
  const [isEmergencyOpen, setIsEmergencyOpen] = useState(false);
  const [isWelcomeOpen, setIsWelcomeOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    try { return localStorage.getItem('rc_logged_in') === 'true'; } catch { return false; }
  });

  const handleLogin = () => {
    setIsLoggedIn(true);
    try { localStorage.setItem('rc_logged_in', 'true'); } catch { /* ignore */ }
  };

  // Persist active view and landing state
  useEffect(() => {
    saveSession(activeView, isLandingOpen);
  }, [activeView, isLandingOpen]);

  // Derive CSS class for persona-specific theming
  const themeClass =
    activeView === 'individual' ? 'individual'
    : activeView === 'caregiver' ? 'caregiver'
    : activeView === 'resources' ? 'individual'
    : 'individual';

  const handleSelectPersonaFromLanding = (view: ScreenView) => {
    setActiveView(view);
    setIsLandingOpen(false);
    saveSession(view, false);
  };

  // If user is on initial landing page, render dedicated LandingPage component ONLY
  if (isLandingOpen) {
    return (
      <>
        <LandingPage
          onSelectPersona={handleSelectPersonaFromLanding}
          onOpenEmergency={() => setIsEmergencyOpen(true)}
        />
        <EmergencyModal
          isOpen={isEmergencyOpen}
          onClose={() => setIsEmergencyOpen(false)}
        />
      </>
    );
  }

  const renderScreen = () => {
    switch (activeView) {
      case 'individual': return <IndividualScreen isLoggedIn={isLoggedIn} />;
      case 'caregiver': return <CaregiverScreen isLoggedIn={isLoggedIn} />;
      case 'resources': return <ResourcesScreen />;
      case 'safety-plan': return <SafetyPlanScreen />;
    }
  };

  return (
    <div className={`app-wrapper ${themeClass}`}>
      <Header
        activeView={activeView}
        setActiveView={setActiveView}
        onOpenEmergency={() => setIsEmergencyOpen(true)}
        onOpenWelcome={() => setIsWelcomeOpen(true)}
      />

      <main className="main-content">
        {renderScreen()}
      </main>

      <footer style={{ textAlign: 'center', padding: '1.5rem', color: '#B0BEC5', fontSize: '0.85rem' }}>
        RecoveryConnect AI • Deterministic Safety Guardrails • Local-First Privacy Architecture • 988 Suicide &amp; Crisis Lifeline
      </footer>

      <WelcomeModal
        isOpen={isWelcomeOpen}
        onClose={() => setIsWelcomeOpen(false)}
        onSelectPersona={(view) => { setActiveView(view); setIsWelcomeOpen(false); }}
        onOpenEmergency={() => setIsEmergencyOpen(true)}
        onLogin={handleLogin}
      />

      <EmergencyModal
        isOpen={isEmergencyOpen}
        onClose={() => setIsEmergencyOpen(false)}
      />
    </div>
  );
};

export default App;
