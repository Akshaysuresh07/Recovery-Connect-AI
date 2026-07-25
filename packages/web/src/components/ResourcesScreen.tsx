import React, { useState } from 'react';
import {
  BookOpen, Brain, Pill, MapPin, Search, ExternalLink,
  ChevronRight, Shield, AlertTriangle, HeartPulse, Sparkles,
  Syringe, Phone, Clock, Filter
} from 'lucide-react';

const ARTICLES = [
  {
    id: 'triggers',
    category: 'Trigger Management',
    icon: <AlertTriangle size={22} color="#FFB74D" />,
    color: '#FFB74D',
    title: 'Understanding & Managing Cravings',
    readTime: '3 min',
    summary:
      'Triggers are environmental cues, emotional states, or social situations that activate cravings. Pre-planning responses to your personal triggers is the foundation of relapse prevention.',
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
    category: 'Brain Science',
    icon: <Brain size={22} color="#CE93D8" />,
    color: '#CE93D8',
    title: 'Why Cravings Feel So Powerful',
    readTime: '4 min',
    summary:
      'Substance use physically rewires the brain\'s reward circuitry. Cravings are not a sign of weakness — they are a neurological response that can be retrained over time.',
    keyPoints: [
      'The prefrontal cortex is weakened; the amygdala (fight-or-flight) is overactive',
      'Dopamine surges from substances are 2-10x higher than natural rewards',
      'Neuroplasticity means the brain CAN recover with sustained abstinence',
      'Acute cravings typically peak at 15-20 minutes, then begin to subside',
      'Physical exercise triggers natural dopamine and endorphin release',
    ],
    source: 'NIDA: The Science of Addiction',
  },
  {
    id: 'harm-reduction',
    category: 'Harm Reduction',
    icon: <Shield size={22} color="#81C784" />,
    color: '#81C784',
    title: 'Harm Reduction & Overdose Prevention',
    readTime: '3 min',
    summary:
      'Harm reduction meets people where they are without judgment. These evidence-based strategies reduce overdose risk and immediate dangers while supporting recovery goals.',
    keyPoints: [
      'Never use alone — have someone present who can call 911',
      'Start with a smaller dose after any period of reduced use',
      'Carry Naloxone (Narcan) and ensure people around you know how to use it',
      'Test substances with fentanyl test strips when available',
      'Keep hydrated and maintain proper nutrition',
    ],
    source: 'National Harm Reduction Coalition',
  },
  {
    id: 'caregiver-burnout',
    category: 'Caregiver Wellness',
    icon: <HeartPulse size={22} color="#64B5F6" />,
    color: '#64B5F6',
    title: 'Preventing Caregiver Burnout',
    readTime: '3 min',
    summary:
      'Supporting someone through recovery is emotionally demanding. Protecting your own wellbeing is essential for sustained support.',
    keyPoints: [
      'Set clear boundaries: you cannot control someone else\'s recovery',
      'Attend Al-Anon, Nar-Anon, or CRAFT-based family support groups',
      'Schedule non-negotiable self-care time (sleep, exercise, social)',
      'Recognize compassion fatigue signs: irritability, numbness, withdrawal',
      'Seek your own therapist — your emotions deserve professional space',
    ],
    source: 'SAMHSA: Behavioral Health and Family Support',
  },
  {
    id: 'overdose-response',
    category: 'Overdose Response',
    icon: <Syringe size={22} color="#FF5252" />,
    color: '#FF5252',
    title: 'Recognizing & Responding to Overdose',
    readTime: '2 min',
    summary:
      'Knowing how to respond in the first 3-5 minutes of an overdose can save a life. Time is critical — act immediately.',
    keyPoints: [
      'Signs: slow/no breathing, blue lips/fingertips, pinpoint pupils, unresponsive',
      'Call 911 immediately — Good Samaritan laws protect you',
      'Administer Naloxone (Narcan) nasal spray if available',
      'Place person in recovery position (on their side) to prevent choking',
      'Perform rescue breathing: 1 breath every 5 seconds until help arrives',
    ],
    source: 'CDC: Preventing Opioid Overdose',
  },
];

export const ResourcesScreen: React.FC = () => {
  const [expandedArticle, setExpandedArticle] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [treatmentZip, setTreatmentZip] = useState('');
  const [activeTab, setActiveTab] = useState<'learn' | 'naloxone' | 'treatment'>('learn');

  const categories = ['All', 'Trigger Management', 'Brain Science', 'Harm Reduction', 'Caregiver Wellness', 'Overdose Response'];

  const filteredArticles = selectedCategory === 'All'
    ? ARTICLES
    : ARTICLES.filter((a) => a.category === selectedCategory);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Sub-navigation Tabs */}
      <div className="resource-tabs" style={{ background: 'rgba(18, 24, 38, 0.8)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '16px', padding: '6px' }}>
        <button
          className={`resource-tab ${activeTab === 'learn' ? 'active' : ''}`}
          onClick={() => setActiveTab('learn')}
          style={{ borderRadius: '12px' }}
        >
          <Sparkles size={16} /> Psychoeducational Library
        </button>
        <button
          className={`resource-tab ${activeTab === 'naloxone' ? 'active' : ''}`}
          onClick={() => setActiveTab('naloxone')}
          style={{ borderRadius: '12px' }}
        >
          <Pill size={16} /> Naloxone / Narcan Finder
        </button>
        <button
          className={`resource-tab ${activeTab === 'treatment' ? 'active' : ''}`}
          onClick={() => setActiveTab('treatment')}
          style={{ borderRadius: '12px' }}
        >
          <Search size={16} /> Find SAMHSA Treatment
        </button>
      </div>

      {/* ======== TAB 1: Psychoeducational Library ======== */}
      {activeTab === 'learn' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {/* Category Filter Pills */}
          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                style={{
                  padding: '0.35rem 0.85rem',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  borderRadius: '20px',
                  border: selectedCategory === cat ? '1px solid #CE93D8' : '1px solid rgba(255,255,255,0.1)',
                  background: selectedCategory === cat ? 'rgba(206, 147, 216, 0.2)' : 'rgba(255,255,255,0.04)',
                  color: selectedCategory === cat ? '#CE93D8' : '#B0BEC5',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="articles-grid">
            {filteredArticles.map((article) => (
              <div
                key={article.id}
                className={`article-card ${expandedArticle === article.id ? 'expanded' : ''}`}
                style={{ '--accent': article.color } as React.CSSProperties}
              >
                <button
                  className="article-header"
                  onClick={() => setExpandedArticle(expandedArticle === article.id ? null : article.id)}
                >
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
                      size={18}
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
                      <h4 style={{ fontSize: '0.9rem', color: '#B0BEC5', marginBottom: '0.4rem' }}>Key Takeaways:</h4>
                      <ul>
                        {article.keyPoints.map((point, i) => (
                          <li key={i} style={{ fontSize: '0.92rem', marginBottom: '0.3rem' }}>{point}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="article-source" style={{ fontSize: '0.78rem', color: '#90A4AE', marginTop: '0.8rem' }}>
                      Source: {article.source}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ======== TAB 2: Naloxone / Narcan Locator ======== */}
      {activeTab === 'naloxone' && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', background: 'rgba(18, 24, 38, 0.9)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ background: 'rgba(255, 82, 82, 0.15)', padding: '0.65rem', borderRadius: '12px' }}>
              <Pill size={26} color="#FF5252" />
            </div>
            <div>
              <h3 style={{ fontSize: '1.2rem', color: '#FFF' }}>Find Naloxone (Narcan) Near You</h3>
              <p style={{ color: '#B0BEC5', fontSize: '0.88rem' }}>
                Naloxone reverses opioid overdoses in minutes. Available over-the-counter or delivered free to your door.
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
              <MapPin size={22} color="#FF5252" />
              <div>
                <strong>NARCAN Official Pharmacy Locator</strong>
                <span>Find pharmacies carrying Narcan nasal spray near your location</span>
              </div>
              <ExternalLink size={16} />
            </a>

            <a
              href="https://nextdistro.org/naloxone"
              target="_blank"
              rel="noopener noreferrer"
              className="naloxone-card"
            >
              <MapPin size={22} color="#81C784" />
              <div>
                <strong>NEXT Distro — Free Naloxone by Mail</strong>
                <span>Request free Naloxone kits shipped discreetly to your door</span>
              </div>
              <ExternalLink size={16} />
            </a>

            <a href="tel:18006624357" className="naloxone-card">
              <Phone size={22} color="#64B5F6" />
              <div>
                <strong>SAMHSA Helpline: 1-800-662-4357</strong>
                <span>24/7 free, confidential treatment referral helpline</span>
              </div>
              <ChevronRight size={16} />
            </a>
          </div>
        </div>
      )}

      {/* ======== TAB 3: Find SAMHSA Treatment ======== */}
      {activeTab === 'treatment' && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', background: 'rgba(18, 24, 38, 0.9)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ background: 'rgba(100, 181, 246, 0.15)', padding: '0.65rem', borderRadius: '12px' }}>
              <Search size={26} color="#64B5F6" />
            </div>
            <div>
              <h3 style={{ fontSize: '1.2rem', color: '#FFF' }}>Find Accredited Recovery Centers</h3>
              <p style={{ color: '#B0BEC5', fontSize: '0.88rem' }}>
                Search SAMHSA's FindTreatment.gov directory for outpatient clinics, peer groups, and accredited care.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.65rem', alignItems: 'center' }}>
            <input
              className="giant-input"
              type="text"
              placeholder="Enter ZIP code or city..."
              value={treatmentZip}
              onChange={(e) => setTreatmentZip(e.target.value)}
              style={{ flex: 1, minHeight: '46px', fontSize: '0.95rem' }}
            />
            <a
              href={`https://findtreatment.gov/results?zip=${treatmentZip || '10001'}&distance=25`}
              target="_blank"
              rel="noopener noreferrer"
              className="giant-btn primary-cg"
              style={{ textDecoration: 'none', minHeight: '46px', fontSize: '0.95rem', borderRadius: '12px' }}
            >
              <Search size={18} />
              <span>Search Directory</span>
            </a>
          </div>

          <div className="treatment-categories">
            <a href="https://findtreatment.gov/results?type=SA&zip=10001" target="_blank" rel="noopener noreferrer" className="treatment-tag">
              <Shield size={15} /> Substance Abuse Clinics
            </a>
            <a href="https://findtreatment.gov/results?type=MH&zip=10001" target="_blank" rel="noopener noreferrer" className="treatment-tag">
              <Brain size={15} /> Mental Health Centers
            </a>
            <a href="https://www.na.org/meetingsearch/" target="_blank" rel="noopener noreferrer" className="treatment-tag">
              <HeartPulse size={15} /> NA Meetings Nearby
            </a>
            <a href="https://al-anon.org/al-anon-meetings/find-an-al-anon-meeting/" target="_blank" rel="noopener noreferrer" className="treatment-tag">
              <HeartPulse size={15} /> Al-Anon Family Groups
            </a>
          </div>
        </div>
      )}
    </div>
  );
};
