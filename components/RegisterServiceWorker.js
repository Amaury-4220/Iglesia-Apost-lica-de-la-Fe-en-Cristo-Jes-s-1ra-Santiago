'use client';
// components/RegisterServiceWorker.js
// ------------------------------------------------------------------
// Registra el service worker (public/sw.js) apenas carga la app.
// Esto, junto con manifest.json, es lo que permite que el navegador
// ofrezca "Instalar app" / "Agregar a pantalla de inicio" usando
// el logo oficial como ícono.
// ------------------------------------------------------------------

import { useEffect } from 'react';

export default function RegisterServiceWorker() {
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // Si falla (por ejemplo en localhost sin https), no rompe la app.
      });
    }
  }, []);

  return null;
}
