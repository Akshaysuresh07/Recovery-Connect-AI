import React, { useState } from 'react';
import { Heart, User, Users, ShieldAlert, LogIn, UserPlus, PhoneCall, Check, UserCheck, Key, Lock } from 'lucide-react';
import { ScreenView } from './Header';

interface WelcomeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPersona: (view: ScreenView) => void;
  onOpenEmergency: () => void;
  onLogin?: () => void;
}

export const WelcomeModal: React.FC<WelcomeModalProps> = ({
  isOpen,
  onClose,
  onSelectPersona,
  onOpenEmergency,
  onLogin,
}) => {
  const [authMode, setAuthMode] = useState<'landing' | 'signin' | 'signup'>('landing');
  const [userIdOrEmail, setUserIdOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<ScreenView>('caregiver');

  if (!isOpen) return null;

  const handleContinueAsGuest = () => {
    onSelectPersona(selectedRole);
    onClose();
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    let targetRole: ScreenView = selectedRole;
    const lowerId = userIdOrEmail.toLowerCase();
    if (lowerId.includes('patient') || lowerId.includes('individual')) {
      targetRole = 'individual';
    } else if (lowerId.includes('caregiver')) {
      targetRole = 'caregiver';
    }

    onSelectPersona(targetRole);
    onLogin?.();
    onClose();
    setAuthMode('landing');
  };

  const autofillAccount = (id: string, pass: string, role: ScreenView) => {
    setUserIdOrEmail(id);
    setPassword(pass);
    setSelectedRole(role);
    setAuthMode('signin');
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="welcome-card"
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'linear-gradient(145deg, #121620 0%, #1A2230 100%)',
          border: '1px solid #263238',
          borderRadius: '20px',
          maxWidth: '460px',
          maxHeight: '88vh',
          overflowY: 'auto',
          width: '100%',
          padding: '1.25rem 1.5rem',
          boxShadow: '0 20px 60px rgba(0,0,0,0.7)',
          animation: 'fadeIn 0.25s ease-out',
        }}
      >
        {/* Brand Header - Compact */}
        <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
          <div
            style={{
              width: '46px',
              height: '46px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #64B5F6, #81C784)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 0.6rem auto',
              boxShadow: '0 0 18px rgba(100, 181, 246, 0.4)',
            }}
          >
            <Heart size={26} color="#0A0A0F" fill="currentColor" />
          </div>

          <h1 style={{ fontSize: '1.5rem', color: '#FFF', fontWeight: 800, letterSpacing: '-0.02em' }}>
            RecoveryConnect AI
          </h1>
          <h2 style={{ fontSize: '1rem', color: '#64B5F6', fontWeight: 700, marginTop: '0.1rem' }}>
            Caregiver &amp; Patient Recovery Assistant
          </h2>
        </div>

        {authMode === 'landing' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {/* Step 1: Select Persona Role */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#B0BEC5', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Select Your Role:
              </label>

              <div style={{ display: 'flex', gap: '0.5rem' }}>
                {/* Caregiver Option */}
                <button
                  type="button"
                  onClick={() => setSelectedRole('caregiver')}
                  style={{
                    flex: 1,
                    padding: '0.75rem',
                    borderRadius: '14px',
                    background: selectedRole === 'caregiver' ? 'rgba(100, 181, 246, 0.2)' : 'rgba(255,255,255,0.04)',
                    border: selectedRole === 'caregiver' ? '2px solid #64B5F6' : '1px solid rgba(255,255,255,0.1)',
                    color: '#FFF',
                    textAlign: 'left',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    position: 'relative',
                  }}
                >
                  {selectedRole === 'caregiver' && (
                    <div style={{ position: 'absolute', top: '8px', right: '8px', background: '#64B5F6', width: '18px', height: '18px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Check size={11} color="#000" />
                    </div>
                  )}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.15rem' }}>
                    <Users size={18} color="#64B5F6" />
                    <strong style={{ fontSize: '0.95rem', color: '#64B5F6' }}>Caregiver</strong>
                  </div>
                  <span style={{ fontSize: '0.75rem', color: '#B0BEC5', lineHeight: '1.2', display: 'block' }}>
                    Guidance for families
                  </span>
                </button>

                {/* Individual / Patient Option */}
                <button
                  type="button"
                  onClick={() => setSelectedRole('individual')}
                  style={{
                    flex: 1,
                    padding: '0.75rem',
                    borderRadius: '14px',
                    background: selectedRole === 'individual' ? 'rgba(129, 199, 132, 0.2)' : 'rgba(255,255,255,0.04)',
                    border: selectedRole === 'individual' ? '2px solid #81C784' : '1px solid rgba(255,255,255,0.1)',
                    color: '#FFF',
                    textAlign: 'left',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    position: 'relative',
                  }}
                >
                  {selectedRole === 'individual' && (
                    <div style={{ position: 'absolute', top: '8px', right: '8px', background: '#81C784', width: '18px', height: '18px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Check size={11} color="#000" />
                    </div>
                  )}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.15rem' }}>
                    <User size={18} color="#81C784" />
                    <strong style={{ fontSize: '0.95rem', color: '#81C784' }}>Patient / Self</strong>
                  </div>
                  <span style={{ fontSize: '0.75rem', color: '#B0BEC5', lineHeight: '1.2', display: 'block' }}>
                    Personal recovery
                  </span>
                </button>
              </div>
            </div>

            {/* Action 1: Continue as Guest */}
            <button
              onClick={handleContinueAsGuest}
              className="giant-btn"
              style={{
                width: '100%',
                minHeight: '46px',
                background: selectedRole === 'caregiver' ? 'var(--cg-primary)' : 'var(--ind-primary)',
                color: '#031225',
                fontSize: '1rem',
                fontWeight: 700,
                borderRadius: '12px',
              }}
            >
              <UserCheck size={18} />
              <span>Continue as Guest ({selectedRole === 'caregiver' ? 'Caregiver' : 'Patient'})</span>
            </button>

            {/* Action 2: Login */}
            <button
              onClick={() => setAuthMode('signin')}
              style={{
                width: '100%',
                padding: '0.7rem',
                borderRadius: '12px',
                background: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                color: '#FFF',
                fontSize: '0.92rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.4rem',
              }}
            >
              <LogIn size={16} />
              <span>Sign In with User ID &amp; Password</span>
            </button>

            {/* Action 3: Create Account */}
            <button
              onClick={() => setAuthMode('signup')}
              style={{
                width: '100%',
                padding: '0.65rem',
                borderRadius: '12px',
                background: 'transparent',
                border: '1px dashed rgba(255, 255, 255, 0.25)',
                color: '#90CAF9',
                fontSize: '0.88rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.4rem',
              }}
            >
              <UserPlus size={16} />
              <span>Create First-Time Account</span>
            </button>

            {/* Quick Demo Login Presets */}
            <div style={{ display: 'flex', gap: '0.4rem' }}>
              <button
                type="button"
                onClick={() => autofillAccount('caregiver@recoveryconnect.ai', 'asdfghjkl1234567789878786t', 'caregiver')}
                style={{
                  flex: 1,
                  padding: '0.4rem',
                  borderRadius: '8px',
                  background: 'rgba(100,181,246,0.08)',
                  border: '1px solid rgba(100,181,246,0.2)',
                  color: '#64B5F6',
                  fontSize: '0.75rem',
                  cursor: 'pointer',
                }}
              >
                ⚡ Caregiver Account
              </button>
              <button
                type="button"
                onClick={() => autofillAccount('patient@recoveryconnect.ai', 'asdfghjkl1234567789878786t', 'individual')}
                style={{
                  flex: 1,
                  padding: '0.4rem',
                  borderRadius: '8px',
                  background: 'rgba(129,199,132,0.08)',
                  border: '1px solid rgba(129,199,132,0.2)',
                  color: '#81C784',
                  fontSize: '0.75rem',
                  cursor: 'pointer',
                }}
              >
                ⚡ Patient Account
              </button>
            </div>

            {/* Emergency Support */}
            <div
              style={{
                background: 'rgba(255, 82, 82, 0.12)',
                border: '1px solid rgba(255, 82, 82, 0.4)',
                borderRadius: '12px',
                padding: '0.75rem 1rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginTop: '0.2rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <ShieldAlert size={20} color="#FF5252" />
                <div>
                  <h4 style={{ color: '#FF5252', fontSize: '0.88rem', fontWeight: 700 }}>🚨 Emergency Support</h4>
                  <p style={{ color: '#B0BEC5', fontSize: '0.78rem' }}>Available 24/7 without login</p>
                </div>
              </div>
              <button
                onClick={() => {
                  onClose();
                  onOpenEmergency();
                }}
                style={{
                  background: '#FF5252',
                  color: '#FFF',
                  border: 'none',
                  borderRadius: '16px',
                  padding: '0.4rem 0.8rem',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  boxShadow: '0 0 10px rgba(255,82,82,0.4)',
                }}
              >
                <PhoneCall size={13} /> iCall: 9152987821
              </button>
            </div>
          </div>
        )}

        {/* Login / Create Account Form Views */}
        {(authMode === 'signin' || authMode === 'signup') && (
          <form onSubmit={handleAuthSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <h3 style={{ fontSize: '1.15rem', color: '#FFF', fontWeight: 700 }}>
              {authMode === 'signin' ? 'Sign In with User ID & Password' : 'Create First-Time Account'}
            </h3>

            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', color: '#B0BEC5', marginBottom: '0.25rem' }}>
                <Key size={13} /> User ID or Email Address
              </label>
              <input
                className="giant-input"
                type="text"
                required
                placeholder="user-patient-001 or patient@recoveryconnect.ai"
                value={userIdOrEmail}
                onChange={(e) => {
                  const val = e.target.value;
                  setUserIdOrEmail(val);
                  if (val.toLowerCase().includes('patient')) setSelectedRole('individual');
                  if (val.toLowerCase().includes('caregiver')) setSelectedRole('caregiver');
                }}
                style={{ width: '100%', minHeight: '42px', fontSize: '0.95rem', padding: '0.5rem 0.8rem' }}
              />
            </div>

            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', color: '#B0BEC5', marginBottom: '0.25rem' }}>
                <Lock size={13} /> Password
              </label>
              <input
                className="giant-input"
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ width: '100%', minHeight: '42px', fontSize: '0.95rem', padding: '0.5rem 0.8rem' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: '#B0BEC5', marginBottom: '0.25rem' }}>
                Account Role
              </label>
              <select
                className="giant-input"
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value as ScreenView)}
                style={{ width: '100%', minHeight: '42px', fontSize: '0.95rem', padding: '0.5rem 0.8rem' }}
              >
                <option value="individual">Patient / Individual (Personal Support)</option>
                <option value="caregiver">Caregiver (Supporting Someone)</option>
              </select>
            </div>

            <button
              type="submit"
              className="giant-btn"
              style={{
                minHeight: '46px',
                marginTop: '0.35rem',
                fontSize: '0.98rem',
                background: selectedRole === 'caregiver' ? 'var(--cg-primary)' : 'var(--ind-primary)',
                color: '#031225',
                borderRadius: '12px',
              }}
            >
              <span>
                {authMode === 'signin'
                  ? `Sign In as ${selectedRole === 'individual' ? 'Patient' : 'Caregiver'}`
                  : `Create ${selectedRole === 'individual' ? 'Patient' : 'Caregiver'} Account`}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setAuthMode('landing')}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#B0BEC5',
                fontSize: '0.85rem',
                cursor: 'pointer',
                textAlign: 'center',
                marginTop: '0.2rem',
              }}
            >
              ← Back to main options
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
