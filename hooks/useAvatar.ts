import { useState } from 'react';
import { aiProvider } from '../services/ai';
import { BodyModel } from '../services/ai/types';
import { useUserStore } from '../stores/userStore';
import { uploadImage } from '../services/supabase/storage';

interface AvatarSetupInput {
  photoUris: string[];
  heightCm: number;
  weightKg: number;
  bodyType?: string;
}

export function useAvatar() {
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user, updateProfile } = useUserStore();

  async function buildAvatar(input: AvatarSetupInput): Promise<string> {
    if (!user) throw new Error('Not authenticated');
    setProcessing(true);
    setError(null);
    try {
      const removedBg = await Promise.all(
        input.photoUris.map((uri) => aiProvider.removeBackground(uri))
      );

      const bodyModel: BodyModel = await aiProvider.estimateBodyProportions(
        removedBg,
        input.heightCm,
        input.weightKg
      );

      const avatarUri = await aiProvider.generateAvatarComposite(bodyModel, removedBg[0]);

      const userId = user!.id;
      const rawPath = `${userId}/${Date.now()}-raw.jpg`;
      const rawUrl = await uploadImage('avatars', rawPath, input.photoUris[0]);

      const avatarPath = `${userId}/${Date.now()}-avatar.jpg`;
      const avatarUrl = await uploadImage('avatars', avatarPath, avatarUri);

      await updateProfile({
        avatar_url: rawUrl,
        avatar_composite_url: avatarUrl,
        height_cm: input.heightCm,
        weight_kg: input.weightKg,
        body_type: input.bodyType ?? null,
        onboarding_complete: true,
      });

      return avatarUrl;
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Avatar generation failed';
      setError(msg);
      throw e;
    } finally {
      setProcessing(false);
    }
  }

  return { buildAvatar, processing, error };
}
