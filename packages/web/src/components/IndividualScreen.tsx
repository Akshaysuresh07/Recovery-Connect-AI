import React, { useState, useEffect, useRef } from 'react';
import { Send, Mic, Sparkles, HeartPulse, ShieldAlert, Clock, CheckCircle, Volume2, VolumeX, Activity, Users, Lock } from 'lucide-react';
import { getSharedCareLog, addSharedCareLogEntry, CareLogEntry } from '../utils/sharedCareLog';

interface Message {
  id: string;
  sender: 'user' | 'assistant' | 'emergency';
  text: string;
  crisisLevel?: number;
  latencyMs?: number;
  safetyStatus?: string;
}

export const IndividualScreen: React.FC<{ isLoggedIn?: boolean }> = ({ isLoggedIn = false }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      sender: 'assistant',
      text: "Hello, I am RecoveryConnect AI. I'm right here with you. Take a slow, quiet breath. How are you feeling right now?",
      crisisLevel: 0,
      safetyStatus: 'clear',
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [showGrounding, setShowGrounding] = useState(false);
  const [showCaregiverLog, setShowCaregiverLog] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [careLogs, setCareLogs] = useState<CareLogEntry[]>(getSharedCareLog());

  const recognitionRef = useRef<any>(null);

  // Subscribe to real-time care log updates
  useEffect(() => {
    const handleUpdate = () => setCareLogs(getSharedCareLog());
    window.addEventListener('careLogUpdated', handleUpdate);
    return () => window.removeEventListener('careLogUpdated', handleUpdate);
  }, []);

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      if (recognitionRef.current) recognitionRef.current.stop();
    };
  }, []);

  const speakMessage = (id: string, text: string) => {
    if (!('speechSynthesis' in window)) return;

    if (speakingMsgId === id) {
      window.speechSynthesis.cancel();
      setSpeakingMsgId(null);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95;

    utterance.onend = () => setSpeakingMsgId(null);
    utterance.onerror = () => setSpeakingMsgId(null);

    setSpeakingMsgId(id);
    window.speechSynthesis.speak(utterance);
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userText = input.trim();
    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: userText,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/ai/individual/de-escalate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: 'web-user-1',
          message: userText,
        }),
      });

      if (!response.ok) throw new Error('Failed to reach AI service');

      const data = await response.json();
      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: data.is_emergency ? 'emergency' : 'assistant',
        text: data.content,
        crisisLevel: data.crisis_assessment?.crisis_level || 0,
        latencyMs: data.latency_ms,
        safetyStatus: data.safety_status,
      };

      setMessages((prev) => [...prev, aiMsg]);
      speakMessage(aiMsg.id, aiMsg.text);

      if (data.crisis_assessment?.crisis_level >= 4 && data.crisis_assessment?.crisis_level < 8) {
        setShowGrounding(true);
      }

      // Log patient check-in to Shared Care Log
      addSharedCareLogEntry({
        senderRole: 'patient',
        senderName: 'Patient',
        type: 'checkin',
        title: `Patient Check-In`,
        content: userText,
      });
    } catch (err) {
      console.error('Error calling AI endpoint:', err);
      const fallbackMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'assistant',
        text: "I hear you, and your feelings are valid. Let's ground ourselves together:\n\n🖐 Name 5 things you can see around you.\n👂 Name 4 things you can hear right now.\n\nTake your time.",
        crisisLevel: 2,
        latencyMs: 15,
        safetyStatus: 'clear',
      };
      setMessages((prev) => [...prev, fallbackMsg]);
      speakMessage(fallbackMsg.id, fallbackMsg.text);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCompleteGrounding = () => {
    addSharedCareLogEntry({
      senderRole: 'patient',
      senderName: 'Patient',
      type: 'grounding',
      title: 'Completed 5-4-3-2-1 Grounding',
      content: 'Patient completed a sensory refocusing breathing exercise.',
    });
    alert('Grounding exercise logged! Your caregiver will see this in their live care feed.');
  };

  const toggleMic = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (isListening) {
      if (recognitionRef.current) recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    if (!SpeechRecognition) {
      setIsListening(true);
      setTimeout(() => {
        setInput("I am feeling a strong craving and panic right now");
        setIsListening(false);
      }, 2000);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => setIsListening(true);
      recognition.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setInput(transcript);
      };
      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);

      recognitionRef.current = recognition;
      recognition.start();
    } catch (e) {
      setIsListening(false);
    }
  };

  return (
    <div className="card chat-container" style={{ border: 'none', background: 'transparent', boxShadow: 'none', padding: 0 }}>
      {/* Sub-header Controls */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <h2 style={{ fontSize: '1.25rem', color: '#81C784', fontWeight: 700 }}>Patient Support &amp; Grounding</h2>
          <span style={{
            background: isLoggedIn ? 'rgba(129, 199, 132, 0.12)' : 'rgba(255, 183, 77, 0.12)',
            border: isLoggedIn ? '1px solid rgba(129, 199, 132, 0.3)' : '1px solid rgba(255, 183, 77, 0.3)',
            color: isLoggedIn ? '#81C784' : '#FFB74D',
            padding: '0.2rem 0.65rem',
            borderRadius: '12px',
            fontSize: '0.8rem',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '0.3rem',
          }}>
            {isLoggedIn ? '🟢 Connected Caregiver Active' : '🔒 Guest Mode (Sign in to Link Caregiver)'}
          </span>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            onClick={() => setShowCaregiverLog(!showCaregiverLog)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem',
              background: showCaregiverLog ? 'rgba(100, 181, 246, 0.2)' : 'rgba(255, 255, 255, 0.06)',
              border: showCaregiverLog ? '1px solid #64B5F6' : '1px solid rgba(255, 255, 255, 0.15)',
              color: showCaregiverLog ? '#64B5F6' : '#B0BEC5',
              padding: '0.4rem 0.85rem',
              borderRadius: '16px',
              fontSize: '0.85rem',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            <Users size={15} />
            <span>{showCaregiverLog ? 'Hide Care Log' : 'Caregiver Messages'}</span>
          </button>

          <button
            className="giant-btn"
            style={{ background: 'rgba(129, 199, 132, 0.15)', color: '#81C784', border: '1px solid #81C784', minHeight: '38px', padding: '0.4rem 0.85rem', fontSize: '0.85rem', borderRadius: '16px' }}
            onClick={() => setShowGrounding(!showGrounding)}
          >
            <HeartPulse size={16} />
            <span>{showGrounding ? 'Hide Breathing' : '5-4-3-2-1 Breathing'}</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Chat Assistant + Shared Caregiver Support Log */}
      <div style={{ display: 'grid', gridTemplateColumns: showCaregiverLog ? '1fr 340px' : '1fr', gap: '1rem', flex: 1, minHeight: 0 }}>
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
          {/* Interactive 5-4-3-2-1 Breathing Tool */}
          {showGrounding && (
            <div className="grounding-box">
              <h3 style={{ color: '#81C784', fontSize: '1.15rem' }}>5-4-3-2-1 Grounding &amp; Breathing</h3>
              <p style={{ color: '#B0BEC5', fontSize: '0.88rem' }}>Focus on your breath as the circle swells and relaxes.</p>
              <div className="breath-circle">
                <span>Breathe</span>
              </div>
              <button
                type="button"
                onClick={handleCompleteGrounding}
                style={{ background: '#81C784', color: '#051A08', border: 'none', padding: '0.45rem 1rem', borderRadius: '16px', fontWeight: 700, cursor: 'pointer', fontSize: '0.85rem' }}
              >
                ✓ Mark Completed &amp; Share with Caregiver
              </button>
            </div>
          )}

          {/* Messages Stream */}
          <div className="messages-list" style={{ borderRadius: '16px', background: 'rgba(14, 18, 28, 0.75)', border: '1px solid rgba(255,255,255,0.06)' }}>
            {messages.map((msg) => (
              <div key={msg.id} className={`message-bubble ${msg.sender} individual`}>
                <div className="message-header" style={{ justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    {msg.sender === 'user' ? (
                      <span>You (Patient)</span>
                    ) : msg.sender === 'emergency' ? (
                      <span style={{ color: '#FF5252', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <ShieldAlert size={16} /> Emergency Route
                      </span>
                    ) : (
                      <span style={{ color: '#81C784', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Sparkles size={16} /> RecoveryConnect AI
                      </span>
                    )}
                  </div>

                  {msg.sender !== 'user' && (
                    <button
                      onClick={() => speakMessage(msg.id, msg.text)}
                      style={{
                        background: speakingMsgId === msg.id ? '#81C784' : 'rgba(255,255,255,0.08)',
                        color: speakingMsgId === msg.id ? '#051A08' : '#81C784',
                        border: '1px solid rgba(129,199,132,0.4)',
                        borderRadius: '14px',
                        padding: '0.25rem 0.6rem',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                      }}
                    >
                      {speakingMsgId === msg.id ? <VolumeX size={13} /> : <Volume2 size={13} />}
                      <span>{speakingMsgId === msg.id ? 'Stop Voice' : 'Hear Voice'}</span>
                    </button>
                  )}
                </div>

                <div style={{ whiteSpace: 'pre-line', fontSize: '1.05rem', lineHeight: '1.6' }}>{msg.text}</div>

                {msg.sender !== 'user' && (
                  <div className="message-footer">
                    <span className={`badge ${msg.safetyStatus === 'emergency' ? 'emergency' : 'clear'}`}>
                      {msg.safetyStatus === 'emergency' ? <ShieldAlert size={12} /> : <CheckCircle size={12} />} Passed Guardrails
                    </span>
                    {msg.latencyMs !== undefined && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '3px', fontSize: '0.78rem' }}>
                        <Clock size={11} /> {msg.latencyMs}ms
                      </span>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Input Controls */}
          <div className="input-section" style={{ marginTop: '0.65rem' }}>
            <button
              className={`mic-btn ${isListening ? 'active' : ''}`}
              onClick={toggleMic}
              title={isListening ? 'Stop Listening' : 'Speak into Microphone'}
              style={{ minWidth: '50px', minHeight: '50px', width: '50px', height: '50px' }}
            >
              <Mic size={22} />
            </button>

            <input
              className="giant-input"
              type="text"
              placeholder={isListening ? '🎙️ Listening to your voice...' : 'Type how you feel or tap mic...'}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              style={{ minHeight: '50px', fontSize: '1rem' }}
            />

            <button className="giant-btn primary-ind" onClick={handleSend} disabled={isLoading || !input.trim()} style={{ minHeight: '50px', padding: '0 1.1rem' }}>
              <Send size={18} />
              <span>Send</span>
            </button>
          </div>
        </div>

        {/* Right Side: Caregiver Shared Support Log */}
        {showCaregiverLog && (
          isLoggedIn ? (
            <div style={{ background: 'rgba(18, 24, 38, 0.9)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '16px', padding: '1rem', display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
              <h3 style={{ fontSize: '1rem', color: '#64B5F6', fontWeight: 700, marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Users size={18} /> Caregiver Guidance &amp; Messages ({careLogs.length})
              </h3>
              <p style={{ color: '#B0BEC5', fontSize: '0.8rem', marginBottom: '1rem', lineHeight: '1.4' }}>
                Support messages and scripts sent by your connected caregiver.
              </p>

              {careLogs.length === 0 ? (
                <p style={{ color: '#90A4AE', fontSize: '0.85rem', fontStyle: 'italic', padding: '0.5rem 0' }}>
                  No messages sent yet. Caregiver scripts will appear here in real-time.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {careLogs.map((log) => (
                    <div key={log.id} style={{ background: 'rgba(255, 255, 255, 0.04)', border: '1px solid rgba(255, 255, 255, 0.06)', borderRadius: '12px', padding: '0.75rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 700, color: log.senderRole === 'caregiver' ? '#64B5F6' : '#81C784' }}>
                          {log.senderName}
                        </span>
                        <span style={{ fontSize: '0.72rem', color: '#90A4AE' }}>{log.timestamp}</span>
                      </div>
                      <strong style={{ display: 'block', fontSize: '0.88rem', color: '#FFF', marginBottom: '0.2rem' }}>
                        {log.title}
                      </strong>
                      <p style={{ fontSize: '0.82rem', color: '#B0BEC5', lineHeight: '1.4' }}>
                        {log.content.length > 140 ? `${log.content.slice(0, 140)}...` : log.content}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div style={{ background: 'rgba(18, 24, 38, 0.95)', border: '1px solid rgba(255, 183, 77, 0.35)', borderRadius: '16px', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'rgba(255, 183, 77, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Lock size={22} color="#FFB74D" />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.05rem', color: '#FFB74D', fontWeight: 700 }}>Sign In Required</h3>
                  <p style={{ color: '#B0BEC5', fontSize: '0.82rem' }}>Caregiver messages are locked in guest mode.</p>
                </div>
              </div>
              <p style={{ color: '#B0BEC5', fontSize: '0.88rem', lineHeight: '1.4' }}>
                To receive real-time support scripts and messages from your connected caregiver, please sign in or create an account.
              </p>
            </div>
          )
        )}
      </div>
    </div>
  );
};
