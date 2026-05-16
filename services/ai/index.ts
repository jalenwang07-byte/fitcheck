import { IAIProvider } from './types';
import { PlaceholderProvider } from './providers/placeholder';

// To swap AI providers, replace PlaceholderProvider with your implementation:
// import { ReplicateProvider } from './providers/replicate';
// import { FashnProvider } from './providers/fashn';
export const aiProvider: IAIProvider = new PlaceholderProvider();
