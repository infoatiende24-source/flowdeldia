import { NextRequest, NextResponse } from 'next/server';
import { getWeeklyMoonData, type Hemisphere } from '@/lib/moon-calculator';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const hemisphere = (searchParams.get('hemisphere') === 'south' ? 'south' : 'north') as Hemisphere;
    const data = getWeeklyMoonData(hemisphere);
    return NextResponse.json(data, { headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' } });
  } catch (error) {
    console.error('Error calculating weekly data:', error);
    return NextResponse.json({ error: 'Failed to calculate weekly data' }, { status: 500 });
  }
}