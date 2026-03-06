# daylight-calc ☀️

[![CI](https://github.com/AdametherzLab/daylight-calc/actions/workflows/ci.yml/badge.svg)](https://github.com/AdametherzLab/daylight-calc/actions) [![TypeScript](https://img.shields.io/badge/TypeScript-strict-blue)](https://www.typescriptlang.org/) [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

> Calculate sunrise, sunset, and twilight times for any place on Earth with TypeScript-native precision. Whether you're building a weather app, planning photography shoots, or optimizing greenhouse lighting, get accurate solar data with zero dependencies.

## Features

☀️ **Precise solar calculations** — Sunrise, sunset, and solar noon for any latitude and date  
🌅 **Three twilight zones** — Civil (6°), nautical (12°), and astronomical (18°) depression angles  
🌱 **Plant photoperiods** — Classify short-day, long-day, and neutral plants for agricultural apps  
❄️ **Polar ready** — Gracefully handles midnight sun and polar night edge cases  
📅 **TypeScript strict** — Fully typed, ESM-only, zero runtime dependencies  

## Installation

```bash
npm install @adametherzlab/daylight-calc
# or
bun add @adametherzlab/daylight-calc
```

## Quick Start

```typescript
// REMOVED external import: import { getDaylightResult } from '@adametherzlab/daylight-calc';

const result = getDaylightResult({
  date: new Date('2024-06-21'),
  latitude: 51.5074, // London
  longitude: -0.1278
});

console.log(`Sunrise (UTC): ${result.sunrise.toISOString()}`);
console.log(`Day length: ${result.dayLengthHours} hours`);
console.log(`Photoperiod: ${result.photoperiod}`); // 'LongDay', 'ShortDay', etc.
```

**Note:** All times are returned in UTC. Convert to local time using your preferred timezone library or native `Intl.DateTimeFormat`.

## API Reference

### Types

| Type | Description |
|------|-------------|
| `SolarInput` | `{ date: Date; latitude: number; longitude?: number; timezoneOffset?: number }` |
| `SolarTimes` | `{ sunrise: Date; sunset: Date; isPolarDay: boolean; isPolarNight: boolean }` |
| `SolarPosition` | `{ declination: number; hourAngle: number; elevation: number; azimuth: number }` |
| `TwilightTimes` | `{ civilDawn: Date; civilDusk: Date; nauticalDawn: Date; nauticalDusk: Date; astronomicalDawn: Date; astronomicalDusk: Date }` |
| `DaylightResult` | Complete result combining `SolarTimes`, `TwilightTimes`, day length, and photoperiod classification |
| `PhotoperiodClassification` | Enum: `ShortDay`, `Neutral`, `LongDay` |

### Functions

#### `getDaylightResult(input: SolarInput): DaylightResult`
The kitchen sink — returns everything you need in one call.
```typescript
const data = getDaylightResult({ date: new Date(), latitude: 40.7, longitude: -74.0 });
```

#### `calculateSolarTimes(input: SolarInput): SolarTimes`
```typescript
const { sunrise, sunset, isPolarDay } = calculateSolarTimes({ date, latitude: 71.0, longitude: 25.0 });
```

#### `getSolarPosition(input: SolarInput): SolarPosition`
Get real-time solar coordinates (declination, hour angle, elevation, azimuth).
```typescript
const pos = getSolarPosition({ date: new Date('2024-06-21T12:00:00Z'), latitude: 0, longitude: 0 });
```

#### `calculateTwilight(input: SolarInput): TwilightTimes`
```typescript
const twilight = calculateTwilight({ date, latitude: 60.0, longitude: 0 });
// twilight.civilDawn, twilight.nauticalDusk, etc.
```

#### `calculateDayLength(solarTimes: SolarTimes): { dayLengthHours: number; dayLengthMinutes: number }`
Convert sunrise/sunset into decimal hours and whole minutes.
```typescript
const { dayLengthHours } = calculateDayLength({ sunrise, sunset });
```

#### `classifyPhotoperiod(dayLengthHours: number): PhotoperiodClassification`
```typescript
const type = classifyPhotoperiod(15.5); // PhotoperiodClassification.LongDay
```

## Advanced Usage

### Plant Growing Calendar
```typescript
// REMOVED external import: import { getDaylightResult, PhotoperiodClassification } from '@adametherzlab/daylight-calc';

function getGrowingSeason(latitude: number) {
  const months = [];
  for (let month = 0; month < 12; month++) {
    const date = new Date(2024, month, 15);
    const result = getDaylightResult({ date, latitude, longitude: 0 });
    months.push({
      month,
      classification: result.photoperiod,
      dayLength: result.dayLengthHours
    });
  }
  return months;
}

// Long-day plants (like spinach) flower when days are longest
const data = getGrowingSeason(45.5);
const floweringMonths = data.filter(d => d.classification === PhotoperiodClassification.LongDay);
```

### Polar Regions Handling
Tromsø, Norway (69.6°N) experiences the midnight sun in June and polar night in December:

```typescript
const june = getDaylightResult({ 
  date: new Date('2024-06-21'), 
  latitude: 69.6, 
  longitude: 18.9 
});
console.log(june.isPolarDay); // true — sun never sets

const december = getDaylightResult({ 
  date: new Date('2024-12-21'), 
  latitude: 69.6, 
  longitude: 18.9 
});
console.log(december.isPolarNight); // true — sun never rises
```

### Twilight Types Explained
- **Civil twilight** (6° below horizon): Bright enough for outdoor activities without artificial light. Street lights may not be needed.
- **Nautical twilight** (12° below horizon): Horizon visible at sea, used for celestial navigation.
- **Astronomical twilight** (18° below horizon): Faintest stars visible, the "true" beginning of night.

```typescript
const twilight = calculateTwilight({ date: new Date(), latitude: 48.8, longitude: 2.3 });
// Perfect for astrophotography when astronomicalDusk begins
console.log(`Astro dark starts: ${twilight.astronomicalDusk.toISOString()}`);
```

### Photoperiod Classification for Growers
| Classification | Day Length | Examples |
|----------------|------------|----------|
| **Short-day** | < 12 hours | Chrysanthemum, poinsettia, strawberry |
| **Neutral** | 12–14 hours | Tomato, cucumber, rose |
| **Long-day** | > 14 hours | Spinach, lettuce, radish |

```typescript
const result = getDaylightResult({ date: new Date('2024-03-15'), latitude: 34.0, longitude: -118.0 });
if (result.photoperiod === PhotoperiodClassification.ShortDay) {
  console.log('Short-day plants will start flowering now');
}
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md)

## License

MIT (c) [AdametherzLab](https://github.com/AdametherzLab)