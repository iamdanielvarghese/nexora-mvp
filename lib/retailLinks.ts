import type { Appliance } from '@/types';

function isValidHttpUrl(s: string | null | undefined): s is string {
  if (!s || typeof s !== 'string') return false;
  try {
    const u = new URL(s);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

/** Amazon.in search (no API key; opens relevant results for the model name). */
export function amazonSearchUrl(query: string): string {
  const q = query.trim() || 'energy efficient';
  return `https://www.amazon.in/s?k=${encodeURIComponent(q)}`;
}

/** Flipkart search. */
export function flipkartSearchUrl(query: string): string {
  const q = query.trim() || 'energy efficient';
  return `https://www.flipkart.com/search?q=${encodeURIComponent(q)}`;
}

/**
 * Use model-provided links when they look real; otherwise fall back to marketplace search
 * from appliance + model name.
 */
export function resolveRetailLinks(
  appliance: Appliance,
  modelName: string,
  amazon_link: string | null,
  flipkart_link: string | null,
): {
  amazon: string;
  flipkart: string;
  amazonIsSearch: boolean;
  flipkartIsSearch: boolean;
} {
  const suffix = appliance === 'ac' ? ' AC' : ' ceiling fan';
  const query = `${modelName}${suffix}`;

  const amazonIsSearch = !isValidHttpUrl(amazon_link);
  const flipkartIsSearch = !isValidHttpUrl(flipkart_link);
  const amazon = amazonIsSearch ? amazonSearchUrl(query) : amazon_link!;
  const flipkart = flipkartIsSearch ? flipkartSearchUrl(query) : flipkart_link!;

  return { amazon, flipkart, amazonIsSearch, flipkartIsSearch };
}
