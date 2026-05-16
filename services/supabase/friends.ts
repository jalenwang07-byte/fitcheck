import { supabase } from './client';
import { FriendshipRow, FeedItem, OutfitCommentRow } from './types';

export async function sendFriendRequest(requesterId: string, addresseeId: string): Promise<void> {
  const { error } = await supabase
    .from('friendships')
    .insert({ requester_id: requesterId, addressee_id: addresseeId });
  if (error) throw error;
}

export async function acceptFriendRequest(friendshipId: string): Promise<void> {
  const { error } = await supabase
    .from('friendships')
    .update({ status: 'accepted' })
    .eq('id', friendshipId);
  if (error) throw error;
}

export async function removeFriend(friendshipId: string): Promise<void> {
  const { error } = await supabase.from('friendships').delete().eq('id', friendshipId);
  if (error) throw error;
}

export async function getPendingRequests(userId: string): Promise<FriendshipRow[]> {
  const { data, error } = await supabase
    .from('friendships')
    .select('*')
    .eq('addressee_id', userId)
    .eq('status', 'pending');
  if (error) throw error;
  return (data ?? []) as FriendshipRow[];
}

export async function getFriendsFeed(userId: string): Promise<FeedItem[]> {
  const { data: friendships, error: fError } = await supabase
    .from('friendships')
    .select('requester_id, addressee_id')
    .eq('status', 'accepted')
    .or(`requester_id.eq.${userId},addressee_id.eq.${userId}`);
  if (fError) throw fError;

  const friendIds = (friendships ?? []).map((f: { requester_id: string; addressee_id: string }) =>
    f.requester_id === userId ? f.addressee_id : f.requester_id
  );
  if (friendIds.length === 0) return [];

  const { data: users, error: uError } = await supabase
    .from('users')
    .select('*')
    .in('id', friendIds);
  if (uError) throw uError;

  const { data: outfits, error: oError } = await supabase
    .from('outfits')
    .select('*')
    .in('user_id', friendIds)
    .eq('is_current', true);
  if (oError) throw oError;

  const { data: myLikes, error: lError } = await supabase
    .from('outfit_likes')
    .select('outfit_id')
    .eq('user_id', userId);
  if (lError) throw lError;

  const likedOutfitIds = new Set((myLikes ?? []).map((l: { outfit_id: string }) => l.outfit_id));

  return (users ?? []).map((user: Record<string, unknown>) => {
    const currentOutfit = (outfits ?? []).find((o: Record<string, unknown>) => o.user_id === user.id) ?? null;
    return {
      user,
      currentOutfit,
      likeCount: 0,
      commentCount: 0,
      hasLiked: currentOutfit ? likedOutfitIds.has(currentOutfit.id as string) : false,
    } as unknown as FeedItem;
  });
}

export async function toggleLike(outfitId: string, userId: string, hasLiked: boolean): Promise<void> {
  if (hasLiked) {
    const { error } = await supabase.from('outfit_likes').delete().eq('outfit_id', outfitId).eq('user_id', userId);
    if (error) throw error;
  } else {
    const { error } = await supabase.from('outfit_likes').insert({ outfit_id: outfitId, user_id: userId });
    if (error) throw error;
  }
}

export async function addComment(outfitId: string, userId: string, body: string): Promise<OutfitCommentRow> {
  const { data, error } = await supabase
    .from('outfit_comments')
    .insert({ outfit_id: outfitId, user_id: userId, body })
    .select()
    .single();
  if (error) throw error;
  return data as OutfitCommentRow;
}

export async function getComments(outfitId: string): Promise<OutfitCommentRow[]> {
  const { data, error } = await supabase
    .from('outfit_comments')
    .select('*')
    .eq('outfit_id', outfitId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return (data ?? []) as OutfitCommentRow[];
}

export async function searchUsers(query: string, currentUserId: string): Promise<{ id: string; username: string; display_name: string | null; avatar_composite_url: string | null }[]> {
  const { data, error } = await supabase
    .from('users')
    .select('id, username, display_name, avatar_composite_url')
    .ilike('username', `%${query}%`)
    .neq('id', currentUserId)
    .limit(20);
  if (error) throw error;
  return (data ?? []) as { id: string; username: string; display_name: string | null; avatar_composite_url: string | null }[];
}
