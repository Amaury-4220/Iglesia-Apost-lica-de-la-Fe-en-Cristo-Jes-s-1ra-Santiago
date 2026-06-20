// app/api/sermon/route.js
// ------------------------------------------------------------------
// Genera un sermón llamando a la API de Anthropic DESDE EL SERVIDOR.
// La API key (ANTHROPIC_API_KEY) vive en una variable de entorno y
// nunca se envía ni se expone al navegador del usuario.
// ------------------------------------------------------------------

import { NextResponse } from 'next/server';

export async function POST(request) {
  const { prompt } = await request.json();

  if (!prompt || !prompt.trim()) {
    return NextResponse.json({ error: 'Falta el contenido del sermón a generar.' }, { status: 400 });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: 'No hay API key configurada en el servidor (revisa ANTHROPIC_API_KEY en Vercel).' },
      { status: 500 }
    );
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 1500,
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error('Error de Anthropic:', errText);
      return NextResponse.json({ error: 'La IA no pudo generar el sermón. Intenta de nuevo.' }, { status: 502 });
    }

    const data = await response.json();
    const text = (data.content || [])
      .filter((b) => b.type === 'text')
      .map((b) => b.text)
      .join('\n');

    return NextResponse.json({ text: text || 'No se generó contenido.' });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Error de conexión con la IA.' }, { status: 500 });
  }
}
