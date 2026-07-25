# 🚀 RecoveryConnect AI — Complete Feature Documentation

**RecoveryConnect AI** is a multi-modal, zero-typing crisis intervention and caregiver guidance platform designed for individuals experiencing Substance Use Disorder (SUD) crises and the caregivers supporting them. The application minimizes cognitive load during high-stress situations while providing instant clinical guidance and 100% India-localized emergency resources.

---

## 🌟 Core Features & Modules

### 1. 🎤 Voice-First Caregiver Dashboard (Zero-Typing UI)
- **110px Circular Glowing Microphone**: Prominent voice button with pulsing ring animations and live visualizers designed for hands-free operation when a caregiver is under stress.
- **Web Speech-to-Text (`SpeechRecognition`)**: Converts spoken voice into text prompts without requiring typing.
- **Linked Patient Summary Banner**: Displays real-time risk status (*Stable, High Risk, Crisis*) and patient care goals.

### 2. ⚡ 1-Tap Quick Situation Action Cards
For zero-typing interaction, caregivers can tap any of 8 predefined situation cards to instantly trigger AI guidance:
1. 🟥 **Intense Cravings**: Loved one wants to leave to seek substances.
2. 🟨 **Anxiety / Panic**: Rapid breathing, agitation, or panic attack.
3. 🟧 **Aggressive Behaviour**: Shouting, hostility, or rising conflict.
4. 🟪 **Withdrawal Symptoms**: Cold sweats, tremors, and physical distress.
5. 🟦 **Mentioned Self-Harm**: Statements of hopelessness or self-harm thoughts.
6. 🟫 **Possible Overdose**: Sluggishness, pinpoint pupils, or unresponsiveness.
7. 🟩 **Refusing Help**: Resistance to medical or peer support.
8. ➕ **Custom Situation**: Describe a unique situation via voice or text.

### 3. 💬 Structured GenAI De-Escalation Scripts (Google Gemini 2.0)
Generates real-time, 5-step clinical de-escalation guidance powered by `gemini-flash-latest`:
- **Risk Level Badge**: Instant evaluation (*Low, Moderate, High, Emergency*).
- **Step 1 — Stay Calm & Grounded**: Breathing & posture instructions.
- **Step 2 — What to Say**: Exact comforting quotes to speak out loud.
- **Step 3 — What NOT to Say**: Warnings against confrontational phrases that worsen agitation.
- **Step 4 — Physical Monitoring**: Checking heart rate, pupils, and breathing.
- **Step 5 — Emergency Protocol**: Escalate to national emergency lines if danger arises.
- **Learn Why**: Brain science explanation of amygdala fight-or-flight activation.

### 4. 🔊 Text-to-Speech (TTS) Script Audio Playback
- 1-tap **Hear Voice** audio button on every script step using Web Speech Synthesis (`SpeechSynthesisUtterance`).
- Caregivers can listen to exact phrases in their ear while keeping their eyes focused on their loved one.

### 5. 🛡️ Relapse Prevention Safety Plan (Local-First Architecture)
- **7 Structured Sections**:
  1. Personal Triggers (people, places, emotions)
  2. Early Warning Signs (behavioral/emotional signals)
  3. Personal Coping Strategies (sensory grounding, walks)
  4. Reasons to Keep Going (family, health, future)
  5. Safe Places I Can Go (community centres, trusted homes)
  6. Trusted Emergency Contacts (caregivers, sponsors)
  7. Living Environment Safety Steps (substance-free house rules)
- **Local-First Privacy Architecture**: All data stored strictly in browser `localStorage`. Zero personal information sent to servers.
- **Offline Export**: 1-tap export as `.TXT` document for offline reference.

### 6. 🇮🇳 100% India-Localized Crisis Helplines & Resources
- **Verified National Helplines (24/7)**:
  - 📞 **iCall Helpline** (TISS Mumbai): `9152987821` (Mon–Sat 8am–10pm)
  - 📞 **Vandrevala Foundation**: `1860-2662-345` (24/7 Free & Confidential)
  - 🏥 **NIMHANS Helpline**: `080-46110007` (Psychiatric Emergencies)
  - 🏥 **iDare (Ministry of Health)**: `1800-11-0031` (Substance Use Helpline)
  - 🚨 **National Emergency**: `112` / `108` (Ambulance)
  - 💙 **Snehi India**: `044-24640050`
- **Location-Based De-Addiction Centre Finder**: Interactive city search linking directly to accredited government centres (AIIMS NDDTC, NIMHANS, District Hospitals) via Google Maps.

### 7. 🚨 Always-Visible Emergency Panel
- Persistent 1-tap emergency bar available across all pages (<100ms routing).
- Bypasses AI processing for immediate direct-dial access to 112, 108, iCall, and Vandrevala Foundation.

### 8. 🧘 5-4-3-2-1 Sensory Grounding & Breathing Exercises
- Interactive visual breathing circle and sensory check-in tool for individuals experiencing acute cravings or panic.

---

## 🛠️ System Architecture & Technology Stack

| Layer | Technology Used | Description |
| :--- | :--- | :--- |
| **Frontend** | React 18, TypeScript, Vite | Fast, responsive Single Page Application |
| **Icons & UI** | Lucide Icons, HSL CSS Tokens | Dark mode healthcare design system |
| **Gateway API** | Node.js, Express, Prisma ORM | REST API and WebSockets server |
| **AI Microservice** | Python 3.11, FastAPI, Uvicorn | Safety-first API wrapping Google Gemini 2.0 |
| **AI Model** | Google Gemini 2.0 (`gemini-flash-latest`) | High-speed generative clinical scripts |
| **Database** | PostgreSQL (Supabase / Render Managed) | Managed relational database with pgvector |
| **Hosting** | Render Blueprint (`render.yaml`) | Automated multi-service cloud infrastructure |

---

## 🛡️ Security & Privacy Engineering
1. **HTTP Security Headers**: HSTS, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `X-XSS-Protection`.
2. **Input Sanitization**: Regex HTML tag stripping and character capping (`_sanitize_user_input`) preventing prompt injection attacks.
3. **Local-First Safety Plan**: Zero server exposure for user relapse prevention notes.
4. **React Error Boundary**: Global `ErrorBoundary.tsx` preventing runtime application crashes.
