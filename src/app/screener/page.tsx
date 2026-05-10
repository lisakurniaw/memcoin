'use client';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useTerminalStore } from '@/store/useTerminalStore';
import { generateMockTokens } from '@/lib/dataService';
import { ScreenerTable } from '@/components/screener/ScreenerTable';
import { SignalType } from '@/lib/types';
import { Search, SlidersHorizontal, RefreshCw, X } from 'lucide-react';

const SIGNALS: { label: string; value: SignalType; color: string }[] = [
  { label: '🟢 STRONG BUY', value: 'STRONG_BUY', color: 'var(--profit-green)' },
  { label: '🟢 BUY', value: 'BUY', color: '#22c55e' },
  { label: '🟡 WAIT', value: 'WAIT', color: 'var(--wait-yellow)' },
  { label: '🟠 SCALP', value: 'SCALP_ONLY', color: 'var(--momentum-orange)' },
  { label: '🔴 AVOID', value: 'AVOID', color: 'var(--warning-red)' },
  { label: '🚨 EXIT', value: 'EXIT_WARNING', color: '#EF4444' },
];

export default function ScreenerPage() {
  const { tokens, setTokens, filters, setFilters, resetFilters } = useTerminalStore();
  const [isLoading, setIsLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [lastRefresh, setLastRefresh] = useState(Date.now());
  const [refreshing, setRefreshing] = useState(false);

  const loadTokens = async (showLoading = true) => {
    if (showLoading) setIsLoading(true);
    else setRefreshing(true);
    if (tokens.length === 0) setTokens(generateMockTokens(40));
    try {
      const res = await fetch('/api/tokens', { cache: 'no-store' });
      if (!res.ok) throw new Error('API error');
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        setTokens(data);
        setLastRefresh(Date.now());
      }
    } catch {
      if (tokens.length === 0) setTokens(generateMockTokens(40));
    }
    if (showLoading) setIsLoading(false);
    else setRefreshing(false);
  };

  useEffect(() => {
    loadTokens(tokens.length === 0);
    // Auto-refresh every 60 seconds
    const interval = setInterval(() => loadTokens(false), 60000);
    return () => clearInterval(interval);
  }, []);

  const filtered = tokens.filter((t) => {
    if (search && !t.symbol.toLowerCase().includes(search.toLowerCase()) && !t.name.toLowerCase().includes(search.toLowerCase())) return false;
    if (filters.minMarketCap && t.marketCap < filters.minMarketCap) return false;
    if (filters.maxMarketCap && t.marketCap > filters.maxMarketCap) return false;
    if (filters.minLiquidity && t.liquidity < filters.minLiquidity) return false;
    if (filters.minVolume24h && t.volume24h < filters.minVolume24h) return false;
    if (filters.maxBundleRisk && t.bundleRisk > filters.maxBundleRisk) return false;
    if (filters.maxRugProbability && t.aiScore.rugProbability > filters.maxRugProbability) return false;
    if (filters.mintAuthorityOff && t.mintAuthorityActive) return false;
    if (filters.lpLocked && !t.lpLocked) return false;
    if (filters.minAIScore && t.aiScore.finalScore < filters.minAIScore) return false;
    if (filters.signals && filters.signals.length > 0 && !filters.signals.includes(t.aiScore.signal)) return false;
    return true;
  });

  const handleSignalFilter = (signal: SignalType) => {
    const current = filters.signals ?? [];
    const next = current.includes(signal) ? current.filter((s) => s !== signal) : [...current, signal];
    setFilters({ signals: next.length > 0 ? next : undefined });
  };

  const activeFilterCount = [
    filters.minMarketCap, filters.maxMarketCap, filters.minLiquidity,
    filters.minVolume24h, filters.maxBundleRisk, filters.maxRugProbability,
    filters.mintAuthorityOff, filters.lpLocked, filters.minAIScore,
    filters.signals?.length,
  ].filter(Boolean).length;

  return (
    <div className="flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold gradient-text-blue">AI MEMECOIN SCREENER</h1>
          <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
            {filtered.length} tokens · Real-time Solana screening
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono-terminal" style={{ color: 'var(--text-muted)' }}>
            Last update: {new Date(lastRefresh).toLocaleTimeString()}
          </span>
          <button
            onClick={() => loadTokens(false)}
            className="p-2 rounded-lg transition-colors"
            style={{ background: 'rgba(0,212,255,0.06)', color: refreshing ? 'var(--text-muted)' : 'var(--neon-blue)', border: '1px solid rgba(0,212,255,0.2)' }}
          >
            <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Controls */}
      <div className="flex gap-3 flex-wrap">
        {/* Search */}
        <div className="flex-1 min-w-48 flex items-center gap-2 px-3 rounded-lg"
          style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <Search size={14} style={{ color: 'var(--text-muted)' }} />
          <input
            type="text"
            placeholder="Search token name or symbol..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 bg-transparent text-xs py-2 outline-none"
            style={{ color: 'var(--text-primary)' }}
          />
          {search && <button onClick={() => setSearch('')}><X size={12} style={{ color: 'var(--text-muted)' }} /></button>}
        </div>

        {/* Signal filters */}
        <div className="flex gap-1.5 flex-wrap">
          {SIGNALS.map(({ label, value, color }) => {
            const active = filters.signals?.includes(value);
            return (
              <button
                key={value}
                onClick={() => handleSignalFilter(value)}
                className="text-xs px-2.5 py-1.5 rounded-lg font-mono-terminal font-bold transition-all duration-150"
                style={{
                  background: active ? `${color}20` : 'rgba(255,255,255,0.04)',
                  color: active ? color : 'var(--text-muted)',
                  border: active ? `1px solid ${color}40` : '1px solid rgba(255,255,255,0.06)',
                }}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Filter button */}
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold transition-all"
          style={{
            background: showFilters ? 'rgba(0,212,255,0.1)' : 'rgba(255,255,255,0.04)',
            color: showFilters ? 'var(--neon-blue)' : 'var(--text-secondary)',
            border: showFilters ? '1px solid rgba(0,212,255,0.3)' : '1px solid rgba(255,255,255,0.06)',
          }}
        >
          <SlidersHorizontal size={13} />
          Filters
          {activeFilterCount > 0 && (
            <span className="w-4 h-4 rounded-full text-xs flex items-center justify-center font-mono-terminal"
              style={{ background: 'var(--neon-blue)', color: '#000', fontSize: 10 }}>
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* Advanced Filters */}
      {showFilters && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="glass-card p-4"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold font-mono-terminal" style={{ color: 'var(--text-secondary)' }}>ADVANCED FILTERS</span>
            <button onClick={resetFilters} className="text-xs" style={{ color: 'var(--warning-red)' }}>Reset All</button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
            <FilterInput label="Min Market Cap" placeholder="e.g. 50000" onChange={(v) => setFilters({ minMarketCap: v ? Number(v) : undefined })} />
            <FilterInput label="Max Market Cap" placeholder="e.g. 1000000" onChange={(v) => setFilters({ maxMarketCap: v ? Number(v) : undefined })} />
            <FilterInput label="Min Liquidity" placeholder="e.g. 10000" onChange={(v) => setFilters({ minLiquidity: v ? Number(v) : undefined })} />
            <FilterInput label="Max Bundle Risk" placeholder="0-100" onChange={(v) => setFilters({ maxBundleRisk: v ? Number(v) : undefined })} />
            <FilterInput label="Min AI Score" placeholder="0-100" onChange={(v) => setFilters({ minAIScore: v ? Number(v) : undefined })} />
          </div>
          <div className="flex gap-4 mt-3">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={!!filters.mintAuthorityOff} onChange={(e) => setFilters({ mintAuthorityOff: e.target.checked || undefined })}
                className="accent-[#00D4FF]" />
              <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>Mint Authority OFF</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={!!filters.lpLocked} onChange={(e) => setFilters({ lpLocked: e.target.checked || undefined })}
                className="accent-[#00D4FF]" />
              <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>LP Locked</span>
            </label>
          </div>
        </motion.div>
      )}

      {/* Table */}
      <div className="glass-card overflow-hidden">
        {isLoading ? (
          <div className="flex flex-col gap-2 p-4">
            {[...Array(8)].map((_, i) => <div key={i} className="skeleton h-12 w-full" />)}
          </div>
        ) : (
          <ScreenerTable tokens={filtered} />
        )}
      </div>
    </div>
  );
}

function FilterInput({ label, placeholder, onChange }: { label: string; placeholder: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs" style={{ color: 'var(--text-muted)' }}>{label}</label>
      <input
        type="number"
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="px-2 py-1.5 rounded text-xs outline-none"
        style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-primary)' }}
      />
    </div>
  );
}
