import { NextResponse } from 'next/server';
import { fetchTrendingSolana, generateMockTokens } from '@/lib/dataService';

// Force dynamic - NEVER cache this on Vercel/Edge
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
    const tokens = await fetchTrendingSolana();
    return NextResponse.json(tokens, {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
        'Pragma': 'no-cache',
      },
    });
  } catch {
    const mock = generateMockTokens(40);
    return NextResponse.json(mock, {
      headers: { 'Cache-Control': 'no-store' },
    });
  }
}
