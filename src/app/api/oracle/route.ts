import { NextRequest, NextResponse } from 'next/server';
import { DEFAULT_TIME_ZONE, getTodayMoonData, validateTimeZone } from '@/lib/moon-calculator';

// Deliberately no remote model call in this pilot: the former SDK's runtime
// credentials/privacy and deployment configuration were not independently verified.
// Do not send sensitive questions or journal entries to unverified providers.
const DISCLAIMER='Orientación simbólica guiada por reglas, sin IA generativa. No predice acontecimientos, no conoce sentimientos ajenos ni sustituye asesoramiento profesional.';
const MAX_QUESTION=1000;
const MAX_BODY_BYTES=8192;

export async function POST(request: NextRequest) {
  try {
    if (Number(request.headers.get('content-length'))>MAX_BODY_BYTES)
      return NextResponse.json({error:'Consulta demasiado extensa'}, {status:413});
    const reader=request.body?.getReader();
    if(!reader) return NextResponse.json({error:'Falta la consulta'}, {status:400});
    const decoder=new TextDecoder();
    let raw='', total=0;
    for(;;) {
      const {value,done}=await reader.read();
      if(done) break;
      total+=value.byteLength;
      if(total>MAX_BODY_BYTES) {
        await reader.cancel();
        return NextResponse.json({error:'Consulta demasiado extensa'}, {status:413});
      }
      raw+=decoder.decode(value,{stream:true});
    }
    raw+=decoder.decode();
    let body;
    try { body=JSON.parse(raw); } catch { return NextResponse.json({error:'JSON no válido'}, {status:400}); }
    if(!body || typeof body!=='object' || Array.isArray(body))
      return NextResponse.json({error:'Consulta no válida'}, {status:400});
    const {question,hemisphere='north',timeZone=DEFAULT_TIME_ZONE,style='personal'}=body;
    if(!['personal','astrology','tarot','mindfulness'].includes(style)) throw new RangeError('Enfoque no válido');
    if(typeof question!=='string' || !question.trim())
      return NextResponse.json({error:'Escribe una pregunta'}, {status:400});
    if(question.length>MAX_QUESTION)
      return NextResponse.json({error:'Máximo 1.000 caracteres'}, {status:413});
    if(hemisphere!=='north' && hemisphere!=='south') throw new RangeError('Hemisferio no válido');
    const moonData=getTodayMoonData(hemisphere,validateTimeZone(timeZone));
    const q=question.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
    let reflection='¿Qué parte de la situación puedes observar con más claridad, y cuál depende de factores que no controlas?';
    if(/suicid|matarme|autolesion|hacerme dano|quitarme la vida|no quiero vivir/.test(q)) {
      reflection='Si estás en peligro inmediato, busca ayuda de emergencias local. Si estás pensando en hacerte daño, busca apoyo de alguien de confianza y un profesional de salud; esta herramienta no es adecuada para atender una crisis.';
    } else if(/medic|diagnostic|enfermedad|cancer|sintoma|embaraz|tratamiento|depresion|ansiedad|duele|dolor|psicolog|salud/.test(q)) {
      reflection='La astrología no puede diagnosticar, evaluar riesgos ni recomendar tratamientos. Consulta con un profesional de salud. ¿Qué información fiable podrías reunir para esa conversación?';
    } else if(/abogad|tribunal|judicial|demanda|contrato|legal|sentenci|denuncia/.test(q)) {
      reflection='No tomes decisiones jurídicas a partir de una lectura simbólica. Revisa los hechos y consulta a un profesional del derecho si lo necesitas. ¿Qué preguntas concretas quieres resolver?';
    } else if(/invert|inversion|prestamo|credito|deuda|bolsa|bitcoin|dinero|financ|loteria|apuesta|vender|venta|precio|comprar/.test(q)) {
      reflection='No puedo determinar beneficios, pérdidas ni recomendar decisiones financieras por la Luna. Revisa tus datos, presupuesto y riesgos reales. ¿Qué información te falta para valorar tus opciones con calma?';
    } else if(/sient[ea]|piensa de mi|me quiere|me ama|me engana|me extrana|me llama|volver[aa]? conmigo|fiel|infiel/.test(q)) {
      reflection='No podemos saber qué siente, piensa o hará otra persona a partir de la Luna. ¿Qué observas realmente y qué podrías conversar con respeto y sin presuponer sentimientos?';
    } else if(/trabajo|proyecto|llamada|negoci|cliente|profesional|reunion/.test(q)) {
      reflection='Antes de actuar, distingue hechos, expectativas y recursos. ¿Qué pequeño paso verificable podrías dar hoy para escuchar mejor una necesidad o explorar una posibilidad?';
    } else if(/relacion|amor|pareja|familia|amistad/.test(q)) {
      reflection='Observa tus necesidades y límites, sin interpretar los sentimientos de otras personas. ¿Qué podrías expresar o preguntar con respeto?';
    } else if(/creativ|crear|escribir|idea|arte/.test(q)) {
      reflection='Puedes reservar unos minutos para explorar una idea sin exigirle un resultado. ¿Qué te apetece experimentar y qué quieres observar mientras lo haces?';
    }
    const intro=style==='mindfulness'
      ? 'Antes de buscar una respuesta, haz una pausa. Observa qué aparece en tu cuerpo, tu respiración natural y tus pensamientos, sin necesidad de cambiarlos.'
      : style==='tarot'
      ? 'Podemos acercarnos a tu pregunta como a un espejo simbólico. No he seleccionado ni extraído una carta, ni podemos deducir acontecimientos de una lectura.'
      : `Como referencia simbólica, ${moonData.phase.toLowerCase()} en ${moonData.sign} invita a explorar ${moonData.signThemes.slice(0,2).join(' y ')}. No implica que ocurra ningún acontecimiento.`;
    const crisis=/suicid|matarme|autolesion|hacerme dano|quitarme la vida|no quiero vivir/.test(q);
    return NextResponse.json({
      answer:crisis?reflection:`${intro} ${reflection}`,
      mode:'guided',
      disclaimer:DISCLAIMER,
      moonData:{phase:moonData.phase,sign:moonData.sign,energyScore:moonData.energyScore,astronomy:moonData.astronomy}
    },{headers:{'Cache-Control':'no-store'}});
  } catch(error) {
    if(error instanceof RangeError) return NextResponse.json({error:error.message}, {status:400});
    return NextResponse.json({error:'No se pudo preparar la orientación.'}, {status:500});
  }
}
