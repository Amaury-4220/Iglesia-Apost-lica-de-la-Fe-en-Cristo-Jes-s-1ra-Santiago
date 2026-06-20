'use client';
// app/page.js
// ------------------------------------------------------------------
// Punto de entrada de la app. Decide a dónde mandar al usuario:
//  - Con sesión activa  -> /dashboard
//  - Sin sesión activa  -> /login
// ------------------------------------------------------------------

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { isAuthenticated } from '../lib/auth';

export default function RootPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace(isAuthenticated() ? '/dashboard' : '/login');
  }, [router]);

  return null;
}
