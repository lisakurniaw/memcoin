// Core types for PONYIN TERMINAL

export type SignalType = 
  | 'STRONG_BUY' 
  | 'BUY' 
  | 'WAIT' 
  | 'SCALP_ONLY' 
  | 'HIGH_RISK' 
  | 'AVOID' 
  | 'EXIT_WARNING';

export type RiskLabel = 
  | 'SAFE_WATCH' 
  | 'EARLY_GEM' 
  | 'HIGH_POTENTIAL' 
  | 'DEGEN_PLAY' 
  | 'POSSIBLE_RUG' 
  | 'AVOID';

export type TraderMode = 'SAFE' | 'BALANCED' | 'DEGEN';

export type NarrativeCategory = 
  | 'AI_MEME' 
  | 'CULT_MEME' 
  | 'POLITICAL_MEME' 
  | 'TREND_NARRATIVE' 
  | 'UTILITY_TOKEN' 
  | 'MEME_COIN' 
  | 'HYBRID_TOKEN';

export type CabalSignal = 
  | 'SOLO_WHALE' 
  | 'CABAL_ACTIVE' 
  | 'ORGANIC_COMMUNITY' 
  | 'COORDINATED_PUMP';

export type VolumeHealth = 
  | 'ORGANIC_VOLUME' 
  | 'WASH_TRADING' 
  | 'BOT_ACTIVITY' 
  | 'SUSPICIOUS_VOLUME';

export type MarketingRisk = 
  | 'EARLY_EXPOSURE' 
  | 'HEALTHY_MARKETING' 
  | 'EXIT_LIQUIDITY_RISK';

export interface AIScore {
  buyProbability: number;       // 0-100
  organicScore: number;         // 0-100
  whaleConfidence: number;      // 0-100
  momentumStrength: number;     // 0-100
  rugProbability: number;       // 0-100
  smartMoneyConfidence: number; // 0-100
  communityStrength: number;    // 0-100
  cabalRisk: number;            // 0-100
  bundleRisk: number;           // 0-100
  finalScore: number;           // 0-100
  label: RiskLabel;
  signal: SignalType;
  recommendation: string;
}

export interface TokenHolder {
  address: string;
  percentage: number;
  type: 'insider' | 'whale' | 'sniper' | 'retail' | 'bot';
  isLabeled: boolean;
  label?: string;
}

export interface WhaleActivity {
  wallet: string;
  action: 'BUY' | 'SELL' | 'ACCUMULATE' | 'DISTRIBUTE';
  amount: number;
  valueUsd: number;
  timestamp: number;
  label?: string;
}

export interface PricePoint {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface TokenPair {
  // Identifiers
  address: string;
  pairAddress: string;
  
  // Basic info
  name: string;
  symbol: string;
  logoUrl: string;
  chainId: string;
  dexId: string;
  
  // Price data
  priceUsd: number;
  priceNative: number;
  priceChange5m: number;
  priceChange1h: number;
  priceChange6h: number;
  priceChange24h: number;
  
  // Market data
  marketCap: number;
  fdv: number;
  liquidity: number;
  
  // Volume
  volume5m: number;
  volume1h: number;
  volume6h: number;
  volume24h: number;
  
  // Transactions
  txBuy5m: number;
  txSell5m: number;
  txBuy1h: number;
  txSell1h: number;
  txBuy24h: number;
  txSell24h: number;
  
  // Age
  pairCreatedAt: number;
  ageHours: number;
  
  // AI Analysis
  aiScore: AIScore;
  
  // Risk flags
  mintAuthorityActive: boolean;
  freezeAuthorityActive: boolean;
  lpLocked: boolean;
  lpBurnPct: number;
  dexPaid: boolean;
  
  // Metrics
  uniqueWallets24h: number;
  holderCount: number;
  holderConcentration: number; // top 10 holders %
  
  // Advanced
  bundleRisk: number;
  cabalSignal: CabalSignal;
  volumeHealth: VolumeHealth;
  narrativeCategory: NarrativeCategory;
  globalFees24h: number;
  feeVolumeRatio: number;
  
  // Social
  socialGrowth: number; // 0-100
  twitterMentions24h: number;
  telegramGrowth: number;
  
  // Sparkline
  priceHistory: number[];
  
  // Boosts
  adsActive: boolean;
  boostActive: boolean;
}

export interface WhaleAlert {
  id: string;
  type: 'WHALE_BUY' | 'WHALE_SELL' | 'CABAL_ACTIVE' | 'SMART_ENTRY' | 'EXIT_WARNING' | 'POSSIBLE_RUG' | 'SNIPER_DETECTED';
  tokenName: string;
  tokenSymbol: string;
  message: string;
  value?: number;
  timestamp: number;
  severity: 'info' | 'success' | 'warning' | 'danger' | 'cabal';
}

export interface WatchlistToken {
  address: string;
  symbol: string;
  name: string;
  addedAt: number;
  alertEnabled: boolean;
  targetPrice?: number;
  note?: string;
}

export interface FilterState {
  minMarketCap?: number;
  maxMarketCap?: number;
  minLiquidity?: number;
  minVolume24h?: number;
  minHolders?: number;
  maxBundleRisk?: number;
  maxRugProbability?: number;
  signals?: SignalType[];
  mintAuthorityOff?: boolean;
  lpLocked?: boolean;
  minAIScore?: number;
  narrativeCategory?: NarrativeCategory;
  sortBy: 'marketCap' | 'volume24h' | 'aiScore' | 'priceChange24h' | 'pairCreatedAt' | 'holders';
  sortDir: 'asc' | 'desc';
}
