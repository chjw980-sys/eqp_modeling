export type Confidence = 'confirmed' | 'inferred' | 'unverified';

export type Assembly = {
  id: string;
  name: string;
  parentId: string | null;
  confidence: Confidence;
  description: string;
};
