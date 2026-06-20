'use client';
// app/dashboard/notas/page.js
import { useEffect, useState } from 'react';
import Link from 'next/link';
import ProtectedRoute from '../../../components/ProtectedRoute';
import { saveItem, getAllItems, deleteItem } from '../../../lib/storage';

function NotasContent() {
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');

  async function refresh() {
    setNotes(await getAllItems('notas'));
  }

  useEffect(() => { refresh(); }, []);

  function startDictation() {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) { alert('Este navegador no soporta dictado de voz.'); return; }
    const rec = new SpeechRec();
    rec.lang = 'es-ES';
    rec.start();
    rec.onresult = (e) => setBody((prev) => (prev ? prev + ' ' : '') + e.results[0][0].transcript);
  }

  async function handleSave() {
    if (!body.trim()) return;
    await saveItem('notas', { title: title.trim(), body: body.trim() });
    setTitle(''); setBody('');
    refresh();
  }

  async function handleDelete(id) {
    await deleteItem('notas', id);
    refresh();
  }

  return (
    <main style={s.main}>
      <Link href="/dashboard" style={s.back}>← Volver</Link>
      <h1 style={s.title}>Mis Notas</h1>

      <div style={s.card}>
        <input style={s.input} placeholder="Título" value={title} onChange={(e) => setTitle(e.target.value)} />
        <textarea style={s.textarea} placeholder="Escribe aquí, o usa el micrófono para dictar…" value={body} onChange={(e) => setBody(e.target.value)} />
        <div style={s.row}>
          <button style={s.micBtn} onClick={startDictation}>🎤</button>
          <button style={s.primaryBtn} onClick={handleSave}>💾 Guardar nota</button>
        </div>
      </div>

      {notes.length === 0 && <p style={s.empty}>Aún no tienes notas.</p>}

      {notes.map((n) => (
        <div key={n.id} style={s.noteItem}>
          <button style={s.del} onClick={() => handleDelete(n.id)}>🗑️</button>
          <div style={s.noteTitle}>{n.title || 'Sin título'}</div>
          <div style={s.noteBody}>{n.body}</div>
          <div style={s.row}>
            <button style={s.secondaryBtn} onClick={() => window.open('https://wa.me/?text=' + encodeURIComponent(n.body), '_blank')}>🟢 WhatsApp</button>
            <button style={s.secondaryBtn} onClick={() => (window.location.href = 'mailto:?subject=' + encodeURIComponent(n.title || 'Nota') + '&body=' + encodeURIComponent(n.body))}>✉️ Correo</button>
          </div>
        </div>
      ))}
    </main>
  );
}

export default function NotasPage() {
  return (
    <ProtectedRoute>
      <NotasContent />
    </ProtectedRoute>
  );
}

const s = {
  main: { minHeight: '100vh', background: '#F7F4EC', padding: 20, fontFamily: 'sans-serif', maxWidth: 480, margin: '0 auto' },
  back: { color: '#0A2342', textDecoration: 'none', fontSize: 14 },
  title: { color: '#0A2342', fontSize: 22 },
  card: { background: '#fff', borderRadius: 16, padding: 16, marginBottom: 16, boxShadow: '0 2px 10px rgba(10,35,66,.08)' },
  input: { width: '100%', padding: 10, borderRadius: 10, border: '1px solid rgba(10,35,66,.15)', marginBottom: 8, fontSize: 14 },
  textarea: { width: '100%', minHeight: 80, padding: 10, borderRadius: 10, border: '1px solid rgba(10,35,66,.15)', fontFamily: 'inherit', fontSize: 14, marginBottom: 10 },
  row: { display: 'flex', gap: 8 },
  micBtn: { width: 46, height: 42, borderRadius: 10, border: 'none', background: '#0A2342', color: '#fff', fontSize: 16, cursor: 'pointer' },
  primaryBtn: { flex: 1, padding: 11, borderRadius: 10, border: 'none', background: '#0A2342', color: '#fff', fontWeight: 600, cursor: 'pointer' },
  secondaryBtn: { flex: 1, padding: 9, borderRadius: 10, border: '1px solid rgba(10,35,66,.2)', background: '#fff', color: '#0A2342', fontWeight: 600, fontSize: 12.5, cursor: 'pointer' },
  empty: { textAlign: 'center', color: '#9a917c', fontSize: 13.5 },
  noteItem: { background: '#fff', borderRadius: 14, padding: 14, marginBottom: 10, boxShadow: '0 2px 8px rgba(10,35,66,.06)', position: 'relative' },
  del: { position: 'absolute', top: 10, right: 10, background: 'none', border: 'none', color: '#b04646', cursor: 'pointer' },
  noteTitle: { fontWeight: 700, color: '#0A2342', marginBottom: 4 },
  noteBody: { fontSize: 13.5, whiteSpace: 'pre-wrap', marginBottom: 10 },
};
