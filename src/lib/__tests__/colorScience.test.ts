import { describe, it, expect } from 'vitest';
import {
  analyzePixelsToAxes,
  computeItaAngle,
  hexToRgb,
  rgbToHex,
  rgbToLab,
} from '../colorScience';

describe('colorScience', () => {
  it('round-trips hex and rgb values cleanly', () => {
    expect(hexToRgb('#FF8A65')).toEqual({ r: 255, g: 138, b: 101 });
    expect(hexToRgb('#abc')).toEqual({ r: 170, g: 187, b: 204 });
    expect(rgbToHex({ r: 255, g: 138, b: 101 })).toBe('#FF8A65');
    expect(rgbToHex({ r: 300, g: -10, b: 0 })).toBe('#FF0000');
  });

  it('computes accurate CIE Lab anchors for pure white, black, and chromatic hues', () => {
    const white = rgbToLab({ r: 255, g: 255, b: 255 });
    expect(white.L).toBeCloseTo(100, 1);
    expect(Math.abs(white.a)).toBeLessThan(0.1);
    expect(Math.abs(white.b)).toBeLessThan(0.1);

    const black = rgbToLab({ r: 0, g: 0, b: 0 });
    expect(black.L).toBeCloseTo(0, 1);

    const warmYellow = rgbToLab({ r: 245, g: 200, b: 80 });
    expect(warmYellow.b).toBeGreaterThan(40);

    const coolBlue = rgbToLab({ r: 30, g: 80, b: 220 });
    expect(coolBlue.b).toBeLessThan(-40);

    expect(computeItaAngle(white)).toBeCloseTo(90, 0);
  });

  it('separates warm sunlit skin from cool porcelain skin and high from low contrast', () => {
    const warmLight = analyzePixelsToAxes({
      skinHex: '#F3D2B5',
      hairHex: '#9C734B',
      eyeHex: '#7A5438',
    });

    const coolDeep = analyzePixelsToAxes({
      skinHex: '#EAD4DA',
      hairHex: '#15171D',
      eyeHex: '#1F1B1D',
    });

    expect(warmLight.axes.temperature).toBeGreaterThan(
      coolDeep.axes.temperature
    );
    expect(warmLight.axes.value).toBeGreaterThan(coolDeep.axes.value);
    expect(coolDeep.axes.contrast).toBeGreaterThan(warmLight.axes.contrast);
    expect(coolDeep.contrastDeltaL).toBeGreaterThan(warmLight.contrastDeltaL);
  });

  it('shifts temperature predictably with lightingOffset and bounds all axes to -100..+100', () => {
    const base = analyzePixelsToAxes({
      skinHex: '#E8C5B4',
      hairHex: '#3B302C',
      eyeHex: '#43342E',
      lightingOffset: 0,
    });
    const cooled = analyzePixelsToAxes({
      skinHex: '#E8C5B4',
      hairHex: '#3B302C',
      eyeHex: '#43342E',
      lightingOffset: -20,
    });
    const warmed = analyzePixelsToAxes({
      skinHex: '#E8C5B4',
      hairHex: '#3B302C',
      eyeHex: '#43342E',
      lightingOffset: 20,
    });

    expect(cooled.axes.temperature).toBeLessThan(base.axes.temperature);
    expect(warmed.axes.temperature).toBeGreaterThan(base.axes.temperature);

    for (const res of [base, cooled, warmed]) {
      for (const v of Object.values(res.axes)) {
        expect(v).toBeGreaterThanOrEqual(-100);
        expect(v).toBeLessThanOrEqual(100);
      }
    }
  });
});
