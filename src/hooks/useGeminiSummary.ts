import { useState, useCallback } from 'react';
import { Article, GeminiSummary } from '../types';

const GEMINI_API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY ?? 'YOUR_GEMINI_API_KEY';
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`;

const SYSTEM_PROMPT = `You are a sharp editorial AI for a news app called DailyPrint.
Given an article title and description, return ONLY valid JSON (no markdown, no backticks) in this exact shape:
{
  "bullets": ["bullet 1", "bullet 2", "bullet 3", "bullet 4", "bullet 5"],
  "tldr": "One crisp sentence under 20 words.",
  "readTimeMinutes": 3,
  "sentiment": "positive" | "neutral" | "negative",
  "tags": ["tag1", "tag2", "tag3"]
}
Bullets must be:
- Exactly 5 items
- Each 10–20 words
- Start with the key fact, not filler words like "The article says"
- Written in an assertive editorial voice
- Technically precise — no vague claims`;

const cache = new Map<string, GeminiSummary>();

export function useGeminiSummary() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const summarize = useCallback(async (article: Article): Promise<GeminiSummary | null> => {
    const cacheKey = article.id;
    if (cache.has(cacheKey)) return cache.get(cacheKey)!;

    // Already has summary from mock data
    if (article.bulletSummary && article.bulletSummary.length > 0) {
      const summary: GeminiSummary = {
        bullets: article.bulletSummary,
        tldr: article.tldr ?? article.description ?? '',
        readTimeMinutes: article.readTimeMinutes ?? 3,
        sentiment: 'neutral',
        tags: [],
      };
      cache.set(cacheKey, summary);
      return summary;
    }

    setLoading(true);
    setError(null);

    try {
      const prompt = `Title: ${article.title}\n\nDescription: ${article.description ?? 'No description available.'}\n\nContent snippet: ${(article.content ?? '').slice(0, 500)}`;

      const res = await fetch(GEMINI_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: SYSTEM_PROMPT },
                { text: prompt },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.3,
            maxOutputTokens: 512,
          },
        }),
      });

      if (!res.ok) throw new Error(`Gemini API error: ${res.status}`);
      const data = await res.json();
      const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';

      // Strip any accidental markdown fences
      const clean = raw.replace(/```json|```/g, '').trim();
      const parsed: GeminiSummary = JSON.parse(clean);

      cache.set(cacheKey, parsed);
      return parsed;
    } catch (e: any) {
      setError(e.message);
      // Fallback summary
      const fallback: GeminiSummary = {
        bullets: [
          article.title,
          article.description ?? 'No additional details available.',
          `Published by ${article.source.name}`,
          `Originally published ${new Date(article.publishedAt).toLocaleDateString()}`,
          'Tap the link to read the full article.',
        ],
        tldr: article.description?.slice(0, 80) ?? article.title,
        readTimeMinutes: 3,
        sentiment: 'neutral',
        tags: [],
      };
      return fallback;
    } finally {
      setLoading(false);
    }
  }, []);

  return { summarize, loading, error };
}
