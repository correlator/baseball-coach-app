/**
 * Video-based speed calculation.
 *
 * The coach records a video, then manually marks:
 *   - frameA: the start frame (e.g. ball release)
 *   - frameB: the end frame (e.g. ball reaches plate)
 *   - knownDistance: the real-world distance in feet
 *   - fps: the video frame rate (typically 30, 60, 120, or 240)
 *
 * The app calculates speed = distance / time, converted to mph.
 */

export interface VideoSpeedResult {
  speedMph: number;
  timeSeconds: number;
  distanceFeet: number;
  frameCount: number;
  fps: number;
}

export function calculateSpeed(
  frameA: number,
  frameB: number,
  knownDistanceFeet: number,
  fps: number
): VideoSpeedResult {
  const frameCount = Math.abs(frameB - frameA);
  if (frameCount === 0 || fps === 0) {
    return { speedMph: 0, timeSeconds: 0, distanceFeet: knownDistanceFeet, frameCount: 0, fps };
  }

  const timeSeconds = frameCount / fps;
  const feetPerSecond = knownDistanceFeet / timeSeconds;
  const speedMph = feetPerSecond * (3600 / 5280); // ft/s to mph

  return {
    speedMph: Math.round(speedMph * 10) / 10,
    timeSeconds: Math.round(timeSeconds * 1000) / 1000,
    distanceFeet: knownDistanceFeet,
    frameCount,
    fps,
  };
}

/**
 * Bat speed estimation via angular velocity.
 *
 * If the coach marks two frames showing the bat tip position:
 *   - arcLengthFeet: estimated arc distance of bat tip between frames
 *   - frameA, frameB: frame numbers
 *   - fps: video FPS
 *
 * Returns speed in mph at the bat tip.
 */
export function calculateBatSpeed(
  arcLengthFeet: number,
  frameA: number,
  frameB: number,
  fps: number
): number {
  const result = calculateSpeed(frameA, frameB, arcLengthFeet, fps);
  return result.speedMph;
}

/**
 * Sprint speed: Coach marks two frames of a runner.
 * Common distances:
 *   - Home to first: 90 feet
 *   - 60-yard dash: 180 feet
 *   - Custom distance
 */
export function calculateSprintSpeed(
  frameA: number,
  frameB: number,
  distanceFeet: number,
  fps: number
): { speedMph: number; speedFtPerSec: number; timeSeconds: number } {
  const result = calculateSpeed(frameA, frameB, distanceFeet, fps);
  return {
    speedMph: result.speedMph,
    speedFtPerSec: Math.round((distanceFeet / result.timeSeconds) * 10) / 10,
    timeSeconds: result.timeSeconds,
  };
}

/**
 * Common FPS presets for phone cameras.
 */
export const FPS_PRESETS = [
  { label: '30 fps (standard)', value: 30 },
  { label: '60 fps (smooth)', value: 60 },
  { label: '120 fps (slo-mo)', value: 120 },
  { label: '240 fps (slo-mo HD)', value: 240 },
];

/**
 * Common distance presets.
 */
export const DISTANCE_PRESETS = [
  { label: 'Pitching mound to plate (60.5 ft)', value: 60.5 },
  { label: 'Home to first base (90 ft)', value: 90 },
  { label: '60-yard dash (180 ft)', value: 180 },
  { label: 'Base to base (90 ft)', value: 90 },
];
