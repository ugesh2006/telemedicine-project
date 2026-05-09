import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { getUser } from '../services/api';

// ─── Knowledge Base ───────────────────────────────────────
const HEALTH_KB = [
  {
    keywords: ['cold', 'common cold', 'runny nose', 'sneezing', 'stuffy nose'],
    condition: 'Common Cold',
    symptoms: ['Runny or stuffy nose', 'Sneezing', 'Mild cough', 'Sore throat', 'Mild body ache'],
    prescription: [
      'Paracetamol (500 mg) – for mild fever or body pain (every 6–8 hrs)',
      'Cetirizine (10 mg) – reduces sneezing and runny nose (once daily)',
      'Steam inhalation – 2 to 3 times per day for nasal relief',
      'Warm fluids – tea, soup, warm water with honey and ginger',
      'Rest well and avoid cold drinks',
    ],
    note: 'Usually resolves in 5–7 days. See a doctor if symptoms worsen after 7 days.',
    severity: 'mild',
  },
  {
    keywords: ['fever', 'high temperature', 'temperature', 'body heat', 'chills'],
    condition: 'Fever',
    symptoms: ['High body temperature (above 38°C / 100.4°F)', 'Body pain and weakness', 'Chills and sweating', 'Headache', 'Loss of appetite'],
    prescription: [
      'Paracetamol (500–650 mg) – every 6–8 hrs as needed (do not exceed 4g/day)',
      'Ibuprofen (400 mg) – if prescribed by doctor, take with food',
      'ORS / electrolyte drinks – to prevent dehydration',
      'Lukewarm water sponging – to bring down temperature',
      'Plenty of fluids and rest',
    ],
    note: 'Seek immediate medical attention if fever exceeds 103°F or lasts more than 3 days.',
    severity: 'moderate',
  },
  {
    keywords: ['stomach', 'stomach pain', 'stomach ache', 'abdominal pain', 'loose motion', 'diarrhea', 'vomiting', 'nausea', 'gastro', 'stomach infection'],
    condition: 'Viral Stomach Infection (Gastroenteritis)',
    symptoms: ['Loose motions / diarrhea', 'Vomiting or nausea', 'Stomach cramps and pain', 'Mild fever', 'Weakness and dehydration'],
    prescription: [
      'ORS (Oral Rehydration Solution) – sip frequently to prevent dehydration',
      'Ondansetron (4 mg) – for vomiting relief (as prescribed)',
      'Probiotics (Lactobacillus) – helps restore gut bacteria',
      'Bland diet – rice, banana, toast, boiled potatoes',
      'Avoid dairy, spicy, and oily food until recovered',
    ],
    note: 'Stay hydrated. If vomiting is severe or blood is present in stool, visit a doctor immediately.',
    severity: 'moderate',
  },
  {
    keywords: ['throat', 'throat pain', 'sore throat', 'throat infection', 'tonsil', 'difficulty swallowing'],
    condition: 'Sore Throat / Throat Infection',
    symptoms: ['Pain or scratchiness in the throat', 'Difficulty swallowing', 'Swollen tonsils', 'Mild fever', 'Hoarse voice'],
    prescription: [
      'Paracetamol (500 mg) – for pain and fever relief',
      'Betadine / Chlorhexidine gargle – gargle with warm salt water or antiseptic 3x/day',
      'Strepsils or throat lozenges – for soothing relief',
      'Warm honey and ginger tea – natural anti-inflammatory',
      'Avoid cold drinks, ice cream, and spicy food',
    ],
    note: 'If throat pain is severe with white patches or high fever, consult a doctor for possible strep throat.',
    severity: 'mild',
  },
  {
    keywords: ['headache', 'head pain', 'migraine', 'head ache'],
    condition: 'Headache / Migraine',
    symptoms: ['Throbbing or dull head pain', 'Sensitivity to light or sound', 'Nausea (in migraine)', 'Neck stiffness', 'Fatigue'],
    prescription: [
      'Paracetamol (500–1000 mg) – for tension headache relief',
      'Ibuprofen (400 mg) – for migraine (take at onset)',
      'Rest in a quiet, dark room',
      'Cold or warm compress on forehead',
      'Stay hydrated – dehydration is a common trigger',
    ],
    note: 'If headache is sudden and severe ("thunderclap"), seek emergency care immediately.',
    severity: 'mild',
  },
  {
    keywords: ['cough', 'dry cough', 'wet cough', 'chest cough', 'persistent cough'],
    condition: 'Cough',
    symptoms: ['Dry or productive cough', 'Chest tightness', 'Sore throat', 'Mild fever', 'Fatigue'],
    prescription: [
      'Dextromethorphan syrup – for dry cough suppression',
      'Ambroxol / Bromhexine syrup – for wet cough (loosens mucus)',
      'Steam inhalation with eucalyptus oil – 2x daily',
      'Honey and warm water – natural cough soother',
      'Avoid cold air, dust, and smoke',
    ],
    note: 'If cough persists more than 2 weeks or blood is present, consult a doctor.',
    severity: 'mild',
  },
  {
    keywords: ['back pain', 'lower back', 'back ache', 'spine pain'],
    condition: 'Back Pain',
    symptoms: ['Dull or sharp lower back pain', 'Stiffness in the back', 'Pain radiating to legs', 'Difficulty standing or bending'],
    prescription: [
      'Ibuprofen (400 mg) – anti-inflammatory, take with food',
      'Diclofenac gel – apply topically on affected area 2–3x/day',
      'Hot compress – apply for 15–20 mins to relax muscles',
      'Gentle stretching exercises – cat-cow, child\'s pose',
      'Avoid heavy lifting and prolonged sitting',
    ],
    note: 'If pain radiates down the leg with numbness, consult a doctor for possible nerve compression.',
    severity: 'moderate',
  },
  {
    keywords: ['allergy', 'allergic', 'rash', 'itching', 'hives', 'skin allergy'],
    condition: 'Allergic Reaction / Skin Allergy',
    symptoms: ['Itchy skin or rash', 'Redness and swelling', 'Sneezing and watery eyes', 'Hives (raised bumps)', 'Runny nose'],
    prescription: [
      'Cetirizine (10 mg) – antihistamine, once daily at night',
      'Loratadine (10 mg) – non-drowsy antihistamine alternative',
      'Calamine lotion – apply on itchy/rash areas for relief',
      'Avoid known allergens (dust, pollen, certain foods)',
      'Cool compress on affected skin areas',
    ],
    precautions: ['Avoid known allergens', 'Do not scratch the rash'],
    note: 'If you experience difficulty breathing or throat swelling, seek emergency care immediately (anaphylaxis).',
    severity: 'moderate',
  },
  {
    keywords: ['food poisoning', 'food poison', 'bad food', 'ate something bad'],
    condition: 'Food Poisoning',
    symptoms: ['Vomiting and nausea', 'Diarrhea / loose motions', 'Stomach cramps and pain', 'Mild fever', 'Weakness'],
    prescription: [
      'ORS (Oral Rehydration Solution) – sip frequently to prevent dehydration',
      'Loperamide (2 mg) – to control diarrhea (as prescribed)',
      'Ondansetron (4 mg) – for vomiting relief',
      'Eat light bland food – rice, toast, banana, boiled vegetables',
      'Avoid dairy, spicy, and oily food until fully recovered',
    ],
    precautions: ['Eat light food', 'Avoid street food until recovered', 'Wash hands thoroughly'],
    note: 'If symptoms are severe or last more than 48 hours, consult a doctor immediately.',
    severity: 'moderate',
  },
  {
    keywords: ['asthma', 'breathing difficulty', 'wheezing', 'breathless', 'shortness of breath', 'chest tightness'],
    condition: 'Asthma',
    symptoms: ['Difficulty breathing', 'Wheezing (whistling sound while breathing)', 'Chest tightness', 'Shortness of breath', 'Coughing at night'],
    prescription: [
      'Salbutamol inhaler (Ventolin) – use during asthma attack for quick relief',
      'Budesonide inhaler – preventive inhaler, use as prescribed daily',
      'Montelukast (10 mg) – reduces airway inflammation (once daily)',
      'Avoid triggers: dust, smoke, pollen, cold air',
      'Practice breathing exercises (pursed lip breathing)',
    ],
    precautions: ['Avoid dust and smoke', 'Keep inhaler always accessible', 'Avoid cold air exposure'],
    note: 'If breathing difficulty is severe and inhaler does not help, call emergency services immediately.',
    severity: 'high',
  },
  {
    keywords: ['migraine', 'severe headache', 'light sensitivity', 'throbbing head', 'one side headache'],
    condition: 'Migraine',
    symptoms: ['Severe throbbing headache (usually one side)', 'Sensitivity to light and sound', 'Nausea or vomiting', 'Visual disturbances (aura)', 'Fatigue before/after attack'],
    prescription: [
      'Sumatriptan (50 mg) – take at onset of migraine (as prescribed)',
      'Ibuprofen (400–600 mg) – for mild to moderate migraine pain',
      'Paracetamol (1000 mg) – if ibuprofen is not suitable',
      'Rest in a quiet, dark room',
      'Cold compress on forehead or back of neck',
    ],
    precautions: ['Rest in dark room', 'Avoid bright screens', 'Identify and avoid personal triggers'],
    note: 'If migraine is accompanied by fever, stiff neck, or vision loss, seek emergency care immediately.',
    severity: 'moderate',
  },
  {
    keywords: ['dengue', 'dengue fever', 'joint pain fever', 'bone pain fever', 'rash fever', 'mosquito fever'],
    condition: 'Dengue Fever',
    symptoms: ['High fever (sudden onset)', 'Severe joint and muscle pain', 'Skin rash (red spots)', 'Headache behind eyes', 'Fatigue and weakness'],
    prescription: [
      'Paracetamol (500–650 mg) – ONLY for fever and pain relief',
      'Plenty of fluids – water, coconut water, ORS, fruit juices',
      'Papaya leaf extract – may help increase platelet count (consult doctor)',
      'Complete bed rest',
      'Monitor platelet count regularly',
    ],
    precautions: ['Avoid NSAIDs (Aspirin, Ibuprofen) – can cause bleeding', 'Consult doctor immediately', 'Use mosquito repellent'],
    note: '⚠️ AVOID Aspirin and Ibuprofen – they increase bleeding risk. Consult a doctor immediately for dengue.',
    severity: 'high',
  },
  {
    keywords: ['acidity', 'acid reflux', 'heartburn', 'burning stomach', 'bloating', 'gerd', 'indigestion'],
    condition: 'Acidity / Acid Reflux',
    symptoms: ['Burning sensation in stomach or chest', 'Bloating and gas', 'Sour taste in mouth', 'Nausea after eating', 'Discomfort after meals'],
    prescription: [
      'Omeprazole (20 mg) – take 30 mins before meal, once daily',
      'Antacids (Gelusil / Digene) – for immediate relief after meals',
      'Domperidone (10 mg) – for bloating and nausea',
      'Eat small, frequent meals – avoid large meals',
      'Avoid spicy, oily, and acidic foods (citrus, tomato)',
    ],
    precautions: ['Avoid spicy food', 'Do not lie down immediately after eating', 'Avoid coffee and alcohol'],
    note: 'If burning sensation is severe or persistent, consult a doctor to rule out ulcers or GERD.',
    severity: 'mild',
  },
  {
    keywords: ['muscle pain', 'muscle ache', 'body ache', 'muscle stiffness', 'sore muscles', 'myalgia'],
    condition: 'Muscle Pain (Myalgia)',
    symptoms: ['Aching or sore muscles', 'Stiffness and tightness', 'Tenderness on touch', 'Reduced range of motion', 'Fatigue'],
    prescription: [
      'Diclofenac (50 mg) – anti-inflammatory, take with food twice daily',
      'Diclofenac gel – apply topically on affected area 2–3x/day',
      'Hot compress – apply for 15–20 mins to relax muscles',
      'Gentle stretching and light massage',
      'Rest the affected muscle group',
    ],
    precautions: ['Take rest', 'Avoid strenuous activity', 'Stay hydrated'],
    note: 'If muscle pain is severe, persistent, or accompanied by swelling, consult a doctor.',
    severity: 'mild',
  },
];

const GREETINGS = ['hi', 'hello', 'hey', 'good morning', 'good evening', 'good afternoon', 'namaste'];
const THANKS = ['thank', 'thanks', 'thank you', 'ok', 'okay', 'got it', 'understood'];

const getAIResponse = (input) => {
  const lower = input.toLowerCase().trim();

  if (GREETINGS.some((g) => lower.includes(g))) {
    return { type: 'text', text: "Hello! 👋 What symptoms are you experiencing today? You can describe multiple symptoms at once!" };
  }

  if (THANKS.some((t) => lower.includes(t))) {
    return { type: 'text', text: "You're welcome! 😊 Take care and stay healthy. Feel free to ask about any other symptoms." };
  }

  if (lower.includes('book') || lower.includes('appointment') || lower.includes('doctor')) {
    return { type: 'book', text: "I can help you book an appointment with one of our doctors. Click the button below to proceed." };
  }

  // Match ALL conditions mentioned
  const matches = HEALTH_KB.filter((item) =>
    item.keywords.some((kw) => lower.includes(kw))
  );

  if (matches.length > 1) {
    return { type: 'multi', data: matches };
  }

  if (matches.length === 1) {
    return { type: 'prescription', data: matches[0] };
  }

  return {
    type: 'text',
    text: "I didn't quite catch that. Can you describe your symptoms?\nFor example: \"I have fever and headache\", \"sore throat and cough\", \"stomach pain and vomiting\".",
  };
};

// ─── Message Renderer ─────────────────────────────────────
const MessageBubble = ({ msg, onBook }) => {
  if (msg.sender === 'user') {
    return (
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '12px' }}>
        <div style={bStyles.userBubble}>{msg.text}</div>
      </div>
    );
  }

  if (msg.type === 'multi') {
    return (
      <div style={{ display: 'flex', gap: '10px', marginBottom: '16px', alignItems: 'flex-start' }}>
        <div style={bStyles.aiAvatar}>🤖</div>
        <div style={{ maxWidth: '90%' }}>
          <div style={{ background: '#ebf8ff', border: '1px solid #90cdf4', borderRadius: '12px', padding: '14px 18px', marginBottom: '14px' }}>
            <p style={{ fontSize: '14px', fontWeight: '700', color: '#2b6cb0', marginBottom: '4px' }}>
              📊 {msg.data.length} Conditions Detected
            </p>
            <p style={{ fontSize: '13px', color: '#2d3748' }}>
              I found information for <strong>{msg.data.map((d) => d.condition).join(', ')}</strong>. Here's a detailed breakdown for each:
            </p>
          </div>
          {msg.data.map((data, idx) => {
            const severityColor = data.severity === 'mild' ? '#38a169' : data.severity === 'moderate' ? '#d69e2e' : '#e53e3e';
            return (
              <div key={idx} style={{ ...bStyles.prescriptionCard, marginBottom: '14px', borderLeft: `4px solid ${severityColor}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <h3 style={bStyles.conditionTitle}>🏥 {data.condition}</h3>
                  <span style={{ ...bStyles.severityBadge, background: severityColor }}>{data.severity.toUpperCase()}</span>
                </div>
                <div style={bStyles.section}>
                  <p style={bStyles.sectionTitle}>🔍 Symptoms</p>
                  <ul style={bStyles.list}>
                    {data.symptoms.map((s, i) => <li key={i} style={bStyles.listItem}>• {s}</li>)}
                  </ul>
                </div>
                <div style={bStyles.section}>
                  <p style={bStyles.sectionTitle}>💊 Prescription & Treatment</p>
                  <ul style={bStyles.list}>
                    {data.prescription.map((p, i) => <li key={i} style={bStyles.listItem}>✔ {p}</li>)}
                  </ul>
                </div>
                {data.precautions && data.precautions.length > 0 && (
                  <div style={bStyles.section}>
                    <p style={bStyles.sectionTitle}>🛡️ Precautions</p>
                    <ul style={bStyles.list}>
                      {data.precautions.map((p, i) => <li key={i} style={bStyles.listItem}>🔹 {p}</li>)}
                    </ul>
                  </div>
                )}
                <div style={bStyles.noteBox}>
                  <span style={bStyles.noteIcon}>⚠️</span>
                  <span style={bStyles.noteText}>{data.note}</span>
                </div>
              </div>
            );
          })}
          <div style={{ background: '#fff5f5', border: '1px solid #feb2b2', borderRadius: '10px', padding: '12px 16px' }}>
            <p style={{ fontSize: '13px', color: '#c53030', fontWeight: '600' }}>
              📌 Multiple conditions detected. We strongly recommend consulting a doctor for a proper diagnosis.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (msg.type === 'prescription') {
    const { data } = msg;
    const severityColor = data.severity === 'mild' ? '#38a169' : data.severity === 'moderate' ? '#d69e2e' : '#e53e3e';
    return (
      <div style={{ display: 'flex', gap: '10px', marginBottom: '16px', alignItems: 'flex-start' }}>
        <div style={bStyles.aiAvatar}>🤖</div>
        <div style={bStyles.prescriptionCard}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <h3 style={bStyles.conditionTitle}>🏥 {data.condition}</h3>
            <span style={{ ...bStyles.severityBadge, background: severityColor }}>
              {data.severity.toUpperCase()}
            </span>
          </div>

          <div style={bStyles.section}>
            <p style={bStyles.sectionTitle}>🔍 Symptoms</p>
            <ul style={bStyles.list}>
              {data.symptoms.map((s, i) => <li key={i} style={bStyles.listItem}>• {s}</li>)}
            </ul>
          </div>

          <div style={bStyles.section}>
            <p style={bStyles.sectionTitle}>💊 Prescription & Treatment</p>
            <ul style={bStyles.list}>
              {data.prescription.map((p, i) => <li key={i} style={bStyles.listItem}>✔ {p}</li>)}
            </ul>
          </div>

          {data.precautions && data.precautions.length > 0 && (
            <div style={bStyles.section}>
              <p style={bStyles.sectionTitle}>🛡️ Precautions</p>
              <ul style={bStyles.list}>
                {data.precautions.map((p, i) => <li key={i} style={bStyles.listItem}>🔹 {p}</li>)}
              </ul>
            </div>
          )}

          <div style={bStyles.noteBox}>
            <span style={bStyles.noteIcon}>⚠️</span>
            <span style={bStyles.noteText}>{data.note}</span>
          </div>

        </div>
      </div>
    );
  }

  if (msg.type === 'book') {
    return (
      <div style={{ display: 'flex', gap: '10px', marginBottom: '12px', alignItems: 'flex-start' }}>
        <div style={bStyles.aiAvatar}>🤖</div>
        <div style={bStyles.aiBubble}>
          <p style={{ marginBottom: '12px' }}>{msg.text}</p>
          <button style={bStyles.bookBtn} onClick={onBook}>📅 Book Appointment</button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', gap: '10px', marginBottom: '12px', alignItems: 'flex-start' }}>
      <div style={bStyles.aiAvatar}>🤖</div>
      <div style={bStyles.aiBubble}>{msg.text}</div>
    </div>
  );
};

const bStyles = {
  userBubble: {
    background: 'var(--primary)', color: 'white', padding: '10px 16px',
    borderRadius: '18px 18px 4px 18px', maxWidth: '70%', fontSize: '14px', lineHeight: '1.5',
  },
  aiAvatar: {
    width: '36px', height: '36px', borderRadius: '50%', background: 'var(--accent)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', flexShrink: 0,
  },
  aiBubble: {
    background: 'white', border: '1px solid var(--gray-light)', padding: '12px 16px',
    borderRadius: '4px 18px 18px 18px', maxWidth: '75%', fontSize: '14px', lineHeight: '1.6',
    whiteSpace: 'pre-line',
  },
  prescriptionCard: {
    background: 'white', border: '1px solid #bee3f8', borderRadius: '12px',
    padding: '20px', maxWidth: '85%', boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
  },
  conditionTitle: { fontSize: '17px', fontWeight: '700', color: 'var(--text)', margin: 0 },
  severityBadge: {
    fontSize: '11px', fontWeight: '700', color: 'white',
    padding: '3px 10px', borderRadius: '20px',
  },
  section: { marginBottom: '14px' },
  sectionTitle: { fontSize: '13px', fontWeight: '700', color: 'var(--primary)', marginBottom: '6px' },
  list: { listStyle: 'none', padding: 0, margin: 0 },
  listItem: { fontSize: '13px', color: 'var(--text)', marginBottom: '4px', lineHeight: '1.5' },
  noteBox: {
    display: 'flex', gap: '8px', background: '#fffbeb', border: '1px solid #f6e05e',
    borderRadius: '8px', padding: '10px 12px', marginBottom: '14px',
  },
  noteIcon: { fontSize: '14px', flexShrink: 0 },
  noteText: { fontSize: '12px', color: '#744210', lineHeight: '1.5' },
  bookBtn: {
    width: '100%', padding: '10px', background: 'var(--primary)', color: 'white',
    border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: '600', cursor: 'pointer',
  },
};

// ─── Main Component ───────────────────────────────────────
const QUICK_CHIPS = ['Common Cold', 'Fever', 'Cough', 'Sore Throat', 'Headache', 'Migraine', 'Stomach Pain', 'Food Poisoning', 'Acidity', 'Asthma', 'Dengue', 'Muscle Pain', 'Back Pain', 'Allergy'];

const AIHealthAssistant = () => {
  const navigate = useNavigate();
  const user = getUser();
  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      type: 'text',
      text: "Hello! 👋 I'm your AI Health Assistant.\n\nDescribe your symptoms and I'll analyze them. You can mention <strong>multiple symptoms</strong> at once — for example: \"I have fever, headache and cough\".",
    },
  ]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  const handleSend = (text) => {
    const msg = text || input;
    if (!msg.trim()) return;
    setMessages((prev) => [...prev, { sender: 'user', text: msg }]);
    setInput('');
    setTyping(true);
    setTimeout(() => {
      const response = getAIResponse(msg);
      setMessages((prev) => [...prev, { sender: 'ai', ...response }]);
      setTyping(false);
    }, 800);
  };

  const handleBook = () => navigate('/book-appointment');

  const handleNewChat = () => {
    setMessages([{
      sender: 'ai', type: 'text',
      text: "Hello! 👋 What symptoms are you experiencing today?",
    }]);
  };

  return (
    <div style={styles.container}>
      <Sidebar role={user?.role || 'patient'} />
      <main style={styles.main}>
        <h1 style={styles.title}>AI Health Assistant</h1>

        <div style={styles.layout}>
          {/* ── Left Panel ── */}
          <div className="card" style={styles.leftPanel}>
            <div style={{ overflowY: 'auto', flex: 1 }} />
            <hr style={{ margin: '16px 0', borderColor: 'var(--gray-light)' }} />
            <button className="btn btn-primary" style={{ width: '100%' }} onClick={handleNewChat}>
              + New Chat
            </button>
            <button className="btn btn-outline" style={{ width: '100%', marginTop: '10px' }} onClick={handleBook}>
              📅 Book Appointment
            </button>
          </div>

          {/* ── Chat Panel ── */}
          <div className="card" style={styles.chatPanel}>
            <div style={styles.chatMessages}>
              {messages.map((msg, i) => (
                <MessageBubble key={i} msg={msg} onBook={handleBook} />
              ))}
              {typing && (
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '12px' }}>
                  <div style={bStyles.aiAvatar}>🤖</div>
                  <div style={{ ...bStyles.aiBubble, color: 'var(--gray-dark)', fontStyle: 'italic' }}>
                    Analyzing symptoms...
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            <div style={styles.inputRow}>
              <input
                type="text"
                className="input"
                placeholder="Describe your symptoms... e.g. fever and headache and cough"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                style={{ flex: 1 }}
              />
              <button className="btn btn-primary" onClick={() => handleSend()} style={styles.sendBtn}>
                ➤
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

const styles = {
  container: { display: 'flex', background: 'var(--background)', minHeight: '100vh' },
  main: { marginLeft: '260px', padding: '32px', width: 'calc(100% - 260px)' },
  title: { fontSize: '28px', fontWeight: '700', color: 'var(--text)', marginBottom: '24px' },
  layout: { display: 'grid', gridTemplateColumns: '260px 1fr', gap: '24px', height: 'calc(100vh - 160px)' },

  leftPanel: { display: 'flex', flexDirection: 'column', overflow: 'hidden' },
  panelTitle: { fontSize: '13px', fontWeight: '700', color: 'var(--gray-dark)', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' },
  chipList: { display: 'flex', flexDirection: 'column', gap: '6px' },
  sideChip: {
    padding: '8px 12px', background: 'var(--background)', border: '1px solid var(--gray-light)',
    borderRadius: '8px', fontSize: '13px', color: 'var(--text)', cursor: 'pointer', textAlign: 'left',
  },
  disclaimer: {
    marginTop: 'auto', paddingTop: '16px', fontSize: '11px', color: 'var(--gray-dark)',
    lineHeight: '1.5', borderTop: '1px solid var(--gray-light)',
  },

  chatPanel: { display: 'flex', flexDirection: 'column', overflow: 'hidden' },
  chatMessages: { flex: 1, overflowY: 'auto', padding: '8px 4px', marginBottom: '12px' },
  quickRow: { display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '12px' },
  quickChip: {
    padding: '6px 12px', background: 'var(--accent)', border: 'none',
    borderRadius: '20px', fontSize: '12px', color: 'var(--primary)', cursor: 'pointer', fontWeight: '500',
  },
  inputRow: { display: 'flex', gap: '10px' },
  sendBtn: { width: '48px', height: '48px', padding: 0, fontSize: '18px', flexShrink: 0 },
};

export default AIHealthAssistant;
