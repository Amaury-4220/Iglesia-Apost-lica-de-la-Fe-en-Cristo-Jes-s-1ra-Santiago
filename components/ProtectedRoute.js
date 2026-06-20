'use client';
// components/ProtectedRoute.js
// ------------------------------------------------------------------
// Envuelve cualquier página privada. Verifica la sesión en el cliente:
//  - Si no hay sesión válida -> redirige a /login
//  - Si hay sesión válida -> muestra el contenido (children)
// ------------------------------------------------------------------

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { isAuthenticated } from '../lib/auth';

export default function ProtectedRoute({ children }) {
  const router = useRouter();
  const [checked, setChecked] = useState(false);
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    if (isAuthenticated()) {
      setAllowed(true);
    } else {
      router.replace('/login');
    }
    setChecked(true);
  }, [router]);

  if (!checked) {
    return <div style={{ padding: 40, textAlign: 'center', color: '#9fb3cc' }}>Verificando sesión…</div>;
  }

  if (!allowed) {
    // Mientras router.replace hace efecto, no mostrar nada del contenido privado.
    return null;
  }

  return children;
}
