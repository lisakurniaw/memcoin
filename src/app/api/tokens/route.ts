import { NextResponse } from 'next/server';
import { fetchTrendingSolana, generateMockTokens } from '@/lib/dataService';

export const revalidate = 30;

export async function GET() {
  try {
    const tokens = await fetchTrendingSolana();
    return NextResponse.json(tokens);
  } catch {
    const mock = generateMockTokens(40);
    return NextResponse.json(mock);
  }
}
