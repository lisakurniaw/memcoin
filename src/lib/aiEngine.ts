import { AIScore, CabalSignal, NarrativeCategory, RiskLabel, SignalType, TokenPair, VolumeHealth } from './types';

function rand(min: number, max: number, decimals = 2): number {
  return parseFloat((Math.random() * (max - min) + min).toFixed(decimals));
}
function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function computeAIScore(params: {
  mintAuthorityActive: boolean;
  freezeAuthorityActive: boolean;
  lpLocked: boolean;
  bundleRisk: number;
  organicScore: number;
  whaleConfidence: number;
  cabalRisk: number;
  momentumStrength: number;
  holderConcentration: number;
  ageHours: number;
  marketCap: number;
  feeVolumeRatio: number;
  socialGrowth: number;
  adsAfterPump: boolean;
  smartMoneyConfidence: number;
  communityStrength: number;
}): AIScore {
  const { mintAuthorityActive, freezeAuthorityActive, lpLocked, bundleRisk, organicScore, whaleConfidence,
    cabalRisk, momentumStrength, holderConcentration, ageHours, feeVolumeRatio, socialGrowth, adsAfterPump,
    smartMoneyConfidence, communityStrength } = params;

  let penalty = 0;
  if (mintAuthorityActive) penalty += 25;
  if (freezeAuthorityActive) penalty += 15;
  if (!lpLocked) penalty += 10;
  if (bundleRisk > 70) penalty += 20;
  if (adsAfterPump) penalty += 15;
  if (holderConcentration > 50) penalty += 15;
  if (feeVolumeRatio < 0.002) penalty += 10;

  const buyProbability = Math.max(0, Math.min(100,
    organicScore * 0.20 + whaleConfidence * 0.15 + smartMoneyConfidence * 0.15 +
    communityStrength * 0.10 + socialGrowth * 0.10 + momentumStrength * 0.10 +
    (lpLocked ? 10 : 0) + (!mintAuthorityActive ? 5 : 0) + (!freezeAuthorityActive ? 3 : 0) +
    (bundleRisk < 30 ? 5 : 0) + (ageHours < 48 && ageHours > 0.5 ? 5 : 0) - penalty * 0.3
  ));

  const rugProbability = Math.max(0, Math.min(100,
    (mintAuthorityActive ? 30 : 0) + (freezeAuthorityActive ? 20 : 0) + (!lpLocked ? 15 : 0) +
    bundleRisk * 0.2 + holderConcentration * 0.15 + (feeVolumeRatio < 0.002 ? 20 : 0) + cabalRisk * 0.1
  ));

  const finalScore = Math.max(0, Math.min(100, buyProbability - rugProbability * 0.3));

  let label: RiskLabel;
  if (rugProbability > 60 || mintAuthorityActive) label = 'POSSIBLE_RUG';
  else if (finalScore >= 80) label = 'EARLY_GEM';
  else if (finalScore >= 65) label = 'HIGH_POTENTIAL';
  else if (finalScore >= 45) label = 'SAFE_WATCH';
  else if (finalScore >= 25) label = 'DEGEN_PLAY';
  else label = 'AVOID';

  let signal: SignalType;
  if (mintAuthorityActive || freezeAuthorityActive || rugProbability > 65) signal = 'AVOID';
  else if (whaleConfidence > 70 && finalScore > 70 && rugProbability < 20) signal = 'STRONG_BUY';
  else if (finalScore > 60 && rugProbability < 30) signal = 'BUY';
  else if (momentumStrength > 70 && finalScore < 50) signal = 'SCALP_ONLY';
  else if (finalScore > 40 && momentumStrength < 40) signal = 'WAIT';
  else if (bundleRisk > 60 || cabalRisk > 60) signal = 'HIGH_RISK';
  else signal = 'WAIT';

  const recs: Record<SignalType, string[]> = {
    STRONG_BUY: ["Organic growth with consistent fee increase. Whale accumulation confirmed. Bundle risk minimal. Ideal entry on support reclaim.", "Smart money accumulation across multiple wallets. Strong holder distribution. Low rug probability."],
    BUY: ["Healthy volume with improving fee ratio. Whale confidence building. Consider staged entry with tight stop loss.", "Community growth organic. Social velocity increasing. Entry timing favorable near support."],
    WAIT: ["Momentum building but entry not confirmed. Wait for second dip and support reclaim.", "Narrative strong but price extended above resistance. Wait for pullback."],
    SCALP_ONLY: ["High momentum but poor market structure. Short-term scalp only. Tight stop required.", "Extreme volatility detected. Set targets and exit quick."],
    HIGH_RISK: ["Bundle risk elevated. Possible multi-wallet coordination. Very small position sizing only.", "Cabal signals detected. Whale coordination suspicious. Degen territory."],
    AVOID: ["Volume inflated relative to fees. Multi-wallet cluster controls large supply. Ads post-pump. High distribution risk.", "Mint authority still active. Liquidity not locked. Insider wallets dominating supply."],
    EXIT_WARNING: ["Smart money exiting. Whale wallets showing distribution. Fee momentum declining. Reduce exposure.", "KOL mentions spiking after 10x pump. Whale distribution confirmed. Exit now."],
  };

  return {
    buyProbability: Math.round(buyProbability),
    organicScore: Math.round(organicScore),
    whaleConfidence: Math.round(whaleConfidence),
    momentumStrength: Math.round(momentumStrength),
    rugProbability: Math.round(rugProbability),
    smartMoneyConfidence: Math.round(smartMoneyConfidence),
    communityStrength: Math.round(communityStrength),
    cabalRisk: Math.round(cabalRisk),
    bundleRisk: Math.round(bundleRisk),
    finalScore: Math.round(finalScore),
    label,
    signal,
    recommendation: pick(recs[signal]),
  };
}

export function enrichTokenWithAI(rawToken: Partial<TokenPair>): TokenPair {
  const mintActive = Math.random() < 0.15;
  const freezeActive = Math.random() < 0.08;
  const lpLocked = Math.random() > 0.25;
  const bundleRisk = randInt(5, 85);
  const cabalRisk = randInt(5, 75);
  const organicScore = randInt(20, 95);
  const whaleConfidence = randInt(10, 90);
  const momentumStrength = randInt(15, 95);
  const holderConcentration = randInt(10, 60);
  const ageHours = rand(0.1, 168, 1);
  const marketCap = rawToken.marketCap ?? randInt(10000, 5000000);
  const feeVolRatio = rand(0.001, 0.02, 4);
  const socialGrowth = randInt(10, 95);
  const adsAfterPump = Math.random() < 0.2;
  const smartMoneyConf = randInt(15, 85);
  const communityStr = randInt(20, 90);

  const cabalSignals: CabalSignal[] = ['SOLO_WHALE','CABAL_ACTIVE','ORGANIC_COMMUNITY','COORDINATED_PUMP'];
  const narratives: NarrativeCategory[] = ['AI_MEME','CULT_MEME','POLITICAL_MEME','TREND_NARRATIVE','MEME_COIN','HYBRID_TOKEN'];
  const volumeHealthArr: VolumeHealth[] = ['ORGANIC_VOLUME','WASH_TRADING','BOT_ACTIVITY','SUSPICIOUS_VOLUME'];

  const aiScore = computeAIScore({
    mintAuthorityActive: mintActive, freezeAuthorityActive: freezeActive, lpLocked, bundleRisk,
    organicScore, whaleConfidence, cabalRisk, momentumStrength, holderConcentration,
    ageHours, marketCap, feeVolumeRatio: feeVolRatio, socialGrowth, adsAfterPump,
    smartMoneyConfidence: smartMoneyConf, communityStrength: communityStr,
  });

  const priceUsd = rawToken.priceUsd ?? rand(0.000001, 0.05, 8);
  const volume24h = rawToken.volume24h ?? randInt(50000, 5000000);
  const liquidity = rawToken.liquidity ?? randInt(10000, 500000);
  const priceHistory: number[] = [];
  let p = priceUsd * rand(0.5, 1.5, 8);
  for (let i = 0; i < 21; i++) { p = Math.max(0.000000001, p * (1 + rand(-0.08, 0.10, 4))); priceHistory.push(p); }
  priceHistory.push(priceUsd);

  return {
    address: rawToken.address ?? Math.random().toString(36).substr(2, 44),
    pairAddress: rawToken.pairAddress ?? Math.random().toString(36).substr(2, 44),
    name: rawToken.name ?? 'Unknown Token',
    symbol: rawToken.symbol ?? 'UNK',
    logoUrl: rawToken.logoUrl ?? '',
    chainId: 'solana', dexId: 'raydium',
    priceUsd, priceNative: priceUsd / 150,
    priceChange5m: rand(-15, 20, 2),
    priceChange1h: rawToken.priceChange1h ?? rand(-30, 50, 2),
    priceChange6h: rand(-50, 100, 2),
    priceChange24h: rawToken.priceChange24h ?? rand(-60, 200, 2),
    marketCap: rawToken.marketCap ?? marketCap,
    fdv: (rawToken.marketCap ?? marketCap) * rand(1, 3, 2),
    liquidity, volume5m: volume24h / randInt(200, 500),
    volume1h: volume24h / randInt(15, 30), volume6h: volume24h / randInt(3, 6), volume24h,
    txBuy5m: randInt(10, 200), txSell5m: randInt(5, 150),
    txBuy1h: randInt(100, 2000), txSell1h: randInt(80, 1500),
    txBuy24h: randInt(500, 15000), txSell24h: randInt(400, 12000),
    pairCreatedAt: Date.now() - ageHours * 3600000, ageHours, aiScore,
    mintAuthorityActive: mintActive, freezeAuthorityActive: freezeActive,
    lpLocked, lpBurnPct: lpLocked ? randInt(30, 100) : 0, dexPaid: Math.random() > 0.4,
    uniqueWallets24h: randInt(100, 5000), holderCount: randInt(200, 10000), holderConcentration,
    bundleRisk, cabalSignal: pick(cabalSignals),
    volumeHealth: organicScore > 65 ? 'ORGANIC_VOLUME' : pick(volumeHealthArr),
    narrativeCategory: rawToken.narrativeCategory ?? pick(narratives),
    globalFees24h: volume24h * feeVolRatio, feeVolumeRatio: feeVolRatio,
    socialGrowth, twitterMentions24h: randInt(50, 10000), telegramGrowth: randInt(-5, 50),
    priceHistory, adsActive: Math.random() > 0.6, boostActive: Math.random() > 0.7,
  };
}

export function formatUsd(v: number): string {
  if (v >= 1e9) return `$${(v/1e9).toFixed(2)}B`;
  if (v >= 1e6) return `$${(v/1e6).toFixed(2)}M`;
  if (v >= 1e3) return `$${(v/1e3).toFixed(1)}K`;
  return `$${v.toFixed(2)}`;
}
export function formatNum(v: number): string {
  if (v >= 1e6) return `${(v/1e6).toFixed(1)}M`;
  if (v >= 1e3) return `${(v/1e3).toFixed(1)}K`;
  return v.toString();
}
export function formatAge(h: number): string {
  if (h < 1) return `${Math.round(h*60)}m`;
  if (h < 24) return `${Math.round(h)}h`;
  return `${Math.round(h/24)}d`;
}
export function formatPrice(p: number): string {
  if (p < 0.000001) return p.toExponential(2);
  if (p < 0.01) return p.toFixed(7);
  if (p < 1) return p.toFixed(4);
  return p.toFixed(2);
}
export function formatPct(v: number): string {
  return `${v >= 0 ? '+' : ''}${v.toFixed(2)}%`;
}
export function getSignalClass(s: SignalType): string {
  const m: Record<SignalType, string> = {
    STRONG_BUY:'badge-strong-buy', BUY:'badge-buy', WAIT:'badge-wait',
    SCALP_ONLY:'badge-scalp', HIGH_RISK:'badge-scalp', AVOID:'badge-avoid', EXIT_WARNING:'badge-exit',
  };
  return m[s];
}
export function getSignalLabel(s: SignalType): string {
  const m: Record<SignalType, string> = {
    STRONG_BUY:'🟢 STRONG BUY', BUY:'🟢 BUY', WAIT:'🟡 WAIT',
    SCALP_ONLY:'🟠 SCALP ONLY', HIGH_RISK:'🟠 HIGH RISK', AVOID:'🔴 AVOID', EXIT_WARNING:'🚨 EXIT WARNING',
  };
  return m[s];
}
export function getRiskColor(v: number): string {
  if (v < 30) return 'var(--profit-green)';
  if (v < 60) return 'var(--wait-yellow)';
  return 'var(--warning-red)';
}
export function getScoreColor(v: number): string {
  if (v >= 70) return 'var(--profit-green)';
  if (v >= 45) return 'var(--neon-blue)';
  if (v >= 25) return 'var(--wait-yellow)';
  return 'var(--warning-red)';
}
