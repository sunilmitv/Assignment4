import React, { useState, useCallback, useRef, useEffect } from 'react';
import { SCENARIOS, ACCURACY_METRICS } from './examplePrompts';
import { INITIAL_MEMORY, learnFromMessage, generateResponse } from './memoryEngine';
import './App.css';

// ─── Small helper components ──────────────────────────────────────────────────

function Badge({ children, color = 'blue' }) {
  return <span className={`badge badge-${color}`}>{children}</span>;
}

function MemoryTag({ fact }) {
  return <span className="memory-tag">{fact}</span>;
}

function AccuracyBar({ label, without, with: withMem }) {
  return (
    <div className="accuracy-row">
      <div className="accuracy-label">{label}</div>
      <div className="accuracy-bars">
        <div className="bar-group">
          <span className="bar-caption">Without Memory</span>
          <div className="bar-track">
            <div className="bar bar-without" style={{ width: `${without}%` }}>
              <span className="bar-value">{without}%</span>
            </div>
          </div>
        </div>
        <div className="bar-group">
          <span className="bar-caption">With Memory</span>
          <div className="bar-track">
            <div className="bar bar-with" style={{ width: `${withMem}%` }}>
              <span className="bar-value">{withMem}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Memory Inspector panel ────────────────────────────────────────────────────

function MemoryPanel({ memory }) {
  const fields = [
    { key: 'userName', label: 'Name' },
    { key: 'role', label: 'Role' },
    { key: 'preferredLanguage', label: 'Language' },
    { key: 'projectName', label: 'Project' },
  ];
  const isEmpty =
    !memory.userName &&
    !memory.role &&
    !memory.preferredLanguage &&
    !memory.projectName &&
    memory.goals.length === 0 &&
    memory.pastTopics.length === 0;

  return (
    <div className="memory-panel">
      <div className="memory-panel-header">
        <span className="memory-icon">🧠</span>
        <span>Live Memory Store</span>
        {!isEmpty && <Badge color="green">Active</Badge>}
        {isEmpty && <Badge color="gray">Empty</Badge>}
      </div>
      {isEmpty ? (
        <p className="memory-empty">No context stored yet. Send a context-setup message to populate memory.</p>
      ) : (
        <div className="memory-fields">
          {fields.map(f =>
            memory[f.key] ? (
              <div key={f.key} className="memory-field">
                <span className="memory-field-key">{f.label}</span>
                <span className="memory-field-val">{memory[f.key]}</span>
              </div>
            ) : null
          )}
          {memory.goals.length > 0 && (
            <div className="memory-field">
              <span className="memory-field-key">Goals</span>
              <div className="memory-list">
                {memory.goals.map((g, i) => <span key={i} className="memory-field-val memory-item">{g}</span>)}
              </div>
            </div>
          )}
          {memory.pastTopics.length > 0 && (
            <div className="memory-field">
              <span className="memory-field-key">Topics Seen</span>
              <div className="memory-list">
                {memory.pastTopics.map((t, i) => <Badge key={i} color="purple">{t}</Badge>)}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Comparison card ───────────────────────────────────────────────────────────

function ComparisonCard({ turn, memory, onSend }) {
  const [sent, setSent] = useState(false);
  const [withoutResponse, setWithoutResponse] = useState('');
  const [withResponse, setWithResponse] = useState('');
  const [learnedFacts, setLearnedFacts] = useState([]);

  const handleSend = useCallback(() => {
    const result = onSend(turn.prompt);
    setWithoutResponse(result.withoutResponse);
    setWithResponse(result.withResponse);
    setLearnedFacts(result.learnedFacts);
    setSent(true);
  }, [turn.prompt, onSend]);

  return (
    <div className={`comparison-card ${sent ? 'sent' : ''}`}>
      <div className="card-header">
        <span className={`turn-badge ${turn.isContextSetup ? 'setup' : 'query'}`}>
          {turn.isContextSetup ? '🔧 Context Setup' : '💬 Query'}
        </span>
        <span className="turn-label">{turn.label}</span>
      </div>

      <div className="prompt-box">
        <div className="prompt-label">User Prompt</div>
        <div className="prompt-text">"{turn.prompt}"</div>
      </div>

      {!sent ? (
        <button className="send-btn" onClick={handleSend}>
          ▶ Send Prompt
        </button>
      ) : (
        <>
          {learnedFacts.length > 0 && (
            <div className="learned-facts">
              <span className="facts-label">🧠 Memory Updated:</span>
              <div className="facts-tags">
                {learnedFacts.map((f, i) => <MemoryTag key={i} fact={f} />)}
              </div>
            </div>
          )}

          <div className="responses-grid">
            <div className="response-col without">
              <div className="response-col-header">
                <span className="col-icon">❌</span> Without Memory
              </div>
              <div className="response-body">{withoutResponse}</div>
            </div>
            <div className="response-col with">
              <div className="response-col-header">
                <span className="col-icon">✅</span> With Memory
              </div>
              <div className="response-body">{withResponse}</div>
            </div>
          </div>

          <div className="turn-note">💡 {turn.note}</div>
        </>
      )}
    </div>
  );
}

// ─── Scenario block ────────────────────────────────────────────────────────────

function ScenarioBlock({ scenario }) {
  const [memory, setMemory] = useState({ ...INITIAL_MEMORY });
  const [started, setStarted] = useState(false);
  const [activeTurn, setActiveTurn] = useState(0);
  const [turnsDone, setTurnsDone] = useState([]);

  const handleSend = useCallback((prompt) => {
    const { updatedMemory, extractedFacts } = learnFromMessage(prompt, memory);
    const withoutResponse = generateResponse(prompt, INITIAL_MEMORY, false);
    const withResponse = generateResponse(prompt, updatedMemory, true);
    setMemory(updatedMemory);
    setActiveTurn(prev => prev + 1);
    setTurnsDone(prev => [...prev, prompt]);
    return { withoutResponse, withResponse, learnedFacts: extractedFacts };
  }, [memory]);

  const colorMap = { blue: '#3b82f6', purple: '#8b5cf6', green: '#10b981' };

  return (
    <div className="scenario-block" style={{ borderTopColor: colorMap[scenario.color] }}>
      <div className="scenario-header">
        <div>
          <h2 className="scenario-title">{scenario.title}</h2>
          <p className="scenario-desc">{scenario.description}</p>
        </div>
        <button
          className="reset-btn"
          onClick={() => { setMemory({ ...INITIAL_MEMORY }); setStarted(false); setActiveTurn(0); setTurnsDone([]); }}
        >
          ↺ Reset
        </button>
      </div>

      <MemoryPanel memory={memory} />

      {!started ? (
        <button className="start-btn" style={{ backgroundColor: colorMap[scenario.color] }} onClick={() => setStarted(true)}>
          Start Scenario
        </button>
      ) : (
        <div className="turns-list">
          {scenario.turns.map((turn, idx) => (
            idx <= activeTurn && (
              <ComparisonCard
                key={turn.id}
                turn={turn}
                memory={memory}
                onSend={handleSend}
              />
            )
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Accuracy Chart ────────────────────────────────────────────────────────────

function AccuracyChart() {
  return (
    <section className="section accuracy-section">
      <h2 className="section-title">📊 Accuracy Improvement: Memory vs. No Memory</h2>
      <p className="section-subtitle">
        Measured across 6 response quality dimensions. Memory-aware AI consistently outperforms stateless responses.
      </p>
      <div className="accuracy-list">
        {ACCURACY_METRICS.map(m => (
          <AccuracyBar key={m.label} label={m.label} without={m.without} with={m.with} />
        ))}
      </div>
      <div className="accuracy-summary">
        <div className="stat-card">
          <div className="stat-value">+73%</div>
          <div className="stat-label">Average Accuracy Gain</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">0→6</div>
          <div className="stat-label">Context Dimensions Used</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">100%</div>
          <div className="stat-label">Elimination of Clarifying Questions</div>
        </div>
      </div>
    </section>
  );
}

// ─── Live Chat Demo ────────────────────────────────────────────────────────────

function LiveChat() {
  const [memory, setMemory] = useState({ ...INITIAL_MEMORY });
  const [messages, setMessages] = useState([
    { role: 'system', text: 'Start chatting! The AI will learn from your messages and improve its responses over time.' }
  ]);
  const [input, setInput] = useState('');
  const [showMemory, setShowMemory] = useState(true);
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const handleSend = () => {
    if (!input.trim()) return;
    const userMsg = input.trim();
    setInput('');

    const { updatedMemory, extractedFacts } = learnFromMessage(userMsg, memory);
    const withoutResp = generateResponse(userMsg, INITIAL_MEMORY, false);
    const withResp = generateResponse(userMsg, updatedMemory, true);
    setMemory(updatedMemory);

    setMessages(prev => [
      ...prev,
      { role: 'user', text: userMsg },
      ...(extractedFacts.length > 0 ? [{ role: 'memory', facts: extractedFacts }] : []),
      { role: 'comparison', without: withoutResp, with: withResp },
    ]);
  };

  const quickPrompts = [
    "My name is Sam. I'm a TypeScript developer working on a project called CloudDash.",
    "I want to optimize the performance of my app.",
    "Can you write me a function to filter null values?",
    "I have a bug in my code, help me debug it.",
    "What testing tools do you recommend?",
  ];

  return (
    <section className="section live-chat-section">
      <h2 className="section-title">💬 Live Interactive Demo</h2>
      <p className="section-subtitle">Type your own prompts. Watch the AI learn and improve in real-time.</p>

      <div className="live-layout">
        <div className="chat-area">
          <div className="chat-messages">
            {messages.map((m, i) => {
              if (m.role === 'system') return (
                <div key={i} className="msg-system">{m.text}</div>
              );
              if (m.role === 'user') return (
                <div key={i} className="msg-user"><span className="msg-label">You</span>{m.text}</div>
              );
              if (m.role === 'memory') return (
                <div key={i} className="msg-memory">
                  <span className="msg-label">🧠 Memory Stored</span>
                  <div className="facts-tags">{m.facts.map((f, j) => <MemoryTag key={j} fact={f} />)}</div>
                </div>
              );
              if (m.role === 'comparison') return (
                <div key={i} className="msg-comparison">
                  <div className="mini-without">
                    <div className="mini-header">❌ Without Memory</div>
                    <div className="mini-body">{m.without}</div>
                  </div>
                  <div className="mini-with">
                    <div className="mini-header">✅ With Memory</div>
                    <div className="mini-body">{m.with}</div>
                  </div>
                </div>
              );
              return null;
            })}
            <div ref={endRef} />
          </div>

          <div className="quick-prompts">
            <span className="quick-label">Quick prompts:</span>
            {quickPrompts.map((p, i) => (
              <button key={i} className="quick-btn" onClick={() => setInput(p)}>
                {p.length > 45 ? p.slice(0, 45) + '…' : p}
              </button>
            ))}
          </div>

          <div className="chat-input-row">
            <input
              className="chat-input"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
              placeholder="Type a message… (press Enter to send)"
            />
            <button className="chat-send-btn" onClick={handleSend}>Send</button>
            <button className="chat-reset-btn" onClick={() => { setMemory({ ...INITIAL_MEMORY }); setMessages([{ role: 'system', text: 'Memory cleared. Start a fresh conversation.' }]); }}>
              Clear
            </button>
          </div>
        </div>

        {showMemory && (
          <div className="live-memory">
            <MemoryPanel memory={memory} />
          </div>
        )}
      </div>

      <button className="toggle-memory-btn" onClick={() => setShowMemory(p => !p)}>
        {showMemory ? 'Hide Memory Panel' : 'Show Memory Panel'}
      </button>
    </section>
  );
}

// ─── How It Works ─────────────────────────────────────────────────────────────

function HowItWorks() {
  const steps = [
    { num: '01', title: 'User Sends Message', desc: 'The AI receives a natural language prompt from the user.' },
    { num: '02', title: 'Memory Extraction', desc: 'Key facts (name, role, language, project, goals, topics) are extracted and stored in the memory store.' },
    { num: '03', title: 'Context Injection', desc: 'On subsequent queries, the stored memory is injected into the response-generation context.' },
    { num: '04', title: 'Personalised Response', desc: 'The AI produces a targeted, context-aware answer — no generic clarifying questions needed.' },
    { num: '05', title: 'Continuous Learning', desc: 'Each new message further enriches the memory, progressively improving response quality.' },
  ];
  return (
    <section className="section how-section">
      <h2 className="section-title">⚙️ How Memory-Aware AI Works</h2>
      <div className="steps-grid">
        {steps.map(s => (
          <div key={s.num} className="step-card">
            <div className="step-num">{s.num}</div>
            <div className="step-title">{s.title}</div>
            <div className="step-desc">{s.desc}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

// ─── Root App ─────────────────────────────────────────────────────────────────

export default function App() {
  const [activeTab, setActiveTab] = useState('scenarios');
  const tabs = [
    { id: 'scenarios', label: '📋 Scenarios' },
    { id: 'live', label: '💬 Live Demo' },
    { id: 'accuracy', label: '📊 Accuracy' },
    { id: 'how', label: '⚙️ How It Works' },
  ];

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-inner">
          <div className="header-title-group">
            <span className="header-icon">🧠</span>
            <div>
              <h1 className="header-title">Memory & Context-Aware AI</h1>
              <p className="header-subtitle">Devin Memory Feature — Before vs After Demonstration</p>
            </div>
          </div>
          <div className="header-badges">
            <Badge color="blue">Assignment 4</Badge>
            <Badge color="green">Memory Enabled</Badge>
          </div>
        </div>
      </header>

      <nav className="tab-nav">
        {tabs.map(t => (
          <button
            key={t.id}
            className={`tab-btn ${activeTab === t.id ? 'active' : ''}`}
            onClick={() => setActiveTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <main className="app-main">
        {activeTab === 'scenarios' && (
          <div>
            <div className="page-intro">
              <h2>📋 Scenario-Based Prompts: Before vs After Memory</h2>
              <p>
                Each scenario walks through a multi-turn conversation. Press <strong>Start Scenario</strong>, then
                send each turn in order. Compare the stateless (no memory) response with the context-aware (memory-enabled)
                response side by side.
              </p>
            </div>
            {SCENARIOS.map(s => <ScenarioBlock key={s.id} scenario={s} />)}
          </div>
        )}
        {activeTab === 'live' && <LiveChat />}
        {activeTab === 'accuracy' && <AccuracyChart />}
        {activeTab === 'how' && <HowItWorks />}
      </main>

      <footer className="app-footer">
        Memory & Context-Aware AI Demo — Assignment 4 | Devin Memory Feature
      </footer>
    </div>
  );
}
