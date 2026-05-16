import { create } from 'zustand';
import { OutfitRow } from '../services/supabase/types';
import {
  listOutfits,
  createOutfit,
  setCurrentOutfit,
  getCurrentOutfit,
  deleteOutfit,
  CreateOutfitInput,
} from '../services/supabase/outfits';

interface OutfitState {
  outfits: OutfitRow[];
  currentOutfit: OutfitRow | null;
  loading: boolean;
  fetchOutfits: (userId: string) => Promise<void>;
  fetchCurrentOutfit: (userId: string) => Promise<void>;
  saveOutfit: (userId: string, input: CreateOutfitInput) => Promise<OutfitRow>;
  setCurrentOutfit: (userId: string, outfitId: string) => Promise<void>;
  removeOutfit: (outfitId: string) => Promise<void>;
}

export const useOutfitStore = create<OutfitState>((set, get) => ({
  outfits: [],
  currentOutfit: null,
  loading: false,

  fetchOutfits: async (userId) => {
    set({ loading: true });
    try {
      const outfits = await listOutfits(userId);
      set({ outfits, loading: false });
    } catch (e) {
      set({ loading: false });
      throw e;
    }
  },

  fetchCurrentOutfit: async (userId) => {
    const current = await getCurrentOutfit(userId);
    set({ currentOutfit: current });
  },

  saveOutfit: async (userId, input) => {
    const outfit = await createOutfit(userId, input);
    set((state) => ({ outfits: [outfit, ...state.outfits] }));
    return outfit;
  },

  setCurrentOutfit: async (userId, outfitId) => {
    await setCurrentOutfit(userId, outfitId);
    const outfit = get().outfits.find((o) => o.id === outfitId) ?? null;
    set((state) => ({
      currentOutfit: outfit,
      outfits: state.outfits.map((o) => ({ ...o, is_current: o.id === outfitId })),
    }));
  },

  removeOutfit: async (outfitId) => {
    await deleteOutfit(outfitId);
    set((state) => ({
      outfits: state.outfits.filter((o) => o.id !== outfitId),
      currentOutfit: state.currentOutfit?.id === outfitId ? null : state.currentOutfit,
    }));
  },
}));
