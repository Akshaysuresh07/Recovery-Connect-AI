import React, { useState } from 'react';
import {
  BookOpen, Brain, Pill, MapPin, Search, ExternalLink,
  ChevronRight, Shield, AlertTriangle, HeartPulse, Sparkles,
  Syringe, Phone, Clock
} from 'lucide-react';

// ---- Psychoeducational Micro-Articles ----
const ARTICLES = [
  {
    id: 'triggers',
    category: 'Trigger Management',
    icon: <AlertTriangle size={22} color="#FFB74D" />,
    color: '#FFB74D',
    title: 'Understanding & Managing Your Triggers',
    readTime: '3 min',
    summary:
      'Triggers are environmental cues, emotional states, or social situations that activate cravings. Learning to identify and pre-plan responses to your personal triggers is the foundation of relapse prevention.',
    keyPoints: [
      'Map your top 5 triggers (people, places, emotions, times of day)',
      'Create "if-then" response plans before cravings hit',
      'Use the H.A.L.T. check: Am I Hungry, Angry, Lonely, or Tired?',
      'Practice "surfing the urge" — observe the craving without acting on it',
      'Remove or reduce access to trigger environments when possible',
    ],
    source: 'SAMHSA TIP 35: Enhancing Motivation for Change',
  },
  {
    id: 'neurobiology',
    category: 'Neurobiology of Cravings',
    icon: <Brain size={22} color="#CE93D8" />,
    color: '#CE93D8',
    title: 'Why Cravings Feel So Powerful: The Brain Science',
    readTime: '4 min',
    summary:
      'Substance use disorders physically rewire the brain\'s reward circuitry. Cravings are not a sign of weakness — they are a neurological response to a hijacked dopamine system that can be retrained over time.',
    keyPoints: [
      'The prefrontal cortex (decision-making) is weakened; the amygdala (fight-or-flight) is overactive',
      'Dopamine surges from substances are 2-10x higher than natural rewards',
      'Neuroplasticity means the brain CAN recover with sustained abstinence',
      'Acute cravings typically peak at 15-20 minutes, then begin to subside',
      'Physical exercise triggers natural dopamine and endorphin release',
    ],
    source: 'NIDA: Drugs, Brains, and Behavior: The Science of Addiction',
  },
  {
    id: 'harm-reduction',
    category: 'Harm Reduction',
    icon: <Shield size={22} color="#81C784" />,
    color: '#81C784',
    title: 'Harm Reduction: Practical Safety Strategies',
    readTime: '3 min',
    summary:
      'Harm reduction meets people where they are without judgment. These evidence-based strategies reduce the risk of overdose, disease transmission, and other immediate dangers while supporting recovery goals.',
    keyPoints: [
      'Never use alone — have someone present who can call 911',
      'Start with a smaller dose after any period of reduced use (tolerance drops rapidly)',
      'Carry Naloxone (Narcan) and ensure people around you know how to use it',
      'Test substances with fentanyl test strips when available',
      'Keep hydrated, avoid mixing substances, and maintain nutrition',
    ],
    source: 'National Harm Reduction Coalition',
  },
  {
    id: 'caregiver-burnout',
    category: 'Caregiver Wellness',
    icon: <HeartPulse size={22} color="#64B5F6" />,
    color: '#64B5F6',
    title: 'Preventing Caregiver Burnout & Compassion Fatigue',
    readTime: '3 min',
    summary:
      'Supporting someone through recovery is emotionally demanding. Caregivers are at high risk for burnout, anxiety, and secondary trauma. Protecting your own wellbeing is not selfish — it is essential for sustained support.',
    keyPoints: [
      'Set clear boundaries: you cannot control someone else\'s recovery',
      'Attend Al-Anon, Nar-Anon, or CRAFT-based family support groups',
      'Schedule non-negotiable self-care time (sleep, exercise, social)',
      'Recognize compassion fatigue signs: irritability, numbness, withdrawal',
      'Seek your own therapist — your emotions deserve professional space too',
    ],
    source: 'SAMHSA: Behavioral Health and Family Support',
  },
  {
    id: 'overdose-response',
    category: 'Overdose Response',
    icon: <Syringe size={22} color="#FF5252" />,
    color: '#FF5252',
    title: 'How to Recognize & Respond to an Overdose',
    readTime: '2 min',
    summary:
      'Knowing how to respond in the first 3-5 minutes of an overdose can save a life. Time is critical — do not wait to see if the person "comes around." Act immediately.',
    keyPoints: [
      'Signs: slow/no breathing, blue lips/fingertips, pinpoint pupils, unresponsive',
      'Call 911 immediately — Good Samaritan laws protect you in most states',
      'Administer Naloxone (Narcan) nasal spray if available',
      'Place person in recovery position (on their side) to prevent choking',
      'Perform rescue breathing: 1 breath every 5 seconds until help arrives',
    ],
    source: 'CDC: Preventing Opioid Overdose',
  },
];

export const ResourcesScreen: React.FC = () => {
  const [expandedArticle, setExpandedArticle] = useState<string | null>(null);
  const [treatmentZip, setTreatmentZip] = useState('');
  const [activeTab, setActiveTab] = useState<'learn' | 'naloxone' | 'treatment'>('learn');

  const toggleArticle = (id: string) => {
    setExpandedArticle(expandedArticle === id ? null : id);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Section Banner */}
      <div className="mode-banner" style={{
        background: 'linear-gradient(135deg, rgba(206, 147, 216, 0.25), rgba(20, 20, 32, 0.8))',
        borderLeft: '5px solid #CE93D8',
      }}>
        <div className="mode-info">
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <BookOpen size={24} color="#CE93D8" /> Educational Resources & Safety Tools
          </h2>
          <p>AI-summarized micro-articles, Naloxone locator, and accredited treatment finder</p>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="resource-tabs">
        <button
          className={`resource-tab ${activeTab === 'learn' ? 'active' : ''}`}
          onClick={() => setActiveTab('learn')}
        >
          <Sparkles size={18} /> Psychoeducational Library
        </button>
        <button
          className={`resource-tab ${activeTab === 'naloxone' ? 'active' : ''}`}
          onClick={() => setActiveTab('naloxone')}
        >
          <Pill size={18} /> Naloxone / Narcan Locator
        </button>
        <button
          className={`resource-tab ${activeTab === 'treatment' ? 'active' : ''}`}
          onClick={() => setActiveTab('treatment')}
        >
          <Search size={18} /> Find Treatment
        </button>
      </div>

      {/* ======== TAB 1: Psychoeducational Library ======== */}
      {activeTab === 'learn' && (
        <div className="articles-grid">
          {ARTICLES.map((article) => (
            <div
              key={article.id}
              className={`article-card ${expandedArticle === article.id ? 'expanded' : ''}`}
              style={{ '--accent': article.color } as React.CSSProperties}
            >
              <button className="article-header" onClick={() => toggleArticle(article.id)}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div className="article-icon">{article.icon}</div>
                  <div>
                    <span className="article-category" style={{ color: article.color }}>{article.category}</span>
                    <h3 className="article-title">{article.title}</h3>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <span className="read-time"><Clock size={14} /> {article.readTime}</span>
                  <ChevronRight
                    size={20}
                    style={{
                      transition: 'transform 0.3s',
                      transform: expandedArticle === article.id ? 'rotate(90deg)' : 'rotate(0)',
                    }}
                  />
                </div>
              </button>

              {expandedArticle === article.id && (
                <div className="article-body">
                  <p className="article-summary">{article.summary}</p>
                  <div className="article-points">
                    <h4>Key Takeaways:</h4>
                    <ul>
                      {article.keyPoints.map((point, i) => (
                        <li key={i}>{point}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="article-source">
                    Source: {article.source}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* ======== TAB 2: Naloxone / Narcan Locator ======== */}
      {activeTab === 'naloxone' && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ background: 'rgba(255, 82, 82, 0.15)', padding: '0.75rem', borderRadius: '14px' }}>
              <Pill size={28} color="#FF5252" />
            </div>
            <div>
              <h3 style={{ fontSize: '1.3rem' }}>Find Naloxone (Narcan) Near You</h3>
              <p style={{ color: '#B0BEC5', fontSize: '0.95rem' }}>
                Naloxone is a life-saving medication that can reverse an opioid overdose in minutes. It is available over-the-counter at most pharmacies.
              </p>
            </div>
          </div>

          <div className="naloxone-grid">
            <a
              href="https://www.narcan.com/patients/find-narcan"
              target="_blank"
              rel="noopener noreferrer"
              className="naloxone-card"
            >
              <MapPin size={24} color="#FF5252" />
              <div>
                <strong>NARCAN Official Pharmacy Locator</strong>
                <span>Find pharmacies carrying Narcan nasal spray near your location</span>
              </div>
              <ExternalLink size={18} />
            </a>

            <a
              href="https://nextdistro.org/naloxone"
              target="_blank"
              rel="noopener noreferrer"
              className="naloxone-card"
            >
              <MapPin size={24} color="#81C784" />
              <div>
                <strong>NEXT Distro — Free Naloxone by Mail</strong>
                <span>Request free Naloxone kits shipped discreetly to your door</span>
              </div>
              <ExternalLink size={18} />
            </a>

            <a
              href="tel:18006624357"
              className="naloxone-card"
            >
              <Phone size={24} color="#64B5F6" />
              <div>
                <strong>SAMHSA Helpline: 1-800-662-4357</strong>
                <span>24/7 referral & information service for substance use</span>
              </div>
              <ChevronRight size={18} />
            </a>
          </div>

          <div style={{
            background: 'rgba(255, 82, 82, 0.08)',
            border: '1px solid rgba(255, 82, 82, 0.3)',
            borderRadius: '14px',
            padding: '1.25rem',
          }}>
            <h4 style={{ color: '#FF5252', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <AlertTriangle size={18} /> Overdose Signs — Act Immediately
            </h4>
            <ul style={{ paddingLeft: '1.25rem', lineHeight: '1.8', color: '#F5F5F5', fontSize: '1rem' }}>
              <li>Slow, shallow, or stopped breathing</li>
              <li>Blue or gray lips, fingertips, or skin</li>
              <li>Pinpoint pupils, limp body, gurgling sounds</li>
              <li>Unresponsive to voice or sternal rub</li>
            </ul>
            <p style={{ color: '#FFB74D', fontWeight: 600, marginTop: '0.75rem' }}>
              Call 911 first, then administer Naloxone. Stay with the person until help arrives.
            </p>
          </div>
        </div>
      )}

      {/* ======== TAB 3: Find Treatment (SAMHSA Integration) ======== */}
      {activeTab === 'treatment' && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ background: 'rgba(100, 181, 246, 0.15)', padding: '0.75rem', borderRadius: '14px' }}>
              <Search size={28} color="#64B5F6" />
            </div>
            <div>
              <h3 style={{ fontSize: '1.3rem' }}>Find Accredited Treatment Near You</h3>
              <p style={{ color: '#B0BEC5', fontSize: '0.95rem' }}>
                Search SAMHSA's FindTreatment.gov directory for outpatient clinics, harm reduction centers, peer support meetings, and accredited treatment facilities.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <input
              className="giant-input"
              type="text"
              placeholder="Enter ZIP code or city name..."
              value={treatmentZip}
              onChange={(e) => setTreatmentZip(e.target.value)}
              style={{ flex: 1 }}
            />
            <a
              href={`https://findtreatment.gov/results?zip=${treatmentZip || '10001'}&distance=25`}
              target="_blank"
              rel="noopener noreferrer"
              className="giant-btn primary-cg"
              style={{ textDecoration: 'none' }}
            >
              <Search size={20} />
              <span>Search</span>
            </a>
          </div>

          <div className="treatment-categories">
            <a href="https://findtreatment.gov/results?type=SA&zip=10001" target="_blank" rel="noopener noreferrer" className="treatment-tag">
              <Shield size={16} /> Substance Abuse Treatment
            </a>
            <a href="https://findtreatment.gov/results?type=MH&zip=10001" target="_blank" rel="noopener noreferrer" className="treatment-tag">
              <Brain size={16} /> Mental Health Services
            </a>
            <a href="https://www.na.org/meetingsearch/" target="_blank" rel="noopener noreferrer" className="treatment-tag">
              <HeartPulse size={16} /> NA Meetings Nearby
            </a>
            <a href="https://al-anon.org/al-anon-meetings/find-an-al-anon-meeting/" target="_blank" rel="noopener noreferrer" className="treatment-tag">
              <HeartPulse size={16} /> Al-Anon Family Groups
            </a>
          </div>

          <div style={{
            background: 'rgba(100, 181, 246, 0.08)',
            border: '1px solid rgba(100, 181, 246, 0.3)',
            borderRadius: '14px',
            padding: '1.25rem',
            fontSize: '0.95rem',
            color: '#B0BEC5',
          }}>
            <p>
              <strong style={{ color: '#64B5F6' }}>Privacy Notice:</strong>{' '}
              Treatment searches open SAMHSA's official FindTreatment.gov in a new tab.
              No search data is transmitted through RecoveryConnect AI servers.
              All queries go directly to the federal SAMHSA service.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
