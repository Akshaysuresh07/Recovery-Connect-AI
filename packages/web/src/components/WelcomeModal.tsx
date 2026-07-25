import React, { useState } from 'react';
import { Heart, User, Users, ShieldAlert, LogIn, UserPlus, PhoneCall, Check, UserCheck, Key, Lock } from 'lucide-react';
import { ScreenView } from './Header';

interface WelcomeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPersona: (view: ScreenView) => void;
  onOpenEmergency: () => void;
}

export const WelcomeModal: React.FC<WelcomeModalProps> = ({
  isOpen,
  onClose,
  onSelectPersona,
  onOpenEmergency,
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

    // Auto-detect role based on User ID / Email string if entered
    let targetRole: ScreenView = selectedRole;

    const lowerId = userIdOrEmail.toLowerCase();
    if (lowerId.includes('patient') || lowerId.includes('individual')) {
      targetRole = 'individual';
    } else if (lowerId.includes('caregiver')) {
      targetRole = 'caregiver';
    }

    onSelectPersona(targetRole);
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
          borderRadius: '24px',
          maxWidth: '540px',
          width: '100%',
          padding: '2.25rem 2rem',
          boxShadow: '0 25px 70px rgba(0,0,0,0.7)',
          animation: 'fadeIn 0.25s ease-out',
        }}
      >
        {/* Brand Header */}
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <div
            style={{
              width: '60px',
              height: '60px',
              borderRadius: '16px',
              background: 'linear-gradient(135deg, #64B5F6, #81C784)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1.2rem auto',
              boxShadow: '0 0 25px rgba(100, 181, 246, 0.4)',
            }}
          >
            <Heart size={32} color="#0A0A0F" fill="currentColor" />
          </div>

          <h1 style={{ fontSize: '1.85rem', color: '#FFF', fontWeight: 800, letterSpacing: '-0.02em' }}>
            RecoveryConnect AI
          </h1>
          <h2 style={{ fontSize: '1.2rem', color: '#64B5F6', fontWeight: 700, marginTop: '0.2rem' }}>
            Caregiver &amp; Patient Recovery Assistant
          </h2>
          <p style={{ color: '#90A4AE', fontSize: '0.95rem', marginTop: '0.4rem', lineHeight: '1.5' }}>
            Automatic role-locking for Patients and Caregivers.
          </p>
        </div>

        {authMode === 'landing' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
            {/* Step 1: Select Persona Role */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#B0BEC5', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Select Your Role:
              </label>

              <div style={{ display: 'flex', gap: '0.75rem' }}>
                {/* Caregiver Option */}
                <button
                  type="button"
                  onClick={() => setSelectedRole('caregiver')}
                  style={{
                    flex: 1,
                    padding: '1rem',
                    borderRadius: '16px',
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
                    <div style={{ position: 'absolute', top: '10px', right: '10px', background: '#64B5F6', width: '20px', height: '20px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Check size={12} color="#000" />
                    </div>
                  )}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                    <Users size={22} color="#64B5F6" />
                    <strong style={{ fontSize: '1.05rem', color: '#64B5F6' }}>Caregiver</strong>
                  </div>
                  <span style={{ fontSize: '0.82rem', color: '#B0BEC5', lineHeight: '1.3', display: 'block' }}>
                    Guidance for families supporting someone
                  </span>
                </button>

                {/* Individual / Patient Option */}
                <button
                  type="button"
                  onClick={() => setSelectedRole('individual')}
                  style={{
                    flex: 1,
                    padding: '1rem',
                    borderRadius: '16px',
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
                    <div style={{ position: 'absolute', top: '10px', right: '10px', background: '#81C784', width: '20px', height: '20px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Check size={12} color="#000" />
                    </div>
                  )}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                    <User size={22} color="#81C784" />
                    <strong style={{ fontSize: '1.05rem', color: '#81C784' }}>Patient / Self</strong>
                  </div>
                  <span style={{ fontSize: '0.82rem', color: '#B0BEC5', lineHeight: '1.3', display: 'block' }}>
                    Personal recovery &amp; grounding support
                  </span>
                </button>
              </div>
            </div>

            {/* Divider */}
            <div style={{ height: '1px', background: 'rgba(255,255,255,0.08)', margin: '0.25rem 0' }} />

            {/* Action 1: Continue as Guest */}
            <button
              onClick={handleContinueAsGuest}
              className="giant-btn"
              style={{
                width: '100%',
                minHeight: '54px',
                background: selectedRole === 'caregiver' ? 'var(--cg-primary)' : 'var(--ind-primary)',
                color: '#031225',
                fontSize: '1.1rem',
                fontWeight: 700,
                borderRadius: '14px',
              }}
            >
              <UserCheck size={20} />
              <span>Continue as Guest ({selectedRole === 'caregiver' ? 'Caregiver' : 'Patient'})</span>
            </button>

            {/* Action 2: Login */}
            <button
              onClick={() => setAuthMode('signin')}
              style={{
                width: '100%',
                padding: '0.85rem',
                borderRadius: '14px',
                background: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                color: '#FFF',
                fontSize: '1rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
              }}
            >
              <LogIn size={18} />
              <span>Sign In with User ID &amp; Password</span>
            </button>

            {/* Action 3: Create Account */}
            <button
              onClick={() => setAuthMode('signup')}
              style={{
                width: '100%',
                padding: '0.85rem',
                borderRadius: '14px',
                background: 'transparent',
                border: '1px dashed rgba(255, 255, 255, 0.25)',
                color: '#90CAF9',
                fontSize: '0.95rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
              }}
            >
              <UserPlus size={18} />
              <span>Create First-Time Account</span>
            </button>

            {/* Quick Demo Login Presets */}
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.2rem' }}>
              <button
                type="button"
                onClick={() => autofillAccount('caregiver@recoveryconnect.ai', 'asdfghjkl1234567789878786t', 'caregiver')}
                style={{
                  flex: 1,
                  padding: '0.45rem',
                  borderRadius: '10px',
                  background: 'rgba(100,181,246,0.08)',
                  border: '1px solid rgba(100,181,246,0.2)',
                  color: '#64B5F6',
                  fontSize: '0.78rem',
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
                  padding: '0.45rem',
                  borderRadius: '10px',
                  background: 'rgba(129,199,132,0.08)',
                  border: '1px solid rgba(129,199,132,0.2)',
                  color: '#81C784',
                  fontSize: '0.78rem',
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
                borderRadius: '14px',
                padding: '0.9rem 1.15rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <ShieldAlert size={24} color="#FF5252" />
                <div>
                  <h4 style={{ color: '#FF5252', fontSize: '0.95rem', fontWeight: 700 }}>🚨 Emergency Support</h4>
                  <p style={{ color: '#B0BEC5', fontSize: '0.82rem' }}>Available without login (24/7)</p>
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
                  borderRadius: '20px',
                  padding: '0.45rem 0.9rem',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  boxShadow: '0 0 12px rgba(255,82,82,0.4)',
                }}
              >
                <PhoneCall size={14} /> 988 Lifeline
              </button>
            </div>
          </div>
        )}

        {/* Login / Create Account Form Views */}
        {(authMode === 'signin' || authMode === 'signup') && (
          <form onSubmit={handleAuthSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h3 style={{ fontSize: '1.25rem', color: '#FFF', fontWeight: 700 }}>
              {authMode === 'signin' ? 'Sign In with User ID & Password' : 'Create First-Time Account'}
            </h3>

            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.85rem', color: '#B0BEC5', marginBottom: '0.35rem' }}>
                <Key size={14} /> User ID or Email Address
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
                style={{ width: '100%', minHeight: '48px', fontSize: '1rem' }}
              />
            </div>

            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.85rem', color: '#B0BEC5', marginBottom: '0.35rem' }}>
                <Lock size={14} /> Password
              </label>
              <input
                className="giant-input"
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ width: '100%', minHeight: '48px', fontSize: '1rem' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', color: '#B0BEC5', marginBottom: '0.35rem' }}>
                Select Your Account Role
              </label>
              <select
                className="giant-input"
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value as ScreenView)}
                style={{ width: '100%', minHeight: '48px', fontSize: '1rem' }}
              >
                <option value="individual">Patient / Individual (Personal Recovery &amp; De-escalation)</option>
                <option value="caregiver">Caregiver (Supporting Someone in Recovery)</option>
              </select>
            </div>

            <button
              type="submit"
              className="giant-btn"
              style={{
                minHeight: '52px',
                marginTop: '0.5rem',
                fontSize: '1.05rem',
                background: selectedRole === 'caregiver' ? 'var(--cg-primary)' : 'var(--ind-primary)',
                color: '#031225',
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
                fontSize: '0.9rem',
                cursor: 'pointer',
                textAlign: 'center',
                marginTop: '0.5rem',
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
