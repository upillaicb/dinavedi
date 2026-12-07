// Kollavarsham (Malayalam Era) solar calendar.
//
// A month starts when the sun enters a sidereal zodiac sign (sankranti).
// Kerala rule: if the sankranti falls after 3/5 of the daytime has passed,
// the month starts on the next day. Sun position uses the Meeus low-precision
// formula with the Lahiri ayanamsa, accurate to roughly a quarter of an hour.
// A sankranti very close to the cut-off can therefore land on the wrong day,
// so the masthead also allows an editor override.

export interface KollavarshamDate {
  year: number;
  /** 0 = Chingam (first month of the year) … 11 = Karkidakam */
  month: number;
  day: number;
}

const MONTHS_ML = ['ചിങ്ങം', 'കന്നി', 'തുലാം', 'വൃശ്ചികം', 'ധനു', 'മകരം', 'കുംഭം', 'മീനം', 'മേടം', 'ഇടവം', 'മിഥുനം', 'കർക്കടകം'];
const MONTHS_EN = ['Chingam', 'Kanni', 'Thulam', 'Vrischikam', 'Dhanu', 'Makaram', 'Kumbham', 'Meenam', 'Medam', 'Edavam', 'Mithunam', 'Karkidakam'];

const IST_OFFSET_MIN = 330;
const DAY_MS = 86_400_000;
// Kochi, used for local sunrise and sunset.
const LAT = 9.93;
const LON = 76.27;

const rad = (deg: number) => (deg * Math.PI) / 180;
const norm360 = (deg: number) => ((deg % 360) + 360) % 360;

function siderealSunLongitude(ms: number): number {
  const T = (ms / DAY_MS + 2440587.5 - 2451545.0) / 36525;
  const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
  const M = rad(357.52911 + 35999.05029 * T - 0.0001537 * T * T);
  const C =
    (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(M) +
    (0.019993 - 0.000101 * T) * Math.sin(2 * M) +
    0.000289 * Math.sin(3 * M);
  const apparent = L0 + C - 0.00569 - 0.00478 * Math.sin(rad(125.04 - 1934.136 * T));
  const ayanamsa = 23.857 + 1.3969 * T;
  return norm360(apparent - ayanamsa);
}

/** Sunrise and sunset in minutes after midnight IST (NOAA approximation). */
function sunriseSunset(dayUtcMs: number): { rise: number; set: number } {
  const startOfYear = Date.UTC(new Date(dayUtcMs).getUTCFullYear(), 0, 1);
  const g = ((2 * Math.PI) / 365) * Math.round((dayUtcMs - startOfYear) / DAY_MS);
  const eqTime =
    229.18 *
    (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const decl =
    0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) +
    0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  const lat = rad(LAT);
  const ha =
    (Math.acos(Math.cos(rad(90.833)) / (Math.cos(lat) * Math.cos(decl)) - Math.tan(lat) * Math.tan(decl)) * 180) /
    Math.PI;
  return {
    rise: 720 - 4 * (LON + ha) - eqTime + IST_OFFSET_MIN,
    set: 720 - 4 * (LON - ha) - eqTime + IST_OFFSET_MIN,
  };
}

/** Sidereal sign (0 = Mesha … 11 = Meena) that governs a civil day in IST. */
function signForDay(dayUtcMs: number): number {
  const { rise, set } = sunriseSunset(dayUtcMs);
  const cutoffMin = rise + 0.6 * (set - rise);
  const cutoffMs = dayUtcMs + (cutoffMin - IST_OFFSET_MIN) * 60_000;
  return Math.floor(siderealSunLongitude(cutoffMs) / 30);
}

export function toKollavarsham(date: Date): KollavarshamDate {
  // Civil date in IST, as a UTC-midnight timestamp.
  const ist = new Date(date.getTime() + IST_OFFSET_MIN * 60_000);
  const y = ist.getUTCFullYear();
  const m = ist.getUTCMonth();
  const today = Date.UTC(y, m, ist.getUTCDate());

  const sign = signForDay(today);
  let day = 1;
  while (day < 33 && signForDay(today - day * DAY_MS) === sign) day++;

  // Chingam is Simha (sign 4).
  const month = (sign - 4 + 12) % 12;
  // The year turns over on Chingam 1, in mid-August.
  const year = m >= 7 && month <= 4 ? y - 824 : y - 825;
  return { year, month, day };
}

export function formatKollavarsham(date: Date, lang: 'en' | 'ml'): string {
  const { year, month, day } = toKollavarsham(date);
  return lang === 'ml' ? `${year} ${MONTHS_ML[month]} ${day}` : `${MONTHS_EN[month]} ${day}, ${year} ME`;
}
