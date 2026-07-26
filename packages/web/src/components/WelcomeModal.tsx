import React, { useState } from 'react';
import { Heart, User, Users, ShieldAlert, PhoneCall, Check } from 'lucide-react';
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
  const [selectedRole, setSelectedRole] = useState<ScreenView>('caregiver');

  if (!isOpen) return null;

  const handleSelectRole = (role: ScreenView) => {
    onSelectPersona(role);
    onClose();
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
          maxWidth: '440px',
          width: '100%',
          padding: '1.5rem',
          boxShadow: '0 20px 60px rgba(0,0,0,0.7)',
          animation: 'fadeIn 0.25s ease-out',
        }}
      >
        {/* Brand Header */}
        <div style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '14px',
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
          <h2 style={{ fontSize: '0.92rem', color: '#64B5F6', fontWeight: 600, marginTop: '0.15rem' }}>
            Select Your Dashboard Mode
          </h2>
        </div>

        {/* Role Options */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.25rem' }}>
          {/* Caregiver Option */}
          <button
            type="button"
            onClick={() => setSelectedRole('caregiver')}
            style={{
              padding: '0.9rem 1rem',
              borderRadius: '14px',
              background: selectedRole === 'caregiver' ? 'rgba(100, 181, 246, 0.18)' : 'rgba(255,255,255,0.04)',
              border: selectedRole === 'caregiver' ? '2px solid #64B5F6' : '1px solid rgba(255,255,255,0.1)',
              color: '#FFF',
              textAlign: 'left',
              cursor: 'pointer',
              transition: 'all 0.2s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(100, 181, 246, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Users size={20} color="#64B5F6" />
              </div>
              <div>
                <strong style={{ fontSize: '1rem', color: '#64B5F6', display: 'block' }}>Caregiver Mode</strong>
                <span style={{ fontSize: '0.78rem', color: '#B0BEC5' }}>Voice-first AI scripts &amp; guidance</span>
              </div>
            </div>
            {selectedRole === 'caregiver' && (
              <div style={{ background: '#64B5F6', width: '22px', height: '22px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Check size={13} color="#000" />
              </div>
            )}
          </button>

          {/* Individual / Patient Option */}
          <button
            type="button"
            onClick={() => setSelectedRole('individual')}
            style={{
              padding: '0.9rem 1rem',
              borderRadius: '14px',
              background: selectedRole === 'individual' ? 'rgba(129, 199, 132, 0.18)' : 'rgba(255,255,255,0.04)',
              border: selectedRole === 'individual' ? '2px solid #81C784' : '1px solid rgba(255,255,255,0.1)',
              color: '#FFF',
              textAlign: 'left',
              cursor: 'pointer',
              transition: 'all 0.2s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(129, 199, 132, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <User size={20} color="#81C784" />
              </div>
              <div>
                <strong style={{ fontSize: '1rem', color: '#81C784', display: 'block' }}>Patient / Self Support</strong>
                <span style={{ fontSize: '0.78rem', color: '#B0BEC5' }}>Sensory grounding &amp; recovery chat</span>
              </div>
            </div>
            {selectedRole === 'individual' && (
              <div style={{ background: '#81C784', width: '22px', height: '22px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Check size={13} color="#000" />
              </div>
            )}
          </button>
        </div>

        {/* 1-Tap Launch Button */}
        <button
          className="giant-btn"
          onClick={() => handleSelectRole(selectedRole)}
          style={{
            width: '100%',
            minHeight: '48px',
            fontSize: '1rem',
            borderRadius: '14px',
            background: selectedRole === 'caregiver' ? 'linear-gradient(135deg, #64B5F6, #1976D2)' : 'linear-gradient(135deg, #81C784, #388E3C)',
            color: '#FFF',
            fontWeight: 700,
            marginBottom: '1rem',
          }}
        >
          <span>Open {selectedRole === 'caregiver' ? 'Caregiver Dashboard' : 'Patient Support'}</span>
        </button>

        {/* 24/7 Crisis Call Button */}
        <div
          style={{
            background: 'rgba(255, 82, 82, 0.12)',
            border: '1px solid rgba(255, 82, 82, 0.35)',
            borderRadius: '14px',
            padding: '0.75rem 1rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <ShieldAlert size={20} color="#FF5252" />
            <div>
              <h4 style={{ color: '#FF5252', fontSize: '0.88rem', fontWeight: 700 }}>🚨 Crisis Support</h4>
              <p style={{ color: '#B0BEC5', fontSize: '0.78rem' }}>Available 24/7 across India</p>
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
            }}
          >
            <PhoneCall size={13} /> iCall
          </button>
        </div>
      </div>
    </div>
  );
};
