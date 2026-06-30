export interface Category {
  id: string;
  label: string;
  newsApiQuery: string;
}

export const CATEGORIES: Category[] = [
  { id: 'all',         label: 'All',          newsApiQuery: 'technology OR AI' },
  { id: 'ai',          label: 'AI Models',    newsApiQuery: 'AI models LLM GPT Claude' },
  { id: 'programming', label: 'Programming',  newsApiQuery: 'programming developers code' },
  { id: 'bigtech',     label: 'Big Tech',     newsApiQuery: 'Apple Google Microsoft Meta' },
  { id: 'crypto',      label: 'Crypto',       newsApiQuery: 'crypto bitcoin ethereum' },
  { id: 'startups',    label: 'Startups',     newsApiQuery: 'startup funding venture' },
  { id: 'science',     label: 'Science',      newsApiQuery: 'science research discovery' },
];
