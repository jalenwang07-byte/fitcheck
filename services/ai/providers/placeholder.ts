import { IAIProvider, BodyModel, GarmentModel } from '../types';

/**
 * PlaceholderProvider — all AI methods are stubbed.
 * Replace this with a real provider (e.g. ReplicateProvider, FashnProvider).
 *
 * Production integration notes per method:
 * - removeBackground: POST to https://api.remove.bg/v1.0/removebg with API key REMOVE_BG_API_KEY
 *   or use Replicate model "cjwbw/rembg": https://replicate.com/cjwbw/rembg
 * - estimateBodyProportions: Run MediaPipe Pose on each image to extract landmarks,
 *   then calculate proportions from pixel distances scaled by height/weight.
 * - generateAvatarComposite: Use Replicate IDM-VTON with a neutral base image,
 *   or Stable Diffusion img2img. API key: REPLICATE_API_KEY
 * - segmentGarment: Use Replicate "nateraw/u2net-clothing-segmentation"
 * - generateTryOn: Use Replicate IDM-VTON or Fashn.ai /tryon endpoint
 *   Fashn.ai docs: https://fashn.ai/docs  API key: FASHN_API_KEY
 */
export class PlaceholderProvider implements IAIProvider {
  async removeBackground(imageUri: string): Promise<string> {
    console.warn('[AI Placeholder] removeBackground called — returning original image');
    // TODO: Replace with Remove.bg or Replicate rembg call
    return imageUri;
  }

  async estimateBodyProportions(
    images: string[],
    heightCm: number,
    weightKg: number
  ): Promise<BodyModel> {
    console.warn('[AI Placeholder] estimateBodyProportions — returning estimated proportions');
    // TODO: Replace with MediaPipe Pose landmark extraction
    const bmi = weightKg / Math.pow(heightCm / 100, 2);
    const scale = 0.8 + (bmi - 18) * 0.01;
    return {
      heightCm,
      weightKg,
      proportions: {
        shoulderWidth: Math.round(38 * scale),
        chestWidth: Math.round(36 * scale),
        waistWidth: Math.round(32 * scale),
        hipWidth: Math.round(38 * scale),
      },
      processedImageUris: images,
    };
  }

  async generateAvatarComposite(bodyModel: BodyModel, baseImageUri: string): Promise<string> {
    console.warn('[AI Placeholder] generateAvatarComposite — returning base image');
    // TODO: Replace with Replicate IDM-VTON or Stable Diffusion img2img
    return baseImageUri;
  }

  async segmentGarment(frontUri: string, backUri?: string): Promise<GarmentModel> {
    console.warn('[AI Placeholder] segmentGarment — returning unprocessed image');
    // TODO: Replace with Replicate u2net-clothing-segmentation
    return {
      garmentId: `garment-${Date.now()}`,
      category: 'top',
      processedFrontUri: frontUri,
      processedBackUri: backUri,
    };
  }

  async generateTryOn(avatarUri: string, garments: GarmentModel[]): Promise<string> {
    console.warn('[AI Placeholder] generateTryOn — returning avatar image unchanged');
    // TODO: Replace with Replicate IDM-VTON or Fashn.ai /tryon
    return avatarUri;
  }
}
