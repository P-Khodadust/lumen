import { describe, expect, it } from "vitest";
import { LENGTH, markerAt, stepAt, storyAt, storyCrop, versionAt } from "@/components/story/story";

describe("the scroll story", () => {
  it("goes through its four steps in order", () => {
    const steps = Array.from({ length: 41 }, (_, i) => stepAt((i / 40) * LENGTH));
    expect(steps).toEqual([...steps].sort());
    expect(new Set(steps)).toEqual(new Set([0, 1, 2, 3]));
  });

  it("hides the change of the light behind the surface map", () => {
    const covered = (now: number) => {
      const [from, to] = storyAt(now).lighting.scan!;
      return from === 0 && to === 1;
    };
    expect(covered(1.29)).toBe(true);
    expect(covered(1.31)).toBe(true);
  });

  it("starts every version as the full picture and ends without overlaps", () => {
    const size = { width: 1000, height: 1000 };
    for (const index of [0, 1, 2, 3]) {
      expect(versionAt(index, 0, size).region).toEqual({ x: 0, y: 0, ...size });
    }
    const [first, second, third] = [0, 1, 2].map((index) => versionAt(index, 1, size).region);
    expect(first.x + first.width).toBeLessThan(second.x);
    expect(third.y + third.height).toBeLessThan(first.y);
    expect(second.x + second.width).toBe(size.width);
  });

  it("does not stretch the picture", () => {
    const crop = storyCrop(1000, 1000);
    expect((crop.width / crop.height) * (16 / 9)).toBeCloseTo(1);
  });

  it("keeps the lamp markers on the picture", () => {
    for (let now = 0; now <= LENGTH; now += 0.1) {
      for (const lamp of storyAt(now).lighting.lamps) {
        const { left, bottom } = markerAt(lamp);
        expect(Math.min(left, bottom)).toBeGreaterThan(0.04);
        expect(Math.max(left, bottom)).toBeLessThan(0.96);
      }
    }
  });
});
