import type { ConsultationExpert } from '../types/index.ts';

/**
 * Production default expert list is strictly empty until real, verified
 * expert profiles are onboarded and approved for publication.
 */
export const DEFAULT_CONSULTATION_EXPERTS: readonly ConsultationExpert[] = Object.freeze([]);

/**
 * Runtime catalog store populated only by verified backend/catalog sources.
 * Remains empty by default in production.
 */
export const CONSULTATION_EXPERTS_DATA: ConsultationExpert[] = [];

export interface ConsultationDataAdapter {
  getExperts: () => readonly ConsultationExpert[];
}

export const defaultConsultationAdapter: ConsultationDataAdapter = {
  getExperts: () => CONSULTATION_EXPERTS_DATA,
};

/**
 * Replaces the runtime expert list in place.
 * Explicitly respects empty arrays (`[]`) so previously cached or unpublished
 * experts are never retained when the backend returns an empty list.
 */
export function replaceConsultationExperts(
  nextExperts: readonly ConsultationExpert[] | null | undefined,
): ConsultationExpert[] {
  const sanitized = Array.isArray(nextExperts)
    ? nextExperts.filter((item): item is ConsultationExpert => Boolean(item && typeof item === 'object'))
    : [];
  CONSULTATION_EXPERTS_DATA.splice(0, CONSULTATION_EXPERTS_DATA.length, ...sanitized);
  return CONSULTATION_EXPERTS_DATA;
}

/**
 * Returns only validly shaped experts whose publishStatus is strictly `'published'`.
 */
export function getPublishedExperts(
  list: readonly ConsultationExpert[] = CONSULTATION_EXPERTS_DATA,
): ConsultationExpert[] {
  if (!Array.isArray(list) || list.length === 0) return [];
  return list.filter(
    (expert) =>
      Boolean(expert) &&
      expert.publishStatus === 'published' &&
      typeof expert.id === 'string' &&
      expert.id.trim().length > 0 &&
      typeof expert.slug === 'string' &&
      expert.slug.trim().length > 0 &&
      typeof expert.name === 'string' &&
      expert.name.trim().length > 0,
  );
}

/**
 * Checks whether an optional avatar URL is safe and non-empty to attempt loading.
 */
export function isValidAvatarUrl(url?: string | null): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/')
  );
}

/**
 * Builds 1-2 character initials for graceful monogram avatar fallbacks.
 */
export function getExpertInitials(name?: string | null): string {
  const cleaned = (name || '').trim().replace(/\s+/g, ' ');
  if (!cleaned) return 'CG';
  const parts = cleaned.split(' ').filter(Boolean);
  if (parts.length === 1) {
    return Array.from(parts[0]).slice(0, 2).join('').toUpperCase();
  }
  const first = Array.from(parts[0])[0] || '';
  const last = Array.from(parts[parts.length - 1])[0] || '';
  return `${first}${last}`.toUpperCase();
}
