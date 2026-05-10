'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { FilterState, TokenPair, TraderMode, WatchlistToken, WhaleAlert } from '@/lib/types';

interface TerminalState {
  // Data
  tokens: TokenPair[];
  setTokens: (tokens: TokenPair[]) => void;
  updateToken: (address: string, updates: Partial<TokenPair>) => void;

  // Whale alerts
  alerts: WhaleAlert[];
  addAlert: (alert: WhaleAlert) => void;
  clearAlerts: () => void;

  // Watchlist
  watchlist: WatchlistToken[];
  addToWatchlist: (token: WatchlistToken) => void;
  removeFromWatchlist: (address: string) => void;

  // Trader mode
  traderMode: TraderMode;
  setTraderMode: (mode: TraderMode) => void;

  // Filters
  filters: FilterState;
  setFilters: (filters: Partial<FilterState>) => void;
  resetFilters: () => void;

  // UI state
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (v: boolean) => void;
  isLoading: boolean;
  setIsLoading: (v: boolean) => void;
  selectedToken: TokenPair | null;
  setSelectedToken: (token: TokenPair | null) => void;

  // SOL price
  solPrice: number;
  setSolPrice: (price: number) => void;
  btcDominance: number;
  setBtcDominance: (v: number) => void;
}

const DEFAULT_FILTERS: FilterState = {
  sortBy: 'volume24h',
  sortDir: 'desc',
};

export const useTerminalStore = create<TerminalState>()(
  persist(
    (set) => ({
      tokens: [],
      setTokens: (tokens) => set({ tokens }),
      updateToken: (address, updates) =>
        set((s) => ({
          tokens: s.tokens.map((t) => t.address === address ? { ...t, ...updates } : t),
        })),

      alerts: [],
      addAlert: (alert) =>
        set((s) => ({ alerts: [alert, ...s.alerts].slice(0, 100) })),
      clearAlerts: () => set({ alerts: [] }),

      watchlist: [],
      addToWatchlist: (token) =>
        set((s) => ({
          watchlist: s.watchlist.find((w) => w.address === token.address)
            ? s.watchlist
            : [token, ...s.watchlist],
        })),
      removeFromWatchlist: (address) =>
        set((s) => ({ watchlist: s.watchlist.filter((w) => w.address !== address) })),

      traderMode: 'BALANCED',
      setTraderMode: (mode) => set({ traderMode: mode }),

      filters: DEFAULT_FILTERS,
      setFilters: (filters) => set((s) => ({ filters: { ...s.filters, ...filters } })),
      resetFilters: () => set({ filters: DEFAULT_FILTERS }),

      sidebarCollapsed: false,
      setSidebarCollapsed: (v) => set({ sidebarCollapsed: v }),
      isLoading: false,
      setIsLoading: (v) => set({ isLoading: v }),
      selectedToken: null,
      setSelectedToken: (token) => set({ selectedToken: token }),

      solPrice: 155.42,
      setSolPrice: (price) => set({ solPrice: price }),
      btcDominance: 54.3,
      setBtcDominance: (v) => set({ btcDominance: v }),
    }),
    {
      name: 'ponyin-terminal-store',
      partialize: (s) => ({ watchlist: s.watchlist, traderMode: s.traderMode, filters: s.filters, sidebarCollapsed: s.sidebarCollapsed }),
    }
  )
);
