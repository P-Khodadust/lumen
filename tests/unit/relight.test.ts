import { describe, expect, it } from "vitest";
import { cropFor, lampAt } from "@/components/relight/renderer";

/** Where the objects sit in the picture, from left to right. */
const OBJECTS = { left: 0.48, right: 0.96 };

describe("cropFor", () => {
  it.each([
    ["phone", 375, 812],
    ["tablet", 768, 1024],
    ["laptop", 1280, 720],
    ["desktop", 1440, 900],
    ["large desktop", 1920, 1080],
    ["very wide", 2560, 1080],
  ])("keeps every object in view on a %s", (_, width, height) => {
    const crop = cropFor(width, height);
    expect(crop.left).toBeLessThanOrEqual(OBJECTS.left);
    expect(crop.left + crop.width).toBeGreaterThanOrEqual(OBJECTS.right);
  });

  it.each([
    [375, 812],
    [1280, 720],
    [2560, 1080],
  ])("does not stretch the picture at %i by %i", (width, height) => {
    const crop = cropFor(width, height);
    expect((crop.width / crop.height) * (16 / 9)).toBeCloseTo(width / height);
  });
});

describe("lampAt", () => {
  const crop = cropFor(1440, 810);

  it("follows the pointer to the right and up", () => {
    const low = lampAt({ x: 0.3, y: 0.3 }, crop);
    const high = lampAt({ x: 0.6, y: 0.7 }, crop);
    expect(high.x).toBeGreaterThan(low.x);
    expect(high.z).toBeGreaterThan(low.z);
  });

  it("keeps the lamp inside the rendered shadow positions", () => {
    for (const x of [-1, 0, 1, 2]) {
      for (const y of [-1, 0, 1, 2]) {
        const lamp = lampAt({ x, y }, crop);
        expect(lamp.x).toBeGreaterThanOrEqual(-1);
        expect(lamp.x).toBeLessThanOrEqual(0.8);
        expect(lamp.z).toBeGreaterThanOrEqual(0.1);
        expect(lamp.z).toBeLessThanOrEqual(1);
      }
    }
  });
});
