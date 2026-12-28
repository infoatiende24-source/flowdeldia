import { NextRequest, NextResponse } from 'next/server';
import { DEFAULT_TIME_ZONE, getTodayMoonData, validateTimeZone } from '@/lib/moon-calculator';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const hemisphere = searchParams.get('hemisphere') ?? 'north';
    if (hemisphere !== 'north' && hemisphere !== 'south') throw new RangeError('Hemisferio no válido');
    const timeZone = validateTimeZone(searchParams.get('timeZone') ?? DEFAULT_TIME_ZONE);
    return NextResponse.json(getTodayMoonData(hemisphere,timeZone), { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    if (error instanceof RangeError) return NextResponse.json({error: error.message}, {status:400});
    return NextResponse.json({error:'No se pudieron calcular los datos lunares.'}, {status:500});
  }
}
