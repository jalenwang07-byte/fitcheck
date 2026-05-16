import { useState } from 'react';
import { aiProvider } from '../services/ai';
import { GarmentCategory } from '../services/supabase/types';
import { useWardrobeStore } from '../stores/wardrobeStore';
import { useUserStore } from '../stores/userStore';

interface AddGarmentInput {
  name: string;
  category: GarmentCategory;
  frontUri: string;
  backUri?: string;
  size?: string;
}

export function useWardrobe() {
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useUserStore();
  const { addGarment, fetchGarments, garments } = useWardrobeStore();

  async function uploadGarment(input: AddGarmentInput) {
    if (!user) throw new Error('Not authenticated');
    setProcessing(true);
    setError(null);
    try {
      const processedFront = await aiProvider.removeBackground(input.frontUri);
      const garmentModel = await aiProvider.segmentGarment(
        processedFront,
        input.backUri
      );

      await addGarment(user.id, {
        name: input.name,
        category: input.category,
        frontUri: input.frontUri,
        backUri: input.backUri,
        processedUri: garmentModel.processedFrontUri,
        size: input.size,
      });
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Upload failed';
      setError(msg);
      throw e;
    } finally {
      setProcessing(false);
    }
  }

  return { uploadGarment, fetchGarments, garments, processing, error };
}
