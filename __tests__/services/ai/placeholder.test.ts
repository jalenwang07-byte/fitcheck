import { PlaceholderProvider } from '../../../services/ai/providers/placeholder';

const provider = new PlaceholderProvider();

describe('PlaceholderProvider', () => {
  it('removeBackground returns the input URI', async () => {
    const result = await provider.removeBackground('file:///test.jpg');
    expect(result).toBe('file:///test.jpg');
  });

  it('estimateBodyProportions returns a BodyModel with correct height/weight', async () => {
    const result = await provider.estimateBodyProportions(['file:///front.jpg'], 175, 70);
    expect(result.heightCm).toBe(175);
    expect(result.weightKg).toBe(70);
    expect(result.proportions.shoulderWidth).toBeGreaterThan(0);
  });

  it('generateAvatarComposite returns base image URI', async () => {
    const bodyModel = await provider.estimateBodyProportions(['file:///front.jpg'], 175, 70);
    const result = await provider.generateAvatarComposite(bodyModel, 'file:///base.jpg');
    expect(result).toBe('file:///base.jpg');
  });

  it('segmentGarment returns GarmentModel with processedFrontUri', async () => {
    const result = await provider.segmentGarment('file:///shirt.jpg');
    expect(result.processedFrontUri).toBe('file:///shirt.jpg');
    expect(result.processedBackUri).toBeUndefined();
  });

  it('generateTryOn returns avatarUri unchanged', async () => {
    const garment = await provider.segmentGarment('file:///shirt.jpg');
    const result = await provider.generateTryOn('file:///avatar.jpg', [garment]);
    expect(result).toBe('file:///avatar.jpg');
  });
});
