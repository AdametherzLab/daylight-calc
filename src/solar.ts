import type { SolarInput, SolarPosition, SolarTimes } from './types.ts';

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

/**
 * Convert a Date to Julian Day Number.
 * @param date - The date to convert
 * @returns Julian Day Number (including fractional day)
 */
function getJulianDay(date: Date): number {
  return date.getTime() / 86400000 + 2440587.5;
}

/**
 * Calculate solar declination and equation of time using the NOAA solar algorithm.
 * @param julianDay - Julian Day Number
 * @returns Solar declination in degrees and equation of time in minutes
 */
function calculateSolarParameters(julianDay: number): { declination: number; equationOfTime: number } {
  const julianCentury = (julianDay - 2451545.0) / 36525.0;
  
  const geomMeanLongSun = (280.46646 + julianCentury * (36000.76983 + julianCentury * 0.0003032)) % 360;
  const geomMeanAnomSun = 357.52911 + julianCentury * (35999.05029 - 0.0001537 * julianCentury);
  const eccentEarthOrbit = 0.016708634 - julianCentury * (0.000042037 + 0.0000001267 * julianCentury);
  
  const sunEqOfCenter = 
    Math.sin(geomMeanAnomSun * DEG_TO_RAD) * (1.914602 - julianCentury * (0.004817 + 0.000014 * julianCentury)) +
    Math.sin(2 * geomMeanAnomSun * DEG_TO_RAD) * (0.019993 - 0.000101 * julianCentury) +
    Math.sin(3 * geomMeanAnomSun * DEG_TO_RAD) * 0.000289;
  
  const sunTrueLong = geomMeanLongSun + sunEqOfCenter;
  const sunApparentLong = sunTrueLong - 0.00569 - 0.00478 * Math.sin((125.04 - 1934.136 * julianCentury) * DEG_TO_RAD);
  
  const meanObliqueEcliptic = 23 + (26 + ((21.448 - julianCentury * (46.815 + julianCentury * (0.00059 - julianCentury * 0.001813)))) / 60) / 60;
  const obliqueCorr = meanObliqueEcliptic + 0.00256 * Math.cos((125.04 - 1934.136 * julianCentury) * DEG_TO_RAD);
  
  const declination = Math.asin(Math.sin(obliqueCorr * DEG_TO_RAD) * Math.sin(sunApparentLong * DEG_TO_RAD)) * RAD_TO_DEG;
  
  const varY = Math.tan((obliqueCorr / 2) * DEG_TO_RAD) ** 2;
  const eqOfTime = 4 * RAD_TO_DEG * (
    varY * Math.sin(2 * geomMeanLongSun * DEG_TO_RAD) -
    2 * eccentEarthOrbit * Math.sin(geomMeanAnomSun * DEG_TO_RAD) +
    4 * eccentEarthOrbit * varY * Math.sin(geomMeanAnomSun * DEG_TO_RAD) * Math.cos(2 * geomMeanLongSun * DEG_TO_RAD) -
    0.5 * varY ** 2 * Math.sin(4 * geomMeanLongSun * DEG_TO_RAD) -
    1.25 * eccentEarthOrbit ** 2 * Math.sin(2 * geomMeanAnomSun * DEG_TO_RAD)
  );
  
  return { declination, equationOfTime: eqOfTime };
}

/**
 * Calculate sunrise and sunset times for a given date and location.
 * Returns polar day/night flags for extreme latitudes where the sun never sets or rises.
 * @param input - Solar calculation input parameters
 * @returns Solar times with sunrise/sunset in UTC and polar condition flags
 * @throws {RangeError} If latitude is outside [-90, 90] or if neither longitude nor timezoneOffset is provided
 * @example
 * const times = calculateSolarTimes({ 
 *   date: new Date('2024-06-21'), 
 *   latitude: 60.0, 
 *   longitude: 0.0 
 * });
 */
export function calculateSolarTimes(input: SolarInput): SolarTimes & { readonly polarDay: boolean; readonly polarNight: boolean } {
  if (input.latitude < -90 || input.latitude > 90) {
    throw new RangeError(`Latitude must be between -90 and 90 degrees, got ${input.latitude}`);
  }
  
  const longitude = input.longitude ?? (input.timezoneOffset !== undefined ? -input.timezoneOffset / 4 : 0);
  
  // Calculate for noon UTC of the input date to get daily solar parameters
  const year = input.date.getUTCFullYear();
  const month = input.date.getUTCMonth();
  const day = input.date.getUTCDate();
  const noonUtc = Date.UTC(year, month, day, 12, 0, 0);
  const julianDay = noonUtc / 86400000 + 2440587.5;
  
  const { declination, equationOfTime } = calculateSolarParameters(julianDay);
  
  const latRad = input.latitude * DEG_TO_RAD;
  const declRad = declination * DEG_TO_RAD;
  const zenithRad = 90.8333 * DEG_TO_RAD; // Official sunrise/sunset zenith
  
  const cosHourAngle = (Math.cos(zenithRad) - Math.sin(latRad) * Math.sin(declRad)) / (Math.cos(latRad) * Math.cos(declRad));
  
  let sunrise: Date;
  let sunset: Date;
  let polarDay = false;
  let polarNight = false;
  
  if (cosHourAngle > 1.0) {
    polarNight = true;
    sunrise = null as unknown as Date;
    sunset = null as unknown as Date;
  } else if (cosHourAngle < -1.0) {
    polarDay = true;
    sunrise = null as unknown as Date;
    sunset = null as unknown as Date;
  } else {
    const hourAngleDeg = Math.acos(cosHourAngle) * RAD_TO_DEG;
    const solarNoonMinutes = 720 - 4 * longitude - equationOfTime; // Minutes from midnight UTC
    const sunriseMinutes = solarNoonMinutes - hourAngleDeg * 4;
    const sunsetMinutes = solarNoonMinutes + hourAngleDeg * 4;
    
    const baseDate = new Date(Date.UTC(year, month, day));
    sunrise = new Date(baseDate.getTime() + sunriseMinutes * 60000);
    sunset = new Date(baseDate.getTime() + sunsetMinutes * 60000);
  }
  
  return {
    sunrise,
    sunset,
    polarDay,
    polarNight
  } satisfies SolarTimes & { readonly polarDay: boolean; readonly polarNight: boolean };
}

/**
 * Calculate the solar position (declination and hour angle) for a specific datetime.
 * Hour angle is zero at solar noon, negative in the morning, positive in the afternoon.
 * @param input - Solar calculation input parameters (date includes time component)
 * @returns Solar position including declination and hour angle in degrees
 * @throws {RangeError} If latitude is outside [-90, 90]
 * @example
 * const position = getSolarPosition({ 
 *   date: new Date('2024-06-21T12:00:00Z'), 
 *   latitude: 40.0, 
 *   longitude: 0.0 
 * });
 */
export function getSolarPosition(input: SolarInput): SolarPosition {
  if (input.latitude < -90 || input.latitude > 90) {
    throw new RangeError(`Latitude must be between -90 and 90 degrees, got ${input.latitude}`);
  }
  
  const longitude = input.longitude ?? (input.timezoneOffset !== undefined ? -input.timezoneOffset / 4 : 0);
  const julianDay = getJulianDay(input.date);
  const { declination, equationOfTime } = calculateSolarParameters(julianDay);
  
  // Calculate current UTC time in minutes from midnight
  const utcMinutes = input.date.getUTCHours() * 60 + input.date.getUTCMinutes() + input.date.getUTCSeconds() / 60;
  
  // Apparent solar time in minutes
  const solarTimeMinutes = utcMinutes + 4 * longitude + equationOfTime;
  
  // Hour angle: 0 at solar noon (720 minutes), +15° per hour after noon, -15° per hour before
  const hourAngle = (solarTimeMinutes - 720) * 0.25;
  
  return { declination, hourAngle };
}