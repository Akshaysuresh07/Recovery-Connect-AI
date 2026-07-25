import React from 'react';
import { Heart, User, Users, PhoneCall, ShieldCheck, BookOpen, Shield, LogIn } from 'lucide-react';

export type ScreenView = 'individual' | 'caregiver' | 'resources' | 'safety-plan';

interface HeaderProps {
  activeView: ScreenView;
  setActiveView: (v: ScreenView) => void;
  onOpenEmergency: () => void;
  onOpenWelcome: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeView,
  setActiveView,
  onOpenEmergency,
  onOpenWelcome,
}) => {
  const isPatientView = activeView === 'individual';
  const isCaregiverView = activeView === 'caregiver';

  return (
    <header className="navbar">
      <div className="brand" onClick={onOpenWelcome} style={{ cursor: 'pointer' }}>
        <div className="brand-icon">
          <Heart size={22} fill="currentColor" />
        </div>
        <span>RecoveryConnect AI</span>
      </div>

      {/* Multi-View Navigation Switcher */}
      <div className="persona-toggle-group" role="tablist" aria-label="Navigation">
        <button
          role="tab"
          aria-selected={activeView === 'individual'}
          className={`persona-btn ${activeView === 'individual' ? 'active individual' : ''}`}
          onClick={() => setActiveView('individual')}
          title="Patient Recovery & De-escalation Support"
        >
          <User size={18} />
          <span>Patient / Self</span>
        </button>

        <button
          role="tab"
          aria-selected={activeView === 'caregiver'}
          className={`persona-btn ${activeView === 'caregiver' ? 'active caregiver' : ''}`}
          onClick={() => setActiveView('caregiver')}
          title="Caregiver AI Guidance & Scripts"
        >
          <Users size={18} />
          <span>Caregiver</span>
        </button>

        <button
          role="tab"
          aria-selected={activeView === 'resources'}
          className={`persona-btn ${activeView === 'resources' ? 'active resources' : ''}`}
          onClick={() => setActiveView('resources')}
          title="Educational Library & Treatment Finder"
        >
          <BookOpen size={18} />
          <span>Resources</span>
        </button>

        <button
          role="tab"
          aria-selected={activeView === 'safety-plan'}
          className={`persona-btn ${activeView === 'safety-plan' ? 'active safety-plan' : ''}`}
          onClick={() => setActiveView('safety-plan')}
          title="Relapse Prevention Safety Plan"
        >
          <Shield size={18} />
          <span>Safety Plan</span>
        </button>
      </div>

      {/* Role Badge, Switcher & Emergency Call Button */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        {/* Active Mode Indicator */}
        <div
          onClick={onOpenWelcome}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            background: isPatientView
              ? 'rgba(129, 199, 132, 0.15)'
              : isCaregiverView
              ? 'rgba(100, 181, 246, 0.15)'
              : 'rgba(255, 255, 255, 0.08)',
            border: `1px solid ${
              isPatientView ? '#81C784' : isCaregiverView ? '#64B5F6' : 'rgba(255,255,255,0.15)'
            }`,
            color: isPatientView ? '#81C784' : isCaregiverView ? '#90CAF9' : '#FFF',
            padding: '0.45rem 0.85rem',
            borderRadius: '20px',
            fontSize: '0.85rem',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          {isPatientView ? <User size={14} /> : <Users size={14} />}
          <span>{isPatientView ? 'Patient Mode' : isCaregiverView ? 'Caregiver Mode' : 'Guest'}</span>
          <span style={{ fontSize: '0.75rem', opacity: 0.7 }}>• Switch</span>
        </div>

        <button
          className="emergency-top-btn"
          onClick={onOpenEmergency}
          aria-label="Activate Emergency Crisis Resources"
        >
          <PhoneCall size={18} />
          <span>988 Crisis Help</span>
        </button>
      </div>
    </header>
  );
};
