/**
 * Daylight calculator — sunrise/sunset/day length by date and latitude.
 * 
 * Calculate solar times, twilight periods, day length, and photoperiod
 * classifications for any location and date. Supports civil, nautical,
 * and astronomical twilight calculations.
 * 
 * @example
 * ```typescript
 * import { getDaylightResult, PhotoperiodClassification } from 'daylight-calc';
 * 
 * const result = getDaylightResult({
 *   date: new Date('2024-06-21'),
 *   latitude: 40.7128,
 *   longitude: -74.0060
 * });
 * 
 * console.log(result.dayLengthHours); // ~15.07
 * console.log(result.photoperiod === PhotoperiodClassification.LongDay); // true
 * ```
 * 
 * @module daylight-calc
 */

// Type definitions and interfaces
export type {
  SolarInput,
  SolarPosition,
  SolarTimes,
  TwilightTimes,
  DaylightResult,
} from './types.ts';

// Runtime enums
export { PhotoperiodClassification } from './types.ts';

// Core solar calculations
export {
  calculateSolarTimes,
  getSolarPosition,
} from './solar.ts';

// Utilities and aggregate calculations
export {
  calculateTwilight,
  calculateDayLength,
  classifyPhotoperiod,
  getDaylightResult,
} from './utils.ts';