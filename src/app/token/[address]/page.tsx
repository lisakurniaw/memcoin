'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useTerminalStore } from '@/store/useTerminalStore';
import { TokenPair } from '@/lib/types';
import { enrichTokenWithAI } from '@/lib/aiEngine';
import { formatUsd, formatPct, formatPrice, formatAge, getScoreColor, getRiskColor } from '@/lib/aiEngine';
import { AISignalBadge } from '@/components/signals/AISignalBadge';
import { MiniSparkline } from '@/components/charts/MiniSparkline';
import {
  ArrowLeft, Lock, Unlock, AlertTriangle, Shield, CheckCircle,
  XCircle, TrendingUp, Users, Activity, Zap, Eye, AlertOctagon
} from 'lucide-react';
import { RadialChart } from '@/components/charts/RadialChart';
import {
  RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer,
  AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid
} from 'recharts';

function ScoreBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs w-36 flex-shrink-0" style={{ color: 'var(--text-muted)' }}>{label}</span>
      <div className="flex-1 h-1.5 rounded-full" style={{ background: 'rgba(255,255,255,0.06)' }}>
        <motion.div
          className="h-full rounded-full"
          style={{ background: color }}
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </div>
      <span className="text-xs font-bold font-mono-terminal w-8 text-right" style={{ color }}>{value}</span>
    </div>
  );
}

export default function TokenDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { tokens, watchlist, addToWatchlist, removeFromWatchlist } = useTerminalStore();
  const [token, setToken] = useState<TokenPair | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'holders' | 'whale' | 'bundle'>('overview');

  const address = params?.address as string;

  useEffect(() => {
    // Try to find in store first
    const found = tokens.find((t) => t.address === address);
    if (found) {
      setToken(found);
      return;
    }
    // Generate a mock token with the given address
    const mock = enrichTokenWithAI({
      address,
      name: 'Solana Token',
      symbol: address.slice(0, 4).toUpperCase(),
    });
    setToken(mock);
  }, [address, tokens]);

  if (!token) return (
    <div className="flex items-center justify-center h-64">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: 'var(--neon-blue)', borderTopColor: 'transparent' }} />
        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Loading token analysis...</span>
      </div>
    </div>
  );

  const isInWatchlist = watchlist.some((w) => w.address === token.address);
  const radarData = [
    { subject: 'Organic', value: token.aiScore.organicScore },
    { subject: 'Whale', value: token.aiScore.whaleConfidence },
    { subject: 'Momentum', value: token.aiScore.momentumStrength },
    { subject: 'Community', value: token.aiScore.communityStrength },
    { subject: 'Smart Money', value: token.aiScore.smartMoneyConfidence },
    { subject: 'Social', value: token.socialGrowth },
  ];

  const chartData = token.priceHistory.map((v, i) => ({ t: i, price: v }));

  const tabs = ['overview', 'holders', 'whale', 'bundle'] as const;

  return (
    <div className="flex flex-col gap-4">
      {/* Back + Header */}
      <div className="flex items-center gap-3">
        <button onClick={() => router.back()} className="p-2 rounded-lg transition-colors"
          style={{ background: 'rgba(255,255,255,0.04)', color: 'var(--text-muted)' }}>
          <ArrowLeft size={16} />
        </button>
        <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold"
          style={{ background: `hsl(${(token.symbol.charCodeAt(0) * 47) % 360}, 60%, 20%)`, color: `hsl(${(token.symbol.charCodeAt(0) * 47) % 360}, 80%, 70%)` }}>
          {token.symbol.slice(0, 2)}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>${token.symbol}</h1>
            <AISignalBadge signal={token.aiScore.signal} size="lg" />
          </div>
          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{token.name} · {formatAge(token.ageHours)} old</div>
        </div>
        <button
          onClick={() => isInWatchlist ? removeFromWatchlist(token.address) : addToWatchlist({ address: token.address, symbol: token.symbol, name: token.name, addedAt: Date.now(), alertEnabled: true })}
          className="px-4 py-2 rounded-lg text-xs font-bold transition-all"
          style={{ background: isInWatchlist ? 'rgba(255,215,0,0.1)' : 'rgba(0,212,255,0.08)', color: isInWatchlist ? 'var(--wait-yellow)' : 'var(--neon-blue)', border: `1px solid ${isInWatchlist ? 'rgba(255,215,0,0.3)' : 'rgba(0,212,255,0.3)'}` }}>
          {isInWatchlist ? '★ Watching' : '☆ Watch'}
        </button>
      </div>

      {/* Price hero */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Price', value: `$${formatPrice(token.priceUsd)}`, sub: null },
          { label: '24H Change', value: formatPct(token.priceChange24h), positive: token.priceChange24h >= 0 },
          { label: 'Market Cap', value: formatUsd(token.marketCap), sub: null },
          { label: 'Liquidity', value: formatUsd(token.liquidity), sub: null },
        ].map(({ label, value, positive, sub }) => (
          <div key={label} className="glass-card p-3">
            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{label}</div>
            <div className="text-lg font-bold font-mono-terminal mt-1"
              style={{ color: positive === undefined ? 'var(--text-primary)' : positive ? 'var(--profit-green)' : 'var(--warning-red)' }}>
              {value}
            </div>
          </div>
        ))}
      </div>

      {/* Chart */}
      <div className="glass-card p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <TrendingUp size={14} style={{ color: 'var(--neon-blue)' }} />
            <span className="text-xs font-bold font-mono-terminal" style={{ color: 'var(--text-secondary)' }}>PRICE CHART</span>
            <span className="live-dot ml-1" />
          </div>
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="priceGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#00D4FF" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#00D4FF" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="t" hide />
            <YAxis hide domain={['auto', 'auto']} />
            <Tooltip
              contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-card)', borderRadius: 8, fontSize: 12 }}
              labelStyle={{ color: 'var(--text-muted)' }}
              itemStyle={{ color: 'var(--neon-blue)' }}
            />
            <Area type="monotone" dataKey="price" stroke="#00D4FF" strokeWidth={2} fill="url(#priceGrad)" dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-lg" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)', width: 'fit-content' }}>
        {tabs.map((tab) => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className="px-4 py-1.5 rounded text-xs font-bold font-mono-terminal capitalize transition-all"
            style={{ background: activeTab === tab ? 'rgba(0,212,255,0.12)' : 'transparent', color: activeTab === tab ? 'var(--neon-blue)' : 'var(--text-muted)' }}>
            {tab}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* AI Scores */}
          <div className="lg:col-span-2 glass-card p-4">
            <div className="flex items-center gap-2 mb-4">
              <Zap size={14} style={{ color: 'var(--neon-blue)' }} />
              <span className="text-xs font-bold font-mono-terminal" style={{ color: 'var(--text-secondary)' }}>AI ANALYSIS SCORES</span>
            </div>
            <div className="flex flex-col gap-3">
              <ScoreBar label="Buy Probability" value={token.aiScore.buyProbability} color="var(--profit-green)" />
              <ScoreBar label="Organic Score" value={token.aiScore.organicScore} color="var(--neon-blue)" />
              <ScoreBar label="Whale Confidence" value={token.aiScore.whaleConfidence} color="var(--cabal-purple)" />
              <ScoreBar label="Smart Money" value={token.aiScore.smartMoneyConfidence} color="var(--neon-blue)" />
              <ScoreBar label="Momentum Strength" value={token.aiScore.momentumStrength} color="var(--momentum-orange)" />
              <ScoreBar label="Community Strength" value={token.aiScore.communityStrength} color="var(--profit-green)" />
              <div className="h-px my-1" style={{ background: 'rgba(255,255,255,0.06)' }} />
              <ScoreBar label="Rug Probability 🚨" value={token.aiScore.rugProbability} color={getRiskColor(token.aiScore.rugProbability)} />
              <ScoreBar label="Bundle Risk" value={token.aiScore.bundleRisk} color={getRiskColor(token.aiScore.bundleRisk)} />
              <ScoreBar label="Cabal Risk" value={token.aiScore.cabalRisk} color={getRiskColor(token.aiScore.cabalRisk)} />
            </div>
            {/* AI Recommendation */}
            <div className="mt-4 p-3 rounded-lg" style={{ background: 'rgba(0,212,255,0.04)', border: '1px solid rgba(0,212,255,0.12)' }}>
              <div className="text-xs font-bold font-mono-terminal mb-2" style={{ color: 'var(--neon-blue)' }}>🤖 AI RECOMMENDATION</div>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{token.aiScore.recommendation}</p>
            </div>
          </div>

          {/* Right: Radar + Safety */}
          <div className="flex flex-col gap-4">
            {/* Radar */}
            <div className="glass-card p-4">
              <div className="text-xs font-bold font-mono-terminal mb-3" style={{ color: 'var(--text-secondary)' }}>TOKEN RADAR</div>
              <ResponsiveContainer width="100%" height={180}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="rgba(255,255,255,0.08)" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} />
                  <Radar name="Score" dataKey="value" stroke="#00D4FF" fill="#00D4FF" fillOpacity={0.15} />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            {/* Safety Checklist */}
            <div className="glass-card p-4">
              <div className="text-xs font-bold font-mono-terminal mb-3" style={{ color: 'var(--text-secondary)' }}>SAFETY CHECKLIST</div>
              <div className="flex flex-col gap-2">
                {[
                  { label: 'Mint Authority OFF', ok: !token.mintAuthorityActive },
                  { label: 'Freeze Authority OFF', ok: !token.freezeAuthorityActive },
                  { label: 'Liquidity Locked', ok: token.lpLocked },
                  { label: 'Low Bundle Risk', ok: token.bundleRisk < 40 },
                  { label: 'Organic Volume', ok: token.volumeHealth === 'ORGANIC_VOLUME' },
                  { label: 'Dex Paid', ok: token.dexPaid },
                ].map(({ label, ok }) => (
                  <div key={label} className="flex items-center gap-2">
                    {ok
                      ? <CheckCircle size={13} style={{ color: 'var(--profit-green)' }} />
                      : <XCircle size={13} style={{ color: 'var(--warning-red)' }} />}
                    <span className="text-xs" style={{ color: ok ? 'var(--text-secondary)' : 'var(--warning-red)' }}>{label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'holders' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="glass-card p-4">
            <div className="text-xs font-bold font-mono-terminal mb-4" style={{ color: 'var(--text-secondary)' }}>HOLDER DISTRIBUTION</div>
            <div className="flex flex-col gap-3">
              {[
                { label: 'Retail Holders', pct: 100 - token.holderConcentration, color: 'var(--profit-green)' },
                { label: 'Whale Wallets', pct: Math.floor(token.holderConcentration * 0.4), color: 'var(--cabal-purple)' },
                { label: 'Insider/Bundle', pct: Math.floor(token.bundleRisk * 0.3), color: 'var(--warning-red)' },
                { label: 'Sniper Wallets', pct: Math.floor(Math.random() * 10) + 2, color: 'var(--momentum-orange)' },
              ].map(({ label, pct, color }) => (
                <div key={label}>
                  <div className="flex justify-between mb-1">
                    <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{label}</span>
                    <span className="text-xs font-bold font-mono-terminal" style={{ color }}>{pct}%</span>
                  </div>
                  <div className="h-2 rounded-full" style={{ background: 'rgba(255,255,255,0.06)' }}>
                    <motion.div className="h-full rounded-full" style={{ background: color }}
                      initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8 }} />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="metric-card">
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Total Holders</div>
                <div className="text-lg font-bold font-mono-terminal" style={{ color: 'var(--text-primary)' }}>{token.holderCount.toLocaleString()}</div>
              </div>
              <div className="metric-card">
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Top 10 Hold</div>
                <div className="text-lg font-bold font-mono-terminal" style={{ color: getRiskColor(token.holderConcentration) }}>{token.holderConcentration}%</div>
              </div>
            </div>
          </div>
          <div className="glass-card p-4">
            <div className="text-xs font-bold font-mono-terminal mb-4" style={{ color: 'var(--text-secondary)' }}>UNIQUE WALLETS 24H</div>
            <div className="text-4xl font-bold font-mono-terminal text-center py-8" style={{ color: 'var(--neon-blue)' }}>
              {token.uniqueWallets24h.toLocaleString()}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="metric-card text-center">
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Buy Txns 24H</div>
                <div className="text-base font-bold font-mono-terminal" style={{ color: 'var(--profit-green)' }}>{token.txBuy24h.toLocaleString()}</div>
              </div>
              <div className="metric-card text-center">
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Sell Txns 24H</div>
                <div className="text-base font-bold font-mono-terminal" style={{ color: 'var(--warning-red)' }}>{token.txSell24h.toLocaleString()}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'whale' && (
        <div className="glass-card p-4">
          <div className="flex items-center gap-2 mb-4">
            <Activity size={14} style={{ color: 'var(--cabal-purple)' }} />
            <span className="text-xs font-bold font-mono-terminal" style={{ color: 'var(--text-secondary)' }}>WHALE ACTIVITY</span>
          </div>
          <div className="flex flex-col gap-2">
            {[...Array(8)].map((_, i) => {
              const isBuy = Math.random() > 0.4;
              const val = Math.floor(Math.random() * 200000) + 5000;
              const wallet = ['Galaxy Whale','Smart Money #1','Cabal Alpha','DeFi OG','Alpha Trader'][i % 5];
              return (
                <div key={i} className="flex items-center gap-3 p-3 rounded-lg" style={{ background: isBuy ? 'rgba(0,255,136,0.04)' : 'rgba(255,59,92,0.04)', border: `1px solid ${isBuy ? 'rgba(0,255,136,0.1)' : 'rgba(255,59,92,0.1)'}` }}>
                  <span className="text-sm">{isBuy ? '🟢' : '🔴'}</span>
                  <div className="flex-1">
                    <div className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>{wallet}</div>
                    <div className="text-xs font-mono-terminal" style={{ color: 'var(--text-muted)' }}>{Math.floor(Math.random() * 60) + 1}m ago</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-bold font-mono-terminal" style={{ color: isBuy ? 'var(--profit-green)' : 'var(--warning-red)' }}>
                      {isBuy ? '+' : '-'}{formatUsd(val)}
                    </div>
                    <div className="text-xs font-mono-terminal" style={{ color: 'var(--text-muted)' }}>{isBuy ? 'BUY' : 'SELL'}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'bundle' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="glass-card p-4">
            <div className="text-xs font-bold font-mono-terminal mb-4" style={{ color: 'var(--text-secondary)' }}>BUNDLE ANALYSIS</div>
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between p-3 rounded-lg" style={{ background: getRiskColor(token.bundleRisk) + '10', border: `1px solid ${getRiskColor(token.bundleRisk)}30` }}>
                <span className="text-sm font-bold" style={{ color: 'var(--text-secondary)' }}>Bundle Risk Score</span>
                <span className="text-2xl font-bold font-mono-terminal" style={{ color: getRiskColor(token.bundleRisk) }}>{token.bundleRisk}</span>
              </div>
              {[
                { label: 'Wallet Cluster Score', value: token.bundleRisk, color: getRiskColor(token.bundleRisk) },
                { label: 'Monopoly Supply %', value: Math.floor(token.bundleRisk * 0.6), color: getRiskColor(token.bundleRisk) },
                { label: 'Cabal Probability %', value: token.aiScore.cabalRisk, color: getRiskColor(token.aiScore.cabalRisk) },
                { label: 'Synchronized Buys', value: Math.floor(Math.random() * 80) + 10, color: 'var(--neon-blue)' },
              ].map(({ label, value, color }) => (
                <ScoreBar key={label} label={label} value={value} color={color} />
              ))}
              <div className="mt-2">
                {token.bundleRisk > 60
                  ? <div className="text-xs p-2 rounded" style={{ background: 'rgba(255,59,92,0.1)', color: 'var(--warning-red)', border: '1px solid rgba(255,59,92,0.2)' }}>⚠️ HIGH BUNDLE RISK — Multi-wallet detected. Possible insider control.</div>
                  : token.bundleRisk > 30
                    ? <div className="text-xs p-2 rounded" style={{ background: 'rgba(255,215,0,0.1)', color: 'var(--wait-yellow)', border: '1px solid rgba(255,215,0,0.2)' }}>⚡ MODERATE BUNDLE RISK — Some clustering detected. Monitor closely.</div>
                    : <div className="text-xs p-2 rounded" style={{ background: 'rgba(0,255,136,0.08)', color: 'var(--profit-green)', border: '1px solid rgba(0,255,136,0.2)' }}>✅ LOW BUNDLE RISK — Supply distribution appears healthy.</div>
                }
              </div>
            </div>
          </div>
          <div className="glass-card p-4">
            <div className="text-xs font-bold font-mono-terminal mb-3" style={{ color: 'var(--text-secondary)' }}>CABAL SIGNAL</div>
            <div className="flex items-center justify-center py-6">
              <div className="text-center">
                <div className="text-4xl mb-2">
                  {token.cabalSignal === 'CABAL_ACTIVE' ? '🟣' : token.cabalSignal === 'COORDINATED_PUMP' ? '🔴' : token.cabalSignal === 'SOLO_WHALE' ? '🔵' : '🟢'}
                </div>
                <div className="text-lg font-bold font-mono-terminal" style={{
                  color: token.cabalSignal === 'CABAL_ACTIVE' ? 'var(--cabal-purple)' :
                    token.cabalSignal === 'COORDINATED_PUMP' ? 'var(--warning-red)' :
                      token.cabalSignal === 'SOLO_WHALE' ? 'var(--neon-blue)' : 'var(--profit-green)'
                }}>
                  {token.cabalSignal.replace(/_/g, ' ')}
                </div>
                <div className="text-xs mt-2" style={{ color: 'var(--text-muted)' }}>
                  {token.cabalSignal === 'CABAL_ACTIVE' ? 'Coordinated wallet movement detected. High cabal probability.' :
                    token.cabalSignal === 'COORDINATED_PUMP' ? 'Multiple wallets pumping simultaneously. Caution advised.' :
                      token.cabalSignal === 'SOLO_WHALE' ? 'Single large wallet dominates activity.' :
                        'No coordinated activity detected. Community appears organic.'}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
