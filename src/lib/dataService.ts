import { TokenPair, WhaleAlert } from './types';
import { enrichTokenWithAI } from './aiEngine';

const DEX_BASE = 'https://api.dexscreener.com/latest/dex';
const DEX_TOKEN_PROFILES = 'https://api.dexscreener.com/token-profiles/latest/v1';
const DEX_BOOSTS = 'https://api.dexscreener.com/token-boosts/top/v1';

// ── DexScreener API ───────────────────────────────────────────────────────────
// Uses multiple endpoints as fallback for reliability

// Fetch top Solana pairs via search of popular meme tokens
async function fetchBySearch(queries: string[]): Promise<Record<string, unknown>[]> {
  const results: Record<string, unknown>[] = [];
  // Batch 3 queries in parallel to avoid rate limits
  const batches: string[][] = [];
  for (let i = 0; i < queries.length; i += 3) batches.push(queries.slice(i, i + 3));

  for (const batch of batches) {
    await Promise.allSettled(
      batch.map(async (q) => {
        const res = await fetch(`${DEX_BASE}/search?q=${q}`, {
          cache: 'no-store',
          headers: { 'Accept': 'application/json' },
        });
        if (!res.ok) return;
        const data = await res.json();
        const pairs = (data.pairs ?? []) as Record<string, unknown>[];
        pairs
          .filter((p) => p.chainId === 'solana' && (p.marketCap as number) > 5000)
          .slice(0, 3)
          .forEach((p) => results.push(p));
      })
    );
  }
  return results;
}

// Fetch via token-profiles endpoint (no auth needed)
async function fetchTokenProfiles(): Promise<Record<string, unknown>[]> {
  const res = await fetch(DEX_TOKEN_PROFILES, {
    cache: 'no-store',
    headers: { 'Accept': 'application/json' },
  });
  if (!res.ok) throw new Error(`profiles ${res.status}`);
  const data = await res.json();
  // data is an array of { tokenAddress, url, ... }
  const profiles = Array.isArray(data) ? data : [];
  const solanaPairs: Record<string, unknown>[] = [];

  // Fetch pairs for each profile address (batch)
  const addresses = profiles
    .filter((p: Record<string, unknown>) => p.chainId === 'solana' || !p.chainId)
    .slice(0, 20)
    .map((p: Record<string, unknown>) => p.tokenAddress as string)
    .filter(Boolean);

  if (addresses.length === 0) return [];

  // DexScreener allows comma-separated addresses
  const chunks: string[][] = [];
  for (let i = 0; i < addresses.length; i += 5) chunks.push(addresses.slice(i, i + 5));

  for (const chunk of chunks) {
    const res2 = await fetch(`${DEX_BASE}/tokens/${chunk.join(',')}`, {
      cache: 'no-store',
    });
    if (!res2.ok) continue;
    const d2 = await res2.json();
    const pairs = (d2.pairs ?? []) as Record<string, unknown>[];
    pairs
      .filter((p) => p.chainId === 'solana' && (p.marketCap as number) > 1000)
      .forEach((p) => solanaPairs.push(p));
  }

  return solanaPairs;
}

// Fetch via top boosts
async function fetchTopBoosts(): Promise<Record<string, unknown>[]> {
  const res = await fetch(DEX_BOOSTS, {
    cache: 'no-store',
    headers: { 'Accept': 'application/json' },
  });
  if (!res.ok) throw new Error(`boosts ${res.status}`);
  const data = await res.json();
  const boosts = Array.isArray(data) ? data : [];

  const solBoosts = boosts
    .filter((b: Record<string, unknown>) => b.chainId === 'solana')
    .slice(0, 20);

  if (solBoosts.length === 0) return [];

  const addresses = solBoosts
    .map((b: Record<string, unknown>) => b.tokenAddress as string)
    .filter(Boolean);

  const res2 = await fetch(`${DEX_BASE}/tokens/${addresses.join(',')}`, {
    cache: 'no-store',
  });
  if (!res2.ok) return [];
  const d2 = await res2.json();
  return ((d2.pairs ?? []) as Record<string, unknown>[])
    .filter((p) => p.chainId === 'solana');
}

// Map a DexScreener pair to our partial TokenPair format
function mapPairToRaw(p: Record<string, unknown>): Partial<TokenPair> {
  const baseToken = p.baseToken as Record<string, string> | undefined;
  const priceChange = p.priceChange as Record<string, number> | undefined;
  const liquidity = p.liquidity as Record<string, number> | undefined;
  const volume = p.volume as Record<string, number> | undefined;
  const info = p.info as Record<string, unknown> | undefined;

  return {
    address: baseToken?.address ?? '',
    pairAddress: (p.pairAddress as string) ?? '',
    name: baseToken?.name ?? 'Unknown',
    symbol: baseToken?.symbol ?? 'UNK',
    logoUrl: (info?.imageUrl as string) ?? '',
    priceUsd: parseFloat((p.priceUsd as string) ?? '0'),
    priceChange5m: priceChange?.m5 ?? 0,
    priceChange1h: priceChange?.h1 ?? 0,
    priceChange6h: priceChange?.h6 ?? 0,
    priceChange24h: priceChange?.h24 ?? 0,
    marketCap: (p.marketCap as number) ?? 0,
    fdv: (p.fdv as number) ?? 0,
    liquidity: liquidity?.usd ?? 0,
    volume5m: (p.volume as Record<string, number>)?.m5 ?? 0,
    volume1h: (volume)?.h1 ?? 0,
    volume6h: (volume)?.h6 ?? 0,
    volume24h: (volume)?.h24 ?? 0,
    txBuy5m: (p.txns as Record<string, Record<string, number>>)?.m5?.buys ?? 0,
    txSell5m: (p.txns as Record<string, Record<string, number>>)?.m5?.sells ?? 0,
    txBuy1h: (p.txns as Record<string, Record<string, number>>)?.h1?.buys ?? 0,
    txSell1h: (p.txns as Record<string, Record<string, number>>)?.h1?.sells ?? 0,
    txBuy24h: (p.txns as Record<string, Record<string, number>>)?.h24?.buys ?? 0,
    txSell24h: (p.txns as Record<string, Record<string, number>>)?.h24?.sells ?? 0,
    pairCreatedAt: (p.pairCreatedAt as number) ?? Date.now(),
  };
}

export async function fetchTrendingSolana(): Promise<TokenPair[]> {
  let pairs: Record<string, unknown>[] = [];

  // Strategy 1: Try token profiles (usually works)
  try {
    const profilePairs = await fetchTokenProfiles();
    if (profilePairs.length > 0) pairs = profilePairs;
  } catch (e) {
    console.warn('Token profiles failed:', e);
  }

  // Strategy 2: Try top boosts if profiles didn't give enough
  if (pairs.length < 10) {
    try {
      const boostPairs = await fetchTopBoosts();
      // Merge, deduplicate by pairAddress
      const seen = new Set(pairs.map((p) => p.pairAddress as string));
      boostPairs.filter((p) => !seen.has(p.pairAddress as string)).forEach((p) => pairs.push(p));
    } catch (e) {
      console.warn('Top boosts failed:', e);
    }
  }

  // Strategy 3: Search for popular tokens as last resort
  if (pairs.length < 10) {
    try {
      const POPULAR = ['BONK', 'WIF', 'POPCAT', 'MEW', 'BOME', 'GOAT', 'AI16Z', 'FWOG', 'SIGMA', 'PNUT'];
      const searchPairs = await fetchBySearch(POPULAR);
      const seen = new Set(pairs.map((p) => p.pairAddress as string));
      searchPairs.filter((p) => !seen.has(p.pairAddress as string)).forEach((p) => pairs.push(p));
    } catch (e) {
      console.warn('Search fallback failed:', e);
    }
  }

  if (pairs.length === 0) {
    console.warn('All DexScreener strategies failed, using mock data');
    return generateMockTokens(40);
  }

  // Deduplicate by address and filter
  const seen = new Set<string>();
  const unique = pairs.filter((p) => {
    const addr = (p.baseToken as Record<string, string>)?.address ?? p.pairAddress as string;
    if (seen.has(addr) || !addr) return false;
    seen.add(addr);
    return (p.marketCap as number) > 1000;
  });

  return unique.slice(0, 50).map((p) => enrichTokenWithAI(mapPairToRaw(p)));
}

export async function fetchTokenByAddress(address: string): Promise<TokenPair | null> {
  try {
    const res = await fetch(`${DEX_BASE}/tokens/${address}`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Token not found');
    const data = await res.json();
    const pairs = (data.pairs ?? []) as Record<string, unknown>[];
    // Pick the Solana pair with highest liquidity
    const solanaPairs = pairs.filter((p) => p.chainId === 'solana');
    if (solanaPairs.length === 0) return null;
    const best = solanaPairs.sort((a, b) => {
      const liqA = (a.liquidity as Record<string, number>)?.usd ?? 0;
      const liqB = (b.liquidity as Record<string, number>)?.usd ?? 0;
      return liqB - liqA;
    })[0];
    return enrichTokenWithAI(mapPairToRaw(best));
  } catch {
    return null;
  }
}

// ── Fetch real SOL price from CoinGecko ───────────────────────────────────────

export async function fetchRealSolPrice(): Promise<{ solPrice: number; btcPrice: number } | null> {
  try {
    const res = await fetch(
      'https://api.coingecko.com/api/v3/simple/price?ids=solana,bitcoin&vs_currencies=usd',
      { cache: 'no-store' }
    );
    if (!res.ok) throw new Error('CoinGecko error');
    const data = await res.json();
    return {
      solPrice: data?.solana?.usd ?? 0,
      btcPrice: data?.bitcoin?.usd ?? 0,
    };
  } catch {
    return null;
  }
}

// ── Mock data generators ─────────────────────────────────────────────────────

const MOCK_NAMES = [
  ['BONK','Bonk'],['WIF','dogwifhat'],['POPCAT','Popcat'],['MEW','cat in a dogs world'],
  ['BOME','Book of Meme'],['SLERF','Slerf'],['GME','Roaring Kitty'],['MUMU','Mumu the Bull'],
  ['PEPE2','Pepe 2.0'],['DOGE2','Doge 2.0'],['SHIB2','Shiba 2'],['FLOKI2','Floki 2'],
  ['NEIRO','Neiro'],['PNUT','Peanut the Squirrel'],['GOAT','Goatseus Maximus'],['AI16Z','ai16z'],
  ['FWOG','Fwog'],['SIGMA','Sigma Boy'],['GIGACHAD','Gigachad'],['LFGO','LFGO'],
  ['DAWG','DAWG'],['KEKE','Keke'],['DUKO','Duko'],['SMOLE','Smole'],
  ['HONK','Honk'],['RETARDIO','Retardio'],['ANDY','Andy'],['HARAMBE','Harambe'],
  ['TREMP','Tremp'],['BODEN','Boden'],['KAMALA','Kamala Horris'],['JIZZUS','Jizzus'],
  ['MYRO','Myro'],['BERN','Bernie'],['SILLY','Silly Dragon'],['MICHI','Michi'],
  ['MANEKI','Maneki'],['LOCKIN','LOCKIN'],['UNISWAP3','UniswapV3'],['CATANA','Catana'],
];

function rand(min: number, max: number, d = 2): number {
  return parseFloat((Math.random() * (max - min) + min).toFixed(d));
}

export function generateMockTokens(count = 40): TokenPair[] {
  return MOCK_NAMES.slice(0, count).map(([symbol, name]) => {
    return enrichTokenWithAI({
      symbol, name,
      address: Math.random().toString(36).substr(2, 44) + 'pump',
      priceUsd: rand(0.000001, 0.05, 8),
      marketCap: Math.random() < 0.3 ? Math.floor(Math.random() * 100000) + 5000
        : Math.random() < 0.6 ? Math.floor(Math.random() * 5000000) + 100000
        : Math.floor(Math.random() * 50000000) + 5000000,
      volume24h: Math.floor(Math.random() * 5000000) + 10000,
    });
  });
}

// ── Whale alert generator ─────────────────────────────────────────────────────

const ALERT_TYPES: WhaleAlert['type'][] = [
  'WHALE_BUY','WHALE_SELL','CABAL_ACTIVE','SMART_ENTRY','EXIT_WARNING','POSSIBLE_RUG','SNIPER_DETECTED'
];
const WALLETS = [
  'Galaxy Whale','Smart Money #1','Cabal Alpha','Insider Wallet','Sniper Bot',
  'Smart Degen','Whale Club','Alpha Trader','DeFi Veteran','OG Memecoin'
];
const TOKENS_LIST = ['BONK','WIF','POPCAT','MEW','BOME','GOAT','AI16Z','PEPE2','GIGACHAD','FWOG','SIGMA','LFGO'];

export function generateWhaleAlert(): WhaleAlert {
  const type = ALERT_TYPES[Math.floor(Math.random() * ALERT_TYPES.length)];
  const token = TOKENS_LIST[Math.floor(Math.random() * TOKENS_LIST.length)];
  const wallet = WALLETS[Math.floor(Math.random() * WALLETS.length)];
  const value = Math.floor(Math.random() * 500000) + 5000;

  const messages: Record<WhaleAlert['type'], string> = {
    WHALE_BUY: `${wallet} bought $${(value/1000).toFixed(0)}K of $${token}`,
    WHALE_SELL: `${wallet} sold $${(value/1000).toFixed(0)}K of $${token}`,
    CABAL_ACTIVE: `Coordinated buying detected on $${token} — possible cabal play`,
    SMART_ENTRY: `Smart money entered $${token} — ${wallet} accumulated`,
    EXIT_WARNING: `⚠️ Whale distribution on $${token} — exit signals forming`,
    POSSIBLE_RUG: `🚨 Insider selling detected on $${token} — possible rug`,
    SNIPER_DETECTED: `Sniper bot detected at launch of $${token}`,
  };

  const severityMap: Record<WhaleAlert['type'], WhaleAlert['severity']> = {
    WHALE_BUY: 'success', WHALE_SELL: 'warning', CABAL_ACTIVE: 'cabal',
    SMART_ENTRY: 'success', EXIT_WARNING: 'warning', POSSIBLE_RUG: 'danger', SNIPER_DETECTED: 'info',
  };

  return {
    id: Math.random().toString(36).substr(2, 9),
    type,
    tokenName: token,
    tokenSymbol: token,
    message: messages[type],
    value,
    timestamp: Date.now(),
    severity: severityMap[type],
  };
}

// generateSolPrice kept for legacy use (now replaced by real API)
export function generateSolPrice(): number {
  return rand(140, 185, 2);
}
