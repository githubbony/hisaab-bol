import { getLanguageOption, LANGUAGE_OPTIONS, VALID_LANGUAGE_CODES, type TranslationBundle } from './types.ts';
import { hi, bn } from './locales/hi_bn.ts';
import { gu, mr } from './locales/gu_mr.ts';
import { ta, te } from './locales/ta_te.ts';
import { kn, ml } from './locales/kn_ml.ts';
import { or, pa } from './locales/or_pa.ts';
import { en } from './locales/en.ts';
import type { ActiveLanguage, ExpenseCategory, WorkStatus } from '../types.ts';

export { getLanguageOption, LANGUAGE_OPTIONS, VALID_LANGUAGE_CODES };
export type { TranslationBundle };

const BUNDLES: Record<ActiveLanguage, TranslationBundle> = {
  hi,
  bn,
  gu,
  mr,
  ta,
  te,
  kn,
  ml,
  or,
  pa,
  en,
};

export function getTranslations(lang: ActiveLanguage): TranslationBundle {
  return BUNDLES[lang] ?? hi;
}

export function getStatusLabel(status: WorkStatus, t: TranslationBundle): string {
  switch (status) {
    case 'PAID':
      return t.statusPaid;
    case 'PARTIALLY_PAID':
      return t.statusPartiallyPaid;
    case 'PENDING':
      return t.statusPending;
  }
}

export function getExpenseCategoryLabel(
  category: ExpenseCategory,
  t: TranslationBundle,
): string {
  return t.expenseCategories[category] ?? t.expenseCategories.OTHER;
}

export function formatRupees(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `₹${safe.toLocaleString('en-IN')}`;
}

export function formatReadableDate(isoDate: string, lang: ActiveLanguage): string {
  try {
    const [y, m, d] = isoDate.split('-').map(Number);
    const date = new Date(y, (m || 1) - 1, d || 1);
    const locale = getLanguageOption(lang).speechLocale;
    return date.toLocaleDateString(locale, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return isoDate;
  }
}

export function formatMonthLabel(monthKey: string, lang: ActiveLanguage): string {
  try {
    const [y, m] = monthKey.split('-').map(Number);
    const date = new Date(y, (m || 1) - 1, 1);
    const locale = getLanguageOption(lang).speechLocale;
    return date.toLocaleDateString(locale, {
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return monthKey;
  }
}
