'use client';
// app/dashboard/page.js
// ------------------------------------------------------------------
// Dashboard protegido. Aquí se integran las herramientas existentes
// de la app (Biblia, Sermones, Notas, etc.). De momento muestra los
// accesos y los controles de sesión / respaldo de datos.
// ------------------------------------------------------------------

import ProtectedRoute from '../../components/ProtectedRoute';
import { logout, getSession } from '../../lib/auth';
import { exportAllData } from '../../lib/storage';
import { useRouter } from 'next/navigation';

function DashboardContent() {
  const router = useRouter();
  const session = getSession();

  function handleLogout() {
    logout();
    router.replace('/login');
  }

  async function handleExport() {
    await exportAllData();
  }

  return (
    <main style={styles.main}>
      <header style={styles.header}>
        <div>
          <h1 style={styles.title}>Danny Carter</h1>
          <p style={styles.subtitle}>Sesión activa: {session?.name || session?.username}</p>
        </div>
        <button onClick={handleLogout} style={styles.logoutBtn}>
          Cerrar sesión
        </button>
      </header>

      <section style={styles.grid}>
        <a href="/dashboard/biblia" style={styles.card}>📖 Biblias</a>
        <a href="/dashboard/sermones" style={styles.card}>✍️ Sermones</a>
        <a href="/dashboard/notas" style={styles.card}>📓 Notas</a>
        <a href="/dashboard/estudios" style={styles.card}>📚 Planes de Estudio</a>
      </section>

      <button onClick={handleExport} style={styles.exportBtn}>
        💾 Exportar todos mis datos (respaldo .json)
      </button>
    </main>
  );
}

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  );
}

const styles = {
  main: { minHeight: '100vh', background: '#F7F4EC', padding: 24, fontFamily: 'sans-serif' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  title: { color: '#0A2342', margin: 0 },
  subtitle: { color: '#6b6354', fontSize: 13, margin: 0 },
  logoutBtn: { background: '#7A2333', color: '#fff', border: 'none', borderRadius: 10, padding: '8px 14px', cursor: 'pointer' },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 24 },
  card: { display: 'block', background: '#fff', borderRadius: 16, padding: 20, textAlign: 'center', color: '#0A2342', fontWeight: 600, textDecoration: 'none', boxShadow: '0 2px 10px rgba(10,35,66,.08)' },
  exportBtn: { width: '100%', padding: 12, borderRadius: 12, border: 'none', background: '#0A2342', color: '#fff', fontWeight: 600, cursor: 'pointer' },
};
