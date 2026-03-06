/**
 * Input parameters for solar position and daylight calculations.
 */
export interface SolarInput {
  /** The target date for calculations (time component ignored). */
  readonly date: Date;
  /** Latitude in decimal degrees (-90 to 90, positive north). */
  readonly latitude: number;
  /** Longitude in decimal degrees (-180 to 180, positive east). Optional if timezoneOffset is provided. */
  readonly longitude?: number;
  /** Timezone offset from UTC in minutes (e.g., -300 for EST). Optional if longitude is provided. */
  readonly timezoneOffset?: number;
}

/**
 * Solar position angles for a specific time and location.
 */
export interface SolarPosition {
  /** Solar declination in degrees (-23.45 to 23.45). */
  readonly declination: number;
  /** Solar hour angle in degrees (-180 to 180, 0 at solar noon). */
  readonly hourAngle: number;
}

/**
 * Sunrise and sunset times for a specific date and location.
 */
export interface SolarTimes {
  /** Sunrise time as a Date object (sun appears on the horizon). */
  readonly sunrise: Date;
  /** Sunset time as a Date object (sun disappears below the horizon). */
  readonly sunset: Date;
}

/**
 * Twilight periods defined by solar angular offsets below the horizon.
 * Civil: 6°, Nautical: 12°, Astronomical: 18°.
 */
export interface TwilightTimes {
  /** Morning civil twilight start (dawn, sun 6° below horizon). */
  readonly civilDawn: Date;
  /** Evening civil twilight end (dusk, sun 6° below horizon). */
  readonly civilDusk: Date;
  /** Morning nautical twilight start (sun 12° below horizon). */
  readonly nauticalDawn: Date;
  /** Evening nautical twilight end (sun 12° below horizon). */
  readonly nauticalDusk: Date;
  /** Morning astronomical twilight start (sun 18° below horizon). */
  readonly astronomicalDawn: Date;
  /** Evening astronomical twilight end (sun 18° below horizon). */
  readonly astronomicalDusk: Date;
}

/**
 * Photoperiod classification for plants based on critical day length thresholds.
 */
export enum PhotoperiodClassification {
  /** Short-day plants flower when day length is less than critical photoperiod. */
  ShortDay = 'short-day',
  /** Long-day plants flower when day length exceeds critical photoperiod. */
  LongDay = 'long-day',
  /** Day-neutral plants have flowering unaffected by day length. */
  Neutral = 'neutral'
}

/**
 * Comprehensive daylight calculation result including solar times, twilight periods,
 * day length metrics, and photoperiod classification.
 */
export interface DaylightResult {
  /** The calculation date (normalized to midnight local time). */
  readonly date: Date;
  /** The input latitude in degrees. */
  readonly latitude: number;
  /** Sunrise time (upper limb on horizon). */
  readonly sunrise: Date;
  /** Sunset time (upper limb below horizon). */
  readonly sunset: Date;
  /** Day length in decimal hours (sunset - sunrise). */
  readonly dayLengthHours: number;
  /** Day length in minutes (hours × 60). */
  readonly dayLengthMinutes: number;
  /** Twilight periods for civil, nautical, and astronomical thresholds. */
  readonly twilight: TwilightTimes;
  /** Photoperiod classification relative to typical plant thresholds. */
  readonly photoperiod: PhotoperiodClassification;
}