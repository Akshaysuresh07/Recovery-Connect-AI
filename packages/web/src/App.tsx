import React, { useState, useEffect } from 'react';
import { Header, ScreenView } from './components/Header';
import { IndividualScreen } from './components/IndividualScreen';
import { CaregiverScreen } from './components/CaregiverScreen';
import { ResourcesScreen } from './components/ResourcesScreen';
import { SafetyPlanScreen } from './components/SafetyPlanScreen';
import { EmergencyModal } from './components/EmergencyModal';
import { WelcomeModal } from './components/WelcomeModal';

// ---- Session Persistence (Local-First Privacy) ----
const SESSION_KEY = 'rc_session_v1';

function loadSession(): { view: ScreenView; firstVisit?: boolean } {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return { view: 'individual', firstVisit: true };
}

function saveSession(view: ScreenView): void {
  localStorage.setItem(SESSION_KEY, JSON.stringify({ view, firstVisit: false, lastAccessed: new Date().toISOString() }));
}

export const App: React.FC = () => {
  const session = loadSession();
  const [activeView, setActiveView] = useState<ScreenView>(session.view);
  const [isEmergencyOpen, setIsEmergencyOpen] = useState(false);
  const [isWelcomeOpen, setIsWelcomeOpen] = useState(session.firstVisit ?? false);

  // Persist active view to localStorage
  useEffect(() => {
    saveSession(activeView);
  }, [activeView]);

  // Derive CSS class for persona-specific theming
  const themeClass =
    activeView === 'individual' ? 'individual'
    : activeView === 'caregiver' ? 'caregiver'
    : activeView === 'resources' ? 'individual'
    : 'individual';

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
        onOpenWelcome={() => setIsWelcomeOpen(true)}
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

      <WelcomeModal
        isOpen={isWelcomeOpen}
        onClose={() => setIsWelcomeOpen(false)}
        onSelectPersona={(view) => {
          setActiveView(view);
          saveSession(view);
        }}
        onOpenEmergency={() => setIsEmergencyOpen(true)}
      />
    </div>
  );
};

export default App;
