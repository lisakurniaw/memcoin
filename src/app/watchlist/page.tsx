'use client';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTerminalStore } from '@/store/useTerminalStore';
import { formatUsd, formatPct, getScoreColor } from '@/lib/aiEngine';
import { AISignalBadge } from '@/components/signals/AISignalBadge';
import { MiniSparkline } from '@/components/charts/MiniSparkline';
import Link from 'next/link';
import { Bookmark, Trash2, Bell, BellOff, Plus } from 'lucide-react';

export default function WatchlistPage() {
  const { watchlist, removeFromWatchlist, tokens } = useTerminalStore();
  const [enrichedWatchlist, setEnrichedWatchlist] = useState<Array<typeof watchlist[0] & { token?: typeof tokens[0] }>>([]);

  useEffect(() => {
    const enriched = watchlist.map((w) => ({
      ...w,
      token: tokens.find((t) => t.address === w.address),
    }));
    setEnrichedWatchlist(enriched);
  }, [watchlist, tokens]);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold gradient-text-blue">WATCHLIST</h1>
          <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{watchlist.length} tokens tracked</p>
        </div>
        <Link href="/screener" className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all"
          style={{ background: 'rgba(0,212,255,0.08)', color: 'var(--neon-blue)', border: '1px solid rgba(0,212,255,0.2)' }}>
          <Plus size={13} /> Add from Screener
        </Link>
      </div>

      {watchlist.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="glass-card p-12 flex flex-col items-center justify-center gap-4"
        >
          <div className="text-5xl">📋</div>
          <div className="text-lg font-bold" style={{ color: 'var(--text-secondary)' }}>No tokens in watchlist</div>
          <div className="text-sm" style={{ color: 'var(--text-muted)' }}>Add tokens from the Screener or Token Detail page</div>
          <Link href="/screener" className="px-6 py-2 rounded-lg text-sm font-bold"
            style={{ background: 'rgba(0,212,255,0.1)', color: 'var(--neon-blue)', border: '1px solid rgba(0,212,255,0.3)' }}>
            Open Screener
          </Link>
        </motion.div>
      ) : (
        <div className="glass-card overflow-hidden">
          <div className="px-4 py-3 border-b flex items-center gap-4 text-xs font-bold font-mono-terminal"
            style={{ borderColor: 'rgba(255,255,255,0.06)', color: 'var(--text-muted)' }}>
            <span className="flex-1">TOKEN</span>
            <span className="w-20 text-right hidden md:block">PRICE</span>
            <span className="w-16 text-right hidden lg:block">24H %</span>
            <span className="w-24 text-right hidden lg:block">MCAP</span>
            <span className="w-16 text-right">SCORE</span>
            <span className="w-24 text-right">SIGNAL</span>
            <span className="w-8" />
          </div>
          <AnimatePresence>
            {enrichedWatchlist.map(({ address, symbol, name, addedAt, alertEnabled, token }) => (
              <motion.div
                key={address}
                layout
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20, height: 0 }}
                className="flex items-center gap-4 px-4 py-3 border-b transition-all hover:bg-white/5"
                style={{ borderColor: 'rgba(255,255,255,0.04)' }}
              >
                <Link href={`/token/${address}`} className="flex-1 flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                    style={{ background: `hsl(${(symbol.charCodeAt(0) * 47) % 360}, 60%, 20%)`, color: `hsl(${(symbol.charCodeAt(0) * 47) % 360}, 80%, 70%)` }}>
                    {symbol.slice(0,2)}
                  </div>
                  <div>
                    <div className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>${symbol}</div>
                    <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{name}</div>
                  </div>
                  {token && (
                    <div className="hidden sm:block" style={{ width: 60, height: 28 }}>
                      <MiniSparkline data={token.priceHistory} height={28} />
                    </div>
                  )}
                </Link>
                {token ? (
                  <>
                    <div className="w-20 text-right hidden md:block">
                      <span className="text-xs font-mono-terminal" style={{ color: 'var(--text-primary)' }}>
                        ${token.priceUsd.toFixed(token.priceUsd < 0.01 ? 7 : 4)}
                      </span>
                    </div>
                    <div className="w-16 text-right hidden lg:block">
                      <span className="text-xs font-bold font-mono-terminal"
                        style={{ color: token.priceChange24h >= 0 ? 'var(--profit-green)' : 'var(--warning-red)' }}>
                        {formatPct(token.priceChange24h)}
                      </span>
                    </div>
                    <div className="w-24 text-right hidden lg:block">
                      <span className="text-xs font-mono-terminal" style={{ color: 'var(--text-secondary)' }}>
                        {formatUsd(token.marketCap)}
                      </span>
                    </div>
                    <div className="w-16 text-right">
                      <span className="text-sm font-bold font-mono-terminal" style={{ color: getScoreColor(token.aiScore.finalScore) }}>
                        {token.aiScore.finalScore}
                      </span>
                    </div>
                    <div className="w-24 flex justify-end">
                      <AISignalBadge signal={token.aiScore.signal} size="sm" />
                    </div>
                  </>
                ) : (
                  <div className="flex-1 text-xs" style={{ color: 'var(--text-muted)' }}>Loading...</div>
                )}
                <div className="w-8 flex gap-1">
                  <button onClick={() => removeFromWatchlist(address)} className="p-1 rounded transition-colors hover:text-red-400"
                    style={{ color: 'var(--text-muted)' }} title="Remove from watchlist">
                    <Trash2 size={13} />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
