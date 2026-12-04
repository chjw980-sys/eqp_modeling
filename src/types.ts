export type Confidence = 'confirmed' | 'inferred' | 'unverified';

export type Assembly = {
  id: string;
  name: string;
  parentId: string | null;
  confidence: Confidence;
  evidenceIds: string[];
  description: string;
};

export type Evidence = {
  id: string;
  title: string;
  publisher: string;
  url: string;
  confirms: string;
  redistribution: 'link-only' | 'allowed';
};
