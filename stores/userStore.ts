import { create } from 'zustand';
import { UserRow } from '../services/supabase/types';
import { getProfile, updateProfile, signOut } from '../services/supabase/auth';

interface UserState {
  user: UserRow | null;
  loading: boolean;
  setUser: (user: UserRow | null) => void;
  refreshProfile: (userId: string) => Promise<void>;
  updateProfile: (updates: Partial<UserRow>) => Promise<void>;
  logout: () => Promise<void>;
}

export const useUserStore = create<UserState>((set, get) => ({
  user: null,
  loading: false,

  setUser: (user) => set({ user }),

  refreshProfile: async (userId) => {
    set({ loading: true });
    try {
      const profile = await getProfile(userId);
      set({ user: profile, loading: false });
    } catch (e) {
      set({ loading: false });
      throw e;
    }
  },

  updateProfile: async (updates) => {
    const { user } = get();
    if (!user) return;
    const updated = await updateProfile(user.id, updates);
    set({ user: updated });
  },

  logout: async () => {
    await signOut();
    set({ user: null });
  },
}));
