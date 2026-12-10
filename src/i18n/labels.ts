import type { TFunction } from 'i18next';

const CROP_KEYS: Record<string, string> = { soyabean: 'soybean', paddy: 'rice', 'rice / paddy': 'rice', 'chilli / green chilli': 'chilli' };

/** A crop name from the data (e.g. "Wheat", "Soyabean") in the user's language, or as-is. */
export function cropLabel(t: TFunction, name: string): string {
  const k = name.trim().toLowerCase();
  const key = CROP_KEYS[k] || k.replace(/[^a-z]/g, '');
  return t(`crops.${key}`, { defaultValue: name });
}

/** A state name in the user's language, or as-is. */
export function stateLabel(t: TFunction, name: string): string {
  return t(`states.${name.replace(/[^A-Za-z]/g, '')}`, { defaultValue: name });
}

/** A soil type as stored (e.g. "Black (काली)") in the user's language, or as-is. */
export function soilLabel(t: TFunction, name: string): string {
  return t(`soilTypes.${name.split(' (')[0].toLowerCase().replace(/ /g, '_')}`, { defaultValue: name });
}
