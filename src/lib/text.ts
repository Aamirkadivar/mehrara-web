import { Lang } from '../types/content';

/**
 * Normalizes Latin accents, Persian/Arabic character variants, and punctuation
 * for fast client-side bilingual search (matches both mobile apps).
 */
export function foldText(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ي/g, 'ی')
    .replace(/ى/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/\u200c/g, ' ')
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .toLowerCase()
    .trim();
}

export function t(lang: Lang, fa: string, en: string): string {
  return lang === 'fa' ? fa : en;
}

export function formatDigits(value: number | string, lang: Lang): string {
  const str = String(value);
  if (lang !== 'fa') return str;
  return str.replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);
}
