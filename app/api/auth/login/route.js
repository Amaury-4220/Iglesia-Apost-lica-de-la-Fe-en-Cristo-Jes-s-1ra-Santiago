// app/api/auth/login/route.js
// ------------------------------------------------------------------
// Valida las credenciales en el SERVIDOR (nunca en el cliente).
//
// Ahora la app soporta VARIAS personas del ministerio, no solo a
// Danny Carter. La lista de miembros vive en la variable de entorno
// DC_USERS, como un JSON con este formato:
//
//   [
//     { "username": "dannycarter", "password": "claveSegura1", "name": "Danny Carter", "role": "admin" },
//     { "username": "hermanajuana", "password": "claveSegura2", "name": "Juana Pérez", "role": "miembro" }
//   ]
//
// IMPORTANTE (seguridad):
// Por simplicidad las contraseñas se comparan en texto plano contra el
// valor de la variable de entorno (que nunca se sube al repositorio).
// Para un ministerio con más miembros o mayor exigencia de seguridad,
// lo ideal es migrar esto a una base de datos con contraseñas con hash
// (bcrypt) y una librería como NextAuth.js.
// ------------------------------------------------------------------

import { NextResponse } from 'next/server';
import crypto from 'crypto';

function getUsers() {
  try {
    return JSON.parse(process.env.DC_USERS || '[]');
  } catch {
    return [];
  }
}

export async function POST(request) {
  const { username, password } = await request.json();

  const users = getUsers();

  if (!users.length) {
    return NextResponse.json(
      { error: 'No hay miembros configurados en el servidor (revisa DC_USERS).' },
      { status: 500 }
    );
  }

  const user = users.find((u) => u.username === username && u.password === password);

  if (!user) {
    return NextResponse.json(
      { error: 'Usuario o contraseña incorrectos.' },
      { status: 401 }
    );
  }

  // Token simple de sesión (no es un JWT firmado; suficiente para
  // identificar la sesión en el cliente en esta app de uso interno).
  const token = crypto.randomBytes(24).toString('hex');

  return NextResponse.json({
    token,
    name: user.name || user.username,
    role: user.role || 'miembro',
  });
}
