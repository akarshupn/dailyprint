import { useState, useEffect, useCallback } from 'react';
import { Article, NewsApiArticle, NewsApiResponse } from '../types';
import { CATEGORIES } from '../constants/categories';

// ⚠️  Set your keys in app.json under extra, or replace these placeholders
const NEWS_API_KEY = process.env.EXPO_PUBLIC_NEWS_API_KEY ?? 'YOUR_NEWS_API_KEY';
const BASE_URL = 'https://newsapi.org/v2/everything';

function mapArticle(raw: NewsApiArticle, categoryId: string, index: number): Article {
  return {
    id: `${categoryId}-${index}-${Date.now()}`,
    title: raw.title ?? 'Untitled',
    description: raw.description,
    content: raw.content,
    url: raw.url,
    urlToImage: raw.urlToImage,
    publishedAt: raw.publishedAt,
    source: raw.source,
    author: raw.author,
    categoryId,
  };
}

export function useNews(categoryId: string) {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const category = CATEGORIES.find((c) => c.id === categoryId) ?? CATEGORIES[0];

  const fetchNews = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        q: category.newsApiQuery,
        language: 'en',
        sortBy: 'publishedAt',
        pageSize: '20',
        apiKey: NEWS_API_KEY,
      });

      const res = await fetch(`${BASE_URL}?${params}`);
      if (!res.ok) throw new Error(`NewsAPI error: ${res.status}`);

      const data: NewsApiResponse = await res.json();
      const mapped = data.articles
        .filter((a) => a.title && a.title !== '[Removed]')
        .map((a, i) => mapArticle(a, categoryId, i));

      setArticles(mapped);
    } catch (e: any) {
      setError(e.message ?? 'Failed to fetch news');
      // Fall back to mock data in dev
      setArticles(getMockArticles(categoryId));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [categoryId, category.newsApiQuery]);

  useEffect(() => {
    fetchNews();
  }, [fetchNews]);

  return { articles, loading, error, refreshing, refetch: () => fetchNews(true) };
}

// ── Mock fallback so the UI works without an API key ──────────────────────────
function getMockArticles(categoryId: string): Article[] {
  const mocks: Omit<Article, 'id' | 'categoryId'>[] = [
    {
      title: 'OpenAI Releases GPT-5 With Reasoning Capabilities That Rival PhD-Level Experts',
      description: 'The latest flagship model sets new benchmarks across math, science, and coding challenges.',
      content: 'Full content here...',
      url: 'https://example.com/1',
      urlToImage: 'https://picsum.photos/seed/ai1/800/450',
      publishedAt: new Date().toISOString(),
      source: { id: null, name: 'TechCrunch' },
      author: 'Sarah Chen',
      bulletSummary: [
        'GPT-5 achieves 95% on MMLU benchmark, surpassing all previous models',
        'New "deep reasoning" mode adds chain-of-thought at inference time',
        'API pricing drops 40% compared to GPT-4 Turbo',
        'Multimodal capabilities now include real-time video understanding',
        'Rollout begins for ChatGPT Plus users this week',
      ],
      tldr: 'OpenAI\'s GPT-5 is here and it\'s a big leap — smarter, cheaper, and now understands video.',
      readTimeMinutes: 4,
    },
    {
      title: 'Google DeepMind\'s Gemini 2.0 Ultra Beats Claude and GPT on Coding Tasks',
      description: 'New internal evals show Gemini 2.0 Ultra outperforming competitors on HumanEval and SWE-bench.',
      content: 'Full content here...',
      url: 'https://example.com/2',
      urlToImage: 'https://picsum.photos/seed/ai2/800/450',
      publishedAt: new Date(Date.now() - 3600000).toISOString(),
      source: { id: null, name: 'The Verge' },
      author: 'Mark Wilson',
      bulletSummary: [
        'Gemini 2.0 Ultra scores 92.3% on HumanEval coding benchmark',
        'SWE-bench score of 54% is highest ever recorded by any model',
        'Available via Vertex AI with 2M token context window',
        'Google claims 3x faster inference than previous Ultra model',
        'Integration with Android and Chrome announced for Q3 2025',
      ],
      tldr: 'Google\'s latest AI crushes coding benchmarks — developers should take notice.',
      readTimeMinutes: 3,
    },
    {
      title: 'Rust Overtakes Python as Most Loved Language for the 9th Year Running',
      description: 'Stack Overflow\'s annual developer survey reveals Rust\'s continued dominance in developer satisfaction.',
      content: 'Full content here...',
      url: 'https://example.com/3',
      urlToImage: 'https://picsum.photos/seed/code1/800/450',
      publishedAt: new Date(Date.now() - 7200000).toISOString(),
      source: { id: null, name: 'Stack Overflow Blog' },
      author: 'Dev Team',
      bulletSummary: [
        '83% of Rust developers say they want to continue using it next year',
        'TypeScript maintains #2 spot with 74% satisfaction rating',
        'Python drops to #5 despite being most widely used language',
        'Go adoption up 12% YoY, especially in backend services',
        'Survey covered 90,000+ developers across 180 countries',
      ],
      tldr: 'Rust still wins hearts, but TypeScript and Go are the real rising stars this year.',
      readTimeMinutes: 5,
    },
    {
      title: 'Apple Intelligence Expands to 40 New Countries With Improved Siri Rewrite',
      description: 'WWDC 2025 brings major AI updates, a completely rearchitected Siri, and on-device model improvements.',
      content: 'Full content here...',
      url: 'https://example.com/4',
      urlToImage: 'https://picsum.photos/seed/apple1/800/450',
      publishedAt: new Date(Date.now() - 10800000).toISOString(),
      source: { id: null, name: 'MacRumors' },
      author: 'Juli Clover',
      bulletSummary: [
        'Siri completely rebuilt on a new foundation model trained by Apple',
        'Apple Intelligence now available in 40+ countries and 20+ languages',
        'On-device processing expanded — no server needed for most tasks',
        'New Writing Tools understand tone, formality, and context better',
        'iOS 19 ships in September with these features enabled by default',
      ],
      tldr: 'Apple finally caught up — the new Siri is actually useful, and it all runs on your phone.',
      readTimeMinutes: 4,
    },
    {
      title: 'Microsoft Announces Copilot+ PCs Are Now Outselling Traditional Windows Laptops',
      description: 'AI-native hardware is hitting mainstream adoption faster than anyone predicted.',
      content: 'Full content here...',
      url: 'https://example.com/5',
      urlToImage: 'https://picsum.photos/seed/ms1/800/450',
      publishedAt: new Date(Date.now() - 14400000).toISOString(),
      source: { id: null, name: 'Windows Central' },
      author: 'Zac Bowden',
      bulletSummary: [
        'Copilot+ PC sales grew 340% YoY in Q1 2025',
        'Recall feature finally re-launched after security overhaul',
        'NPU-accelerated tasks now include real-time translation and transcription',
        'Surface Pro 11 and Surface Laptop 7 lead the charge in enterprise',
        'AMD and Intel both releasing new NPU-focused chips in H2 2025',
      ],
      tldr: 'AI PCs aren\'t the future — they\'re the present. Microsoft\'s bet is paying off.',
      readTimeMinutes: 3,
    },
  ];

  return mocks.map((m, i) => ({ ...m, id: `mock-${categoryId}-${i}`, categoryId }));
}
