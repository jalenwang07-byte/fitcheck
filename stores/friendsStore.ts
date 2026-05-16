import { create } from 'zustand';
import { FeedItem } from '../services/supabase/types';
import { getFriendsFeed, toggleLike } from '../services/supabase/friends';

interface FriendsState {
  feed: FeedItem[];
  loading: boolean;
  fetchFeed: (userId: string) => Promise<void>;
  toggleLike: (outfitId: string, userId: string, hasLiked: boolean) => Promise<void>;
}

export const useFriendsStore = create<FriendsState>((set, get) => ({
  feed: [],
  loading: false,

  fetchFeed: async (userId) => {
    set({ loading: true });
    try {
      const feed = await getFriendsFeed(userId);
      set({ feed, loading: false });
    } catch (e) {
      set({ loading: false });
      throw e;
    }
  },

  toggleLike: async (outfitId, userId, hasLiked) => {
    const previous = get().feed;
    set((state) => ({
      feed: state.feed.map((item) =>
        item.currentOutfit?.id === outfitId
          ? {
              ...item,
              hasLiked: !hasLiked,
              likeCount: hasLiked ? item.likeCount - 1 : item.likeCount + 1,
            }
          : item
      ),
    }));
    try {
      await toggleLike(outfitId, userId, hasLiked);
    } catch (e) {
      set({ feed: previous });
      throw e;
    }
  },
}));
