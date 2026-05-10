import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

// Fetch real SOL & BTC price from CoinGecko free API (no key needed)
export async function GET() {
  try {
    const res = await fetch(
      'https://api.coingecko.com/api/v3/simple/price?ids=solana,bitcoin&vs_currencies=usd&include_24hr_change=true',
      {
        cache: 'no-store',
        headers: {
          'Accept': 'application/json',
        },
      }
    );

    if (!res.ok) throw new Error(`CoinGecko error: ${res.status}`);
    const data = await res.json();

    return NextResponse.json({
      solPrice: data?.solana?.usd ?? null,
      solChange24h: data?.solana?.usd_24h_change ?? null,
      btcPrice: data?.bitcoin?.usd ?? null,
      btcChange24h: data?.bitcoin?.usd_24h_change ?? null,
      timestamp: Date.now(),
    }, {
      headers: { 'Cache-Control': 'no-store, max-age=0' },
    });
  } catch (e) {
    console.warn('CoinGecko fetch failed:', e);
    // Fallback: try DexScreener SOL price
    try {
      const dexRes = await fetch(
        'https://api.dexscreener.com/latest/dex/tokens/So11111111111111111111111111111111111111112',
        { cache: 'no-store' }
      );
      const dexData = await dexRes.json();
      const solPair = dexData?.pairs?.[0];
      const solPrice = solPair ? parseFloat(solPair.priceUsd) : null;
      return NextResponse.json({
        solPrice,
        solChange24h: solPair?.priceChange?.h24 ?? null,
        btcPrice: null,
        btcChange24h: null,
        timestamp: Date.now(),
        source: 'dexscreener_fallback',
      }, {
        headers: { 'Cache-Control': 'no-store' },
      });
    } catch {
      return NextResponse.json({ solPrice: null, btcPrice: null, timestamp: Date.now(), error: true }, { status: 200 });
    }
  }
}
