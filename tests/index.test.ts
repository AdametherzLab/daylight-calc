import { describe, it, expect } from "bun:test";
import {
  calculateSolarTimes,
  calculateTwilight,
  calculateDayLength,
  classifyPhotoperiod,
  getDaylightResult,
} from "../src/index.ts";

describe("daylight-calc public API", () => {
  it("calculates sunrise and sunset within ±2 minutes for 40°N on summer solstice", () => {
    const input = {
      date: new Date("2024-06-21T12:00:00Z"),
      latitude: 40.0,
      longitude: 0.0,
    };

    const result = getDaylightResult(input);

    expect(result.sunrise).not.toBeNull();
    expect(result.sunset).not.toBeNull();
    expect(result.polarDay).toBe(false);
    expect(result.polarNight).toBe(false);
    expect(result.photoperiod).toBe("long-day");

    if (result.sunrise && result.sunset) {
      const sunriseDiff = Math.abs(result.sunrise.getTime() - new Date("2024-06-21T04:03:00Z").getTime());
      const sunsetDiff = Math.abs(result.sunset.getTime() - new Date("2024-06-21T20:13:00Z").getTime());
      
      expect(sunriseDiff).toBeLessThanOrEqual(120000);
      expect(sunsetDiff).toBeLessThanOrEqual(120000);
    }

    expect(result.dayLengthMinutes).toBeGreaterThanOrEqual(905);
    expect(result.dayLengthMinutes).toBeLessThanOrEqual(909);
  });

  it("returns polar night with null times at 80°N in December", () => {
    const input = {
      date: new Date("2024-12-21T12:00:00Z"),
      latitude: 80.0,
      longitude: 0.0,
    };

    const result = getDaylightResult(input);

    expect(result.sunrise).toBeNull();
    expect(result.sunset).toBeNull();
    expect(result.polarNight).toBe(true);
    expect(result.polarDay).toBe(false);
    expect(result.dayLengthMinutes).toBe(0);
  });

  it("returns polar day with null times at 80°N in June", () => {
    const input = {
      date: new Date("2024-06-21T12:00:00Z"),
      latitude: 80.0,
      longitude: 0.0,
    };

    const result = getDaylightResult(input);

    expect(result.sunrise).toBeNull();
    expect(result.sunset).toBeNull();
    expect(result.polarDay).toBe(true);
    expect(result.polarNight).toBe(false);
    expect(result.dayLengthMinutes).toBe(1440);
  });

  it("orders twilight times correctly with astronomical earliest and civil latest", () => {
    const input = {
      date: new Date("2024-06-21T12:00:00Z"),
      latitude: 40.0,
      longitude: 0.0,
    };

    const twilight = calculateTwilight(input);

    expect(twilight.astronomicalDawn).not.toBeNull();
    expect(twilight.nauticalDawn).not.toBeNull();
    expect(twilight.civilDawn).not.toBeNull();

    if (twilight.astronomicalDawn && twilight.nauticalDawn && twilight.civilDawn) {
      expect(twilight.astronomicalDawn.getTime()).toBeLessThan(twilight.nauticalDawn.getTime());
      expect(twilight.nauticalDawn.getTime()).toBeLessThan(twilight.civilDawn.getTime());
    }

    expect(twilight.civilDusk).not.toBeNull();
    expect(twilight.nauticalDusk).not.toBeNull();
    expect(twilight.astronomicalDusk).not.toBeNull();

    if (twilight.civilDusk && twilight.nauticalDusk && twilight.astronomicalDusk) {
      expect(twilight.civilDusk.getTime()).toBeLessThan(twilight.nauticalDusk.getTime());
      expect(twilight.nauticalDusk.getTime()).toBeLessThan(twilight.astronomicalDusk.getTime());
    }
  });

  it("calculates equinox day length near 720 minutes with neutral photoperiod at equator", () => {
    const input = {
      date: new Date("2024-03-20T12:00:00Z"),
      latitude: 0.0,
      longitude: 0.0,
    };

    const solarTimes = calculateSolarTimes(input);
    const dayLength = calculateDayLength(solarTimes);

    expect(dayLength.minutes).toBeGreaterThanOrEqual(718);
    expect(dayLength.minutes).toBeLessThanOrEqual(722);
    expect(dayLength.hours).toBeGreaterThanOrEqual(11.96);
    expect(dayLength.hours).toBeLessThanOrEqual(12.04);

    const classification = classifyPhotoperiod(dayLength.hours);
    expect(classification).toBe("neutral");
  });
});