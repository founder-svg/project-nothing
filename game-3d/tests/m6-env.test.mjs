// Milestone 6 unit tests: 24h day/night clock interpolation, clock formatting, weather modes, and headless Audio fallback.
import assert from "node:assert/strict";
import { createAudioEngine } from "../src/core/audio.js";
import { formatClock, sampleTimeOfDay, WEATHER_MODES, WEATHER_ORDER } from "../src/world/environment.js";

// 1. Time-of-day sampling
const noon = sampleTimeOfDay(12.5);
const midnight = sampleTimeOfDay(0.0);
const sunset = sampleTimeOfDay(17.75);
const wrap = sampleTimeOfDay(24.0);

assert.equal(noon.nightFactor, 0, "Noon should have nightFactor 0");
assert.equal(midnight.nightFactor, 1, "Midnight should have nightFactor 1");
assert.equal(wrap.nightFactor, midnight.nightFactor, "24h wrap should match 0h");
assert.ok(noon.sunInt > midnight.sunInt * 2, "Noon sun intensity should far exceed midnight");
assert.ok(sunset.nightFactor > 0 && sunset.nightFactor < 0.5, "Sunset should have partial dusk factor");
console.log("PASS: 24h day/night interpolation");

// 2. Clock formatter
assert.equal(formatClock(17.75), "17:45");
assert.equal(formatClock(6.5), "06:30");
assert.equal(formatClock(24.0), "00:00");
assert.equal(formatClock(-1), "23:00");
console.log("PASS: formatClock");

// 3. Weather modes
assert.deepEqual(WEATHER_ORDER, ["clear", "dust", "monsoon", "rain"]);
assert.ok(WEATHER_MODES.rain.asphaltRough < WEATHER_MODES.clear.asphaltRough, "Rain should lower asphalt roughness for wet sheen");
assert.equal(WEATHER_MODES.rain.lightning, true);
assert.equal(WEATHER_MODES.dust.dustAmount, 1.0);
console.log("PASS: weather modes & wet road roughness");

// 4. Headless audio safety (no window.AudioContext in Node)
const audio = createAudioEngine();
assert.equal(audio.unlock(), false);
assert.equal(audio.toggleMute(), true);
audio.update({ inCar: true, vehicle: null, paused: false, rainAmount: 0.5 });
audio.playHorn();
audio.playImpact(0.7);
audio.playThunder();
console.log("PASS: headless audio engine safety");

console.log("\nALL MILESTONE 6 UNIT TESTS PASSED.");
