import { supabase } from './client';
import { GarmentRow, GarmentCategory } from './types';
import { uploadImage } from './storage';

export interface CreateGarmentInput {
  name: string;
  category: GarmentCategory;
  frontUri: string;
  backUri?: string;
  processedUri?: string;
  size?: string;
  colorTags?: string[];
}

export async function createGarment(userId: string, input: CreateGarmentInput): Promise<GarmentRow> {
  const ts = Date.now();
  const frontPath = `${userId}/${ts}-front.jpg`;
  const frontUrl = await uploadImage('garments', frontPath, input.frontUri);

  let backUrl: string | undefined;
  if (input.backUri) {
    backUrl = await uploadImage('garments', `${userId}/${ts}-back.jpg`, input.backUri);
  }

  let processedUrl: string | undefined;
  if (input.processedUri) {
    processedUrl = await uploadImage('garments', `${userId}/${ts}-processed.jpg`, input.processedUri);
  }

  const { data, error } = await supabase
    .from('garments')
    .insert({
      user_id: userId,
      name: input.name,
      category: input.category,
      front_image_url: frontUrl,
      back_image_url: backUrl ?? null,
      processed_image_url: processedUrl ?? null,
      size: input.size ?? null,
      color_tags: input.colorTags ?? [],
    })
    .select()
    .single();
  if (error) throw error;
  return data as GarmentRow;
}

export async function listGarments(userId: string): Promise<GarmentRow[]> {
  const { data, error } = await supabase
    .from('garments')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as GarmentRow[];
}

export async function deleteGarment(garmentId: string): Promise<void> {
  const { error } = await supabase.from('garments').delete().eq('id', garmentId);
  if (error) throw error;
}
