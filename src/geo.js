import { feature } from 'topojson-client';
import { geoContains } from 'd3-geo';
import world from 'world-atlas/countries-110m.json';
import { duskLine } from './time.js';

export const countries = feature(world, world.objects.countries).features;
export const land = feature(world, world.objects.land);

export function countryAt(lng, lat) {
  const f = countries.find((c) => geoContains(c, [lng, lat]));
  return f ? f.properties.name : null;
}

// Countries the sunset is passing over right now.
export function maghribNow(now = new Date()) {
  const seen = [];
  for (const [lng, lat] of duskLine(now, 1.5)) {
    if (lat < -45 || lat > 62) continue;
    for (const d of [0, -1.2]) {
      const name = countryAt(lng + d, lat);
      if (name && !seen.includes(name)) seen.push(name);
    }
  }
  return seen;
}

export const CITIES = [
  ['Makkah', 'Saudi Arabia', 21.42, 39.83, 'Asia/Riyadh'], ['Madinah', 'Saudi Arabia', 24.47, 39.61, 'Asia/Riyadh'], ['Riyadh', 'Saudi Arabia', 24.71, 46.68, 'Asia/Riyadh'],
  ['Dubai', 'United Arab Emirates', 25.2, 55.27, 'Asia/Dubai'], ['Doha', 'Qatar', 25.29, 51.53, 'Asia/Qatar'], ['Kuwait City', 'Kuwait', 29.37, 47.98, 'Asia/Kuwait'],
  ['Istanbul', 'Turkey', 41.01, 28.98, 'Europe/Istanbul'], ['Cairo', 'Egypt', 30.04, 31.24, 'Africa/Cairo'], ['Amman', 'Jordan', 31.95, 35.93, 'Asia/Amman'],
  ['Tehran', 'Iran', 35.69, 51.39, 'Asia/Tehran'], ['Karachi', 'Pakistan', 24.86, 67.01, 'Asia/Karachi'], ['Lahore', 'Pakistan', 31.55, 74.34, 'Asia/Karachi'],
  ['Islamabad', 'Pakistan', 33.68, 73.05, 'Asia/Karachi'], ['Delhi', 'India', 28.61, 77.21, 'Asia/Kolkata'], ['Hyderabad', 'India', 17.39, 78.49, 'Asia/Kolkata'],
  ['Mumbai', 'India', 19.08, 72.88, 'Asia/Kolkata'], ['Dhaka', 'Bangladesh', 23.81, 90.41, 'Asia/Dhaka'], ['Kabul', 'Afghanistan', 34.53, 69.17, 'Asia/Kabul'],
  ['Jakarta', 'Indonesia', -6.21, 106.85, 'Asia/Jakarta'], ['Kuala Lumpur', 'Malaysia', 3.14, 101.69, 'Asia/Kuala_Lumpur'], ['Singapore', 'Singapore', 1.35, 103.82, 'Asia/Singapore'],
  ['Casablanca', 'Morocco', 33.57, -7.59, 'Africa/Casablanca'], ['Algiers', 'Algeria', 36.75, 3.06, 'Africa/Algiers'], ['Tunis', 'Tunisia', 36.81, 10.18, 'Africa/Tunis'],
  ['Lagos', 'Nigeria', 6.52, 3.38, 'Africa/Lagos'], ['Kano', 'Nigeria', 12.0, 8.52, 'Africa/Lagos'], ['Nairobi', 'Kenya', -1.29, 36.82, 'Africa/Nairobi'],
  ['Mogadishu', 'Somalia', 2.05, 45.32, 'Africa/Mogadishu'], ['Johannesburg', 'South Africa', -26.2, 28.05, 'Africa/Johannesburg'], ['Cape Town', 'South Africa', -33.92, 18.42, 'Africa/Johannesburg'],
  ['London', 'United Kingdom', 51.51, -0.13, 'Europe/London'], ['Birmingham', 'United Kingdom', 52.49, -1.89, 'Europe/London'], ['Manchester', 'United Kingdom', 53.48, -2.24, 'Europe/London'],
  ['Paris', 'France', 48.86, 2.35, 'Europe/Paris'], ['Berlin', 'Germany', 52.52, 13.4, 'Europe/Berlin'], ['Amsterdam', 'Netherlands', 52.37, 4.9, 'Europe/Amsterdam'],
  ['Stockholm', 'Sweden', 59.33, 18.07, 'Europe/Stockholm'], ['Toronto', 'Canada', 43.65, -79.38, 'America/Toronto'], ['New York', 'United States of America', 40.71, -74.01, 'America/New_York'],
  ['Washington DC', 'United States of America', 38.91, -77.04, 'America/New_York'], ['Chicago', 'United States of America', 41.88, -87.63, 'America/Chicago'],
  ['Detroit', 'United States of America', 42.33, -83.05, 'America/Detroit'], ['Dallas', 'United States of America', 32.78, -96.8, 'America/Chicago'],
  ['Houston', 'United States of America', 29.76, -95.37, 'America/Chicago'], ['Los Angeles', 'United States of America', 34.05, -118.24, 'America/Los_Angeles'],
  ['San Francisco', 'United States of America', 37.77, -122.42, 'America/Los_Angeles'], ['Sydney', 'Australia', -33.87, 151.21, 'Australia/Sydney'],
  ['Melbourne', 'Australia', -37.81, 144.96, 'Australia/Melbourne'],

  ['Jeddah', 'Saudi Arabia', 21.49, 39.19, 'Asia/Riyadh'],
  ['Dammam', 'Saudi Arabia', 26.43, 50.10, 'Asia/Riyadh'],
  ['Abu Dhabi', 'United Arab Emirates', 24.45, 54.38, 'Asia/Dubai'],
  ['Muscat', 'Oman', 23.59, 58.41, 'Asia/Muscat'],
  ['Manama', 'Bahrain', 26.23, 50.59, 'Asia/Bahrain'],
  ['Sanaa', 'Yemen', 15.37, 44.19, 'Asia/Aden'],
  ['Baghdad', 'Iraq', 33.31, 44.36, 'Asia/Baghdad'],
  ['Basra', 'Iraq', 30.51, 47.78, 'Asia/Baghdad'],
  ['Damascus', 'Syria', 33.51, 36.28, 'Asia/Damascus'],
  ['Beirut', 'Lebanon', 33.89, 35.50, 'Asia/Beirut'],
  ['Al-Quds', 'Palestine', 31.78, 35.22, 'Asia/Jerusalem'],
  ['Gaza', 'Palestine', 31.50, 34.47, 'Asia/Gaza'],
  ['Ankara', 'Turkey', 39.93, 32.86, 'Europe/Istanbul'],
  ['Mashhad', 'Iran', 36.30, 59.61, 'Asia/Tehran'],
  ['Isfahan', 'Iran', 32.65, 51.67, 'Asia/Tehran'],
  ['Alexandria', 'Egypt', 31.20, 29.92, 'Africa/Cairo'],
  ['Khartoum', 'Sudan', 15.50, 32.56, 'Africa/Khartoum'],
  ['Tripoli', 'Libya', 32.89, 13.19, 'Africa/Tripoli'],
  ['Rabat', 'Morocco', 34.02, -6.84, 'Africa/Casablanca'],
  ['Marrakesh', 'Morocco', 31.63, -8.01, 'Africa/Casablanca'],
  ['Dakar', 'Senegal', 14.72, -17.47, 'Africa/Dakar'],
  ['Bamako', 'Mali', 12.64, -8.00, 'Africa/Bamako'],
  ['Niamey', 'Niger', 13.51, 2.11, 'Africa/Niamey'],
  ['Abuja', 'Nigeria', 9.08, 7.40, 'Africa/Lagos'],
  ['Accra', 'Ghana', 5.60, -0.19, 'Africa/Accra'],
  ['Addis Ababa', 'Ethiopia', 9.03, 38.74, 'Africa/Addis_Ababa'],
  ['Dar es Salaam', 'Tanzania', -6.79, 39.21, 'Africa/Dar_es_Salaam'],
  ['Kampala', 'Uganda', 0.35, 32.58, 'Africa/Kampala'],
  ['Djibouti', 'Djibouti', 11.59, 43.15, 'Africa/Djibouti'],
  ['Nouakchott', 'Mauritania', 18.08, -15.98, 'Africa/Nouakchott'],
  ["N'Djamena", 'Chad', 12.13, 15.06, 'Africa/Ndjamena'],
  ['Conakry', 'Guinea', 9.64, -13.58, 'Africa/Conakry'],
  ['Durban', 'South Africa', -29.86, 31.02, 'Africa/Johannesburg'],
  ['Peshawar', 'Pakistan', 34.01, 71.58, 'Asia/Karachi'],
  ['Quetta', 'Pakistan', 30.18, 66.98, 'Asia/Karachi'],
  ['Multan', 'Pakistan', 30.20, 71.47, 'Asia/Karachi'],
  ['Faisalabad', 'Pakistan', 31.42, 73.08, 'Asia/Karachi'],
  ['Rawalpindi', 'Pakistan', 33.60, 73.04, 'Asia/Karachi'],
  ['Srinagar', 'India', 34.08, 74.80, 'Asia/Kolkata'],
  ['Lucknow', 'India', 26.85, 80.95, 'Asia/Kolkata'],
  ['Kolkata', 'India', 22.57, 88.36, 'Asia/Kolkata'],
  ['Chennai', 'India', 13.08, 80.27, 'Asia/Kolkata'],
  ['Bengaluru', 'India', 12.97, 77.59, 'Asia/Kolkata'],
  ['Chittagong', 'Bangladesh', 22.36, 91.78, 'Asia/Dhaka'],
  ['Colombo', 'Sri Lanka', 6.93, 79.86, 'Asia/Colombo'],
  ['Malé', 'Maldives', 4.18, 73.51, 'Indian/Maldives'],
  ['Kathmandu', 'Nepal', 27.72, 85.32, 'Asia/Kathmandu'],
  ['Herat', 'Afghanistan', 34.35, 62.20, 'Asia/Kabul'],
  ['Tashkent', 'Uzbekistan', 41.30, 69.24, 'Asia/Tashkent'],
  ['Samarkand', 'Uzbekistan', 39.65, 66.96, 'Asia/Samarkand'],
  ['Almaty', 'Kazakhstan', 43.24, 76.89, 'Asia/Almaty'],
  ['Bishkek', 'Kyrgyzstan', 42.87, 74.59, 'Asia/Bishkek'],
  ['Dushanbe', 'Tajikistan', 38.56, 68.79, 'Asia/Dushanbe'],
  ['Ashgabat', 'Turkmenistan', 37.96, 58.33, 'Asia/Ashgabat'],
  ['Baku', 'Azerbaijan', 40.41, 49.87, 'Asia/Baku'],
  ['Kazan', 'Russia', 55.79, 49.12, 'Europe/Moscow'],
  ['Moscow', 'Russia', 55.76, 37.62, 'Europe/Moscow'],
  ['Grozny', 'Russia', 43.32, 45.69, 'Europe/Moscow'],
  ['Urumqi', 'China', 43.83, 87.62, 'Asia/Urumqi'],
  ["Xi'an", 'China', 34.34, 108.94, 'Asia/Shanghai'],
  ['Beijing', 'China', 39.90, 116.40, 'Asia/Shanghai'],
  ['Surabaya', 'Indonesia', -7.25, 112.75, 'Asia/Jakarta'],
  ['Bandung', 'Indonesia', -6.91, 107.61, 'Asia/Jakarta'],
  ['Medan', 'Indonesia', 3.59, 98.67, 'Asia/Jakarta'],
  ['Makassar', 'Indonesia', -5.15, 119.43, 'Asia/Makassar'],
  ['Banda Aceh', 'Indonesia', 5.55, 95.32, 'Asia/Jakarta'],
  ['Penang', 'Malaysia', 5.41, 100.33, 'Asia/Kuala_Lumpur'],
  ['Bandar Seri Begawan', 'Brunei', 4.90, 114.94, 'Asia/Brunei'],
  ['Bangkok', 'Thailand', 13.76, 100.50, 'Asia/Bangkok'],
  ['Pattani', 'Thailand', 6.87, 101.25, 'Asia/Bangkok'],
  ['Manila', 'Philippines', 14.60, 120.98, 'Asia/Manila'],
  ['Marawi', 'Philippines', 8.00, 124.29, 'Asia/Manila'],
  ['Yangon', 'Myanmar', 16.84, 96.17, 'Asia/Yangon'],
  ['Tokyo', 'Japan', 35.68, 139.69, 'Asia/Tokyo'],
  ['Seoul', 'South Korea', 37.57, 126.98, 'Asia/Seoul'],
  ['Sarajevo', 'Bosnia and Herzegovina', 43.86, 18.41, 'Europe/Sarajevo'],
  ['Tirana', 'Albania', 41.33, 19.82, 'Europe/Tirane'],
  ['Pristina', 'Kosovo', 42.66, 21.17, 'Europe/Belgrade'],
  ['Brussels', 'Belgium', 50.85, 4.35, 'Europe/Brussels'],
  ['Rotterdam', 'Netherlands', 51.92, 4.48, 'Europe/Amsterdam'],
  ['Copenhagen', 'Denmark', 55.68, 12.57, 'Europe/Copenhagen'],
  ['Oslo', 'Norway', 59.91, 10.75, 'Europe/Oslo'],
  ['Vienna', 'Austria', 48.21, 16.37, 'Europe/Vienna'],
  ['Madrid', 'Spain', 40.42, -3.70, 'Europe/Madrid'],
  ['Rome', 'Italy', 41.90, 12.50, 'Europe/Rome'],
  ['Dublin', 'Ireland', 53.35, -6.26, 'Europe/Dublin'],
  ['Glasgow', 'United Kingdom', 55.86, -4.25, 'Europe/London'],
  ['Bradford', 'United Kingdom', 53.80, -1.76, 'Europe/London'],
  ['Marseille', 'France', 43.30, 5.37, 'Europe/Paris'],
  ['Cologne', 'Germany', 50.94, 6.96, 'Europe/Berlin'],
  ['Montreal', 'Canada', 45.50, -73.57, 'America/Toronto'],
  ['Vancouver', 'Canada', 49.28, -123.12, 'America/Vancouver'],
  ['Calgary', 'Canada', 51.05, -114.07, 'America/Edmonton'],
  ['Minneapolis', 'United States of America', 44.98, -93.27, 'America/Chicago'],
  ['Atlanta', 'United States of America', 33.75, -84.39, 'America/New_York'],
  ['Philadelphia', 'United States of America', 39.95, -75.17, 'America/New_York'],
  ['Seattle', 'United States of America', 47.61, -122.33, 'America/Los_Angeles'],
  ['Phoenix', 'United States of America', 33.45, -112.07, 'America/Phoenix'],
  ['Mexico City', 'Mexico', 19.43, -99.13, 'America/Mexico_City'],
  ['São Paulo', 'Brazil', -23.55, -46.63, 'America/Sao_Paulo'],
  ['Buenos Aires', 'Argentina', -34.60, -58.38, 'America/Argentina/Buenos_Aires'],
  ['Port of Spain', 'Trinidad and Tobago', 10.66, -61.51, 'America/Port_of_Spain'],
  ['Georgetown', 'Guyana', 6.80, -58.16, 'America/Guyana'],
  ['Paramaribo', 'Suriname', 5.85, -55.20, 'America/Paramaribo'],
  ['Perth', 'Australia', -31.95, 115.86, 'Australia/Perth'],
  ['Brisbane', 'Australia', -27.47, 153.03, 'Australia/Brisbane'],
  ['Auckland', 'New Zealand', -36.85, 174.76, 'Pacific/Auckland'],
  ['Suva', 'Fiji', -18.14, 178.44, 'Pacific/Fiji'],
];

export const short = (name) => ({ 'United States of America': 'USA', 'United Kingdom': 'UK', 'United Arab Emirates': 'UAE' }[name] || name);
