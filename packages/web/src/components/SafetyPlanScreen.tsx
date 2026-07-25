import React, { useState, useEffect } from 'react';
import {
  Shield, Save, Trash2, Plus, X, Phone, User, AlertTriangle,
  Heart, CheckCircle, Lock, Download, ChevronDown, ChevronUp,
  Sparkles, MapPin, PhoneCall, FileText, Check
} from 'lucide-react';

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
  triggers: [
    'Driving past old places associated with substance use',
    'Feeling isolated or overwhelmed late at night',
    'High stress after intense interpersonal conflict',
  ],
  warningSigns: [
    'Skipping support meetings or isolating from family',
    'Irritability and sudden mood swings',
    'Thinking "just one time won\'t hurt"',
  ],
  copingStrategies: [
    'Use 5-4-3-2-1 Sensory Grounding Tool on RecoveryConnect AI',
    'Go for a 15-minute brisk walk outdoors',
    'Hold an ice cube or wash face with cold water',
  ],
  reasonsToLive: [
    'My health, future, and family',
    'Building a peaceful, stable life',
  ],
  safePlaces: [
    'Sister\'s house or trusted friend\'s home',
    'Local community center or recovery meeting hall',
  ],
  emergencyContacts: [
    { id: '1', name: 'Sarah (Caregiver)', phone: '555-0192', relationship: 'Primary Caregiver' },
    { id: '2', name: 'Dr. Roberts', phone: '555-0144', relationship: 'Recovery Counselor' },
  ],
  professionalResources: ['988 Suicide & Crisis Lifeline', 'SAMHSA 1-800-662-4357'],
  environmentSafety: 'Keep alcohol and substances out of the home. Store all prescription medications locked away.',
};

const STORAGE_KEY = 'rc_safety_plan_v1';

function loadPlan(): SafetyPlan {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return { ...EMPTY_PLAN };
}

function savePlan(plan: SafetyPlan): void {
  const updated = { ...plan, lastUpdated: new Date().toISOString() };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}

export const SafetyPlanScreen: React.FC = () => {
  const [plan, setPlan] = useState<SafetyPlan>(loadPlan);
  const [saved, setSaved] = useState(false);
  const [expandedSection, setExpandedSection] = useState<string | null>('all');

  useEffect(() => {
    setSaved(false);
  }, [plan]);

  const handleSave = () => {
    savePlan(plan);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleClear = () => {
    if (window.confirm('Are you sure you want to clear your safety plan? This action cannot be undone.')) {
      setPlan({
        lastUpdated: '',
        triggers: [''],
        warningSigns: [''],
        copingStrategies: [''],
        reasonsToLive: [''],
        safePlaces: [''],
        emergencyContacts: [{ id: '1', name: '', phone: '', relationship: '' }],
        professionalResources: [''],
        environmentSafety: '',
      });
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  const handleExport = () => {
    const text = [
      '=== MY RELAPSE PREVENTION SAFETY PLAN ===',
      `Last Updated: ${plan.lastUpdated ? new Date(plan.lastUpdated).toLocaleString() : 'Just Now'}`,
      '',
      '--- 1. MY PERSONAL TRIGGERS ---',
      ...plan.triggers.filter(Boolean).map((t, i) => `${i + 1}. ${t}`),
      '',
      '--- 2. EARLY WARNING SIGNS ---',
      ...plan.warningSigns.filter(Boolean).map((w, i) => `${i + 1}. ${w}`),
      '',
      '--- 3. COPING STRATEGIES ---',
      ...plan.copingStrategies.filter(Boolean).map((c, i) => `${i + 1}. ${c}`),
      '',
      '--- 4. REASONS TO KEEP GOING ---',
      ...plan.reasonsToLive.filter(Boolean).map((r, i) => `${i + 1}. ${r}`),
      '',
      '--- 5. SAFE PLACES ---',
      ...plan.safePlaces.filter(Boolean).map((s, i) => `${i + 1}. ${s}`),
      '',
      '--- 6. EMERGENCY CONTACTS ---',
      ...plan.emergencyContacts.filter(c => c.name).map(c => `${c.name} (${c.relationship}): ${c.phone}`),
      '',
      '--- 7. ENVIRONMENT SAFETY NOTES ---',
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

  const sections = [
    {
      id: 'triggers',
      title: '1. Personal Triggers',
      icon: <AlertTriangle size={20} color="#FFB74D" />,
      color: '#FFB74D',
      description: 'People, places, emotions, or situations that activate cravings.',
      field: 'triggers' as keyof SafetyPlan,
      placeholder: 'e.g., Driving past old places, feeling lonely late at night...',
    },
    {
      id: 'warnings',
      title: '2. Early Warning Signs',
      icon: <AlertTriangle size={20} color="#FF7043" />,
      color: '#FF7043',
      description: 'Behavioral or emotional signals that a relapse may be approaching.',
      field: 'warningSigns' as keyof SafetyPlan,
      placeholder: 'e.g., Isolating from friends, skipping meals, irritability...',
    },
    {
      id: 'coping',
      title: '3. Personal Coping Strategies',
      icon: <Shield size={20} color="#81C784" />,
      color: '#81C784',
      description: 'Actions you can take independently when cravings arise.',
      field: 'copingStrategies' as keyof SafetyPlan,
      placeholder: 'e.g., Use 5-4-3-2-1 Sensory Grounding tool, 15-minute walk...',
    },
    {
      id: 'reasons',
      title: '4. Reasons to Keep Going',
      icon: <Heart size={20} color="#F48FB1" />,
      color: '#F48FB1',
      description: 'Motivations, family, goals, or memories that matter most to you.',
      field: 'reasonsToLive' as keyof SafetyPlan,
      placeholder: 'e.g., My health, daughter\'s smile, achieving my career goals...',
    },
    {
      id: 'safePlaces',
      title: '5. Safe Places I Can Go',
      icon: <MapPin size={20} color="#64B5F6" />,
      color: '#64B5F6',
      description: 'Physical locations where you feel safe and cravings are weaker.',
      field: 'safePlaces' as keyof SafetyPlan,
      placeholder: 'e.g., Sister\'s house, local community center, library...',
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', width: '100%' }}>
      
      {/* Top Hero Banner */}
      <div
        className="card"
        style={{
          background: 'linear-gradient(135deg, rgba(244, 143, 177, 0.15), rgba(18, 24, 38, 0.95))',
          border: '1px solid rgba(244, 143, 177, 0.35)',
          borderRadius: '20px',
          padding: '1.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'rgba(244, 143, 177, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Shield size={26} color="#F48FB1" />
          </div>
          <div>
            <h2 style={{ fontSize: '1.4rem', color: '#FFF', fontWeight: 800 }}>
              My Relapse Prevention Safety Plan
            </h2>
            <p style={{ color: '#B0BEC5', fontSize: '0.88rem', marginTop: '0.15rem' }}>
              Pre-fill during calm moments. Referenced in real-time by AI during crisis support.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
          <button
            onClick={handleSave}
            className="giant-btn"
            style={{
              background: saved ? '#66BB6A' : '#F48FB1',
              color: '#1A002C',
              minHeight: '44px',
              padding: '0 1.15rem',
              borderRadius: '12px',
              fontSize: '0.9rem',
            }}
          >
            {saved ? <Check size={16} /> : <Save size={16} />}
            <span>{saved ? 'Saved!' : 'Save Plan'}</span>
          </button>

          <button
            onClick={handleExport}
            className="giant-btn"
            style={{
              background: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              color: '#FFF',
              minHeight: '44px',
              padding: '0 1.15rem',
              borderRadius: '12px',
              fontSize: '0.9rem',
            }}
          >
            <Download size={16} />
            <span>Export (.TXT)</span>
          </button>

          <button
            onClick={handleClear}
            style={{
              background: 'rgba(255, 82, 82, 0.12)',
              border: '1px solid rgba(255, 82, 82, 0.3)',
              color: '#FF5252',
              borderRadius: '12px',
              width: '44px',
              height: '44px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
            title="Clear Plan"
          >
            <Trash2 size={18} />
          </button>
        </div>
      </div>

      {/* Local-First Privacy Notice */}
      <div
        style={{
          background: 'rgba(129, 199, 132, 0.12)',
          border: '1px solid rgba(129, 199, 132, 0.3)',
          borderRadius: '16px',
          padding: '1rem 1.25rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.85rem',
        }}
      >
        <Lock size={22} color="#81C784" style={{ flexShrink: 0 }} />
        <div>
          <strong style={{ color: '#81C784', fontSize: '0.92rem', display: 'block' }}>
            🔒 Local-First Privacy Architecture
          </strong>
          <p style={{ color: '#B0BEC5', fontSize: '0.85rem', lineHeight: '1.4', marginTop: '0.15rem' }}>
            Your safety plan is stored strictly on your device (browser localStorage). No personal data is sent to external servers, guaranteeing HIPAA &amp; 42 CFR Part 2 privacy compliance.
          </p>
        </div>
      </div>

      {/* Structured Safety Plan Sections */}
      {sections.map((section) => (
        <div
          key={section.id}
          className="card"
          style={{
            background: 'rgba(18, 24, 38, 0.9)',
            border: `1px solid ${section.color}35`,
            borderRadius: '16px',
            padding: '1.25rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.85rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: `${section.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {section.icon}
            </div>
            <div>
              <h3 style={{ color: section.color, fontSize: '1.1rem', fontWeight: 700 }}>{section.title}</h3>
              <p style={{ color: '#B0BEC5', fontSize: '0.82rem' }}>{section.description}</p>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {(plan[section.field] as string[]).map((item, index) => (
              <div key={index} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <span style={{ width: '26px', height: '26px', borderRadius: '50%', background: 'rgba(255,255,255,0.06)', color: section.color, fontWeight: 700, fontSize: '0.82rem', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  {index + 1}
                </span>
                <input
                  className="giant-input"
                  type="text"
                  placeholder={section.placeholder}
                  value={item}
                  onChange={(e) => updateList(section.field, index, e.target.value)}
                  style={{ flex: 1, minHeight: '44px', fontSize: '0.92rem' }}
                />
                <button
                  onClick={() => removeFromList(section.field, index)}
                  style={{ background: 'transparent', border: 'none', color: '#90A4AE', cursor: 'pointer', padding: '0.4rem' }}
                  title="Remove item"
                >
                  <X size={16} />
                </button>
              </div>
            ))}

            <button
              onClick={() => addToList(section.field)}
              style={{
                alignSelf: 'flex-start',
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                color: section.color,
                padding: '0.4rem 0.85rem',
                borderRadius: '12px',
                fontSize: '0.82rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
                marginTop: '0.2rem',
              }}
            >
              <Plus size={14} /> Add Item
            </button>
          </div>
        </div>
      ))}

      {/* Emergency Contacts Section */}
      <div
        className="card"
        style={{
          background: 'rgba(18, 24, 38, 0.9)',
          border: '1px solid rgba(255, 82, 82, 0.35)',
          borderRadius: '16px',
          padding: '1.25rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.85rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: 'rgba(255, 82, 82, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Phone size={20} color="#FF5252" />
          </div>
          <div>
            <h3 style={{ color: '#FF5252', fontSize: '1.1rem', fontWeight: 700 }}>6. Trusted Emergency Contacts</h3>
            <p style={{ color: '#B0BEC5', fontSize: '0.82rem' }}>Key people to reach immediately during intense cravings or distress.</p>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {plan.emergencyContacts.map((contact, index) => (
            <div key={contact.id} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: '0.5rem', alignItems: 'center' }}>
              <input
                className="giant-input"
                type="text"
                placeholder="Name (e.g. Sarah)"
                value={contact.name}
                onChange={(e) => {
                  const contacts = [...plan.emergencyContacts];
                  contacts[index] = { ...contacts[index], name: e.target.value };
                  setPlan({ ...plan, emergencyContacts: contacts });
                }}
                style={{ minHeight: '44px', fontSize: '0.9rem' }}
              />
              <input
                className="giant-input"
                type="tel"
                placeholder="Phone (e.g. 555-0192)"
                value={contact.phone}
                onChange={(e) => {
                  const contacts = [...plan.emergencyContacts];
                  contacts[index] = { ...contacts[index], phone: e.target.value };
                  setPlan({ ...plan, emergencyContacts: contacts });
                }}
                style={{ minHeight: '44px', fontSize: '0.9rem' }}
              />
              <input
                className="giant-input"
                type="text"
                placeholder="Relationship (e.g. Caregiver/Sponsor)"
                value={contact.relationship}
                onChange={(e) => {
                  const contacts = [...plan.emergencyContacts];
                  contacts[index] = { ...contacts[index], relationship: e.target.value };
                  setPlan({ ...plan, emergencyContacts: contacts });
                }}
                style={{ minHeight: '44px', fontSize: '0.9rem' }}
              />
              <button
                onClick={() => {
                  const contacts = plan.emergencyContacts.filter((_, i) => i !== index);
                  if (contacts.length === 0) contacts.push({ id: Date.now().toString(), name: '', phone: '', relationship: '' });
                  setPlan({ ...plan, emergencyContacts: contacts });
                }}
                style={{ background: 'transparent', border: 'none', color: '#90A4AE', cursor: 'pointer', padding: '0.4rem' }}
              >
                <X size={16} />
              </button>
            </div>
          ))}

          <button
            onClick={() =>
              setPlan({
                ...plan,
                emergencyContacts: [
                  ...plan.emergencyContacts,
                  { id: Date.now().toString(), name: '', phone: '', relationship: '' },
                ],
              })
            }
            style={{
              alignSelf: 'flex-start',
              background: 'rgba(255, 82, 82, 0.12)',
              border: '1px solid rgba(255, 82, 82, 0.3)',
              color: '#FF5252',
              padding: '0.4rem 0.85rem',
              borderRadius: '12px',
              fontSize: '0.82rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem',
            }}
          >
            <Plus size={14} /> Add Contact
          </button>
        </div>
      </div>

      {/* Environment Safety Notes */}
      <div
        className="card"
        style={{
          background: 'rgba(18, 24, 38, 0.9)',
          border: '1px solid rgba(206, 147, 216, 0.35)',
          borderRadius: '16px',
          padding: '1.25rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.75rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: 'rgba(206, 147, 216, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Shield size={20} color="#CE93D8" />
          </div>
          <div>
            <h3 style={{ color: '#CE93D8', fontSize: '1.1rem', fontWeight: 700 }}>7. Living Environment Safety Steps</h3>
            <p style={{ color: '#B0BEC5', fontSize: '0.82rem' }}>Steps taken to reduce triggers and physical availability of substances in the home.</p>
          </div>
        </div>

        <textarea
          className="giant-input"
          rows={3}
          placeholder="Describe physical steps (e.g. Keep home substance-free, lock prescription medications, avoid storing cash)..."
          value={plan.environmentSafety}
          onChange={(e) => setPlan({ ...plan, environmentSafety: e.target.value })}
          style={{ width: '100%', resize: 'vertical', fontSize: '0.92rem' }}
        />
      </div>

      {/* 24/7 Crisis Footer */}
      <div
        style={{
          background: 'rgba(255, 82, 82, 0.08)',
          border: '1px solid rgba(255, 82, 82, 0.25)',
          borderRadius: '16px',
          padding: '1.1rem 1.4rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.75rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#FF5252', fontWeight: 700 }}>
          <PhoneCall size={18} />
          <span>24/7 Emergency Support Always Active:</span>
        </div>
        <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap', fontSize: '0.9rem' }}>
          <a href="tel:988" style={{ color: '#FF5252', fontWeight: 800, textDecoration: 'none' }}>📞 Call 988</a>
          <a href="sms:741741?body=HOME" style={{ color: '#81C784', fontWeight: 800, textDecoration: 'none' }}>📱 Text 741741</a>
          <a href="tel:18006624357" style={{ color: '#64B5F6', fontWeight: 800, textDecoration: 'none' }}>🏥 SAMHSA 1-800-662-4357</a>
        </div>
      </div>
    </div>
  );
};
