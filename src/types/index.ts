export interface Article {
  id: string;
  title: string;
  description: string | null;
  content: string | null;
  url: string;
  urlToImage: string | null;
  publishedAt: string;
  source: {
    id: string | null;
    name: string;
  };
  author: string | null;
  categoryId: string;
  // Populated by Gemini
  bulletSummary?: string[];
  readTimeMinutes?: number;
  tldr?: string;
}

export interface NewsApiResponse {
  status: string;
  totalResults: number;
  articles: NewsApiArticle[];
}

export interface NewsApiArticle {
  source: { id: string | null; name: string };
  author: string | null;
  title: string;
  description: string | null;
  url: string;
  urlToImage: string | null;
  publishedAt: string;
  content: string | null;
}

export interface GeminiSummary {
  bullets: string[];
  tldr: string;
  readTimeMinutes: number;
  sentiment: 'positive' | 'neutral' | 'negative';
  tags: string[];
}

export type RootStackParamList = {
  index: undefined;
  'reader/[id]': { id: string };
};
