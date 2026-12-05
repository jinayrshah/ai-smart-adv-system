import { submitOnboarding, type OnboardingPayload, type OnboardingResult } from './api/farmer';

/**
 * A realistic farm for demos, so a visitor sees a full Today screen without typing.
 * The crop follows the calendar: cotton near Rajkot in kharif, wheat near Indore otherwise,
 * both in districts whose mandis the price jobs track (config/tracked_scope.yaml).
 */
export function sampleFarmPayload(farmerId: string, lang: string, now = new Date()): OnboardingPayload {
  const m = now.getMonth() + 1;
  const daysAgo = (d: number) => new Date(now.getTime() - d * 86_400_000).toISOString().slice(0, 10);
  const base = { farmer_id: farmerId, full_name: 'Sample farmer', preferred_language: lang, irrigation_type: 'drip', field_size_acres: 3 };
  if (m >= 6 && m <= 10) {
    return {
      ...base, farm_name: 'Sample farm (Rajkot)', lat: 22.3039, lon: 70.8022, state: 'Gujarat', district: 'Rajkot',
      soil_type: 'Black (काली)', crops: [{ crop: 'Cotton', sowing_date: daysAgo(60), season: 'kharif' }],
    };
  }
  // Rabi wheat is sown in November; from March on it is close to harvest.
  const sowing = m >= 11 ? daysAgo(30) : `${now.getFullYear() - (m <= 5 ? 1 : 0)}-11-15`;
  return {
    ...base, farm_name: 'Sample farm (Indore)', lat: 22.7196, lon: 75.8577, state: 'Madhya Pradesh', district: 'Indore',
    soil_type: 'Black (काली)', irrigation_type: 'borewell', crops: [{ crop: 'Wheat', sowing_date: sowing, season: 'rabi' }],
  };
}

export const createSampleFarm = (farmerId: string, lang: string): Promise<OnboardingResult> =>
  submitOnboarding(sampleFarmPayload(farmerId, lang));

/** A throwaway account for the sample farm. The session lasts as long as its token (7 days). */
export function sampleCredentials(): { identifier: string; password: string } {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return { identifier: `sample-${hex.slice(0, 10)}@demo.khetmitra.app`, password: hex };
}
