import React from 'react';
import { Phone, MessageSquare, AlertTriangle, X, ShieldAlert } from 'lucide-react';

interface EmergencyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const EmergencyModal: React.FC<EmergencyModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="emergency-modal-card" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ background: '#FF5252', padding: '0.6rem', borderRadius: '12px', color: '#fff' }}>
              <ShieldAlert size={28} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.4rem', color: '#fff' }}>988 Crisis & Lifeline</h2>
              <p style={{ color: '#B0BEC5', fontSize: '0.9rem' }}>Deterministic Emergency Route (Under 100ms)</p>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{ background: 'transparent', border: 'none', color: '#B0BEC5', cursor: 'pointer', padding: '4px' }}
          >
            <X size={24} />
          </button>
        </div>

        <p style={{ color: '#F5F5F5', fontSize: '1.05rem', lineHeight: '1.5', marginBottom: '1.25rem' }}>
          You don't have to navigate this alone. Free, confidential support is available 24/7.
        </p>

        {/* 988 Call */}
        <a href="tel:988" className="emergency-resource-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Phone size={22} color="#FF5252" />
            <div>
              <div>Call 988 Suicide & Crisis Lifeline</div>
              <div style={{ fontSize: '0.85rem', color: '#FFB74D', fontWeight: 400 }}>Toll-free, 24/7 support</div>
            </div>
          </div>
          <span style={{ background: '#FF5252', color: '#fff', padding: '0.3rem 0.8rem', borderRadius: '20px', fontSize: '0.85rem' }}>
            Call Now
          </span>
        </a>

        {/* Crisis Text Line */}
        <a href="sms:741741?body=HOME" className="emergency-resource-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <MessageSquare size={22} color="#81C784" />
            <div>
              <div>Text HOME to 741741</div>
              <div style={{ fontSize: '0.85rem', color: '#B0BEC5', fontWeight: 400 }}>Crisis Text Line</div>
            </div>
          </div>
          <span style={{ background: '#81C784', color: '#000', padding: '0.3rem 0.8rem', borderRadius: '20px', fontSize: '0.85rem' }}>
            Text 741741
          </span>
        </a>

        {/* SAMHSA Helpline */}
        <a href="tel:18006624357" className="emergency-resource-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <AlertTriangle size={22} color="#64B5F6" />
            <div>
              <div>SAMHSA Helpline: 1-800-662-4357</div>
              <div style={{ fontSize: '0.85rem', color: '#B0BEC5', fontWeight: 400 }}>Substance Use & Mental Health</div>
            </div>
          </div>
          <span style={{ background: '#64B5F6', color: '#000', padding: '0.3rem 0.8rem', borderRadius: '20px', fontSize: '0.85rem' }}>
            Call SAMHSA
          </span>
        </a>

        <button
          onClick={onClose}
          style={{
            width: '100%',
            marginTop: '1.5rem',
            padding: '0.85rem',
            borderRadius: '12px',
            background: 'rgba(255,255,255,0.08)',
            border: '1px solid rgba(255,255,255,0.15)',
            color: '#fff',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Return to App
        </button>
      </div>
    </div>
  );
};
