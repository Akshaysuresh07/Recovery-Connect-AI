import React, { useState } from 'react';
import {
  BookOpen, Brain, MapPin, Search, ExternalLink,
  ChevronRight, Shield, AlertTriangle, HeartPulse, Sparkles,
  Phone, Clock, Filter, Activity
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
    source: 'NIMHANS: Addiction Medicine & De-addiction Services',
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
    source: 'NDDTC AIIMS New Delhi: Understanding Addiction',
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
      'Never use alone — have someone present who can call for help',
      'Start with a smaller amount after any period of reduced use',
      'Know your nearest hospital\'s emergency department number',
      'Naloxone (Nalox) is available at AIIMS and government hospitals in India',
      'Stay hydrated and maintain proper nutrition during recovery',
    ],
    source: 'Ministry of Health & Family Welfare, India — Drug De-addiction Programme',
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
      'Seek family counselling from iCall or Vandrevala Foundation',
      'Schedule non-negotiable self-care time (sleep, exercise, social time)',
      'Recognize compassion fatigue signs: irritability, numbness, withdrawal',
      'Seek your own therapist — your emotions deserve professional space',
    ],
    source: 'iCall (TISS): Caregiver Mental Health Resources',
  },
  {
    id: 'overdose-response',
    category: 'Overdose Response',
    icon: <Activity size={22} color="#FF5252" />,
    color: '#FF5252',
    title: 'Recognizing & Responding to Overdose',
    readTime: '2 min',
    summary:
      'Knowing how to respond in the first 3-5 minutes of an overdose can save a life. Time is critical — act immediately.',
    keyPoints: [
      'Signs: slow/no breathing, blue lips/fingertips, pinpoint pupils, unresponsive',
      'Call 112 (Emergency) or 108 (Ambulance) immediately',
      'Naloxone injection is available at AIIMS, NIMHANS, and government hospitals',
      'Place person in recovery position (on their side) to prevent choking',
      'Perform rescue breathing: 1 breath every 5 seconds until help arrives',
    ],
    source: 'AIIMS NDDTC: Opioid Overdose Management Protocol',
  },
];

export const ResourcesScreen: React.FC = () => {
  const [expandedArticle, setExpandedArticle] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [citySearch, setCitySearch] = useState('');
  const [activeTab, setActiveTab] = useState<'learn' | 'crisis' | 'treatment'>('learn');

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
          className={`resource-tab ${activeTab === 'crisis' ? 'active' : ''}`}
          onClick={() => setActiveTab('crisis')}
          style={{ borderRadius: '12px' }}
        >
          <Phone size={16} /> India Crisis Helplines
        </button>
        <button
          className={`resource-tab ${activeTab === 'treatment' ? 'active' : ''}`}
          onClick={() => setActiveTab('treatment')}
          style={{ borderRadius: '12px' }}
        >
          <Search size={16} /> Find De-addiction Centre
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

      {/* ======== TAB 2: India Crisis Helplines ======== */}
      {activeTab === 'crisis' && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', background: 'rgba(18, 24, 38, 0.9)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ background: 'rgba(255, 82, 82, 0.15)', padding: '0.65rem', borderRadius: '12px' }}>
              <Phone size={26} color="#FF5252" />
            </div>
            <div>
              <h3 style={{ fontSize: '1.2rem', color: '#FFF' }}>India Mental Health & Crisis Helplines</h3>
              <p style={{ color: '#B0BEC5', fontSize: '0.88rem' }}>
                Verified national helplines — free, confidential, and available 24/7 across India.
              </p>
            </div>
          </div>

          <div className="naloxone-grid">
            <a
              href="tel:9152987821"
              className="naloxone-card"
            >
              <Phone size={22} color="#FF5252" />
              <div>
                <strong>iCall — 9152987821</strong>
                <span>TISS Mumbai • Mental Health Counselling • Mon–Sat 8am–10pm</span>
              </div>
              <ChevronRight size={16} />
            </a>

            <a
              href="tel:18602662345"
              className="naloxone-card"
            >
              <Phone size={22} color="#81C784" />
              <div>
                <strong>Vandrevala Foundation — 1860-2662-345</strong>
                <span>24/7 • Free & Confidential • Substance use & mental health • All India</span>
              </div>
              <ChevronRight size={16} />
            </a>

            <a href="tel:08046110007" className="naloxone-card">
              <Phone size={22} color="#64B5F6" />
              <div>
                <strong>NIMHANS Helpline — 080-46110007</strong>
                <span>National Institute of Mental Health • Psychiatric Emergencies</span>
              </div>
              <ChevronRight size={16} />
            </a>

            <a href="tel:18001100031" className="naloxone-card">
              <Phone size={22} color="#CE93D8" />
              <div>
                <strong>iDare Toll-Free — 1800-11-0031</strong>
                <span>Ministry of Health & Family Welfare • Substance Use Helpline</span>
              </div>
              <ChevronRight size={16} />
            </a>

            <a href="tel:04424640050" className="naloxone-card">
              <Phone size={22} color="#FFB74D" />
              <div>
                <strong>Snehi India — 044-24640050</strong>
                <span>Emotional support & crisis counselling • Chennai</span>
              </div>
              <ChevronRight size={16} />
            </a>

            <a href="tel:112" className="naloxone-card" style={{ borderColor: 'rgba(255,82,82,0.4)' }}>
              <Phone size={22} color="#FF5252" />
              <div>
                <strong>🚨 National Emergency — 112</strong>
                <span>Police / Ambulance / Fire — India National Emergency Number</span>
              </div>
              <ChevronRight size={16} />
            </a>
          </div>
        </div>
      )}

      {/* ======== TAB 3: Find De-addiction Centre ======== */}
      {activeTab === 'treatment' && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', background: 'rgba(18, 24, 38, 0.9)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ background: 'rgba(100, 181, 246, 0.15)', padding: '0.65rem', borderRadius: '12px' }}>
              <MapPin size={26} color="#64B5F6" />
            </div>
            <div>
              <h3 style={{ fontSize: '1.2rem', color: '#FFF' }}>Find a De-addiction Centre in India</h3>
              <p style={{ color: '#B0BEC5', fontSize: '0.88rem' }}>
                Search government-accredited de-addiction and rehabilitation centres near you.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.65rem', alignItems: 'center' }}>
            <input
              className="giant-input"
              type="text"
              placeholder="Enter your city (e.g. Mumbai, Delhi, Bengaluru)..."
              value={citySearch}
              onChange={(e) => setCitySearch(e.target.value)}
              style={{ flex: 1, minHeight: '46px', fontSize: '0.95rem' }}
            />
            <a
              href={`https://www.google.com/maps/search/de-addiction+centre+near+${encodeURIComponent(citySearch || 'me')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="giant-btn primary-cg"
              style={{ textDecoration: 'none', minHeight: '46px', fontSize: '0.95rem', borderRadius: '12px' }}
            >
              <MapPin size={18} />
              <span>Find Near Me</span>
            </a>
          </div>

          <div className="treatment-categories">
            <a
              href="https://nddtc.aiims.edu"
              target="_blank"
              rel="noopener noreferrer"
              className="treatment-tag"
            >
              <Shield size={15} /> NDDTC AIIMS Delhi
            </a>
            <a
              href="https://nimhans.ac.in/centre-for-addiction-medicine/"
              target="_blank"
              rel="noopener noreferrer"
              className="treatment-tag"
            >
              <Brain size={15} /> NIMHANS Addiction Medicine
            </a>
            <a
              href="https://icallhelpline.org"
              target="_blank"
              rel="noopener noreferrer"
              className="treatment-tag"
            >
              <HeartPulse size={15} /> iCall Therapist Locator
            </a>
            <a
              href="https://www.vandrevalafoundation.com"
              target="_blank"
              rel="noopener noreferrer"
              className="treatment-tag"
            >
              <HeartPulse size={15} /> Vandrevala Foundation
            </a>
            <a
              href="https://www.google.com/maps/search/government+de+addiction+centre"
              target="_blank"
              rel="noopener noreferrer"
              className="treatment-tag"
            >
              <MapPin size={15} /> Govt. Centres on Maps
            </a>
          </div>

          <div style={{ background: 'rgba(255, 183, 77, 0.1)', border: '1px solid rgba(255, 183, 77, 0.3)', borderRadius: '12px', padding: '0.85rem 1rem', fontSize: '0.85rem', color: '#FFB74D' }}>
            💡 <strong>Tip:</strong> Government de-addiction centres are free of cost in India. Ask at your nearest District Hospital or Community Health Centre (CHC).
          </div>
        </div>
      )}
    </div>
  );
};
