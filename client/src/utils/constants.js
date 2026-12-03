export const HORROR_GENRES = [
  'Supernatural',
  'Slasher',
  'Psychological',
  'Zombie',
  'Paranormal',
  'Found Footage',
  'Gothic',
  'Creature Feature',
];

export const LANGUAGES = [
  { code: 'all', label: 'All Languages' },
  { code: 'en', label: 'English' },
  { code: 'de', label: 'German' },
  { code: 'fr', label: 'French' },
  { code: 'sv', label: 'Swedish' },
  { code: 'ja', label: 'Japanese' },
  { code: 'es', label: 'Spanish' },
];

export const SORT_OPTIONS = [
  { value: 'trending', label: 'Trending Nightmares' },
  { value: 'top_rated', label: 'Top Rated' },
  { value: 'newest', label: 'Newest First' },
  { value: 'scariest', label: 'Scariest (Fear Meter)' },
  { value: 'title', label: 'Title (A–Z)' },
];

export function formatDuration(seconds = 0) {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  }
  return `${m}:${String(rem).padStart(2, '0')}`;
}

export function formatRuntime(minutes = 90) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (!h) return `${m}m`;
  return `${h}h ${m}m`;
}
