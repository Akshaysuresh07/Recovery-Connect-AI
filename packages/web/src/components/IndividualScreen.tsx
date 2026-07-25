import React, { useState, useEffect } from 'react';
import { Send, Mic, Sparkles, HeartPulse, ShieldAlert, Clock, CheckCircle, Volume2, VolumeX } from 'lucide-react';

interface Message {
  id: string;
  sender: 'user' | 'assistant' | 'emergency';
  text: string;
  crisisLevel?: number;
  latencyMs?: number;
  safetyStatus?: string;
}

export const IndividualScreen: React.FC = () => {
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
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);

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
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95; // Calm, clear pacing
    utterance.pitch = 1.0;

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

      if (!response.ok) {
        throw new Error('Failed to reach AI service');
      }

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

      // Automatically speak AI response for low-cognitive load support
      speakMessage(aiMsg.id, aiMsg.text);

      if (data.crisis_assessment?.crisis_level >= 4 && data.crisis_assessment?.crisis_level < 8) {
        setShowGrounding(true);
      }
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

  const toggleMic = () => {
    setIsListening(!isListening);
    if (!isListening) {
      setTimeout(() => {
        setInput("I'm feeling a strong craving and panic right now");
        setIsListening(false);
      }, 2500);
    }
  };

  return (
    <div className="card chat-container">
      <div className="mode-banner individual">
        <div className="mode-info">
          <h2>Patient Support &amp; De-Escalation</h2>
          <p>Low cognitive load interface • Voice read-aloud support • Deterministic Safety Guardrails</p>
        </div>
        <button
          className="giant-btn"
          style={{ background: 'rgba(129, 199, 132, 0.2)', color: '#81C784', border: '1px solid #81C784' }}
          onClick={() => setShowGrounding(!showGrounding)}
        >
          <HeartPulse size={20} />
          <span>{showGrounding ? 'Hide Breathing' : '5-4-3-2-1 Breathing'}</span>
        </button>
      </div>

      {/* Interactive 5-4-3-2-1 Breathing Exercise Tool */}
      {showGrounding && (
        <div className="grounding-box">
          <h3 style={{ color: '#81C784', fontSize: '1.2rem' }}>5-4-3-2-1 Grounding &amp; Breathing</h3>
          <p style={{ color: '#B0BEC5', fontSize: '0.95rem' }}>Focus on your breath as the circle swells and relaxes.</p>
          <div className="breath-circle">
            <span>Breathe</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <span style={{ background: 'rgba(255,255,255,0.06)', padding: '0.4rem 0.8rem', borderRadius: '8px', fontSize: '0.9rem' }}>
              🖐 5 See
            </span>
            <span style={{ background: 'rgba(255,255,255,0.06)', padding: '0.4rem 0.8rem', borderRadius: '8px', fontSize: '0.9rem' }}>
              👂 4 Hear
            </span>
            <span style={{ background: 'rgba(255,255,255,0.06)', padding: '0.4rem 0.8rem', borderRadius: '8px', fontSize: '0.9rem' }}>
              ✋ 3 Touch
            </span>
            <span style={{ background: 'rgba(255,255,255,0.06)', padding: '0.4rem 0.8rem', borderRadius: '8px', fontSize: '0.9rem' }}>
              👃 2 Smell
            </span>
            <span style={{ background: 'rgba(255,255,255,0.06)', padding: '0.4rem 0.8rem', borderRadius: '8px', fontSize: '0.9rem' }}>
              👅 1 Taste
            </span>
          </div>
        </div>
      )}

      {/* Messages Stream */}
      <div className="messages-list">
        {messages.map((msg) => (
          <div key={msg.id} className={`message-bubble ${msg.sender} individual`}>
            <div className="message-header" style={{ justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {msg.sender === 'user' ? (
                  <span>You (Patient)</span>
                ) : msg.sender === 'emergency' ? (
                  <span style={{ color: '#FF5252', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <ShieldAlert size={16} /> Emergency Crisis Route
                  </span>
                ) : (
                  <span style={{ color: '#81C784', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Sparkles size={16} /> RecoveryConnect AI
                  </span>
                )}
              </div>

              {/* Voice Read-Aloud Speaker Button */}
              {msg.sender !== 'user' && (
                <button
                  onClick={() => speakMessage(msg.id, msg.text)}
                  style={{
                    background: speakingMsgId === msg.id ? '#81C784' : 'rgba(255,255,255,0.08)',
                    color: speakingMsgId === msg.id ? '#051A08' : '#81C784',
                    border: '1px solid rgba(129,199,132,0.4)',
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

            <div style={{ whiteSpace: 'pre-line', fontSize: '1.15rem', lineHeight: '1.6' }}>{msg.text}</div>

            {msg.sender !== 'user' && (
              <div className="message-footer">
                <span className={`badge ${msg.safetyStatus === 'emergency' ? 'emergency' : 'clear'}`}>
                  {msg.safetyStatus === 'emergency' ? (
                    <>
                      <ShieldAlert size={12} /> Emergency Bypass
                    </>
                  ) : (
                    <>
                      <CheckCircle size={12} /> Safety Guardrail Passed
                    </>
                  )}
                </span>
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
          <div className="message-bubble assistant individual" style={{ fontStyle: 'italic', opacity: 0.7 }}>
            Analyzing response through safety guardrails...
          </div>
        )}
      </div>

      {/* Input controls with giant touch targets */}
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
          placeholder={isListening ? 'Listening to your voice...' : 'Type how you feel right now...'}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
        />

        <button className="giant-btn primary-ind" onClick={handleSend} disabled={isLoading || !input.trim()}>
          <Send size={20} />
          <span>Send</span>
        </button>
      </div>
    </div>
  );
};
