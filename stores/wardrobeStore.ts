import { create } from 'zustand';
import { GarmentRow, GarmentCategory } from '../services/supabase/types';
import { listGarments, createGarment, deleteGarment, CreateGarmentInput } from '../services/supabase/wardrobe';

interface WardrobeState {
  garments: GarmentRow[];
  loading: boolean;
  error: string | null;
  fetchGarments: (userId: string) => Promise<void>;
  addGarment: (userId: string, input: CreateGarmentInput) => Promise<GarmentRow>;
  removeGarment: (garmentId: string) => Promise<void>;
  byCategory: (category: GarmentCategory) => GarmentRow[];
}

export const useWardrobeStore = create<WardrobeState>((set, get) => ({
  garments: [],
  loading: false,
  error: null,

  fetchGarments: async (userId) => {
    set({ loading: true, error: null });
    try {
      const garments = await listGarments(userId);
      set({ garments, loading: false });
    } catch (e) {
      set({ loading: false, error: e instanceof Error ? e.message : 'Failed to load wardrobe' });
      throw e;
    }
  },

  addGarment: async (userId, input) => {
    const garment = await createGarment(userId, input);
    set((state) => ({ garments: [garment, ...state.garments] }));
    return garment;
  },

  removeGarment: async (garmentId) => {
    await deleteGarment(garmentId);
    set((state) => ({ garments: state.garments.filter((g) => g.id !== garmentId) }));
  },

  byCategory: (category) => get().garments.filter((g) => g.category === category),
}));
