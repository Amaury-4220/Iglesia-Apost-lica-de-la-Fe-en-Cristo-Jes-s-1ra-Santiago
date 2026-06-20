'use client';
// app/login/page.js
// ------------------------------------------------------------------
// Página de inicio de sesión. Si ya hay sesión activa, redirige
// automáticamente al dashboard sin mostrar el formulario.
// ------------------------------------------------------------------

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { login, isAuthenticated } from '../../lib/auth';

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Si ya hay sesión activa, saltar directo al dashboard.
  useEffect(() => {
    if (isAuthenticated()) {
      router.replace('/dashboard');
    }
  }, [router]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password.trim()) {
      setError('Por favor completa usuario y contraseña.');
      return;
    }

    setLoading(true);
    try {
      await login(username.trim(), password);
      router.push('/dashboard');
    } catch (err) {
      setError(err.message || 'No se pudo iniciar sesión.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-wrap">
      <div className="login-card">
        <div className="logo-circle">
          {/* Reemplaza /logo-iglesia.png con el archivo real del logo */}
          <img src="/logo-iglesia.png" alt="Logo Iglesia Apostólica" />
        </div>

        <h1 className="brand-name">Danny Carter</h1>
        <p className="brand-sub">Ministro de Dios</p>
        <p className="brand-church">Iglesia Apostólica de la Fe en Cristo Jesús — 1ra Santiago</p>

        <form onSubmit={handleSubmit} className="login-form">
          <label htmlFor="username">Usuario</label>
          <input
            id="username"
            type="text"
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Tu usuario"
          />

          <label htmlFor="password">Contraseña</label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />

          {error && <p className="login-error">{error}</p>}

          <button type="submit" disabled={loading} className="login-btn">
            {loading ? 'Verificando…' : 'Entrar'}
          </button>
        </form>
      </div>

      <style jsx>{`
        .login-wrap {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
          background: linear-gradient(135deg, #061528 0%, #0a2342 55%, #123861 100%);
        }
        .login-card {
          width: 100%;
          max-width: 380px;
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid rgba(212, 175, 55, 0.25);
          border-radius: 22px;
          padding: 36px 28px;
          text-align: center;
          backdrop-filter: blur(6px);
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.35);
          animation: cardIn 0.5s ease;
        }
        @keyframes cardIn {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .logo-circle {
          width: 84px;
          height: 84px;
          margin: 0 auto 16px;
          border-radius: 50%;
          overflow: hidden;
          border: 2px solid #d4af37;
          box-shadow: 0 0 16px rgba(212, 175, 55, 0.35);
          animation: glow 3s ease-in-out infinite;
        }
        .logo-circle img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        @keyframes glow {
          0%, 100% { box-shadow: 0 0 8px rgba(212, 175, 55, 0.25); }
          50% { box-shadow: 0 0 22px rgba(212, 175, 55, 0.55); }
        }
        .brand-name {
          color: #fff;
          font-size: 26px;
          font-weight: 700;
          margin: 0;
          font-family: Georgia, serif;
        }
        .brand-sub {
          color: #d4af37;
          font-size: 13px;
          letter-spacing: 0.6px;
          text-transform: uppercase;
          margin: 2px 0 0;
        }
        .brand-church {
          color: #9fb3cc;
          font-size: 11.5px;
          margin: 6px 0 26px;
          line-height: 1.4;
        }
        .login-form {
          display: flex;
          flex-direction: column;
          gap: 6px;
          text-align: left;
        }
        .login-form label {
          color: #cdd8e6;
          font-size: 12.5px;
          margin-top: 10px;
        }
        .login-form input {
          padding: 11px 14px;
          border-radius: 12px;
          border: 1px solid rgba(255, 255, 255, 0.15);
          background: rgba(255, 255, 255, 0.06);
          color: #fff;
          font-size: 14px;
          outline: none;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }
        .login-form input:focus {
          border-color: #d4af37;
          box-shadow: 0 0 0 3px rgba(212, 175, 55, 0.18);
        }
        .login-error {
          color: #ff8a8a;
          font-size: 12.5px;
          margin: 8px 0 0;
        }
        .login-btn {
          margin-top: 22px;
          padding: 12px;
          border-radius: 12px;
          border: none;
          background: linear-gradient(135deg, #d4af37, #c9a227);
          color: #0a2342;
          font-weight: 700;
          font-size: 14.5px;
          cursor: pointer;
          transition: transform 0.15s ease, box-shadow 0.2s ease;
        }
        .login-btn:hover:not(:disabled) {
          box-shadow: 0 4px 18px rgba(212, 175, 55, 0.35);
        }
        .login-btn:active:not(:disabled) {
          transform: scale(0.97);
        }
        .login-btn:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }
      `}</style>
    </div>
  );
}
