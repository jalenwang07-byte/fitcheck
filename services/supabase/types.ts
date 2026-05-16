export type GarmentCategory = 'top' | 'bottom' | 'shoes' | 'jacket' | 'accessory' | 'jewelry';
export type FriendshipStatus = 'pending' | 'accepted' | 'blocked';

export interface UserRow {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  avatar_composite_url: string | null;
  height_cm: number | null;
  weight_kg: number | null;
  body_type: string | null;
  onboarding_complete: boolean;
  created_at: string;
}

export interface GarmentRow {
  id: string;
  user_id: string;
  name: string;
  category: GarmentCategory;
  front_image_url: string;
  back_image_url: string | null;
  processed_image_url: string | null;
  size: string | null;
  color_tags: string[];
  created_at: string;
}

export interface OutfitRow {
  id: string;
  user_id: string;
  name: string | null;
  try_on_image_url: string;
  garment_ids: string[];
  is_current: boolean;
  created_at: string;
}

export interface OutfitLikeRow {
  id: string;
  outfit_id: string;
  user_id: string;
  created_at: string;
}

export interface OutfitCommentRow {
  id: string;
  outfit_id: string;
  user_id: string;
  body: string;
  created_at: string;
}

export interface FriendshipRow {
  id: string;
  requester_id: string;
  addressee_id: string;
  status: FriendshipStatus;
  created_at: string;
}

export interface FeedItem {
  user: UserRow;
  currentOutfit: OutfitRow | null;
  likeCount: number;
  commentCount: number;
  hasLiked: boolean;
}
