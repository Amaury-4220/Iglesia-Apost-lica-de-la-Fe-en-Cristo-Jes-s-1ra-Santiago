'use client';
// app/dashboard/estudios/page.js
import Link from 'next/link';
import ProtectedRoute from '../../../components/ProtectedRoute';

const PLANES = [
  { emoji: '🙏', title: 'Plan de Fe — 7 días', desc: 'Observación · Interpretación · Aplicación' },
  { emoji: '❤️', title: 'Plan de Familia — 5 días', desc: 'Guía inductiva paso a paso' },
  { emoji: '✨', title: 'Plan de Salvación — 3 días', desc: 'Para nuevos creyentes' },
];

function EstudiosContent() {
  return (
    <main style={s.main}>
      <Link href="/dashboard" style={s.back}>← Volver</Link>
      <h1 style={s.title}>Planes de Estudio</h1>
      {PLANES.map((p) => (
        <div key={p.title} style={s.card}>
          <span style={s.emoji}>{p.emoji}</span>
          <div>
            <div style={s.cardTitle}>{p.title}</div>
            <div style={s.cardDesc}>{p.desc}</div>
          </div>
        </div>
      ))}
    </main>
  );
}

export default function EstudiosPage() {
  return (
    <ProtectedRoute>
      <EstudiosContent />
    </ProtectedRoute>
  );
}

const s = {
  main: { minHeight: '100vh', background: '#F7F4EC', padding: 20, fontFamily: 'sans-serif', maxWidth: 480, margin: '0 auto' },
  back: { color: '#0A2342', textDecoration: 'none', fontSize: 14 },
  title: { color: '#0A2342', fontSize: 22, marginBottom: 14 },
  card: { display: 'flex', alignItems: 'center', gap: 12, background: '#fff', borderRadius: 16, padding: 16, marginBottom: 12, boxShadow: '0 2px 10px rgba(10,35,66,.08)' },
  emoji: { fontSize: 28 },
  cardTitle: { fontWeight: 600, color: '#0A2342' },
  cardDesc: { fontSize: 12, color: '#8a8270' },
};
