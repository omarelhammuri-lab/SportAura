import { create } from 'zustand';

interface UIState {
  globalLoading: boolean;
  demoMode: boolean;
  setGlobalLoading: (loading: boolean) => void;
  setDemoMode: (demo: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  globalLoading: false,
  demoMode: false,
  setGlobalLoading: (globalLoading) => set({ globalLoading }),
  setDemoMode: (demoMode) => set({ demoMode }),
}));
