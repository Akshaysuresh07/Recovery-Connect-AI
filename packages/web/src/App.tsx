import React, { useState, useEffect } from 'react';
import { Header, ScreenView } from './components/Header';
import { IndividualScreen } from './components/IndividualScreen';
import { CaregiverScreen } from './components/CaregiverScreen';
import { ResourcesScreen } from './components/ResourcesScreen';
import { SafetyPlanScreen } from './components/SafetyPlanScreen';
import { EmergencyModal } from './components/EmergencyModal';
import { LandingPage } from './components/LandingPage';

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
      case 'individual': return <IndividualScreen />;
      case 'caregiver': return <CaregiverScreen />;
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
        onOpenWelcome={() => setIsLandingOpen(true)}
      />

      <main className="main-content">
        {renderScreen()}
      </main>

      <footer style={{ textAlign: 'center', padding: '1.5rem', color: '#B0BEC5', fontSize: '0.85rem' }}>
        RecoveryConnect AI • Deterministic Safety Guardrails • Local-First Privacy Architecture • 988 Suicide &amp; Crisis Lifeline
      </footer>

      <EmergencyModal
        isOpen={isEmergencyOpen}
        onClose={() => setIsEmergencyOpen(false)}
      />
    </div>
  );
};

export default App;
