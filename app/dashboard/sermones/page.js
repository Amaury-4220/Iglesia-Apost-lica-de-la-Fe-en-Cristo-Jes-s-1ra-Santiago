'use client';
// app/dashboard/sermones/page.js
// ------------------------------------------------------------------
// Generador de sermones: modo rápido y modo por cuestionario.
// Llama a /api/sermon (servidor), nunca a Anthropic directamente
// desde el navegador. Guarda el resultado en IndexedDB.
// ------------------------------------------------------------------

import { useState } from 'react';
import Link from 'next/link';
import ProtectedRoute from '../../../components/ProtectedRoute';
import { saveItem } from '../../../lib/storage';

const QUIZ_QUESTIONS = [
  { key: 'texto', q: '¿Cuál es el texto base o pasaje principal?' },
  { key: 'tema', q: '¿Cuál es el tema central del mensaje?' },
  { key: 'publico', q: '¿A qué público va dirigido?' },
  { key: 'mensaje', q: '¿Cuál es el mensaje principal que quieres transmitir?' },
  { key: 'ilustraciones', q: '¿Qué tipo de ilustraciones prefieres?' },
  { key: 'extension', q: '¿Qué extensión deseas? (breve, mediana, completa)' },
];

function buildPrompt({ mode, topic, answers }) {
  if (mode === 'quick') {
    return `Genera un sermón cristiano en español sobre el tema: "${topic}". Estructura: Título, Introducción, Desarrollo por puntos (cita textos bíblicos solo por referencia, sin transcribir versículos completos), Conclusión, Invitación y Oración final. Tono pastoral, cálido, alineado con la fe cristiana apostólica.`;
  }
  return `Genera un sermón cristiano en español con esta información:
- Texto base: ${answers.texto || 'a elección propia'}
- Tema central: ${answers.tema || ''}
- Público objetivo: ${answers.publico || 'congregación general'}
- Mensaje principal: ${answers.mensaje || ''}
- Tipo de ilustraciones: ${answers.ilustraciones || 'ejemplos cotidianos'}
- Extensión deseada: ${answers.extension || 'mediana'}

Estructura: Título, Introducción, Desarrollo por puntos (cita textos bíblicos solo por referencia, sin transcribir versículos completos), Conclusión, Invitación y Oración final. Tono pastoral, cálido, alineado con la fe cristiana apostólica.`;
}

function SermonesContent() {
  const [mode, setMode] = useState('quick');
  const [topic, setTopic] = useState('');
  const [quizIndex, setQuizIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [answerDraft, setAnswerDraft] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  async function generate(promptData) {
    setLoading(true);
    setError('');
    setResult('');
    setSaved(false);
    try {
      const res = await fetch('/api/sermon', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: buildPrompt(promptData) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error generando el sermón.');
      setResult(data.text);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleQuickGenerate() {
    if (!topic.trim()) {
      setError('Escribe un tema primero.');
      return;
    }
    generate({ mode: 'quick', topic: topic.trim() });
  }

  function handleQuizNext() {
    const cur = QUIZ_QUESTIONS[quizIndex];
    const updated = { ...answers, [cur.key]: answerDraft.trim() };
    setAnswers(updated);
    setAnswerDraft('');

    if (quizIndex + 1 >= QUIZ_QUESTIONS.length) {
      generate({ mode: 'quiz', answers: updated });
    } else {
      setQuizIndex(quizIndex + 1);
    }
  }

  function startDictation(onResult) {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      alert('Este navegador no soporta dictado de voz.');
      return;
    }
    const rec = new SpeechRec();
    rec.lang = 'es-ES';
    rec.start();
    rec.onresult = (e) => onResult(e.results[0][0].transcript);
  }

  async function handleSave() {
    await saveItem('sermones', {
      title: mode === 'quick' ? topic : answers.tema || 'Sermón',
      body: result,
      createdAt: Date.now(),
    });
    setSaved(true);
  }

  function speak(text) {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
  }

  return (
    <main style={s.main}>
      <Link href="/dashboard" style={s.back}>← Volver</Link>
      <h1 style={s.title}>Generador de Prédicas</h1>

      <div style={s.toggleRow}>
        <button
          style={mode === 'quick' ? s.toggleActive : s.toggle}
          onClick={() => { setMode('quick'); setResult(''); setError(''); }}
        >
          Generador rápido
        </button>
        <button
          style={mode === 'quiz' ? s.toggleActive : s.toggle}
          onClick={() => { setMode('quiz'); setQuizIndex(0); setAnswers({}); setResult(''); setError(''); }}
        >
          Por cuestionario
        </button>
      </div>

      {mode === 'quick' && !loading && !result && (
        <div style={s.card}>
          <label style={s.label}>¿Sobre qué tema quieres predicar?</label>
          <div style={s.inputRow}>
            <textarea style={s.textarea} value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Ej: La fe en tiempos difíciles" />
            <button style={s.micBtn} onClick={() => startDictation(setTopic)}>🎤</button>
          </div>
          <button style={s.primaryBtn} onClick={handleQuickGenerate}>✨ Generar sermón</button>
        </div>
      )}

      {mode === 'quiz' && !loading && !result && (
        <div style={s.card}>
          <div style={s.progress}>
            {QUIZ_QUESTIONS.map((_, i) => (
              <span key={i} style={i < quizIndex ? s.dotDone : s.dot} />
            ))}
          </div>
          <label style={s.label}>{QUIZ_QUESTIONS[quizIndex].q}</label>
          <div style={s.inputRow}>
            <textarea style={s.textarea} value={answerDraft} onChange={(e) => setAnswerDraft(e.target.value)} placeholder="Escribe o dicta tu respuesta..." />
            <button style={s.micBtn} onClick={() => startDictation(setAnswerDraft)}>🎤</button>
          </div>
          <button style={s.primaryBtn} onClick={handleQuizNext}>
            {quizIndex + 1 >= QUIZ_QUESTIONS.length ? 'Generar sermón ✨' : 'Siguiente →'}
          </button>
        </div>
      )}

      {loading && <div style={s.card}>Generando tu prédica con IA, un momento…</div>}
      {error && <p style={s.error}>{error}</p>}

      {result && (
        <div style={s.card}>
          <div style={s.resultText}>{result}</div>
          <div style={s.toggleRow}>
            <button style={s.primaryBtn} onClick={() => speak(result)}>🔊 Escuchar</button>
            <button style={s.secondaryBtn} onClick={() => window.open('https://wa.me/?text=' + encodeURIComponent(result), '_blank')}>🟢 WhatsApp</button>
            <button style={s.secondaryBtn} onClick={() => (window.location.href = 'mailto:?subject=Prédica&body=' + encodeURIComponent(result))}>✉️ Correo</button>
          </div>
          <button style={s.primaryBtn} onClick={handleSave} disabled={saved}>
            {saved ? '✓ Guardado' : '💾 Guardar sermón'}
          </button>
          <button style={s.linkBtn} onClick={() => { setResult(''); setTopic(''); setAnswers({}); setQuizIndex(0); }}>
            Generar otro
          </button>
        </div>
      )}
    </main>
  );
}

export default function SermonesPage() {
  return (
    <ProtectedRoute>
      <SermonesContent />
    </ProtectedRoute>
  );
}

const s = {
  main: { minHeight: '100vh', background: '#F7F4EC', padding: 20, fontFamily: 'sans-serif', maxWidth: 480, margin: '0 auto' },
  back: { color: '#0A2342', textDecoration: 'none', fontSize: 14 },
  title: { color: '#0A2342', fontSize: 22 },
  toggleRow: { display: 'flex', gap: 8, marginBottom: 14 },
  toggle: { flex: 1, padding: 10, borderRadius: 12, border: '1px solid rgba(10,35,66,.15)', background: '#fff', color: '#0A2342', fontWeight: 600, cursor: 'pointer' },
  toggleActive: { flex: 1, padding: 10, borderRadius: 12, border: '1px solid #1F5C3F', background: '#1F5C3F', color: '#fff', fontWeight: 600, cursor: 'pointer' },
  card: { background: '#fff', borderRadius: 16, padding: 18, marginBottom: 14, boxShadow: '0 2px 10px rgba(10,35,66,.08)' },
  label: { display: 'block', fontWeight: 600, color: '#0A2342', marginBottom: 8, fontSize: 14.5 },
  inputRow: { display: 'flex', gap: 8, marginBottom: 12 },
  textarea: { flex: 1, minHeight: 70, padding: 10, borderRadius: 10, border: '1px solid rgba(10,35,66,.15)', fontFamily: 'inherit', fontSize: 14 },
  micBtn: { width: 42, height: 42, borderRadius: '50%', border: 'none', background: '#0A2342', color: '#fff', fontSize: 16, cursor: 'pointer' },
  primaryBtn: { width: '100%', padding: 11, borderRadius: 12, border: 'none', background: '#0A2342', color: '#fff', fontWeight: 600, cursor: 'pointer', marginBottom: 8 },
  secondaryBtn: { flex: 1, padding: 11, borderRadius: 12, border: '1px solid rgba(10,35,66,.2)', background: '#fff', color: '#0A2342', fontWeight: 600, cursor: 'pointer' },
  linkBtn: { width: '100%', padding: 8, background: 'none', border: 'none', color: '#6b6354', cursor: 'pointer', fontSize: 13 },
  progress: { display: 'flex', gap: 6, marginBottom: 14 },
  dot: { height: 5, flex: 1, borderRadius: 4, background: 'rgba(10,35,66,.12)' },
  dotDone: { height: 5, flex: 1, borderRadius: 4, background: '#C9A227' },
  resultText: { whiteSpace: 'pre-wrap', fontSize: 14.5, lineHeight: 1.7, marginBottom: 14 },
  error: { color: '#b04646', fontSize: 13.5 },
};
