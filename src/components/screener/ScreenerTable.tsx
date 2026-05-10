'use client';
import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { useTerminalStore } from '@/store/useTerminalStore';
import { TokenPair } from '@/lib/types';
import { formatUsd, formatNum, formatAge, formatPct, formatPrice, getScoreColor, getRiskColor } from '@/lib/aiEngine';
import { AISignalBadge } from '@/components/signals/AISignalBadge';
import { MiniSparkline } from '@/components/charts/MiniSparkline';
import { ChevronUp, ChevronDown, AlertTriangle, Lock, Unlock, Shield } from 'lucide-react';

export function ScreenerTable({ tokens }: { tokens: TokenPair[] }) {
  const { filters, setFilters } = useTerminalStore();
  const [flashMap, setFlashMap] = useState<Record<string, 'up' | 'down'>>({});

  // Simulate real-time price flashes
  useEffect(() => {
    const id = setInterval(() => {
      if (tokens.length === 0) return;
      const idx = Math.floor(Math.random() * Math.min(tokens.length, 20));
      const token = tokens[idx];
      if (!token) return;
      const dir = Math.random() > 0.5 ? 'up' : 'down';
      setFlashMap((prev) => ({ ...prev, [token.address]: dir }));
      setTimeout(() => setFlashMap((prev) => { const n = { ...prev }; delete n[token.address]; return n; }), 600);
    }, 1500);
    return () => clearInterval(id);
  }, [tokens]);

  const sorted = useMemo(() => {
    const arr = [...tokens];
    arr.sort((a, b) => {
      let va: number, vb: number;
      switch (filters.sortBy) {
        case 'marketCap': va = a.marketCap; vb = b.marketCap; break;
        case 'volume24h': va = a.volume24h; vb = b.volume24h; break;
        case 'aiScore': va = a.aiScore.finalScore; vb = b.aiScore.finalScore; break;
        case 'priceChange24h': va = a.priceChange24h; vb = b.priceChange24h; break;
        case 'pairCreatedAt': va = a.pairCreatedAt; vb = b.pairCreatedAt; break;
        case 'holders': va = a.holderCount; vb = b.holderCount; break;
        default: va = a.volume24h; vb = b.volume24h;
      }
      return filters.sortDir === 'desc' ? vb - va : va - vb;
    });
    return arr;
  }, [tokens, filters.sortBy, filters.sortDir]);

  const toggleSort = (col: typeof filters.sortBy) => {
    if (filters.sortBy === col) {
      setFilters({ sortDir: filters.sortDir === 'desc' ? 'asc' : 'desc' });
    } else {
      setFilters({ sortBy: col, sortDir: 'desc' });
    }
  };

  const SortIcon = ({ col }: { col: typeof filters.sortBy }) => (
    <span className="ml-1 opacity-50">
      {filters.sortBy === col
        ? filters.sortDir === 'desc' ? <ChevronDown size={12} /> : <ChevronUp size={12} />
        : <ChevronDown size={12} className="opacity-30" />}
    </span>
  );

  const headers = [
    { label: '#', col: null },
    { label: 'TOKEN', col: null },
    { label: 'CHART', col: null },
    { label: 'PRICE', col: null },
    { label: '1H %', col: null },
    { label: '24H %', col: null },
    { label: 'MCAP', col: 'marketCap' as const },
    { label: 'VOLUME', col: 'volume24h' as const },
    { label: 'LIQ', col: null },
    { label: 'HOLDERS', col: 'holders' as const },
    { label: 'AGE', col: 'pairCreatedAt' as const },
    { label: 'AI SCORE', col: 'aiScore' as const },
    { label: 'SIGNAL', col: null },
    { label: 'FLAGS', col: null },
  ];

  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full border-collapse" style={{ minWidth: 1100 }}>
        <thead>
          <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            {headers.map(({ label, col }) => (
              <th
                key={label}
                onClick={col ? () => toggleSort(col) : undefined}
                className={`px-3 py-2.5 text-left text-xs font-bold font-mono-terminal ${col ? 'cursor-pointer hover:opacity-80' : ''}`}
                style={{ color: 'var(--text-muted)', letterSpacing: '0.05em' }}
              >
                <span className="inline-flex items-center">
                  {label}
                  {col && <SortIcon col={col} />}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <AnimatePresence>
            {sorted.map((token, idx) => {
              const flash = flashMap[token.address];
              const flashBg = flash === 'up' ? 'rgba(0,255,136,0.06)' : flash === 'down' ? 'rgba(255,59,92,0.06)' : 'transparent';

              return (
                <motion.tr
                  key={token.address}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, background: flashBg }}
                  transition={{ duration: 0.3 }}
                  className="table-row-hover border-b cursor-pointer"
                  style={{ borderColor: 'rgba(255,255,255,0.04)' }}
                >
                  <td className="px-3 py-3 text-xs font-mono-terminal" style={{ color: 'var(--text-muted)' }}>
                    {idx + 1}
                  </td>
                  <td className="px-3 py-3">
                    <Link href={`/token/${token.address}`} className="flex items-center gap-2 hover:opacity-80">
                      <div className="w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-bold"
                        style={{ background: `hsl(${(token.symbol.charCodeAt(0) * 47) % 360}, 60%, 20%)`, color: `hsl(${(token.symbol.charCodeAt(0) * 47) % 360}, 80%, 70%)`, border: `1px solid hsl(${(token.symbol.charCodeAt(0) * 47) % 360}, 60%, 30%)` }}>
                        {token.symbol.slice(0, 2)}
                      </div>
                      <div>
                        <div className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>{token.symbol}</div>
                        <div className="text-xs" style={{ color: 'var(--text-muted)', maxWidth: 80, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{token.name}</div>
                      </div>
                    </Link>
                  </td>
                  <td className="px-3 py-1" style={{ width: 80 }}>
                    <div style={{ width: 80, height: 36 }}>
                      <MiniSparkline data={token.priceHistory} height={36} />
                    </div>
                  </td>
                  <td className="px-3 py-3 text-xs font-mono-terminal" style={{ color: 'var(--text-primary)' }}>
                    ${formatPrice(token.priceUsd)}
                  </td>
                  <td className="px-3 py-3 text-xs font-mono-terminal font-bold"
                    style={{ color: token.priceChange1h >= 0 ? 'var(--profit-green)' : 'var(--warning-red)' }}>
                    {formatPct(token.priceChange1h)}
                  </td>
                  <td className="px-3 py-3 text-xs font-mono-terminal font-bold"
                    style={{ color: token.priceChange24h >= 0 ? 'var(--profit-green)' : 'var(--warning-red)' }}>
                    {formatPct(token.priceChange24h)}
                  </td>
                  <td className="px-3 py-3 text-xs font-mono-terminal" style={{ color: 'var(--text-secondary)' }}>
                    {formatUsd(token.marketCap)}
                  </td>
                  <td className="px-3 py-3 text-xs font-mono-terminal" style={{ color: 'var(--text-secondary)' }}>
                    {formatUsd(token.volume24h)}
                  </td>
                  <td className="px-3 py-3 text-xs font-mono-terminal" style={{ color: 'var(--text-secondary)' }}>
                    {formatUsd(token.liquidity)}
                  </td>
                  <td className="px-3 py-3 text-xs font-mono-terminal" style={{ color: 'var(--text-secondary)' }}>
                    {formatNum(token.holderCount)}
                  </td>
                  <td className="px-3 py-3 text-xs font-mono-terminal" style={{ color: 'var(--text-muted)' }}>
                    {formatAge(token.ageHours)}
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold font-mono-terminal"
                        style={{ color: getScoreColor(token.aiScore.finalScore) }}>
                        {token.aiScore.finalScore}
                      </span>
                      <div className="w-16 h-1.5 rounded-full" style={{ background: 'rgba(255,255,255,0.08)' }}>
                        <div className="h-full rounded-full" style={{ width: `${token.aiScore.finalScore}%`, background: getScoreColor(token.aiScore.finalScore), transition: 'width 0.5s ease' }} />
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <AISignalBadge signal={token.aiScore.signal} size="sm" />
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-1">
                      {token.mintAuthorityActive && (
                        <span className="text-[10px] px-1 py-0.5 rounded font-mono-terminal font-bold"
                          style={{ background: 'rgba(255,59,92,0.15)', color: 'var(--warning-red)', border: '1px solid rgba(255,59,92,0.3)' }}>
                          MINT
                        </span>
                      )}
                      {!token.lpLocked && (
                        <Unlock size={11} style={{ color: 'var(--warning-red)' }} aria-label="LP Not Locked" />
                      )}
                      {token.lpLocked && (
                        <Lock size={11} style={{ color: 'var(--profit-green)' }} aria-label="LP Locked" />
                      )}
                      {token.bundleRisk > 65 && (
                        <AlertTriangle size={11} style={{ color: 'var(--wait-yellow)' }} aria-label="High Bundle Risk" />
                      )}
                      {token.dexPaid && (
                        <Shield size={11} style={{ color: 'var(--neon-blue)' }} aria-label="Dex Paid" />
                      )}
                    </div>
                  </td>
                </motion.tr>
              );
            })}
          </AnimatePresence>
        </tbody>
      </table>
    </div>
  );
}
