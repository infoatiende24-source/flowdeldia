import { NextRequest, NextResponse } from 'next/server';
import { getTodayMoonData } from '@/lib/moon-calculator';

export async function POST(req: NextRequest) {
  try {
    const { question, hemisphere = 'north' } = await req.json();

    if (!question || typeof question !== 'string') {
      return NextResponse.json({ error: 'Question is required' }, { status: 400 });
    }

    // Get current moon data for context (with hemisphere awareness)
    const moonData = getTodayMoonData(hemisphere as 'north' | 'south');

    // Use z-ai-web-dev-sdk for LLM
    const ZAI = await import('z-ai-web-dev-sdk');
    const zai = await ZAI.default.create();

    const systemPrompt = `Eres el Oráculo del Flujo, una guía espiritual y astrológica que responde preguntas sobre las energías del día basándose en la Luna.

Datos astrales de hoy (${moonData.dateStr}):
- Hemisferio: ${hemisphere === 'south' ? 'Sur' : 'Norte'}
- Estación actual: ${moonData.season}
- Fase lunar: ${moonData.phase} ${moonData.phaseEmoji}
- Luna en: ${moonData.sign} ${moonData.signEmoji}
- Elemento: ${moonData.signElement}
- Temas del signo: ${moonData.signThemes.join(', ')}
- Energía general: ${moonData.energyScore}/10
- Iluminación: ${moonData.illumination}%
- Consejo del día: ${moonData.dailyAdvice}
- Actividades favorecidas: ${moonData.favorable.join(', ')}
- Actividades a evitar: ${moonData.avoid.join(', ')}

INSTRUCCIONES DE RESPUESTA:
1. Responde SIEMPRE en español
2. Sé conciso pero profundo (3-5 frases máximo)
3. Conecta la pregunta del usuario con la energía lunar actual
4. Da orientación práctica, no predicciones fatalistas
5. Usa un tono cálido, sabio y empoderador
6. Menciona la fase lunar y/o el signo actual como contexto
7. Si la pregunta no tiene relación con energías, redirige sutilmente hacia cómo la energía disponible puede ayudar
8. Nunca digas "no puedo predecir" o "no soy adivino" — simplemente da la orientación
9. No uses formato markdown, escribe de forma natural
10. No uses asteriscos ni negritas`;

    const result = await zai.chat.completions.create({
      model: 'glm-4-flash',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: question },
      ],
      temperature: 0.7,
      max_tokens: 300,
    });

    const answer = result?.choices?.[0]?.message?.content || 'La energía del día te pide paciencia. Vuelve a preguntar en unos momentos.';

    return NextResponse.json({ answer, moonData: { phase: moonData.phase, sign: moonData.sign, energyScore: moonData.energyScore } });
  } catch (error) {
    console.error('Oracle error:', error);
    return NextResponse.json(
      { answer: 'El oráculo necesita un momento de silencio. Inténtalo de nuevo.' },
      { status: 200 }
    );
  }
}