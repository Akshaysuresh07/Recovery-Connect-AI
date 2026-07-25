import React from 'react';
import { Heart, User, Users, PhoneCall, BookOpen, Shield } from 'lucide-react';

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
  return (
    <header className="navbar">
      {/* Brand Logo */}
      <div className="brand" onClick={onOpenWelcome} style={{ cursor: 'pointer' }}>
        <div className="brand-icon">
          <Heart size={20} fill="currentColor" />
        </div>
        <span>RecoveryConnect AI</span>
      </div>

      {/* Clean 4-Tab Navigation */}
      <div className="persona-toggle-group" role="tablist" aria-label="Main Navigation">
        <button
          role="tab"
          aria-selected={activeView === 'individual'}
          className={`persona-btn ${activeView === 'individual' ? 'active individual' : ''}`}
          onClick={() => setActiveView('individual')}
        >
          <User size={16} />
          <span>Patient / Self</span>
        </button>

        <button
          role="tab"
          aria-selected={activeView === 'caregiver'}
          className={`persona-btn ${activeView === 'caregiver' ? 'active caregiver' : ''}`}
          onClick={() => setActiveView('caregiver')}
        >
          <Users size={16} />
          <span>Caregiver</span>
        </button>

        <button
          role="tab"
          aria-selected={activeView === 'resources'}
          className={`persona-btn ${activeView === 'resources' ? 'active resources' : ''}`}
          onClick={() => setActiveView('resources')}
        >
          <BookOpen size={16} />
          <span>Resources</span>
        </button>

        <button
          role="tab"
          aria-selected={activeView === 'safety-plan'}
          className={`persona-btn ${activeView === 'safety-plan' ? 'active safety-plan' : ''}`}
          onClick={() => setActiveView('safety-plan')}
        >
          <Shield size={16} />
          <span>Safety Plan</span>
        </button>
      </div>

      {/* Right Actions: Switch Role & India Crisis Helpline */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <button
          onClick={onOpenWelcome}
          style={{
            background: 'rgba(255, 255, 255, 0.08)',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            color: '#FFF',
            padding: '0.45rem 0.9rem',
            borderRadius: '20px',
            fontSize: '0.85rem',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Switch / Sign In
        </button>

        <button
          className="emergency-top-btn"
          onClick={onOpenEmergency}
          aria-label="Activate Emergency Crisis Resources"
        >
          <PhoneCall size={16} />
          <span>iCall: 9152987821</span>
        </button>
      </div>
    </header>
  );
};
