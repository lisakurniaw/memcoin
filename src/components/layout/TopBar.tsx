'use client';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Bell, TrendingUp, Shield, Swords, Flame } from 'lucide-react';
import { useTerminalStore } from '@/store/useTerminalStore';
import { generateSolPrice } from '@/lib/dataService';

const NARRATIVES = ['AI MEME 🤖', 'POLITICAL 🇺🇸', 'CULT MEME 🐸', 'DOG COIN 🐕', 'CAT COIN 🐱', 'DEGEN PLAY 🎲'];

const TRADER_MODES = [
  { key: 'SAFE' as const, label: 'SAFE', icon: Shield, color: 'var(--profit-green)' },
  { key: 'BALANCED' as const, label: 'BALANCED', icon: TrendingUp, color: 'var(--neon-blue)' },
  { key: 'DEGEN' as const, label: 'DEGEN', icon: Swords, color: 'var(--warning-red)' },
];

export function TopBar() {
  const { solPrice, setSolPrice, btcDominance, alerts, traderMode, setTraderMode } = useTerminalStore();
  const [btcPrice, setBtcPrice] = useState(63420);
  const [tickerIdx, setTickerIdx] = useState(0);
  const [showAlertDot, setShowAlertDot] = useState(false);

  useEffect(() => {
    const solInt = setInterval(() => {
      setSolPrice(generateSolPrice());
      setBtcPrice((p) => parseFloat((p * (1 + (Math.random() - 0.5) * 0.002)).toFixed(2)));
    }, 4000);
    const tickerInt = setInterval(() => setTickerIdx((i) => (i + 1) % NARRATIVES.length), 3000);
    return () => { clearInterval(solInt); clearInterval(tickerInt); };
  }, [setSolPrice]);

  useEffect(() => {
    if (alerts.length > 0) {
      setShowAlertDot(true);
      const t = setTimeout(() => setShowAlertDot(false), 3000);
      return () => clearTimeout(t);
    }
  }, [alerts.length]);

  return (
    <header className="flex items-center gap-3 px-4 py-2 border-b flex-shrink-0"
      style={{ borderColor: 'var(--border-card)', background: 'rgba(11,15,25,0.95)', minHeight: 52 }}>

      {/* Live dot */}
      <div className="flex items-center gap-1.5">
        <span className="live-dot" />
        <span className="text-xs font-mono-terminal" style={{ color: 'var(--text-muted)' }}>LIVE</span>
      </div>

      {/* SOL Price */}
      <div className="flex items-center gap-2 px-3 py-1 rounded-lg" style={{ background: 'rgba(0,212,255,0.06)', border: '1px solid rgba(0,212,255,0.12)' }}>
        <span className="text-xs font-bold font-mono-terminal" style={{ color: 'var(--neon-blue)' }}>SOL</span>
        <motion.span
          key={solPrice}
          initial={{ opacity: 0.5 }}
          animate={{ opacity: 1 }}
          className="text-xs font-bold font-mono-terminal"
          style={{ color: 'var(--text-primary)' }}
        >
          ${solPrice.toFixed(2)}
        </motion.span>
      </div>

      {/* BTC Price */}
      <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-lg" style={{ background: 'rgba(255,107,53,0.06)', border: '1px solid rgba(255,107,53,0.12)' }}>
        <span className="text-xs font-bold font-mono-terminal" style={{ color: 'var(--momentum-orange)' }}>BTC</span>
        <span className="text-xs font-bold font-mono-terminal" style={{ color: 'var(--text-primary)' }}>${btcPrice.toLocaleString()}</span>
      </div>

      {/* BTC Dominance */}
      <div className="hidden lg:flex items-center gap-1.5 px-2 py-1 rounded" style={{ background: 'rgba(255,255,255,0.04)' }}>
        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>BTC.D</span>
        <span className="text-xs font-mono-terminal font-medium" style={{ color: 'var(--text-secondary)' }}>{btcDominance.toFixed(1)}%</span>
      </div>

      {/* Trending narrative ticker */}
      <div className="hidden lg:flex items-center gap-2 flex-1 overflow-hidden px-2">
        <Flame size={12} style={{ color: 'var(--momentum-orange)', flexShrink: 0 }} />
        <motion.span
          key={tickerIdx}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          className="text-xs font-medium whitespace-nowrap"
          style={{ color: 'var(--text-secondary)' }}
        >
          Trending: {NARRATIVES[tickerIdx]}
        </motion.span>
      </div>

      {/* Spacer */}
      <div className="flex-1 lg:flex-none" />

      {/* Trader Mode Switcher */}
      <div className="flex items-center gap-1 p-1 rounded-lg" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
        {TRADER_MODES.map(({ key, label, icon: Icon, color }) => (
          <motion.button
            key={key}
            onClick={() => setTraderMode(key)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center gap-1.5 px-2 py-1 rounded text-xs font-bold font-mono-terminal transition-all duration-200"
            style={{
              background: traderMode === key ? `${color}22` : 'transparent',
              color: traderMode === key ? color : 'var(--text-muted)',
              border: traderMode === key ? `1px solid ${color}44` : '1px solid transparent',
            }}
          >
            <Icon size={11} />
            <span className="hidden sm:inline">{label}</span>
          </motion.button>
        ))}
      </div>

      {/* Alert bell */}
      <div className="relative">
        <button className="p-2 rounded-lg transition-colors" style={{ color: showAlertDot ? 'var(--neon-blue)' : 'var(--text-muted)', background: showAlertDot ? 'rgba(0,212,255,0.08)' : 'transparent' }}>
          <Bell size={16} />
        </button>
        {showAlertDot && (
          <span className="absolute top-1 right-1 w-2 h-2 rounded-full animate-pulse-red" style={{ background: 'var(--warning-red)' }} />
        )}
      </div>
    </header>
  );
}
