import { supabase } from './client';
import { OutfitRow } from './types';
import { uploadImage } from './storage';

export interface CreateOutfitInput {
  name?: string;
  tryOnUri: string;
  garmentIds: string[];
}

export async function createOutfit(userId: string, input: CreateOutfitInput): Promise<OutfitRow> {
  const path = `${userId}/${Date.now()}-outfit.jpg`;
  const tryOnUrl = await uploadImage('outfits', path, input.tryOnUri);

  const { data, error } = await supabase
    .from('outfits')
    .insert({
      user_id: userId,
      name: input.name ?? null,
      try_on_image_url: tryOnUrl,
      garment_ids: input.garmentIds,
      is_current: false,
    })
    .select()
    .single();
  if (error) throw error;
  return data as OutfitRow;
}

export async function setCurrentOutfit(userId: string, outfitId: string): Promise<void> {
  const { error: clearError } = await supabase.from('outfits').update({ is_current: false }).eq('user_id', userId);
  if (clearError) throw clearError;
  const { error } = await supabase
    .from('outfits')
    .update({ is_current: true })
    .eq('id', outfitId);
  if (error) throw error;
}

export async function listOutfits(userId: string): Promise<OutfitRow[]> {
  const { data, error } = await supabase
    .from('outfits')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as OutfitRow[];
}

export async function getCurrentOutfit(userId: string): Promise<OutfitRow | null> {
  const { data, error } = await supabase
    .from('outfits')
    .select('*')
    .eq('user_id', userId)
    .eq('is_current', true)
    .single();
  if (error) return null;
  return data as OutfitRow;
}

export async function deleteOutfit(outfitId: string): Promise<void> {
  const { error } = await supabase.from('outfits').delete().eq('id', outfitId);
  if (error) throw error;
}
