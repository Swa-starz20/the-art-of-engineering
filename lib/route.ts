export const stops = [
  { id: 'reception', name: 'Reception', short: 'Reception', time: 0, map: [3, 5] },
  { id: 'courtyard', name: 'The Courtyard', short: 'Courtyard', time: 1, map: [3, 3] },
  { id: 'projects', name: 'Main Exhibition', short: 'Projects', time: 2, map: [3, 1] },
  { id: 'craft', name: 'Craft Gallery', short: 'Craft', time: 3, map: [5, 2] },
  { id: 'departure', name: 'Departure', short: 'Departure', time: 4, map: [3, 5] },
] as const;

export type StopId = typeof stops[number]['id'];

// Plan coordinates are in metres. Yaw zero faces north, toward negative Z.
const poses = [
  { t: 0, x: -2.15, z: 7.8, yaw: 0.39 },
  { t: 0.28, x: -2.55, z: 5.15, yaw: 0.12 },
  { t: 0.61, x: -2.55, z: 1.6, yaw: 0.04 },
  { t: 1, x: -2.5, z: -2.5, yaw: 0.37 },
  { t: 1.29, x: -2.5, z: -5.4, yaw: 0.12 },
  { t: 1.64, x: -2.5, z: -9.8, yaw: 0.03 },
  { t: 2, x: -2.4, z: -12.55, yaw: 0.33 },
  { t: 2.27, x: 0.25, z: -13.15, yaw: 1.13 },
  { t: 2.56, x: 5, z: -13.15, yaw: 1.57 },
  { t: 2.78, x: 8.9, z: -13.08, yaw: 2.28 },
  { t: 3, x: 10.15, z: -8.75, yaw: 2.83 },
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
  const index = Math.min(poses.length - 2, Math.max(0, poses.findIndex(pose => pose.t > bounded) - 1));
  const segment = bounded === 4 ? poses.length - 2 : index;
  const a = poses[segment];
  const fraction = (bounded - a.t) / (poses[segment + 1].t - a.t);
  return {
    x: interpolate(segment, fraction, 'x'),
    z: interpolate(segment, fraction, 'z'),
    yaw: interpolate(segment, fraction, 'yaw'),
  };
}
