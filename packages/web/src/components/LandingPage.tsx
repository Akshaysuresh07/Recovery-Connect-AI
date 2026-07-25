import React, { useState } from 'react';
import {
  Heart, User, Users, ShieldAlert, LogIn, UserPlus, PhoneCall, Check, UserCheck, Key, Lock,
  Mic, Sparkles, HeartPulse, Pill, Shield, ArrowRight, Brain, BookOpen
} from 'lucide-react';
import { ScreenView } from './Header';

interface LandingPageProps {
  onSelectPersona: (view: ScreenView) => void;
  onOpenEmergency: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onSelectPersona,
  onOpenEmergency,
}) => {
  const [authMode, setAuthMode] = useState<'landing' | 'signin' | 'signup'>('landing');
  const [userIdOrEmail, setUserIdOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<ScreenView>('caregiver');

  const handleContinueAsGuest = () => {
    onSelectPersona(selectedRole);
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
  };

  const autofillAccount = (id: string, pass: string, role: ScreenView) => {
    setUserIdOrEmail(id);
    setPassword(pass);
    setSelectedRole(role);
    setAuthMode('signin');
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'radial-gradient(circle at 50% 0%, #161B2A 0%, #0A0A0F 80%)',
      color: '#FFF',
      display: 'flex',
      flexDirection: 'column',
      fontFamily: "'Inter', system-ui, sans-serif",
    }}>
      {/* Top Navigation */}
      <header style={{
        padding: '1.25rem 2rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        background: 'rgba(10, 10, 15, 0.8)',
        backdropFilter: 'blur(12px)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '1.35rem', fontWeight: 800, fontFamily: "'Outfit', sans-serif" }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'linear-gradient(135deg, #64B5F6, #81C784)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#000' }}>
            <Heart size={24} fill="currentColor" />
          </div>
          <span>RecoveryConnect AI</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button
            onClick={() => setAuthMode('signin')}
            style={{
              background: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              color: '#FFF',
              padding: '0.55rem 1.1rem',
              borderRadius: '20px',
              fontWeight: 600,
              fontSize: '0.9rem',
              cursor: 'pointer',
            }}
          >
            Sign In
          </button>
          <button
            onClick={onOpenEmergency}
            style={{
              background: '#FF5252',
              color: '#FFF',
              border: 'none',
              padding: '0.55rem 1.2rem',
              borderRadius: '20px',
              fontWeight: 700,
              fontSize: '0.9rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              boxShadow: '0 0 16px rgba(255, 82, 82, 0.5)',
            }}
          >
            <PhoneCall size={16} /> iCall: 9152987821
          </button>
        </div>
      </header>

      {/* Main Hero & Auth Section */}
      <main style={{ flex: 1, maxWidth: '1200px', width: '100%', margin: '0 auto', padding: '2.5rem 1.5rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '2.5rem', alignItems: 'center' }}>
        {/* Left Side: Hero Title & Feature Overview */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(100, 181, 246, 0.12)', border: '1px solid rgba(100, 181, 246, 0.3)', padding: '0.4rem 0.9rem', borderRadius: '20px', color: '#64B5F6', fontSize: '0.85rem', fontWeight: 700, width: 'fit-content' }}>
            <Sparkles size={16} /> Multi-Modal GenAI Platform
          </div>

          <h1 style={{ fontSize: '2.8rem', fontWeight: 800, lineHeight: 1.15, letterSpacing: '-0.03em', fontFamily: "'Outfit', sans-serif" }}>
            Support When You <br />
            <span style={{ background: 'linear-gradient(135deg, #64B5F6, #81C784)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Need It Most
            </span>
          </h1>

          <p style={{ color: '#B0BEC5', fontSize: '1.15rem', lineHeight: 1.6 }}>
            Empowering individuals and caregivers with zero-typing crisis interventions, personalized de-escalation scripts, 5-4-3-2-1 grounding, and local overdose safety tools.
          </p>

          {/* Features Grid Showcase */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginTop: '0.5rem' }}>
            <div style={{ background: 'rgba(20, 20, 32, 0.7)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '16px', padding: '1rem' }}>
              <Mic size={24} color="#81C784" style={{ marginBottom: '0.5rem' }} />
              <strong style={{ display: 'block', fontSize: '0.98rem', color: '#FFF' }}>Zero-Typing Voice Capture</strong>
              <span style={{ fontSize: '0.82rem', color: '#B0BEC5' }}>Hands-free speech input during acute distress.</span>
            </div>

            <div style={{ background: 'rgba(20, 20, 32, 0.7)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '16px', padding: '1rem' }}>
              <Brain size={24} color="#64B5F6" style={{ marginBottom: '0.5rem' }} />
              <strong style={{ display: 'block', fontSize: '0.98rem', color: '#FFF' }}>Caregiver Script Guide</strong>
              <span style={{ fontSize: '0.82rem', color: '#B0BEC5' }}>Exact quotes and step-by-step guidance.</span>
            </div>

            <div style={{ background: 'rgba(20, 20, 32, 0.7)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '16px', padding: '1rem' }}>
              <HeartPulse size={24} color="#F48FB1" style={{ marginBottom: '0.5rem' }} />
              <strong style={{ display: 'block', fontSize: '0.98rem', color: '#FFF' }}>5-4-3-2-1 Grounding Tool</strong>
              <span style={{ fontSize: '0.82rem', color: '#B0BEC5' }}>Interactive breathing circle for cravings.</span>
            </div>

            <div style={{ background: 'rgba(20, 20, 32, 0.7)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '16px', padding: '1rem' }}>
              <Pill size={24} color="#FF5252" style={{ marginBottom: '0.5rem' }} />
              <strong style={{ display: 'block', fontSize: '0.98rem', color: '#FFF' }}>Naloxone &amp; Safety Finder</strong>
              <span style={{ fontSize: '0.82rem', color: '#B0BEC5' }}>1-tap Narcan locator &amp; SAMHSA directory.</span>
            </div>
          </div>
        </div>

        {/* Right Side: Role Selector & Auth Card */}
        <div style={{ background: 'linear-gradient(145deg, #141824 0%, #1E2636 100%)', border: '1px solid rgba(255, 255, 255, 0.12)', borderRadius: '24px', padding: '2rem', boxShadow: '0 25px 60px rgba(0,0,0,0.6)' }}>
          {authMode === 'landing' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#FFF' }}>Select Your Account Role</h2>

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
                  <span style={{ fontSize: '0.8rem', color: '#B0BEC5' }}>AI crisis guidance for families</span>
                </button>

                {/* Patient Option */}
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
                  <span style={{ fontSize: '0.8rem', color: '#B0BEC5' }}>Personal recovery &amp; grounding</span>
                </button>
              </div>

              {/* Action 1: Continue as Guest */}
              <button
                onClick={handleContinueAsGuest}
                className="giant-btn"
                style={{
                  width: '100%',
                  minHeight: '52px',
                  background: selectedRole === 'caregiver' ? 'var(--cg-primary)' : 'var(--ind-primary)',
                  color: '#031225',
                  fontSize: '1.05rem',
                  fontWeight: 700,
                  borderRadius: '14px',
                  marginTop: '0.5rem',
                }}
              >
                <UserCheck size={20} />
                <span>Continue as Guest ({selectedRole === 'caregiver' ? 'Caregiver' : 'Patient'})</span>
              </button>

              {/* Action 2: Sign In */}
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

              {/* 1-Click Demo Presets */}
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

              {/* Emergency Lifeline */}
              <div style={{ background: 'rgba(255, 82, 82, 0.12)', border: '1px solid rgba(255, 82, 82, 0.4)', borderRadius: '14px', padding: '0.9rem 1.15rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <ShieldAlert size={22} color="#FF5252" />
                  <div>
                    <h4 style={{ color: '#FF5252', fontSize: '0.9rem', fontWeight: 700 }}>🚨 Emergency Lifeline</h4>
                    <p style={{ color: '#B0BEC5', fontSize: '0.78rem' }}>Available 24/7 without login</p>
                  </div>
                </div>
                <button
                  onClick={onOpenEmergency}
                  style={{ background: '#FF5252', color: '#FFF', border: 'none', borderRadius: '16px', padding: '0.45rem 0.85rem', fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                >
                  <PhoneCall size={14} /> iCall: 9152987821
                </button>
              </div>
            </div>
          )}

          {/* Form Mode: Sign In / Create Account */}
          {(authMode === 'signin' || authMode === 'signup') && (
            <form onSubmit={handleAuthSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#FFF' }}>
                {authMode === 'signin' ? 'Sign In with User ID & Password' : 'Create First-Time Account'}
              </h2>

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
                  Select Account Role
                </label>
                <select
                  className="giant-input"
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value as ScreenView)}
                  style={{ width: '100%', minHeight: '48px', fontSize: '1rem' }}
                >
                  <option value="individual">Patient / Individual (Personal Recovery)</option>
                  <option value="caregiver">Caregiver (Supporting Someone)</option>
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
                style={{ background: 'transparent', border: 'none', color: '#B0BEC5', fontSize: '0.88rem', cursor: 'pointer', textAlign: 'center', marginTop: '0.2rem' }}
              >
                ← Back to main options
              </button>
            </form>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer style={{ padding: '1.5rem', textAlign: 'center', color: '#B0BEC5', fontSize: '0.85rem', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        RecoveryConnect AI • Multi-Modal GenAI Platform • Deterministic Safety Engine • iCall: 9152987821 | Vandrevala: 1860-2662-345 | NIMHANS: 080-46110007
      </footer>
    </div>
  );
};
