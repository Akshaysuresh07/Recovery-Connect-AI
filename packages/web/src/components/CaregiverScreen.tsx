import React, { useState, useEffect, useRef } from 'react';
import {
  Mic, AlertTriangle, PhoneCall, Copy, Check, Volume2, VolumeX,
  UserPlus, Mail, Shield, Camera, Paperclip, Send, ChevronDown, ChevronUp,
  Activity, BookOpen, User, Flame, Zap, HeartPulse, AlertCircle, Sparkles,
  HelpCircle, ArrowRight, Home, Lock
} from 'lucide-react';
import { getSharedCareLog, addSharedCareLogEntry, CareLogEntry } from '../utils/sharedCareLog';

interface CaregiverScriptStep {
  stepNumber: number;
  title: string;
  action: string;
  type: 'general' | 'say' | 'avoid' | 'monitor' | 'emergency' | 'why';
  quote?: string;
}

interface StructuredAiGuidance {
  situation: string;
  riskLevel: 'Low' | 'Moderate' | 'High' | 'Emergency';
  detectedIssue: string;
  recommendedActions: string[];
  whatToSay: string[];
  whatNotToSay: string[];
  learnWhy: string;
  nextBestAction: string;
  scriptSteps: CaregiverScriptStep[];
}

const QUICK_SITUATIONS = [
  { id: 'cravings', emoji: '🟥', label: 'Intense Cravings', color: '#FF5252', text: 'They expressed a severe craving and want to leave to get substances.' },
  { id: 'anxiety', emoji: '🟨', label: 'Anxiety / Panic', color: '#FFB74D', text: 'They are having a panic attack, breathing rapidly, and pacing.' },
  { id: 'aggressive', emoji: '🟧', label: 'Aggressive Behaviour', color: '#FF9800', text: 'They are shouting, agitated, and becoming hostile or aggressive.' },
  { id: 'withdrawal', emoji: '🟪', label: 'Withdrawal Symptoms', color: '#CE93D8', text: 'They are experiencing cold sweats, tremors, and severe physical withdrawal.' },
  { id: 'selfharm', emoji: '🟦', label: 'Mentioned Self-Harm', color: '#64B5F6', text: 'They stated they feel hopeless and mentioned self-harm or giving up.' },
  { id: 'overdose', emoji: '🟫', label: 'Possible Overdose', color: '#B0BEC5', text: 'They are unresponding, sluggish, or showing signs of overdose.' },
  { id: 'refusing', emoji: '🟩', label: 'Refusing Help', color: '#81C784', text: 'They are refusing medical help or peer support during a relapse risk.' },
  { id: 'other', emoji: '➕', label: 'Other Situation', color: '#90A4AE', text: 'Describing a unique recovery situation requiring guidance.' },
];

function parseDynamicGeminiScript(
  rawText: string,
  situationText: string,
  computedRisk: 'Low' | 'Moderate' | 'High' | 'Emergency',
  isCrisis: boolean
): StructuredAiGuidance {
  const extractSection = (heading: string): string[] => {
    const regex = new RegExp(`${heading}:?\\s*([\\s\\S]*?)(?=\\n\\d+\\.|$)`, 'i');
    const match = rawText.match(regex);
    if (!match) return [];
    return match[1]
      .split('\n')
      .map((line) => line.replace(/^[-*•\d.\s]+/, '').trim())
      .filter(Boolean);
  };

  const extractText = (heading: string): string => {
    const regex = new RegExp(`${heading}:?\\s*([\\s\\S]*?)(?=\\n\\d+\\.|$)`, 'i');
    const match = rawText.match(regex);
    return match ? match[1].trim() : '';
  };

  const detectedIssue = extractText('2\\. Detected Issue') || (isCrisis ? 'Critical Crisis — High Risk' : 'Substance Craving & Distress');
  const recommendedActions = extractSection('3\\. Immediate Recommended Actions');
  const whatToSay = extractSection('4\\. What to Say');
  const whatNotToSay = extractSection('5\\. What NOT to Say');
  const learnWhy = extractText('6\\. Learn Why') || 'Substance cravings activate acute fight-or-flight responses. Calm presence lowers heart rate.';
  const nextBestAction = extractText('7\\. Next Best Action') || 'Guide them through 5-4-3-2-1 Sensory Grounding';

  // Parse Step-by-Step script steps from rawText
  const stepsText = extractText('8\\. Step-by-Step Script') || rawText;
  const stepLines = stepsText.split('\n').filter((l) => l.toLowerCase().includes('step'));

  let scriptSteps: CaregiverScriptStep[] = [];

  if (stepLines.length > 0) {
    scriptSteps = stepLines.map((line, idx) => {
      const cleanLine = line.replace(/^Step\s*\d+:?\s*/i, '').trim();
      let type: CaregiverScriptStep['type'] = 'general';
      let quote: string | undefined = undefined;

      if (cleanLine.toLowerCase().includes('say:')) {
        type = 'say';
        quote = cleanLine.split(/say:/i)[1]?.trim();
      } else if (cleanLine.toLowerCase().includes('avoid')) {
        type = 'avoid';
        quote = cleanLine.split(/avoid (saying:)?/i)[1]?.trim();
      } else if (cleanLine.toLowerCase().includes('emergency') || cleanLine.toLowerCase().includes('call')) {
        type = 'emergency';
      }

      return {
        stepNumber: idx + 1,
        title: `Step ${idx + 1}`,
        action: cleanLine,
        type,
        quote,
      };
    });
  }

  if (scriptSteps.length < 2) {
    scriptSteps = [
      { stepNumber: 1, title: 'Stay Calm & Grounded', action: recommendedActions[0] || 'Take a deep breath and keep your voice steady.', type: 'general' },
      { stepNumber: 2, title: 'What to Say', action: 'Speak with empathy without judgment.', quote: whatToSay[0] || '"I am right here with you. Take a slow breath."', type: 'say' },
      { stepNumber: 3, title: 'What NOT to Say', action: 'Avoid confrontational triggers.', quote: whatNotToSay[0] || '"Do NOT express anger or judgment."', type: 'avoid' },
      { stepNumber: 4, title: 'Monitor & Observe', action: 'Check breathing, pupils, and physical responsiveness.', type: 'monitor' },
      { stepNumber: 5, title: 'Emergency Protocol', action: 'If immediate danger arises, call 112 / 108 or iCall (9152987821) immediately.', type: 'emergency' },
    ];
  }

  return {
    situation: situationText,
    riskLevel: computedRisk,
    detectedIssue,
    recommendedActions: recommendedActions.length ? recommendedActions : ['Stay calm and maintain a steady posture.', 'Offer physical sensory grounding.', 'Keep emergency numbers ready.'],
    whatToSay: whatToSay.length ? whatToSay : ['"I hear how strong this urge is right now. I care about your safety, and I am right here with you."'],
    whatNotToSay: whatNotToSay.length ? whatNotToSay : ['"Why can\'t you just control yourself?"'],
    learnWhy,
    nextBestAction,
    scriptSteps,
  };
}

export const CaregiverScreen: React.FC<{ isLoggedIn?: boolean }> = ({ isLoggedIn = false }) => {
  // Voice & Interaction State
  const [voiceState, setVoiceState] = useState<'idle' | 'listening' | 'processing'>('idle');
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [speakingStepId, setSpeakingStepId] = useState<string | null>(null);
  const [copiedQuote, setCopiedQuote] = useState<string | null>(null);

  // Active AI Guidance Response
  const [guidance, setGuidance] = useState<StructuredAiGuidance | null>(null);

  // Collapsible Patient History Drawer
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [careLogs, setCareLogs] = useState<CareLogEntry[]>(getSharedCareLog());

  // Invite Patient Modal
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [patientName, setPatientName] = useState('');
  const [patientEmail, setPatientEmail] = useState('');
  const [relationship, setRelationship] = useState('Family Member');

  // Linked Patient Status Summary
  const [patientSummary, setPatientSummary] = useState({
    name: 'Linked Patient',
    email: '',
    goal: 'SUD Recovery & Stability',
    lastCheckIn: 'Not yet checked in',
    emergencyContact: 'iCall: 9152987821',
    status: 'Stable' as 'Stable' | 'High Risk' | 'Crisis',
  });

  const recognitionRef = useRef<any>(null);
  const guidanceRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleUpdate = () => setCareLogs(getSharedCareLog());
    window.addEventListener('careLogUpdated', handleUpdate);
    return () => window.removeEventListener('careLogUpdated', handleUpdate);
  }, []);

  const handleVoiceRecordToggle = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (voiceState === 'listening') {
      if (recognitionRef.current) recognitionRef.current.stop();
      setVoiceState('idle');
      return;
    }

    if (!SpeechRecognition) {
      // Browser fallback simulation for non-supporting browsers
      setVoiceState('listening');
      setTimeout(() => {
        setVoiceState('processing');
        setTimeout(() => {
          processSituation("They are experiencing an intense craving and showing signs of distress.");
        }, 1500);
      }, 3000);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setVoiceState('listening');
        setVoiceTranscript('');
      };

      recognition.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setVoiceTranscript(transcript);
        setInput(transcript);
      };

      recognition.onerror = () => setVoiceState('idle');

      recognition.onend = () => {
        if (voiceTranscript.trim()) {
          setVoiceState('processing');
          processSituation(voiceTranscript);
        } else {
          setVoiceState('idle');
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (e) {
      setVoiceState('idle');
    }
  };

  const processSituation = async (situationText: string) => {
    if (!situationText.trim()) return;
    setIsLoading(true);
    setVoiceState('processing');

    try {
      const response = await fetch('/ai/caregiver/script', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          caregiver_id: 'web-cg-1',
          situation: situationText,
          individual_crisis_level: 5,
          relationship: relationship,
        }),
      });

      if (!response.ok) throw new Error('AI service error');

      const data = await response.json();
      const rawText: string = data.script || data.content || '';

      // Determine risk level based on response criteria
      const isCrisis = data.is_emergency || data.crisis_assessment?.crisis_level >= 8;
      const computedRisk: 'Low' | 'Moderate' | 'High' | 'Emergency' = isCrisis
        ? 'Emergency'
        : data.crisis_assessment?.crisis_level >= 5
        ? 'High'
        : 'Moderate';

      // Parse live Gemini AI output into structured guidance sections
      const parsedGuidance = parseDynamicGeminiScript(rawText, situationText, computedRisk, isCrisis);
      setGuidance(parsedGuidance);

      // Post script to Shared Care Log for patient access
      addSharedCareLogEntry({
        senderRole: 'caregiver',
        senderName: 'Caregiver',
        type: 'script',
        title: `Care Guidance: ${situationText.slice(0, 32)}...`,
        content: rawText,
      });

      // Update patient summary badge if high risk
      if (computedRisk === 'High' || computedRisk === 'Emergency') {
        setPatientSummary((prev) => ({ ...prev, status: computedRisk === 'Emergency' ? 'Crisis' : 'High Risk' }));
      }

      // Scroll to guidance
      setTimeout(() => {
        guidanceRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 200);

    } catch (err) {
      console.error('Error generating guidance:', err);
    } finally {
      setIsLoading(false);
      setVoiceState('idle');
    }
  };

  const speakText = (text: string, id: string) => {
    if (!('speechSynthesis' in window)) return;
    if (speakingStepId === id) {
      window.speechSynthesis.cancel();
      setSpeakingStepId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const clean = text.replace(/["']/g, '');
    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.rate = 0.95;
    utterance.onend = () => setSpeakingStepId(null);
    setSpeakingStepId(id);
    window.speechSynthesis.speak(utterance);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedQuote(text);
    setTimeout(() => setCopiedQuote(null), 2000);
  };

  const handleAddPatientSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName.trim() || !patientEmail.trim()) return;

    setPatientSummary({
      name: patientName.trim(),
      email: patientEmail.trim(),
      goal: 'Personalized Recovery Support Plan',
      lastCheckIn: 'Just Now',
      emergencyContact: 'iCall: 9152987821',
      status: 'Stable',
    });

    const emailBody =
      `Hi ${patientName},\n\n` +
      `I've invited you to RecoveryConnect AI for personalized recovery support.\n` +
      `Login Email: ${patientEmail.trim()}\n` +
      `Password: asdfghjkl1234567789878786t\n` +
      `Access URL: http://localhost:5173/`;

    navigator.clipboard.writeText(emailBody);
    alert(`Patient ${patientName} added! Invitation link copied to clipboard.`);
    setShowInviteModal(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', paddingBottom: '4rem' }}>
      
      {/* Linked Patient Summary Banner */}
      <div style={{ background: 'rgba(18, 24, 38, 0.9)', border: '1px solid rgba(100, 181, 246, 0.25)', borderRadius: '16px', padding: '0.85rem 1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'rgba(100, 181, 246, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <User size={22} color="#64B5F6" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <h3 style={{ fontSize: '1.05rem', color: '#FFF', fontWeight: 700 }}>Linked Patient: {patientSummary.name}</h3>
              <span style={{
                padding: '0.2rem 0.6rem', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 700,
                background: patientSummary.status === 'Stable' ? 'rgba(129, 199, 132, 0.15)' : 'rgba(255, 82, 82, 0.15)',
                color: patientSummary.status === 'Stable' ? '#81C784' : '#FF5252',
                border: patientSummary.status === 'Stable' ? '1px solid #81C784' : '1px solid #FF5252',
              }}>
                ● {patientSummary.status}
              </span>
            </div>
            <p style={{ fontSize: '0.82rem', color: '#B0BEC5', marginTop: '0.1rem' }}>
              Goal: {patientSummary.goal} • Last Check-in: {patientSummary.lastCheckIn}
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowInviteModal(true)}
          style={{
            background: 'rgba(100, 181, 246, 0.15)', border: '1px solid rgba(100, 181, 246, 0.35)', color: '#64B5F6',
            padding: '0.45rem 0.95rem', borderRadius: '14px', fontSize: '0.85rem', fontWeight: 700, cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: '0.4rem',
          }}
        >
          <UserPlus size={15} /> + Add / Link Patient
        </button>
      </div>

      {/* Main 2-Column Grid: Hero & Guidance (Left) + Always-Visible Emergency Panel (Right) */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '1.25rem' }} className="caregiver-layout">
        
        {/* Left Column: Hero, Situation Cards & Structured AI Guidance */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          
          {/* SECTION 1: Voice-First Hero Card */}
          <div className="card" style={{ background: 'linear-gradient(135deg, rgba(18, 24, 38, 0.95), rgba(26, 32, 48, 0.95))', border: '1px solid rgba(100, 181, 246, 0.3)', borderRadius: '20px', padding: '1.75rem', textAlign: 'center' }}>
            <h2 style={{ fontSize: '1.6rem', color: '#FFF', fontWeight: 800, marginBottom: '0.35rem' }}>
              AI Caregiver Assistant
            </h2>
            <p style={{ color: '#B0BEC5', fontSize: '0.95rem', marginBottom: '1.5rem' }}>
              Supporting you through recovery situations.
            </p>

            {/* Giant Circular Glowing Microphone Button */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1rem' }}>
              <button
                onClick={handleVoiceRecordToggle}
                style={{
                  width: '110px',
                  height: '110px',
                  borderRadius: '50%',
                  background: voiceState === 'listening' ? 'linear-gradient(135deg, #FF5252, #FF1744)' : 'linear-gradient(135deg, #64B5F6, #1E88E5)',
                  border: 'none',
                  boxShadow: voiceState === 'listening'
                    ? '0 0 35px rgba(255, 82, 82, 0.75), 0 0 60px rgba(255, 82, 82, 0.4)'
                    : '0 0 25px rgba(100, 181, 246, 0.5), 0 0 45px rgba(100, 181, 246, 0.25)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#FFF',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  transform: voiceState === 'listening' ? 'scale(1.08)' : 'scale(1)',
                }}
              >
                <Mic size={48} />
              </button>

              <div>
                <strong style={{ display: 'block', fontSize: '1.15rem', color: voiceState === 'listening' ? '#FF5252' : '#64B5F6', fontWeight: 700 }}>
                  {voiceState === 'listening' ? '🎤 Listening...' : voiceState === 'processing' ? '⚡ Analyzing Situation...' : '🎤 Hold to Talk'}
                </strong>
                <span style={{ fontSize: '0.85rem', color: '#90A4AE' }}>
                  {voiceState === 'listening' ? 'Speak naturally... (e.g. "He wants to leave to get substances")' : 'or tap below to choose a situation.'}
                </span>
              </div>

              {/* Sound Wave Animation Graphic during Voice Record */}
              {voiceState === 'listening' && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', height: '24px', marginTop: '0.25rem' }}>
                  <div style={{ width: '4px', height: '18px', background: '#FF5252', borderRadius: '2px', animation: 'breathe 0.6s infinite ease-in-out' }} />
                  <div style={{ width: '4px', height: '24px', background: '#FF5252', borderRadius: '2px', animation: 'breathe 0.4s infinite ease-in-out' }} />
                  <div style={{ width: '4px', height: '14px', background: '#FF5252', borderRadius: '2px', animation: 'breathe 0.5s infinite ease-in-out' }} />
                  <div style={{ width: '4px', height: '22px', background: '#FF5252', borderRadius: '2px', animation: 'breathe 0.7s infinite ease-in-out' }} />
                  <div style={{ width: '4px', height: '16px', background: '#FF5252', borderRadius: '2px', animation: 'breathe 0.5s infinite ease-in-out' }} />
                </div>
              )}
            </div>
          </div>

          {/* SECTION 2: Quick Situation Action Cards */}
          <div>
            <h3 style={{ fontSize: '1rem', color: '#90A4AE', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 700, marginBottom: '0.65rem' }}>
              Quick Situation Selection (1-Tap Zero Typing)
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.75rem' }}>
              {QUICK_SITUATIONS.map((sc) => (
                <button
                  key={sc.id}
                  onClick={() => processSituation(sc.text)}
                  style={{
                    background: 'rgba(18, 24, 38, 0.85)',
                    border: `1px solid ${sc.color}40`,
                    borderRadius: '14px',
                    padding: '0.85rem 1rem',
                    textAlign: 'left',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.65rem',
                    transition: 'all 0.2s',
                    minHeight: '56px',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.borderColor = sc.color)}
                  onMouseLeave={(e) => (e.currentTarget.style.borderColor = `${sc.color}40`)}
                >
                  <span style={{ fontSize: '1.25rem' }}>{sc.emoji}</span>
                  <span style={{ fontSize: '0.92rem', fontWeight: 600, color: '#FFF' }}>{sc.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* SECTION 3: Structured AI Guidance Panel */}
          <div ref={guidanceRef}>
            {isLoading ? (
              <div className="card" style={{ background: 'rgba(18, 24, 38, 0.9)', padding: '2rem', textAlign: 'center' }}>
                <Sparkles size={32} color="#64B5F6" style={{ animation: 'spin 1.5s infinite linear' }} />
                <p style={{ marginTop: '0.85rem', color: '#B0BEC5', fontSize: '1rem', fontWeight: 600 }}>
                  Generating Clinical Guidance &amp; De-escalation Steps...
                </p>
              </div>
            ) : guidance ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                
                {/* Situation & Risk Level Card */}
                <div className="card" style={{ background: 'rgba(18, 24, 38, 0.95)', border: '1px solid rgba(100, 181, 246, 0.3)', borderRadius: '16px', padding: '1.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '0.8rem', color: '#90A4AE', textTransform: 'uppercase', fontWeight: 700 }}>
                      Situation Assessed
                    </span>
                    <span style={{
                      padding: '0.3rem 0.85rem', borderRadius: '20px', fontSize: '0.82rem', fontWeight: 800,
                      background: guidance.riskLevel === 'Emergency' || guidance.riskLevel === 'High' ? 'rgba(255, 82, 82, 0.2)' : 'rgba(255, 183, 77, 0.2)',
                      color: guidance.riskLevel === 'Emergency' || guidance.riskLevel === 'High' ? '#FF5252' : '#FFB74D',
                      border: guidance.riskLevel === 'Emergency' || guidance.riskLevel === 'High' ? '1px solid #FF5252' : '1px solid #FFB74D',
                    }}>
                      Assessed Risk Level: {guidance.riskLevel}
                    </span>
                  </div>
                  <h3 style={{ fontSize: '1.2rem', color: '#FFF', fontWeight: 700 }}>{guidance.detectedIssue}</h3>
                  <p style={{ fontSize: '0.9rem', color: '#B0BEC5', marginTop: '0.35rem' }}>
                    "{guidance.situation}"
                  </p>
                </div>

                {/* Structured Step-by-Step Cards */}
                <h3 style={{ fontSize: '1rem', color: '#64B5F6', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 700 }}>
                  Step-by-Step AI Guidance
                </h3>

                {guidance.scriptSteps.map((step) => (
                  <div
                    key={step.stepNumber}
                    className="card"
                    style={{
                      background: step.type === 'emergency'
                        ? 'rgba(255, 82, 82, 0.12)'
                        : step.type === 'avoid'
                        ? 'rgba(255, 183, 77, 0.12)'
                        : 'rgba(18, 24, 38, 0.9)',
                      border: step.type === 'emergency'
                        ? '1px solid #FF5252'
                        : step.type === 'avoid'
                        ? '1px solid #FFB74D'
                        : '1px solid rgba(255, 255, 255, 0.08)',
                      borderRadius: '16px',
                      padding: '1.15rem 1.35rem',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                      <span style={{
                        fontSize: '0.78rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em',
                        color: step.type === 'emergency' ? '#FF5252' : step.type === 'avoid' ? '#FFB74D' : '#64B5F6',
                      }}>
                        STEP {step.stepNumber}
                      </span>

                      {step.quote && (
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button
                            onClick={() => speakText(step.quote!, `step-${step.stepNumber}`)}
                            style={{ background: 'transparent', border: 'none', color: '#64B5F6', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', fontWeight: 600 }}
                          >
                            {speakingStepId === `step-${step.stepNumber}` ? <VolumeX size={14} /> : <Volume2 size={14} />}
                            <span>{speakingStepId === `step-${step.stepNumber}` ? 'Stop' : 'Listen'}</span>
                          </button>

                          <button
                            onClick={() => copyToClipboard(step.quote!)}
                            style={{ background: 'transparent', border: 'none', color: '#81C784', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', fontWeight: 600 }}
                          >
                            {copiedQuote === step.quote ? <Check size={14} color="#66BB6A" /> : <Copy size={14} />}
                            <span>{copiedQuote === step.quote ? 'Copied' : 'Copy'}</span>
                          </button>
                        </div>
                      )}
                    </div>

                    <h4 style={{ fontSize: '1.05rem', color: '#FFF', fontWeight: 700, marginBottom: '0.35rem' }}>
                      {step.title}
                    </h4>

                    {step.quote ? (
                      <div style={{
                        background: 'rgba(0, 0, 0, 0.3)', borderLeft: step.type === 'avoid' ? '3px solid #FFB74D' : '3px solid #64B5F6',
                        borderRadius: '8px', padding: '0.75rem 1rem', fontSize: '1rem', fontStyle: 'italic', color: '#FFF', margin: '0.5rem 0',
                      }}>
                        {step.quote}
                      </div>
                    ) : (
                      <p style={{ fontSize: '0.95rem', color: '#B0BEC5', lineHeight: '1.5' }}>{step.action}</p>
                    )}
                  </div>
                ))}

                {/* Educational "Learn Why" Card */}
                <div className="card" style={{ background: 'rgba(206, 147, 216, 0.12)', border: '1px solid #CE93D8', borderRadius: '16px', padding: '1.15rem' }}>
                  <h4 style={{ fontSize: '0.95rem', color: '#CE93D8', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.35rem' }}>
                    <BookOpen size={16} /> Learn Why
                  </h4>
                  <p style={{ fontSize: '0.9rem', color: '#E1BEE7', lineHeight: '1.5' }}>
                    {guidance.learnWhy}
                  </p>
                </div>
              </div>
            ) : (
              <div className="card" style={{ background: 'rgba(18, 24, 38, 0.8)', textAlign: 'center', padding: '2.5rem 1.5rem', borderRadius: '16px' }}>
                <Sparkles size={36} color="#64B5F6" style={{ margin: '0 auto 0.75rem auto' }} />
                <h3 style={{ fontSize: '1.15rem', color: '#FFF', fontWeight: 700 }}>Ready for Instant AI Guidance</h3>
                <p style={{ color: '#90A4AE', fontSize: '0.9rem', marginTop: '0.25rem' }}>
                  Tap the microphone above or select a situation card to generate step-by-step crisis instructions.
                </p>
              </div>
            )}
          </div>

          {/* Secondary Chat Input Section */}
          <div className="card" style={{ background: 'rgba(18, 24, 38, 0.9)', padding: '0.85rem 1.15rem', borderRadius: '16px' }}>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <button
                className={`mic-btn ${voiceState === 'listening' ? 'active' : ''}`}
                onClick={handleVoiceRecordToggle}
                title="Hold or Tap to Record Voice"
                style={{ width: '48px', height: '48px', minWidth: '48px', background: 'rgba(100, 181, 246, 0.2)', border: '1px solid #64B5F6', color: '#64B5F6' }}
              >
                <Mic size={22} />
              </button>

              <input
                className="giant-input"
                type="text"
                placeholder="Describe the situation..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && processSituation(input)}
                style={{ flex: 1, minHeight: '48px', fontSize: '0.95rem' }}
              />

              <button
                style={{ background: 'transparent', border: 'none', color: '#90A4AE', cursor: 'pointer', padding: '0.5rem' }}
                title="Upload Photo / Camera"
                onClick={() => alert('Camera support ready for prescription/label scanning.')}
              >
                <Camera size={20} />
              </button>

              <button
                style={{ background: 'transparent', border: 'none', color: '#90A4AE', cursor: 'pointer', padding: '0.5rem' }}
                title="Attach Document"
                onClick={() => alert('Attachment uploaded.')}
              >
                <Paperclip size={20} />
              </button>

              <button
                className="giant-btn primary-cg"
                onClick={() => processSituation(input)}
                disabled={isLoading || !input.trim()}
                style={{ minHeight: '48px', padding: '0 1rem', fontSize: '0.9rem' }}
              >
                <Send size={16} />
                <span>Send</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Always-Visible Sticky Emergency Panel & Collapsible Drawer */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          
          {/* ALWAYS-VISIBLE STICKY EMERGENCY PANEL */}
          <div
            style={{
              position: 'sticky',
              top: '80px',
              background: '#180D11',
              border: '2px solid #FF5252',
              borderRadius: '20px',
              padding: '1.25rem',
              boxShadow: '0 0 25px rgba(255, 82, 82, 0.35)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.75rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#FF5252', fontWeight: 800 }}>
              <AlertTriangle size={22} />
              <span style={{ fontSize: '1.05rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Emergency Panel</span>
            </div>

            <a
              href="tel:112"
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                background: '#FF5252', color: '#FFF', padding: '0.85rem 1rem', borderRadius: '12px',
                fontWeight: 800, textDecoration: 'none', fontSize: '0.95rem', boxShadow: '0 4px 12px rgba(255, 52, 52, 0.4)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <PhoneCall size={18} />
                <span>🚨 Call National Emergency (112 / 108)</span>
              </div>
            </a>

            <a
              href="tel:9152987821"
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                background: 'rgba(255, 82, 82, 0.15)', border: '1px solid #FF5252', color: '#FFF',
                padding: '0.75rem 1rem', borderRadius: '12px', fontWeight: 700, textDecoration: 'none', fontSize: '0.9rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <PhoneCall size={16} color="#FF5252" />
                <span>📞 iCall Helpline: 9152987821</span>
              </div>
            </a>

            <a
              href="tel:18602662345"
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                background: 'rgba(129, 199, 132, 0.15)', border: '1px solid #81C784', color: '#FFF',
                padding: '0.75rem 1rem', borderRadius: '12px', fontWeight: 700, textDecoration: 'none', fontSize: '0.9rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <PhoneCall size={16} color="#81C784" />
                <span>📞 Vandrevala 24/7: 1860-2662-345</span>
              </div>
            </a>

            <button
              onClick={() => alert('Opening Safety Plan...')}
              style={{
                display: 'flex', alignItems: 'center', gap: '0.5rem',
                background: 'rgba(255, 183, 77, 0.12)', border: '1px solid #FFB74D', color: '#FFB74D',
                padding: '0.75rem 1rem', borderRadius: '12px', fontWeight: 700, cursor: 'pointer', fontSize: '0.88rem',
              }}
            >
              <Shield size={16} />
              <span>🛡 Open Safety Plan</span>
            </button>

            <a
              href="https://www.google.com/maps/search/de-addiction+centre+near+me"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'flex', alignItems: 'center', gap: '0.5rem',
                background: 'rgba(100, 181, 246, 0.12)', border: '1px solid #64B5F6', color: '#64B5F6',
                padding: '0.75rem 1rem', borderRadius: '12px', fontWeight: 700, textDecoration: 'none', fontSize: '0.88rem',
              }}
            >
              <HeartPulse size={16} />
              <span>🏥 Find De-addiction Centre</span>
            </a>
          </div>

          {/* COLLAPSIBLE SHARED PATIENT HISTORY DRAWER */}
          <div style={{ background: 'rgba(18, 24, 38, 0.9)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '16px', overflow: 'hidden' }}>
            <button
              onClick={() => isLoggedIn && setIsDrawerOpen(!isDrawerOpen)}
              style={{
                width: '100%', padding: '0.85rem 1.15rem', background: 'transparent', border: 'none',
                color: '#FFF', fontWeight: 700, fontSize: '0.95rem', cursor: isLoggedIn ? 'pointer' : 'default',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#81C784' }}>
                <Activity size={18} />
                <span>Patient History {isLoggedIn ? `(${careLogs.length})` : ''}</span>
              </div>
              {isLoggedIn ? (
                isDrawerOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />
              ) : (
                <Lock size={16} color="#90A4AE" />
              )}
            </button>

            {isLoggedIn ? (
              isDrawerOpen && (
                <div style={{ padding: '0.85rem 1.15rem 1.15rem 1.15rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '350px', overflowY: 'auto' }}>
                {careLogs.map((log) => (
                  <div key={log.id} style={{ background: 'rgba(255, 255, 255, 0.04)', border: '1px solid rgba(255, 255, 255, 0.06)', borderRadius: '12px', padding: '0.75rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.2rem' }}>
                      <span style={{ fontSize: '0.75rem', fontWeight: 700, color: log.senderRole === 'caregiver' ? '#64B5F6' : '#81C784' }}>
                        {log.senderName}
                      </span>
                      <span style={{ fontSize: '0.7rem', color: '#90A4AE' }}>{log.timestamp}</span>
                    </div>
                    <strong style={{ display: 'block', fontSize: '0.85rem', color: '#FFF' }}>{log.title}</strong>
                    <p style={{ fontSize: '0.8rem', color: '#B0BEC5', marginTop: '0.2rem', lineHeight: '1.4' }}>
                      {log.content.length > 110 ? `${log.content.slice(0, 110)}...` : log.content}
                    </p>
                  </div>
                ))}
                </div>
              )
            ) : (
              /* Login gate — shown to guest users */
              <div style={{ padding: '1rem 1.15rem', display: 'flex', alignItems: 'center', gap: '0.85rem', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(255,183,77,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Lock size={18} color="#FFB74D" />
                </div>
                <div>
                  <strong style={{ fontSize: '0.88rem', color: '#FFB74D', display: 'block' }}>
                    Sign in to view Patient History
                  </strong>
                  <span style={{ fontSize: '0.78rem', color: '#90A4AE' }}>
                    Session logs are only available to authenticated caregivers.
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>



      {/* Add / Link Patient Modal */}
      {showInviteModal && (
        <div className="modal-overlay" onClick={() => setShowInviteModal(false)}>
          <div className="card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '440px', width: '100%', background: '#121622', border: '1px solid rgba(100, 181, 246, 0.4)' }}>
            <h3 style={{ fontSize: '1.25rem', color: '#FFF', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <UserPlus size={20} color="#64B5F6" /> Add &amp; Link Patient
            </h3>
            <p style={{ color: '#B0BEC5', fontSize: '0.88rem', marginBottom: '1rem' }}>
              Enter patient details to link them for real-time care updates.
            </p>

            <form onSubmit={handleAddPatientSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', color: '#B0BEC5', marginBottom: '0.25rem' }}>
                  Patient Name
                </label>
                <input
                  className="giant-input"
                  type="text"
                  required
                  placeholder="e.g. Alex"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  style={{ width: '100%', minHeight: '44px', fontSize: '0.95rem' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', color: '#B0BEC5', marginBottom: '0.25rem' }}>
                  Patient Email / User ID
                </label>
                <input
                  className="giant-input"
                  type="email"
                  required
                  placeholder="patient@recoveryconnect.ai"
                  value={patientEmail}
                  onChange={(e) => setPatientEmail(e.target.value)}
                  style={{ width: '100%', minHeight: '44px', fontSize: '0.95rem' }}
                />
              </div>

              <button type="submit" className="giant-btn primary-cg" style={{ minHeight: '46px', fontSize: '0.95rem', borderRadius: '12px' }}>
                <Mail size={16} />
                <span>Link Patient &amp; Copy Invite</span>
              </button>

              <button
                type="button"
                onClick={() => setShowInviteModal(false)}
                style={{ background: 'transparent', border: 'none', color: '#B0BEC5', fontSize: '0.85rem', cursor: 'pointer', textAlign: 'center' }}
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
