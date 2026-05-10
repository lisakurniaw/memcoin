'use client';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useTerminalStore } from '@/store/useTerminalStore';
import { generateMockTokens } from '@/lib/dataService';
import { formatUsd, formatPct, formatAge, formatPrice, getScoreColor, getSignalLabel } from '@/lib/aiEngine';
import { AISignalBadge } from '@/components/signals/AISignalBadge';
import { MiniSparkline } from '@/components/charts/MiniSparkline';
import { WhaleAlertFeed } from '@/components/dashboard/WhaleAlertFeed';
import { TokenPair } from '@/lib/types';
import {
  TrendingUp, Zap, Activity, Eye, Shield, AlertOctagon,
  ArrowUpRight, Flame, Star, Cpu
} from 'lucide-react';

const NARRATIVES = [
  { label: 'AI MEME', emoji: '🤖', color: 'var(--neon-blue)', count: 23, growth: '+142%' },
  { label: 'POLITICAL', emoji: '🇺🇸', color: 'var(--warning-red)', count: 18, growth: '+89%' },
  { label: 'CULT MEME', emoji: '🐸', color: 'var(--cabal-purple)', count: 31, growth: '+67%' },
  { label: 'DOG COIN', emoji: '🐕', color: 'var(--momentum-orange)', count: 45, growth: '+34%' },
  { label: 'CAT COIN', emoji: '🐱', color: 'var(--profit-green)', count: 29, growth: '+51%' },
];

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4 },
};

function StatCard({ label, value, sub, color, icon: Icon }: {
  label: string; value: string; sub?: string; color: string; icon: React.ElementType;
}) {
  return (
    <motion.div {...fadeUp} className="glass-card glass-card-hover p-4 flex items-center gap-3">
      <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
        style={{ background: `${color}15`, border: `1px solid ${color}30` }}>
        <Icon size={18} style={{ color }} />
      </div>
      <div>
        <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{label}</div>
        <div className="text-lg font-bold font-mono-terminal" style={{ color: 'var(--text-primary)' }}>{value}</div>
        {sub && <div className="text-xs" style={{ color: 'var(--profit-green)' }}>{sub}</div>}
      </div>
    </motion.div>
  );
}

export default function DashboardPage() {
  const { tokens, setTokens, alerts, solPrice } = useTerminalStore();
  const [isLoading, setIsLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);

  const loadTokens = async (showLoading = true) => {
    if (showLoading) setIsLoading(true);
    // Show mock data instantly while fetching real data
    if (tokens.length === 0) {
      setTokens(generateMockTokens(40));
    }
    try {
      const res = await fetch('/api/tokens', { cache: 'no-store' });
      if (!res.ok) throw new Error('API error');
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        setTokens(data);
        setLastRefresh(new Date());
      }
    } catch {
      // keep mock/existing data
    }
    if (showLoading) setIsLoading(false);
  };

  useEffect(() => {
    loadTokens(true);
    // Auto-refresh every 60 seconds
    const interval = setInterval(() => loadTokens(false), 60000);
    return () => clearInterval(interval);
  }, []);


  const buySignals = tokens.filter((t) => t.aiScore.signal === 'STRONG_BUY' || t.aiScore.signal === 'BUY').slice(0, 5);
  const trending = tokens.slice(0, 8);
  const hiddenGems = tokens
    .filter((t) => t.marketCap < 500000 && t.aiScore.finalScore > 60)
    .slice(0, 5);
  const smartMoneyWatchlist = tokens
    .filter((t) => t.aiScore.whaleConfidence > 70)
    .slice(0, 5);

  return (
    <div className="flex flex-col gap-5">
      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard label="SOL Price" value={`$${solPrice.toFixed(2)}`} sub="Solana Network" color="var(--neon-blue)" icon={TrendingUp} />
        <StatCard label="Active Signals" value={`${buySignals.length}`} sub="BUY / STRONG BUY" color="var(--profit-green)" icon={Zap} />
        <StatCard label="Whale Alerts" value={`${alerts.length}`} sub="Last 24h" color="var(--cabal-purple)" icon={Activity} />
        <StatCard label="Tokens Scanned" value={`${tokens.length}`} sub="Realtime analysis" color="var(--momentum-orange)" icon={Eye} />
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {/* Left: Trending + BUY Signals */}
        <div className="xl:col-span-2 flex flex-col gap-5">

          {/* Narrative Heatmap */}
          <motion.div {...fadeUp} className="glass-card p-4">
            <div className="flex items-center gap-2 mb-3">
              <Flame size={14} style={{ color: 'var(--momentum-orange)' }} />
              <span className="text-xs font-bold font-mono-terminal" style={{ color: 'var(--text-secondary)', letterSpacing: '0.08em' }}>TRENDING NARRATIVES</span>
            </div>
            <div className="flex gap-2 flex-wrap">
              {NARRATIVES.map((n) => (
                <motion.div
                  key={n.label}
                  whileHover={{ scale: 1.04 }}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer"
                  style={{ background: `${n.color}10`, border: `1px solid ${n.color}25` }}
                >
                  <span className="text-base">{n.emoji}</span>
                  <div>
                    <div className="text-xs font-bold font-mono-terminal" style={{ color: n.color }}>{n.label}</div>
                    <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{n.count} tokens · {n.growth}</div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* BUY Signals */}
          <motion.div {...fadeUp} className="glass-card p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Zap size={14} style={{ color: 'var(--profit-green)' }} />
                <span className="text-xs font-bold font-mono-terminal" style={{ color: 'var(--text-secondary)', letterSpacing: '0.08em' }}>🟢 BUY SIGNALS</span>
              </div>
              <Link href="/screener" className="text-xs flex items-center gap-1" style={{ color: 'var(--neon-blue)' }}>
                View All <ArrowUpRight size={11} />
              </Link>
            </div>
            {isLoading ? (
              <div className="flex flex-col gap-2">
                {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-12 w-full" />)}
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {buySignals.map((token) => <TokenRow key={token.address} token={token} />)}
                {buySignals.length === 0 && (
                  <div className="text-xs text-center py-4" style={{ color: 'var(--text-muted)' }}>Scanning for buy signals...</div>
                )}
              </div>
            )}
          </motion.div>

          {/* Trending Gems */}
          <motion.div {...fadeUp} className="glass-card p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Star size={14} style={{ color: 'var(--wait-yellow)' }} />
                <span className="text-xs font-bold font-mono-terminal" style={{ color: 'var(--text-secondary)', letterSpacing: '0.08em' }}>TRENDING GEMS</span>
              </div>
              <Link href="/screener" className="text-xs flex items-center gap-1" style={{ color: 'var(--neon-blue)' }}>
                Screener <ArrowUpRight size={11} />
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {trending.map((token) => <GemCard key={token.address} token={token} />)}
            </div>
          </motion.div>
        </div>

        {/* Right Panel */}
        <div className="flex flex-col gap-4">
          {/* Whale Alert Feed */}
          <motion.div {...fadeUp} className="glass-card p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Activity size={14} style={{ color: 'var(--cabal-purple)' }} />
                <span className="text-xs font-bold font-mono-terminal" style={{ color: 'var(--text-secondary)', letterSpacing: '0.08em' }}>WHALE ALERTS</span>
                <span className="live-dot" />
              </div>
            </div>
            <div className="max-h-64 overflow-y-auto">
              <WhaleAlertFeed alerts={alerts} />
            </div>
          </motion.div>

          {/* Smart Money Watchlist */}
          <motion.div {...fadeUp} className="glass-card p-4">
            <div className="flex items-center gap-2 mb-3">
              <Cpu size={14} style={{ color: 'var(--neon-blue)' }} />
              <span className="text-xs font-bold font-mono-terminal" style={{ color: 'var(--text-secondary)', letterSpacing: '0.08em' }}>SMART MONEY BUYS</span>
            </div>
            <div className="flex flex-col gap-2">
              {smartMoneyWatchlist.map((token) => (
                <div key={token.address} className="flex items-center justify-between py-1.5 border-b"
                  style={{ borderColor: 'rgba(255,255,255,0.04)' }}>
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                      style={{ background: `hsl(${(token.symbol.charCodeAt(0) * 47) % 360}, 60%, 20%)`, color: `hsl(${(token.symbol.charCodeAt(0) * 47) % 360}, 80%, 70%)` }}>
                      {token.symbol.slice(0, 1)}
                    </div>
                    <div>
                      <div className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>${token.symbol}</div>
                      <div className="text-xs font-mono-terminal" style={{ color: 'var(--text-muted)' }}>{formatUsd(token.marketCap)}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-bold font-mono-terminal" style={{ color: 'var(--profit-green)' }}>
                      {token.aiScore.whaleConfidence}% conf
                    </div>
                    <div className="text-xs font-mono-terminal" style={{ color: token.priceChange24h >= 0 ? 'var(--profit-green)' : 'var(--warning-red)' }}>
                      {formatPct(token.priceChange24h)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Hidden Gems */}
          <motion.div {...fadeUp} className="glass-card p-4">
            <div className="flex items-center gap-2 mb-3">
              <Shield size={14} style={{ color: 'var(--profit-green)' }} />
              <span className="text-xs font-bold font-mono-terminal" style={{ color: 'var(--text-secondary)', letterSpacing: '0.08em' }}>HIDDEN GEMS</span>
            </div>
            <div className="flex flex-col gap-2">
              {hiddenGems.map((token) => (
                <Link key={token.address} href={`/token/${token.address}`}>
                  <div className="flex items-center justify-between py-1.5 rounded-lg px-2 transition-all hover:bg-white/5 cursor-pointer">
                    <div>
                      <span className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>${token.symbol}</span>
                      <span className="text-xs ml-2 font-mono-terminal" style={{ color: 'var(--text-muted)' }}>{formatUsd(token.marketCap)}</span>
                    </div>
                    <AISignalBadge signal={token.aiScore.signal} size="sm" />
                  </div>
                </Link>
              ))}
              {hiddenGems.length === 0 && (
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Scanning for gems...</div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

function TokenRow({ token }: { token: TokenPair }) {
  return (
    <Link href={`/token/${token.address}`}>
      <motion.div
        whileHover={{ x: 3 }}
        className="flex items-center gap-3 p-2.5 rounded-lg transition-all cursor-pointer"
        style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)' }}
      >
        <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
          style={{ background: `hsl(${(token.symbol.charCodeAt(0) * 47) % 360}, 60%, 20%)`, color: `hsl(${(token.symbol.charCodeAt(0) * 47) % 360}, 80%, 70%)` }}>
          {token.symbol.slice(0, 2)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>${token.symbol}</span>
            <span className="text-xs font-mono-terminal" style={{ color: token.priceChange24h >= 0 ? 'var(--profit-green)' : 'var(--warning-red)' }}>
              {formatPct(token.priceChange24h)}
            </span>
          </div>
          <div className="text-xs font-mono-terminal" style={{ color: 'var(--text-muted)' }}>
            {formatUsd(token.marketCap)} · {formatUsd(token.volume24h)} vol
          </div>
        </div>
        <div style={{ width: 60, height: 30 }}>
          <MiniSparkline data={token.priceHistory} height={30} />
        </div>
        <AISignalBadge signal={token.aiScore.signal} size="sm" />
      </motion.div>
    </Link>
  );
}

function GemCard({ token }: { token: TokenPair }) {
  return (
    <Link href={`/token/${token.address}`}>
      <motion.div
        whileHover={{ scale: 1.02, y: -2 }}
        className="glass-card p-3 cursor-pointer"
        style={{ border: '1px solid rgba(255,255,255,0.05)' }}
      >
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
              style={{ background: `hsl(${(token.symbol.charCodeAt(0) * 47) % 360}, 60%, 20%)`, color: `hsl(${(token.symbol.charCodeAt(0) * 47) % 360}, 80%, 70%)` }}>
              {token.symbol.slice(0, 1)}
            </div>
            <span className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>${token.symbol}</span>
          </div>
          <span className="text-xs font-bold font-mono-terminal"
            style={{ color: getScoreColor(token.aiScore.finalScore) }}>
            {token.aiScore.finalScore}
          </span>
        </div>
        <div style={{ height: 30 }}>
          <MiniSparkline data={token.priceHistory} height={30} />
        </div>
        <div className="flex items-center justify-between mt-2">
          <span className="text-xs font-mono-terminal" style={{ color: 'var(--text-muted)' }}>{formatUsd(token.marketCap)}</span>
          <span className="text-xs font-bold font-mono-terminal"
            style={{ color: token.priceChange24h >= 0 ? 'var(--profit-green)' : 'var(--warning-red)' }}>
            {formatPct(token.priceChange24h)}
          </span>
        </div>
      </motion.div>
    </Link>
  );
}
