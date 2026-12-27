export const stops = [
  { id: 'reception', name: 'Reception', short: 'Reception', time: 0, starts: 0 },
  { id: 'courtyard', name: 'The Courtyard', short: 'Courtyard', time: 1, starts: 0.72 },
  { id: 'projects', name: 'Main Exhibition', short: 'Projects', time: 2, starts: 1.63 },
  { id: 'craft', name: 'Craft Gallery', short: 'Craft', time: 3, starts: 2.84 },
  { id: 'departure', name: 'Departure', short: 'Departure', time: 4, starts: 3.77 },
] as const;

export type StopId = typeof stops[number]['id'];

export type TourInput = {
  distance: number;
  actual: number;
  paused: boolean;
  jump: { distance: number; yaw?: number } | null;
  look: ((dx: number, dy: number) => void) | null;
  recenter: (() => void) | null;
  wake: (() => void) | null;
};

// Coordinates are in metres. Yaw zero faces north, along negative Z.
const poses = [
  { t: 0, x: -2.15, z: 7.8, yaw: 0.33 },
  { t: 0.28, x: -2.55, z: 5.15, yaw: 0.12 },
  { t: 0.61, x: -2.55, z: 1.6, yaw: 0.04 },
  { t: 0.82, x: -2.5, z: -1.32, yaw: 0.48 },
  { t: 1, x: -2.5, z: -2.65, yaw: 0.67 },
  { t: 1.25, x: -2.52, z: -5.35, yaw: -0.62 },
  { t: 1.47, x: -2.50, z: -7.75, yaw: -0.16 },
  { t: 1.63, x: -2.50, z: -10.05, yaw: -0.62 },
  { t: 1.81, x: -2.64, z: -12.04, yaw: -1.06 },
  { t: 2, x: -2.64, z: -13.46, yaw: -0.94 },
  { t: 2.12, x: -2.74, z: -18.05, yaw: -0.89 },
  { t: 2.22, x: -2.00, z: -19.08, yaw: -0.23 },
  { t: 2.34, x: 1.27, z: -19.08, yaw: 0.36 },
  { t: 2.46, x: 3.42, z: -18.87, yaw: 1.49 },
  { t: 2.57, x: 3.48, z: -16.37, yaw: 1.69 },
  { t: 2.65, x: 3.48, z: -13.15, yaw: 1.57 },
  { t: 2.76, x: 6.85, z: -13.15, yaw: 1.57 },
  { t: 2.88, x: 9.25, z: -12.80, yaw: 2.38 },
  { t: 3, x: 10.15, z: -8.75, yaw: 1.65 },
  { t: 3.21, x: 10.25, z: -3.1, yaw: 3.1 },
  { t: 3.44, x: 9.85, z: 3.7, yaw: 3.41 },
  { t: 3.63, x: 8.2, z: 6.4, yaw: 4.43 },
  { t: 3.82, x: 4.5, z: 6.4, yaw: 5.05 },
  { t: 4, x: 2.65, z: 6.35, yaw: 5.85 },
];

function interpolate(index: number, fraction: number, axis: 'x' | 'z' | 'yaw') {
  const a = poses[index];
  const b = poses[index + 1];
  const before = poses[index - 1] ?? a;
  const after = poses[index + 2] ?? b;
  const duration = b.t - a.t;
  const distance = b[axis] - a[axis];
  const limit = (velocity: number) => distance * velocity > 0 ? Math.sign(distance) * Math.min(Math.abs(velocity), Math.abs(distance) * 2) : 0;
  const slopeA = limit(duration * (b[axis] - before[axis]) / (b.t - before.t));
  const slopeB = limit(duration * (after[axis] - a[axis]) / (after.t - a.t));
  const squared = fraction * fraction;
  const cubed = squared * fraction;
  return a[axis] + (3 * squared - 2 * cubed) * distance + (cubed - 2 * squared + fraction) * slopeA + (cubed - squared) * slopeB;
}

export function cameraPose(time: number) {
  const bounded = Math.max(0, Math.min(4, time));
  const index = poses.findIndex(pose => pose.t > bounded) - 1;
  const segment = bounded === 4 ? poses.length - 2 : Math.max(0, index);
  const a = poses[segment];
  const fraction = (bounded - a.t) / (poses[segment + 1].t - a.t);
  return {
    x: interpolate(segment, fraction, 'x'),
    z: interpolate(segment, fraction, 'z'),
    yaw: interpolate(segment, fraction, 'yaw'),
  };
}

// An arc-length table makes a wheel increment cover the same number of metres through every room.
const sampleRate = 250;
const samples = [{ time: 0, distance: 0, ...cameraPose(0) }];
for (let i = 1; i <= 4 * sampleRate; i++) {
  const time = i / sampleRate;
  const pose = cameraPose(time);
  const last = samples[i - 1];
  samples.push({ time, distance: last.distance + Math.hypot(pose.x - last.x, pose.z - last.z), ...pose });
}

export const tourLength = samples[samples.length - 1].distance;
export const distanceAt = (time: number) => samples[Math.round(Math.max(0, Math.min(time, 4)) * sampleRate)].distance;

export function timeAt(distance: number) {
  if (distance <= 0) return 0;
  if (distance >= tourLength) return 4;
  let left = 0;
  let right = samples.length - 1;
  while (right - left > 1) {
    const middle = (left + right) >> 1;
    if (samples[middle].distance < distance) left = middle;
    else right = middle;
  }
  const a = samples[left];
  const b = samples[right];
  return a.time + (b.time - a.time) * (distance - a.distance) / (b.distance - a.distance);
}

export const stopAt = (time: number) => stops.findLastIndex(stop => time >= stop.starts);
export const isInProjectGallery = (time: number) => time >= 1.61 && time <= 2.73;

export const exhibitSpots = [
  ...[-11.42, -14.65, -18.10].map(z => ({ x: -5.85, z, yaw: Math.PI / 2 })),
  ...[-4.31, -1.43, 1.43, 4.31].map(x => ({ x, z: -21.83, yaw: 0 })),
  ...[-20.54, -18.04, -15.78].map(z => ({ x: 5.80, z, yaw: -Math.PI / 2 })),
];

export function exhibitView(index: number) {
  const spot = exhibitSpots[index];
  const x = spot.x + Math.sin(spot.yaw) * 2.65;
  const z = spot.z + Math.cos(spot.yaw) * 2.65;
  const nearest = samples.reduce((best, pose) => {
    if (!isInProjectGallery(pose.time)) return best;
    const error = (pose.x - x) ** 2 + (pose.z - z) ** 2;
    return error < best.error ? { pose, error } : best;
  }, { pose: samples[0], error: Infinity }).pose;
  return {
    distance: nearest.distance,
    yaw: Math.atan2(spot.x - nearest.x, nearest.z - spot.z),
  };
}
