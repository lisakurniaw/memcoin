'use client';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTerminalStore } from '@/store/useTerminalStore';
import { generateMockTokens } from '@/lib/dataService';
import { formatUsd, formatPct } from '@/lib/aiEngine';
import { TokenPair } from '@/lib/types';
import { Activity, Fish, TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface WhaleEntry {
  id: string;
  wallet: string;
  token: TokenPair;
  action: 'BUY' | 'SELL' | 'ACCUMULATE' | 'DISTRIBUTE';
  valueUsd: number;
  confidence: number;
  timestamp: number;
  label: string;
}

const WALLET_LABELS = [
  'Galaxy Whale 🐋','Smart Money Alpha ⚡','Cabal Insider 🟣','DeFi OG 💎','Sniper Elite 🎯',
  'Degen Whale 🔥','Institutional Wallet 🏛️','KOL Wallet 📢','Early Adopter 🚀','Whale Club 🐳',
];

function generateWhaleEntries(tokens: TokenPair[]): WhaleEntry[] {
  if (tokens.length === 0) return [];
  const entries: WhaleEntry[] = [];
  for (let i = 0; i < 20; i++) {
    const token = tokens[Math.floor(Math.random() * Math.min(tokens.length, 15))];
    const actions: WhaleEntry['action'][] = ['BUY','SELL','ACCUMULATE','DISTRIBUTE'];
    entries.push({
      id: Math.random().toString(36).substr(2,9),
      wallet: WALLET_LABELS[Math.floor(Math.random() * WALLET_LABELS.length)],
      token,
      action: actions[Math.floor(Math.random() * actions.length)],
      valueUsd: Math.floor(Math.random() * 500000) + 10000,
      confidence: Math.floor(Math.random() * 40) + 60,
      timestamp: Date.now() - Math.floor(Math.random() * 3600000),
      label: Math.random().toString(36).substr(2,8) + '...pump',
    });
  }
  return entries.sort((a,b) => b.timestamp - a.timestamp);
}

const ACTION_STYLE = {
  BUY: { color: 'var(--profit-green)', bg: 'rgba(0,255,136,0.06)', icon: TrendingUp, label: 'BUY' },
  SELL: { color: 'var(--warning-red)', bg: 'rgba(255,59,92,0.06)', icon: TrendingDown, label: 'SELL' },
  ACCUMULATE: { color: 'var(--neon-blue)', bg: 'rgba(0,212,255,0.06)', icon: ArrowUpRight, label: 'ACCUMULATE' },
  DISTRIBUTE: { color: 'var(--momentum-orange)', bg: 'rgba(255,107,53,0.06)', icon: ArrowDownRight, label: 'DISTRIBUTE' },
};

function timeAgo(ts: number) {
  const diff = Math.floor((Date.now() - ts)/1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff/60)}m ago`;
  return `${Math.floor(diff/3600)}h ago`;
}

export default function WhaleTrackerPage() {
  const { tokens, setTokens } = useTerminalStore();
  const [entries, setEntries] = useState<WhaleEntry[]>([]);
  const [filter, setFilter] = useState<'ALL'|'BUY'|'SELL'|'ACCUMULATE'|'DISTRIBUTE'>('ALL');

  useEffect(() => {
    async function load() {
      let t = tokens;
      if (t.length === 0) {
        try { const res = await fetch('/api/tokens'); t = await res.json(); setTokens(t); }
        catch { t = generateMockTokens(40); setTokens(t); }
      }
      setEntries(generateWhaleEntries(t));
    }
    load();

    const interval = setInterval(() => {
      setEntries((prev) => {
        if (!prev.length) return prev;
        const newEntry: WhaleEntry = {
          id: Math.random().toString(36).substr(2,9),
          wallet: WALLET_LABELS[Math.floor(Math.random() * WALLET_LABELS.length)],
          token: tokens[Math.floor(Math.random() * Math.max(tokens.length,1))] ?? prev[0].token,
          action: ['BUY','SELL','ACCUMULATE','DISTRIBUTE'][Math.floor(Math.random()*4)] as WhaleEntry['action'],
          valueUsd: Math.floor(Math.random()*500000)+10000,
          confidence: Math.floor(Math.random()*40)+60,
          timestamp: Date.now(),
          label: Math.random().toString(36).substr(2,8)+'...pump',
        };
        return [newEntry, ...prev].slice(0, 40);
      });
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const filtered = filter === 'ALL' ? entries : entries.filter((e) => e.action === filter);

  const totalBuy = entries.filter((e) => e.action === 'BUY' || e.action === 'ACCUMULATE').reduce((s,e) => s + e.valueUsd, 0);
  const totalSell = entries.filter((e) => e.action === 'SELL' || e.action === 'DISTRIBUTE').reduce((s,e) => s + e.valueUsd, 0);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-xl font-bold gradient-text-blue">WHALE TRACKER</h1>
        <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>Real-time smart money & whale wallet activity</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Total Buy Volume', value: formatUsd(totalBuy), color: 'var(--profit-green)', icon: TrendingUp },
          { label: 'Total Sell Volume', value: formatUsd(totalSell), color: 'var(--warning-red)', icon: TrendingDown },
          { label: 'Net Flow', value: formatUsd(totalBuy - totalSell), color: totalBuy > totalSell ? 'var(--profit-green)' : 'var(--warning-red)', icon: Activity },
          { label: 'Whale Entries', value: `${entries.length}`, color: 'var(--cabal-purple)', icon: Fish },
        ].map(({ label, value, color, icon: Icon }) => (
          <div key={label} className="glass-card p-3 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: `${color}15`, border: `1px solid ${color}30` }}>
              <Icon size={16} style={{ color }} />
            </div>
            <div>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{label}</div>
              <div className="text-base font-bold font-mono-terminal" style={{ color }}>{value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Filter buttons */}
      <div className="flex gap-2 flex-wrap">
        {(['ALL','BUY','SELL','ACCUMULATE','DISTRIBUTE'] as const).map((f) => (
          <button key={f} onClick={() => setFilter(f)}
            className="px-3 py-1.5 rounded-lg text-xs font-bold font-mono-terminal transition-all"
            style={{ background: filter === f ? 'rgba(0,212,255,0.12)' : 'rgba(255,255,255,0.04)', color: filter === f ? 'var(--neon-blue)' : 'var(--text-muted)', border: filter === f ? '1px solid rgba(0,212,255,0.3)' : '1px solid rgba(255,255,255,0.06)' }}>
            {f}
          </button>
        ))}
        <div className="ml-auto flex items-center gap-1.5">
          <span className="live-dot" />
          <span className="text-xs font-mono-terminal" style={{ color: 'var(--text-muted)' }}>Live Feed</span>
        </div>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="flex flex-col">
          <AnimatePresence mode="popLayout">
            {filtered.map((entry) => {
              const style = ACTION_STYLE[entry.action];
              const Icon = style.icon;
              return (
                <motion.div
                  key={entry.id}
                  layout
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex items-center gap-4 px-4 py-3 border-b transition-all"
                  style={{ borderColor: 'rgba(255,255,255,0.04)', background: style.bg }}
                >
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: `${style.color}15`, border: `1px solid ${style.color}30` }}>
                    <Icon size={14} style={{ color: style.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>{entry.wallet}</span>
                      <span className="text-xs font-bold font-mono-terminal" style={{ color: style.color }}>{style.label}</span>
                      <span className="text-xs font-bold" style={{ color: 'var(--neon-blue)' }}>${entry.token.symbol}</span>
                    </div>
                    <div className="text-xs font-mono-terminal mt-0.5" style={{ color: 'var(--text-muted)' }}>
                      {entry.label} · {timeAgo(entry.timestamp)}
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-sm font-bold font-mono-terminal" style={{ color: style.color }}>{formatUsd(entry.valueUsd)}</div>
                    <div className="text-xs font-mono-terminal" style={{ color: 'var(--text-muted)' }}>{entry.confidence}% conf</div>
                  </div>
                  <div className="text-xs px-2 py-1 rounded font-mono-terminal font-bold" style={{ background: `${style.color}15`, color: style.color, border: `1px solid ${style.color}30`, flexShrink: 0 }}>
                    {formatPct(entry.token.priceChange24h)}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
