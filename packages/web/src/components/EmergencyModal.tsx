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
              <h2 style={{ fontSize: '1.4rem', color: '#fff' }}>India Crisis Helplines</h2>
              <p style={{ color: '#B0BEC5', fontSize: '0.9rem' }}>Free, confidential support available 24/7</p>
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
          You don't have to navigate this alone. Free, confidential support is available 24/7 across India.
        </p>

        {/* iCall — TISS */}
        <a href="tel:9152987821" className="emergency-resource-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Phone size={22} color="#FF5252" />
            <div>
              <div>iCall Helpline — 9152987821</div>
              <div style={{ fontSize: '0.85rem', color: '#FFB74D', fontWeight: 400 }}>
                TISS Mumbai • Mental Health Counselling • Mon–Sat 8am–10pm
              </div>
            </div>
          </div>
          <span style={{ background: '#FF5252', color: '#fff', padding: '0.3rem 0.8rem', borderRadius: '20px', fontSize: '0.85rem' }}>
            Call Now
          </span>
        </a>

        {/* Vandrevala Foundation */}
        <a href="tel:18602662345" className="emergency-resource-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <MessageSquare size={22} color="#81C784" />
            <div>
              <div>Vandrevala Foundation — 1860-2662-345</div>
              <div style={{ fontSize: '0.85rem', color: '#B0BEC5', fontWeight: 400 }}>24/7 • Free & Confidential • All India</div>
            </div>
          </div>
          <span style={{ background: '#81C784', color: '#000', padding: '0.3rem 0.8rem', borderRadius: '20px', fontSize: '0.85rem' }}>
            Call 24/7
          </span>
        </a>

        {/* NIMHANS */}
        <a href="tel:08046110007" className="emergency-resource-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <AlertTriangle size={22} color="#64B5F6" />
            <div>
              <div>NIMHANS Helpline — 080-46110007</div>
              <div style={{ fontSize: '0.85rem', color: '#B0BEC5', fontWeight: 400 }}>
                National Institute of Mental Health • Psychiatric Emergencies
              </div>
            </div>
          </div>
          <span style={{ background: '#64B5F6', color: '#000', padding: '0.3rem 0.8rem', borderRadius: '20px', fontSize: '0.85rem' }}>
            Call NIMHANS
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
