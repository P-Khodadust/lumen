import type { Crop, Lamp, Lighting, Region, Renderer, Vec3 } from "@/components/relight/renderer";

/** The scroll story runs from 0 to its length, and each step starts at one of these moments. */
const STARTS = [0, 0.5, 1.55, 2.9];
export const LENGTH = 4;

export const stepAt = (now: number) => STARTS.findLastIndex((start) => now >= start);

const FLAT: Vec3 = [0.92, 0.92, 0.92];
const DARK: Vec3 = [0.04, 0.045, 0.06];
const OFF: Vec3 = [0, 0, 0];
const KEY: Vec3 = [0.8, 0.68, 0.54];
const RIM: Vec3 = [0.2, 0.34, 0.62];

/** What the last step exports. The first one is the light from the step before. */
const VERSIONS: Lighting[] = [
  { lamps: [{ x: -0.42, z: 0.72, color: KEY }, { x: 0.72, z: 0.5, color: RIM }], fill: DARK },
  { lamps: [{ x: 0.75, z: 0.28, color: [1.05, 0.5, 0.2] }], fill: [0.08, 0.05, 0.07] },
  { lamps: [{ x: -0.7, z: 0.85, color: [0.42, 0.62, 0.95] }], fill: [0.13, 0.17, 0.28] },
  { lamps: [{ x: 0.1, z: 1, color: [0.4, 0.38, 0.35] }], fill: [0.82, 0.82, 0.84] },
];

const mix = (from: number, to: number, share: number) => from + (to - from) * share;
const mixColor = (from: Vec3, to: Vec3, share: number) =>
  from.map((value, i) => mix(value, to[i], share)) as Vec3;

/** Goes from 0 to 1 between two moments, with a soft start and end. */
function between(start: number, end: number, now: number) {
  const share = Math.min(Math.max((now - start) / (end - start), 0), 1);
  return share * share * (3 - 2 * share);
}

/** What the picture shows at a moment of the story. */
export function storyAt(now: number) {
  // The surface map covers everything while the flat light changes to the lamps.
  const scan: [number, number] = [between(1.55, 2.1, now), between(0.5, 1.1, now)];
  const lit = now > 1.3;
  const [key, rim] = VERSIONS[0].lamps;
  const lighting: Lighting = {
    lamps: [
      { x: mix(-0.95, key.x, between(1.9, 2.4, now)), z: key.z, color: lit ? KEY : OFF },
      { ...rim, color: mixColor(OFF, RIM, between(2.3, 2.6, now)) },
    ],
    fill: lit ? DARK : FLAT,
    scan,
  };
  return {
    lighting,
    /** How far the picture has split into its four versions. */
    split: between(2.9, 3.5, now),
    /** How visible the lamp markers are. */
    markers: between(1.85, 2, now) * (1 - between(2.8, 2.9, now)),
  };
}

/** Where the marker of a lamp sits on the picture. The lamps themselves stand outside of it. */
export const markerAt = ({ x, z }: Lamp) => ({ left: 0.55 + x * 0.5, bottom: 0.2 + z * 0.75 });

/** One of the four versions while the picture splits. All start as the full picture. */
export function versionAt(index: number, split: number, size: { width: number; height: number }) {
  const gap = Math.round(size.width * 0.012);
  const width = (size.width - gap) / 2;
  const height = (size.height - gap) / 2;
  const region: Region = {
    x: mix(0, index % 2 ? width + gap : 0, split),
    y: mix(0, index < 2 ? height + gap : 0, split),
    width: mix(size.width, width, split),
    height: mix(size.height, height, split),
  };
  return { lighting: VERSIONS[index], region };
}

/** Puts the objects in the middle of the picture. */
export function storyCrop(width: number, height: number): Crop {
  const visible = 0.6;
  return { left: 0.42, bottom: 0.01, width: visible, height: (visible * 16 * height) / (9 * width) };
}

/** Draws a moment of the story on the whole canvas. */
export function drawStory(renderer: Renderer, size: { width: number; height: number }, now: number) {
  const { lighting, split } = storyAt(now);
  const crop = storyCrop(size.width, size.height);
  renderer.clear();
  if (split === 0) return renderer.draw(lighting, crop);
  // The first version lies on top and uncovers the others as it shrinks.
  for (let index = VERSIONS.length - 1; index >= 0; index--) {
    const version = versionAt(index, split, size);
    renderer.draw(version.lighting, crop, version.region);
  }
}
