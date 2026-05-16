import { useState } from 'react';
import { aiProvider } from '../services/ai';
import { GarmentRow } from '../services/supabase/types';
import { GarmentModel } from '../services/ai/types';
import { useUserStore } from '../stores/userStore';
import { useOutfitStore } from '../stores/outfitStore';

export function useTryOn() {
  const [generating, setGenerating] = useState(false);
  const [resultUri, setResultUri] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { user } = useUserStore();
  const { saveOutfit, setCurrentOutfit } = useOutfitStore();

  async function generate(selectedGarments: GarmentRow[]) {
    if (!user?.avatar_composite_url) throw new Error('No avatar found');
    setGenerating(true);
    setResultUri(null);
    setError(null);
    try {
      const garmentModels: GarmentModel[] = selectedGarments.map((g) => ({
        garmentId: g.id,
        category: g.category,
        processedFrontUri: g.processed_image_url ?? g.front_image_url,
        processedBackUri: g.back_image_url ?? undefined,
      }));

      const result = await aiProvider.generateTryOn(
        user.avatar_composite_url,
        garmentModels
      );
      setResultUri(result);
      return result;
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Try-on failed';
      setError(msg);
      throw e;
    } finally {
      setGenerating(false);
    }
  }

  async function saveAndSetCurrent(tryOnUri: string, garmentIds: string[], name?: string) {
    if (!user) return;
    const outfit = await saveOutfit(user.id, { tryOnUri, garmentIds, name });
    await setCurrentOutfit(user.id, outfit.id);
    return outfit;
  }

  async function saveOnly(tryOnUri: string, garmentIds: string[], name?: string) {
    if (!user) return;
    return await saveOutfit(user.id, { tryOnUri, garmentIds, name });
  }

  return { generate, saveAndSetCurrent, saveOnly, generating, resultUri, error };
}
