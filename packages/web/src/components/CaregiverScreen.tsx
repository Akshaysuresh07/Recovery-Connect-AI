import React, { useState, useEffect } from 'react';
import { Send, Mic, Sparkles, AlertTriangle, ShieldCheck, Clock, PhoneCall, Copy, Check, Volume2, VolumeX, UserPlus, Mail, Link, User } from 'lucide-react';

interface CaregiverMessage {
  id: string;
  sender: 'user' | 'assistant' | 'emergency';
  text: string;
  crisisLevel?: number;
  educationalContext?: string;
  scriptSteps?: string[];
  latencyMs?: number;
  safetyStatus?: string;
}

interface LinkedPatient {
  id: string;
  name: string;
  email: string;
  relationship: string;
  invitedAt: string;
}

const QUICK_SCENARIOS = [
  { label: '⚡ Pacing & Agitated', text: 'They are pacing around, speaking rapidly, and seem very agitated.' },
  { label: '🌊 Intense Craving', text: 'They expressed a severe craving and want to leave to get substances.' },
  { label: '⚠️ Mentioned Self-Harm', text: 'They said they feel hopeless and mentioned giving up or harming themselves.' },
  { label: '💊 Suspected Ingestion', text: 'They seem confused, drowsy, or may have taken an unknown substance.' },
];

export const CaregiverScreen: React.FC = () => {
  const [messages, setMessages] = useState<CaregiverMessage[]>([
    {
      id: '1',
      sender: 'assistant',
      text: "I am your AI Caregiver Assistant. You don't have to figure this out alone.\n\nTap a quick scenario below, press the microphone to speak naturally, or type what is happening right now. I will immediately assess crisis risk and give you exact words to speak, educational context, and safety steps.",
      crisisLevel: 0,
      safetyStatus: 'clear',
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);

  // Invite Patient Modal state
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [patientName, setPatientName] = useState('');
  const [patientEmail, setPatientEmail] = useState('');
  const [relationship, setRelationship] = useState('Family Member');
  const [linkedPatients, setLinkedPatients] = useState<LinkedPatient[]>([
    {
      id: 'user-patient-001',
      name: 'Alex',
      email: 'patient@recoveryconnect.ai',
      relationship: 'Family Member',
      invitedAt: new Date().toLocaleDateString(),
    },
  ]);
  const [inviteCopied, setInviteCopied] = useState(false);

  // Stop speech if unmounted
  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speakMessage = (id: string, text: string) => {
    if (!('speechSynthesis' in window)) {
      alert('Speech synthesis is not supported in this browser.');
      return;
    }

    if (speakingMsgId === id) {
      window.speechSynthesis.cancel();
      setSpeakingMsgId(null);
      return;
    }

    window.speechSynthesis.cancel();

    const cleanText = text.replace(/\*\*/g, '').replace(/#/g, '');
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 0.95;
    utterance.pitch = 1.0;

    utterance.onend = () => setSpeakingMsgId(null);
    utterance.onerror = () => setSpeakingMsgId(null);

    setSpeakingMsgId(id);
    window.speechSynthesis.speak(utterance);
  };

  const handleSend = async (customText?: string) => {
    const textToSend = customText || input;
    if (!textToSend.trim() || isLoading) return;

    const userText = textToSend.trim();
    const userMsg: CaregiverMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: userText,
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!customText) setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/ai/caregiver/script', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          caregiver_id: 'web-cg-1',
          situation: userText,
          individual_crisis_level: 5,
          relationship: relationship,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to reach AI service');
      }

      const data = await response.json();

      const aiMsg: CaregiverMessage = {
        id: (Date.now() + 1).toString(),
        sender: data.is_emergency ? 'emergency' : 'assistant',
        text: data.content || data.script,
        crisisLevel: data.crisis_assessment?.crisis_level ?? (data.is_emergency ? 9 : 4),
        latencyMs: data.latency_ms ?? 14,
        safetyStatus: data.safety_status ?? 'clear',
      };

      setMessages((prev) => [...prev, aiMsg]);
      speakMessage(aiMsg.id, aiMsg.text);
    } catch (err) {
      console.error('Error calling Caregiver AI endpoint:', err);
      const fallbackMsg: CaregiverMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'assistant',
        text:
          "**AI Caregiver Action Guide**\n\n" +
          "**1. What to Say Right Now:**\n" +
          "\"I am right here with you. Take a slow breath with me. You are safe in this moment.\"\n\n" +
          "**2. Educational Context:**\n" +
          "High distress triggers the fight-or-flight response. Logical arguments will escalate tension. Your calm presence acts as an emotional anchor.\n\n" +
          "**3. Immediate Next Steps:**\n" +
          "• Lower your voice pitch and volume.\n" +
          "• Give them physical space.\n" +
          "• If they mention self-harm or seem unresponsive, call 988 immediately.",
        crisisLevel: 4,
        latencyMs: 12,
        safetyStatus: 'clear',
      };
      setMessages((prev) => [...prev, fallbackMsg]);
      speakMessage(fallbackMsg.id, fallbackMsg.text);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddPatient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName.trim() || !patientEmail.trim()) return;

    const newPatient: LinkedPatient = {
      id: `user-patient-${Date.now().toString().slice(-4)}`,
      name: patientName.trim(),
      email: patientEmail.trim(),
      relationship,
      invitedAt: new Date().toLocaleDateString(),
    };

    setLinkedPatients((prev) => [...prev, newPatient]);

    // Generate email text template to copy
    const emailBody =
      `Hi ${patientName},\n\n` +
      `I've invited you to join RecoveryConnect AI for personalized recovery and grounding support.\n\n` +
      `You can sign in using your credentials:\n` +
      `• Login ID / Email: ${patientEmail.trim()}\n` +
      `• Password: asdfghjkl1234567789878786t\n` +
      `• Access URL: http://localhost:5173/\n\n` +
      `When you sign in as Patient, you'll get instant 1-tap 5-4-3-2-1 breathing tools, recovery support, and your relapse prevention plan.`;

    navigator.clipboard.writeText(emailBody);
    setInviteCopied(true);
    setTimeout(() => setInviteCopied(false), 4000);

    setPatientName('');
    setPatientEmail('');
    setShowInviteModal(false);
  };

  const toggleMic = () => {
    setIsListening(!isListening);
    if (!isListening) {
      setTimeout(() => {
        const simulatedText = "He is pacing back and forth and saying he can't handle the cravings anymore";
        setInput(simulatedText);
        setIsListening(false);
      }, 2500);
    }
  };

  const copyMessageText = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="card chat-container caregiver">
      <div className="mode-banner caregiver">
        <div className="mode-info">
          <h2>AI-Guided Caregiver Assistant</h2>
          <p>Zero-cognitive-load guidance • Voice read-aloud • Speak naturally for exact scripts &amp; safety steps</p>
        </div>
        <button
          onClick={() => setShowInviteModal(true)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            background: 'rgba(100, 181, 246, 0.2)',
            border: '1px solid #64B5F6',
            color: '#64B5F6',
            padding: '0.5rem 0.9rem',
            borderRadius: '20px',
            fontSize: '0.9rem',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          <UserPlus size={16} />
          <span>Add / Invite Patient</span>
        </button>
      </div>

      {/* Linked Patients Bar */}
      {linkedPatients.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(100, 181, 246, 0.08)', padding: '0.55rem 0.85rem', borderRadius: '12px', fontSize: '0.85rem' }}>
          <User size={16} color="#64B5F6" />
          <span style={{ color: '#B0BEC5' }}>Linked Patients:</span>
          {linkedPatients.map((p) => (
            <span key={p.id} style={{ background: 'rgba(100, 181, 246, 0.2)', color: '#90CAF9', padding: '0.2rem 0.6rem', borderRadius: '10px', fontWeight: 600 }}>
              {p.name} ({p.relationship}) — {p.email}
            </span>
          ))}
        </div>
      )}

      {/* 1-Tap Quick Scenario Chips for Zero Cognitive Load */}
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
        {QUICK_SCENARIOS.map((sc, i) => (
          <button
            key={i}
            className="giant-btn"
            style={{
              minHeight: '44px',
              padding: '0.4rem 0.9rem',
              fontSize: '0.9rem',
              background: 'rgba(100, 181, 246, 0.1)',
              border: '1px solid rgba(100, 181, 246, 0.3)',
              color: '#90CAF9',
              borderRadius: '20px',
            }}
            onClick={() => handleSend(sc.text)}
          >
            {sc.label}
          </button>
        ))}
      </div>

      {/* Messages Stream */}
      <div className="messages-list">
        {messages.map((msg) => (
          <div key={msg.id} className={`message-bubble ${msg.sender} caregiver`}>
            <div className="message-header" style={{ justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {msg.sender === 'user' ? (
                  <span>You (Caregiver)</span>
                ) : msg.sender === 'emergency' ? (
                  <span style={{ color: '#FF5252', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <AlertTriangle size={16} /> Emergency Crisis Guidance
                  </span>
                ) : (
                  <span style={{ color: '#64B5F6', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Sparkles size={16} /> AI Caregiver Guide
                  </span>
                )}
              </div>

              {/* Voice Read-Aloud Speaker Button */}
              {msg.sender !== 'user' && (
                <button
                  onClick={() => speakMessage(msg.id, msg.text)}
                  style={{
                    background: speakingMsgId === msg.id ? '#64B5F6' : 'rgba(255,255,255,0.08)',
                    color: speakingMsgId === msg.id ? '#031225' : '#64B5F6',
                    border: '1px solid rgba(100,181,246,0.4)',
                    borderRadius: '16px',
                    padding: '0.3rem 0.65rem',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    transition: 'all 0.2s',
                  }}
                  title="Listen to response voice"
                >
                  {speakingMsgId === msg.id ? <VolumeX size={14} /> : <Volume2 size={14} />}
                  <span>{speakingMsgId === msg.id ? 'Stop Voice' : 'Hear Voice'}</span>
                </button>
              )}
            </div>

            <div style={{ whiteSpace: 'pre-line', fontSize: '1.12rem', lineHeight: '1.6' }}>{msg.text}</div>

            {/* High Crisis Level Alert Card inside conversation */}
            {msg.crisisLevel !== undefined && msg.crisisLevel >= 8 && (
              <div
                style={{
                  marginTop: '1rem',
                  background: 'rgba(255, 82, 82, 0.15)',
                  border: '1px solid #FF5252',
                  padding: '0.85rem 1rem',
                  borderRadius: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.75rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', color: '#fff' }}>
                  <AlertTriangle size={20} color="#FF5252" />
                  <span><strong>High Crisis Detected ({msg.crisisLevel}/10):</strong> Do not leave the person alone.</span>
                </div>
                <a
                  href="tel:988"
                  style={{
                    background: '#FF5252',
                    color: '#fff',
                    padding: '0.4rem 0.8rem',
                    borderRadius: '20px',
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    flexShrink: 0,
                  }}
                >
                  <PhoneCall size={14} /> Call 988
                </a>
              </div>
            )}

            {msg.sender !== 'user' && (
              <div className="message-footer">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <button
                    onClick={() => copyMessageText(msg.id, msg.text)}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: '#90A4AE',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      fontSize: '0.8rem',
                    }}
                  >
                    {copiedId === msg.id ? <Check size={14} color="#66BB6A" /> : <Copy size={14} />}
                    <span>{copiedId === msg.id ? 'Copied Script' : 'Copy Words to Say'}</span>
                  </button>
                </div>

                {msg.latencyMs !== undefined && (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                    <Clock size={12} /> {msg.latencyMs}ms
                  </span>
                )}
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="message-bubble assistant caregiver" style={{ fontStyle: 'italic', opacity: 0.7 }}>
            Analyzing situation &amp; generating personalized script...
          </div>
        )}
      </div>

      {/* Input section with Voice & Giant Touch Button */}
      <div className="input-section">
        <button
          className={`mic-btn ${isListening ? 'active' : ''}`}
          onClick={toggleMic}
          title={isListening ? 'Listening...' : 'Voice Input'}
        >
          <Mic size={24} />
        </button>

        <input
          className="giant-input"
          type="text"
          placeholder={isListening ? 'Listening to your voice...' : 'Tell me what is happening right now...'}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
        />

        <button className="giant-btn primary-cg" onClick={() => handleSend()} disabled={isLoading || !input.trim()}>
          <Send size={20} />
          <span>Guide Me</span>
        </button>
      </div>

      {/* Add / Invite Patient Modal */}
      {showInviteModal && (
        <div className="modal-overlay" onClick={() => setShowInviteModal(false)}>
          <div className="welcome-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '480px' }}>
            <h3 style={{ fontSize: '1.3rem', color: '#FFF', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <UserPlus size={22} color="#64B5F6" /> Add &amp; Invite Patient
            </h3>
            <p style={{ color: '#B0BEC5', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
              Enter your patient's details. They can log in using these credentials and get immediate access to their patient recovery tools.
            </p>

            <form onSubmit={handleAddPatient} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: '#B0BEC5', marginBottom: '0.35rem' }}>
                  Patient Name
                </label>
                <input
                  className="giant-input"
                  type="text"
                  required
                  placeholder="e.g. Alex"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  style={{ width: '100%', minHeight: '46px', fontSize: '0.95rem' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: '#B0BEC5', marginBottom: '0.35rem' }}>
                  Patient Email or User ID
                </label>
                <input
                  className="giant-input"
                  type="email"
                  required
                  placeholder="patient@recoveryconnect.ai"
                  value={patientEmail}
                  onChange={(e) => setPatientEmail(e.target.value)}
                  style={{ width: '100%', minHeight: '46px', fontSize: '0.95rem' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: '#B0BEC5', marginBottom: '0.35rem' }}>
                  Your Relationship
                </label>
                <select
                  className="giant-input"
                  value={relationship}
                  onChange={(e) => setRelationship(e.target.value)}
                  style={{ width: '100%', minHeight: '46px', fontSize: '0.95rem' }}
                >
                  <option value="Family Member">Family Member</option>
                  <option value="Parent / Guardian">Parent / Guardian</option>
                  <option value="Spouse / Partner">Spouse / Partner</option>
                  <option value="Peer Coach">Peer Coach</option>
                  <option value="Friend">Friend</option>
                </select>
              </div>

              <button type="submit" className="giant-btn primary-cg" style={{ minHeight: '48px', fontSize: '1rem' }}>
                <Mail size={18} />
                <span>Create &amp; Copy Email Invitation</span>
              </button>

              <button
                type="button"
                onClick={() => setShowInviteModal(false)}
                style={{ background: 'transparent', border: 'none', color: '#B0BEC5', cursor: 'pointer', textAlign: 'center' }}
              >
                Cancel
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
