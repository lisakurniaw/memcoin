import { TokenPair, WhaleAlert } from './types';
import { enrichTokenWithAI } from './aiEngine';

const DEX_BASE = 'https://api.dexscreener.com/latest/dex';

// ── DexScreener API ───────────────────────────────────────────────────────────

export async function fetchTrendingSolana(): Promise<TokenPair[]> {
  try {
    const res = await fetch(`${DEX_BASE}/tokens/solana`, { next: { revalidate: 30 } });
    if (!res.ok) throw new Error('DexScreener API error');
    const data = await res.json();
    const pairs = data.pairs ?? [];
    return pairs
      .filter((p: Record<string, unknown>) => p.chainId === 'solana' && (p.marketCap as number) > 5000)
      .slice(0, 50)
      .map((p: Record<string, unknown>) => {
        const info = (p.info as Record<string, unknown> | undefined) ?? {};
        const images = (info.imageUrl as string | undefined) ?? '';
        const raw: Partial<TokenPair> = {
          address: (p.baseToken as Record<string,string>)?.address ?? '',
          pairAddress: (p.pairAddress as string) ?? '',
          name: (p.baseToken as Record<string,string>)?.name ?? 'Unknown',
          symbol: (p.baseToken as Record<string,string>)?.symbol ?? 'UNK',
          logoUrl: images,
          priceUsd: parseFloat((p.priceUsd as string) ?? '0'),
          priceChange1h: (p.priceChange as Record<string,number>)?.h1 ?? 0,
          priceChange24h: (p.priceChange as Record<string,number>)?.h24 ?? 0,
          marketCap: (p.marketCap as number) ?? 0,
          liquidity: (p.liquidity as Record<string,number>)?.usd ?? 0,
          volume24h: (p.volume as Record<string,number>)?.h24 ?? 0,
          pairCreatedAt: (p.pairCreatedAt as number) ?? Date.now(),
        };
        return enrichTokenWithAI(raw);
      });
  } catch (e) {
    console.warn('DexScreener fetch failed, using mock data', e);
    return generateMockTokens(40);
  }
}

export async function fetchTokenByAddress(address: string): Promise<TokenPair | null> {
  try {
    const res = await fetch(`${DEX_BASE}/tokens/${address}`);
    if (!res.ok) throw new Error('Token not found');
    const data = await res.json();
    const pair = (data.pairs ?? [])[0];
    if (!pair) return null;
    const raw: Partial<TokenPair> = {
      address: pair.baseToken?.address ?? address,
      pairAddress: pair.pairAddress ?? '',
      name: pair.baseToken?.name ?? 'Unknown',
      symbol: pair.baseToken?.symbol ?? 'UNK',
      logoUrl: pair.info?.imageUrl ?? '',
      priceUsd: parseFloat(pair.priceUsd ?? '0'),
      priceChange1h: pair.priceChange?.h1 ?? 0,
      priceChange24h: pair.priceChange?.h24 ?? 0,
      marketCap: pair.marketCap ?? 0,
      liquidity: pair.liquidity?.usd ?? 0,
      volume24h: pair.volume?.h24 ?? 0,
    };
    return enrichTokenWithAI(raw);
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
const TOKENS = ['BONK','WIF','POPCAT','MEW','BOME','GOAT','AI16Z','PEPE2','GIGACHAD','FWOG','SIGMA','LFGO'];

export function generateWhaleAlert(): WhaleAlert {
  const type = ALERT_TYPES[Math.floor(Math.random() * ALERT_TYPES.length)];
  const token = TOKENS[Math.floor(Math.random() * TOKENS.length)];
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

export function generateSolPrice(): number {
  return rand(140, 180, 2);
}
