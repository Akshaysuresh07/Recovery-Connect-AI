import React, { useState, useEffect } from 'react';
import {
  Shield, Save, Trash2, Plus, X, Phone, User, AlertTriangle,
  Heart, CheckCircle, Lock, Download, ChevronDown, ChevronUp
} from 'lucide-react';

// ---- Types ----
interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  relationship: string;
}

interface SafetyPlan {
  lastUpdated: string;
  triggers: string[];
  warningSigns: string[];
  copingStrategies: string[];
  reasonsToLive: string[];
  safePlaces: string[];
  emergencyContacts: EmergencyContact[];
  professionalResources: string[];
  environmentSafety: string;
}

const EMPTY_PLAN: SafetyPlan = {
  lastUpdated: '',
  triggers: [''],
  warningSigns: [''],
  copingStrategies: [''],
  reasonsToLive: [''],
  safePlaces: [''],
  emergencyContacts: [{ id: '1', name: '', phone: '', relationship: '' }],
  professionalResources: [''],
  environmentSafety: '',
};

const STORAGE_KEY = 'rc_safety_plan_v1';

function loadPlan(): SafetyPlan {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore parse errors */ }
  return { ...EMPTY_PLAN };
}

function savePlan(plan: SafetyPlan): void {
  const updated = { ...plan, lastUpdated: new Date().toISOString() };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}

export const SafetyPlanScreen: React.FC = () => {
  const [plan, setPlan] = useState<SafetyPlan>(loadPlan);
  const [saved, setSaved] = useState(false);
  const [expandedSection, setExpandedSection] = useState<string | null>('triggers');

  useEffect(() => {
    setSaved(false);
  }, [plan]);

  const handleSave = () => {
    savePlan(plan);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleClear = () => {
    if (window.confirm('Are you sure you want to clear your entire safety plan? This action cannot be undone.')) {
      setPlan({ ...EMPTY_PLAN });
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  const handleExport = () => {
    const text = [
      '=== MY RELAPSE PREVENTION SAFETY PLAN ===',
      `Last Updated: ${plan.lastUpdated || 'Never'}`,
      '',
      '--- MY TRIGGERS ---',
      ...plan.triggers.filter(Boolean).map((t, i) => `${i + 1}. ${t}`),
      '',
      '--- WARNING SIGNS ---',
      ...plan.warningSigns.filter(Boolean).map((w, i) => `${i + 1}. ${w}`),
      '',
      '--- COPING STRATEGIES ---',
      ...plan.copingStrategies.filter(Boolean).map((c, i) => `${i + 1}. ${c}`),
      '',
      '--- REASONS TO KEEP GOING ---',
      ...plan.reasonsToLive.filter(Boolean).map((r, i) => `${i + 1}. ${r}`),
      '',
      '--- SAFE PLACES ---',
      ...plan.safePlaces.filter(Boolean).map((s, i) => `${i + 1}. ${s}`),
      '',
      '--- EMERGENCY CONTACTS ---',
      ...plan.emergencyContacts.filter(c => c.name).map(c => `${c.name} (${c.relationship}): ${c.phone}`),
      '',
      '--- ENVIRONMENT SAFETY NOTES ---',
      plan.environmentSafety || 'None specified',
      '',
      '=== 24/7 CRISIS RESOURCES ===',
      '988 Suicide & Crisis Lifeline: Call or Text 988',
      'Crisis Text Line: Text HOME to 741741',
      'SAMHSA Helpline: 1-800-662-4357',
    ].join('\n');

    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'my-safety-plan.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  // Helper to update a string array field
  const updateList = (field: keyof SafetyPlan, index: number, value: string) => {
    setPlan((prev) => {
      const arr = [...(prev[field] as string[])];
      arr[index] = value;
      return { ...prev, [field]: arr };
    });
  };

  const addToList = (field: keyof SafetyPlan) => {
    setPlan((prev) => ({
      ...prev,
      [field]: [...(prev[field] as string[]), ''],
    }));
  };

  const removeFromList = (field: keyof SafetyPlan, index: number) => {
    setPlan((prev) => {
      const arr = [...(prev[field] as string[])];
      arr.splice(index, 1);
      if (arr.length === 0) arr.push('');
      return { ...prev, [field]: arr };
    });
  };

  const toggleSection = (id: string) => {
    setExpandedSection(expandedSection === id ? null : id);
  };

  const sections = [
    {
      id: 'triggers',
      title: 'My Personal Triggers',
      icon: <AlertTriangle size={20} color="#FFB74D" />,
      color: '#FFB74D',
      description: 'People, places, emotions, or situations that activate cravings.',
      field: 'triggers' as keyof SafetyPlan,
      placeholder: 'e.g., Driving past the old neighborhood, feeling lonely at night...',
    },
    {
      id: 'warnings',
      title: 'Early Warning Signs',
      icon: <AlertTriangle size={20} color="#FF7043" />,
      color: '#FF7043',
      description: 'Behavioral or emotional signals that a relapse may be approaching.',
      field: 'warningSigns' as keyof SafetyPlan,
      placeholder: 'e.g., Isolating from friends, skipping meals, irritability...',
    },
    {
      id: 'coping',
      title: 'Coping Strategies That Work for Me',
      icon: <Shield size={20} color="#81C784" />,
      color: '#81C784',
      description: 'Actions you can take independently when cravings or distress arise.',
      field: 'copingStrategies' as keyof SafetyPlan,
      placeholder: 'e.g., Go for a walk, call my sponsor, use the breathing tool...',
    },
    {
      id: 'reasons',
      title: 'Reasons to Keep Going',
      icon: <Heart size={20} color="#F48FB1" />,
      color: '#F48FB1',
      description: 'Motivations, people, goals, or memories that matter most to you.',
      field: 'reasonsToLive' as keyof SafetyPlan,
      placeholder: 'e.g., My daughter\'s smile, getting my degree, proving I can...',
    },
    {
      id: 'safePlaces',
      title: 'Safe Places I Can Go',
      icon: <CheckCircle size={20} color="#64B5F6" />,
      color: '#64B5F6',
      description: 'Physical locations where you feel safe and cravings are weaker.',
      field: 'safePlaces' as keyof SafetyPlan,
      placeholder: 'e.g., The library, my sister\'s house, the community center...',
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Banner */}
      <div className="mode-banner" style={{
        background: 'linear-gradient(135deg, rgba(244, 143, 177, 0.2), rgba(20, 20, 32, 0.8))',
        borderLeft: '5px solid #F48FB1',
      }}>
        <div className="mode-info">
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Shield size={24} color="#F48FB1" /> My Relapse Prevention Safety Plan
          </h2>
          <p>Pre-fill during calm moments. Referenced by AI during live crisis interventions.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="plan-action-btn save" onClick={handleSave}>
            {saved ? <CheckCircle size={18} /> : <Save size={18} />}
            <span>{saved ? 'Saved!' : 'Save Plan'}</span>
          </button>
          <button className="plan-action-btn export" onClick={handleExport}>
            <Download size={18} />
            <span>Export</span>
          </button>
          <button className="plan-action-btn danger" onClick={handleClear}>
            <Trash2 size={18} />
          </button>
        </div>
      </div>

      {/* Privacy Notice */}
      <div className="privacy-notice">
        <Lock size={18} color="#81C784" />
        <div>
          <strong style={{ color: '#81C784' }}>Local-First Privacy Architecture</strong>
          <p>Your safety plan is stored exclusively in your browser's local storage (IndexedDB/localStorage).
             No data is ever transmitted to RecoveryConnect servers. This design ensures HIPAA and 42 CFR Part 2 compliance
             by keeping sensitive personal information entirely under your control.</p>
        </div>
      </div>

      {/* Dynamic Sections */}
      {sections.map((section) => (
        <div key={section.id} className="plan-section" style={{ '--section-color': section.color } as React.CSSProperties}>
          <button className="plan-section-header" onClick={() => toggleSection(section.id)}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              {section.icon}
              <div>
                <h3 style={{ color: section.color }}>{section.title}</h3>
                <p style={{ color: '#B0BEC5', fontSize: '0.85rem', fontWeight: 400 }}>{section.description}</p>
              </div>
            </div>
            {expandedSection === section.id ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </button>

          {expandedSection === section.id && (
            <div className="plan-section-body">
              {(plan[section.field] as string[]).map((item, index) => (
                <div key={index} className="plan-input-row">
                  <span className="plan-input-num">{index + 1}</span>
                  <input
                    className="giant-input"
                    type="text"
                    placeholder={section.placeholder}
                    value={item}
                    onChange={(e) => updateList(section.field, index, e.target.value)}
                    style={{ flex: 1 }}
                  />
                  <button className="plan-remove-btn" onClick={() => removeFromList(section.field, index)}>
                    <X size={16} />
                  </button>
                </div>
              ))}
              <button className="plan-add-btn" onClick={() => addToList(section.field)}>
                <Plus size={16} /> Add another
              </button>
            </div>
          )}
        </div>
      ))}

      {/* Emergency Contacts Section */}
      <div className="plan-section" style={{ '--section-color': '#FF5252' } as React.CSSProperties}>
        <button className="plan-section-header" onClick={() => toggleSection('contacts')}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Phone size={20} color="#FF5252" />
            <div>
              <h3 style={{ color: '#FF5252' }}>Emergency Contacts</h3>
              <p style={{ color: '#B0BEC5', fontSize: '0.85rem', fontWeight: 400 }}>People to call when you need immediate help.</p>
            </div>
          </div>
          {expandedSection === 'contacts' ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </button>

        {expandedSection === 'contacts' && (
          <div className="plan-section-body">
            {plan.emergencyContacts.map((contact, index) => (
              <div key={contact.id} className="contact-row">
                <div className="contact-fields">
                  <div className="contact-field">
                    <User size={16} color="#B0BEC5" />
                    <input
                      className="giant-input"
                      type="text"
                      placeholder="Name"
                      value={contact.name}
                      onChange={(e) => {
                        const contacts = [...plan.emergencyContacts];
                        contacts[index] = { ...contacts[index], name: e.target.value };
                        setPlan({ ...plan, emergencyContacts: contacts });
                      }}
                    />
                  </div>
                  <div className="contact-field">
                    <Phone size={16} color="#B0BEC5" />
                    <input
                      className="giant-input"
                      type="tel"
                      placeholder="Phone number"
                      value={contact.phone}
                      onChange={(e) => {
                        const contacts = [...plan.emergencyContacts];
                        contacts[index] = { ...contacts[index], phone: e.target.value };
                        setPlan({ ...plan, emergencyContacts: contacts });
                      }}
                    />
                  </div>
                  <div className="contact-field">
                    <Heart size={16} color="#B0BEC5" />
                    <input
                      className="giant-input"
                      type="text"
                      placeholder="Relationship (e.g., Sponsor, Mom)"
                      value={contact.relationship}
                      onChange={(e) => {
                        const contacts = [...plan.emergencyContacts];
                        contacts[index] = { ...contacts[index], relationship: e.target.value };
                        setPlan({ ...plan, emergencyContacts: contacts });
                      }}
                    />
                  </div>
                </div>
                <button
                  className="plan-remove-btn"
                  onClick={() => {
                    const contacts = plan.emergencyContacts.filter((_, i) => i !== index);
                    if (contacts.length === 0) contacts.push({ id: Date.now().toString(), name: '', phone: '', relationship: '' });
                    setPlan({ ...plan, emergencyContacts: contacts });
                  }}
                >
                  <X size={16} />
                </button>
              </div>
            ))}
            <button
              className="plan-add-btn"
              onClick={() =>
                setPlan({
                  ...plan,
                  emergencyContacts: [
                    ...plan.emergencyContacts,
                    { id: Date.now().toString(), name: '', phone: '', relationship: '' },
                  ],
                })
              }
            >
              <Plus size={16} /> Add another contact
            </button>
          </div>
        )}
      </div>

      {/* Environment Safety Notes */}
      <div className="plan-section" style={{ '--section-color': '#CE93D8' } as React.CSSProperties}>
        <button className="plan-section-header" onClick={() => toggleSection('environment')}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Shield size={20} color="#CE93D8" />
            <div>
              <h3 style={{ color: '#CE93D8' }}>Environment Safety Steps</h3>
              <p style={{ color: '#B0BEC5', fontSize: '0.85rem', fontWeight: 400 }}>
                Steps to make your environment safer (remove substances, lock medications, etc.)
              </p>
            </div>
          </div>
          {expandedSection === 'environment' ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </button>

        {expandedSection === 'environment' && (
          <div className="plan-section-body">
            <textarea
              className="giant-input"
              rows={4}
              placeholder="Describe steps to make your living environment safer during vulnerable times..."
              value={plan.environmentSafety}
              onChange={(e) => setPlan({ ...plan, environmentSafety: e.target.value })}
              style={{ width: '100%', resize: 'vertical' }}
            />
          </div>
        )}
      </div>

      {/* Footer: always-visible crisis resources */}
      <div style={{
        background: 'rgba(255, 82, 82, 0.06)',
        border: '1px solid rgba(255, 82, 82, 0.2)',
        borderRadius: '14px',
        padding: '1rem 1.25rem',
        textAlign: 'center',
        color: '#B0BEC5',
        fontSize: '0.95rem',
      }}>
        <strong style={{ color: '#FF5252' }}>24/7 Crisis Resources:</strong>{' '}
        <a href="tel:988" style={{ color: '#FF5252', fontWeight: 700 }}>988 Lifeline</a> •{' '}
        <a href="sms:741741?body=HOME" style={{ color: '#81C784', fontWeight: 700 }}>Text 741741</a> •{' '}
        <a href="tel:18006624357" style={{ color: '#64B5F6', fontWeight: 700 }}>SAMHSA 1-800-662-4357</a>
      </div>
    </div>
  );
};
