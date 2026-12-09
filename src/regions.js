// Broad regions for "send it to a region". Rough boxes on coarse coordinates,
// shared by the app and the server so both agree on who is where.
export const REGIONS = ['Middle East', 'Asia', 'Africa', 'Europe', 'North America', 'South & Central America', 'Oceania'];

// By country first, so a whole country always sits in one region.
const BY_COUNTRY = {};
for (const [r, list] of Object.entries({
  'Middle East': ['Saudi Arabia', 'United Arab Emirates', 'Qatar', 'Kuwait', 'Bahrain', 'Oman', 'Yemen', 'Iraq', 'Iran', 'Syria', 'Lebanon', 'Jordan', 'Palestine', 'Israel', 'Turkey', 'Egypt', 'Cyprus'],
  Africa: ['Algeria', 'Tunisia', 'Morocco', 'Libya', 'Sudan', 'South Sudan', 'Western Sahara'],
  Asia: ['Afghanistan', 'Turkmenistan', 'Uzbekistan', 'Tajikistan', 'Kyrgyzstan', 'Kazakhstan', 'Azerbaijan', 'Pakistan', 'India', 'China', 'Mongolia'],
  Europe: ['Russia', 'Georgia', 'Armenia', 'United Kingdom', 'Ireland', 'Iceland', 'Norway', 'Sweden', 'Finland'],
})) list.forEach((c) => { BY_COUNTRY[c] = r; });

export function regionOf(lat, lng, country) {
  if (country && BY_COUNTRY[country]) return BY_COUNTRY[country];
  if (typeof lat !== 'number' || typeof lng !== 'number') return null;
  if (lat > 12 && lat < 42 && lng > 25 && lng < 63) return 'Middle East';
  if (lat > 35 && lng > -25 && lng < 45) return 'Europe';
  if (lat < 37 && lat > -36 && lng > -20 && lng < 52) return 'Africa';
  if (lng >= 45 && lng < 150 && lat > -11) return 'Asia';
  if (lat <= 0 && lng >= 110) return 'Oceania';
  if (lng < -30 && lat > 12) return 'North America';
  if (lng < -30) return 'South & Central America';
  return 'Asia';
}
