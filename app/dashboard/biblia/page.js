'use client';
// app/dashboard/biblia/page.js
import { useState } from 'react';
import Link from 'next/link';
import ProtectedRoute from '../../../components/ProtectedRoute';

const VERSIONS = ['RVR1960', 'NVI', 'TLA', 'DHH'];

function BibliaContent() {
  const [version, setVersion] = useState('RVR1960');
  const [ref, setRef] = useState('Salmos 23');

  function startDictation() {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) { alert('Este navegador no soporta dictado de voz.'); return; }
    const rec = new SpeechRec();
    rec.lang = 'es-ES';
    rec.start();
    rec.onresult = (e) => setRef(e.results[0][0].transcript);
  }

  function speak(text) {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
  }

  const demoText = `[Texto de muestra] Pasaje de "${ref}" en ${version} — conecta una API bíblica con licencia (ej. API.Bible) para mostrar el texto real y completo.`;

  return (
    <main style={s.main}>
      <Link href="/dashboard" style={s.back}>← Volver</Link>
      <h1 style={s.title}>Biblia</h1>

      <div style={s.tabs}>
        {VERSIONS.map((v) => (
          <button key={v} style={v === version ? s.tabActive : s.tab} onClick={() => setVersion(v)}>{v}</button>
        ))}
      </div>

      <div style={s.row}>
        <input style={s.input} value={ref} onChange={(e) => setRef(e.target.value)} placeholder="Ej: Juan 3:16" />
        <button style={s.micBtn} onClick={startDictation}>🎤</button>
      </div>

      <div style={s.banner}>
        ⚠️ Modo demostración: para el texto bíblico real y completo de NVI, TLA, DHH (y distribución de RVR1960) se necesita conectar una API bíblica con licencia.
      </div>

      <div style={s.card}>
        <h3 style={s.ref}>{ref}</h3>
        <p style={s.text}>{demoText}</p>
      </div>

      <div style={s.rowButtons}>
        <button style={s.primaryBtn} onClick={() => speak(demoText)}>🔊 Escuchar</button>
        <button style={s.secondaryBtn} onClick={() => window.open('https://wa.me/?text=' + encodeURIComponent(ref + ': ' + demoText), '_blank')}>🟢 WhatsApp</button>
      </div>
    </main>
  );
}

export default function BibliaPage() {
  return (
    <ProtectedRoute>
      <BibliaContent />
    </ProtectedRoute>
  );
}

const s = {
  main: { minHeight: '100vh', background: '#F7F4EC', padding: 20, fontFamily: 'sans-serif', maxWidth: 480, margin: '0 auto' },
  back: { color: '#0A2342', textDecoration: 'none', fontSize: 14 },
  title: { color: '#0A2342', fontSize: 22 },
  tabs: { display: 'flex', gap: 8, margin: '12px 0', flexWrap: 'wrap' },
  tab: { padding: '7px 14px', borderRadius: 20, border: '1px solid rgba(10,35,66,.15)', background: '#fff', fontSize: 13, fontWeight: 600, color: '#0A2342', cursor: 'pointer' },
  tabActive: { padding: '7px 14px', borderRadius: 20, border: '1px solid #0A2342', background: '#0A2342', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer' },
  row: { display: 'flex', gap: 8, marginBottom: 10 },
  input: { flex: 1, padding: 10, borderRadius: 10, border: '1px solid rgba(10,35,66,.15)', fontSize: 14 },
  micBtn: { width: 42, height: 42, borderRadius: 10, border: 'none', background: '#0A2342', color: '#fff', cursor: 'pointer' },
  banner: { background: '#FBF0D9', color: '#6b4d12', borderRadius: 12, padding: 10, fontSize: 12, marginBottom: 12, border: '1px dashed #C9A227' },
  card: { background: '#fff', borderRadius: 16, padding: 18, marginBottom: 14, boxShadow: '0 2px 10px rgba(10,35,66,.06)' },
  ref: { color: '#0A2342', margin: '0 0 8px' },
  text: { fontSize: 15, lineHeight: 1.7, margin: 0 },
  rowButtons: { display: 'flex', gap: 8 },
  primaryBtn: { flex: 1, padding: 11, borderRadius: 10, border: 'none', background: '#0A2342', color: '#fff', fontWeight: 600, cursor: 'pointer' },
  secondaryBtn: { flex: 1, padding: 11, borderRadius: 10, border: '1px solid rgba(10,35,66,.2)', background: '#1F9E50', color: '#fff', fontWeight: 600, cursor: 'pointer' },
};
