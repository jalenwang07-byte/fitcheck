export interface BodyModel {
  heightCm: number;
  weightKg: number;
  bodyType?: string;
  proportions: {
    shoulderWidth: number;
    chestWidth: number;
    waistWidth: number;
    hipWidth: number;
  };
  processedImageUris: string[];
}

export interface GarmentModel {
  garmentId: string;
  category: string;
  processedFrontUri: string;
  processedBackUri?: string;
}

export interface IAIProvider {
  removeBackground(imageUri: string): Promise<string>;
  estimateBodyProportions(
    images: string[],
    heightCm: number,
    weightKg: number
  ): Promise<BodyModel>;
  generateAvatarComposite(bodyModel: BodyModel, baseImageUri: string): Promise<string>;
  segmentGarment(frontUri: string, backUri?: string): Promise<GarmentModel>;
  generateTryOn(avatarUri: string, garments: GarmentModel[]): Promise<string>;
}
