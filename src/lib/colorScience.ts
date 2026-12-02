import type { PersonalColorAxes } from '../data/personalColor';

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export interface LabColor {
  L: number;
  a: number;
  b: number;
}

export interface PixelScanInput {
  skinHex: string;
  hairHex: string;
  eyeHex: string;
  lightingOffset?: number;
}

export interface PixelScanAnalysis {
  axes: PersonalColorAxes;
  skinLab: LabColor;
  hairLab: LabColor;
  eyeLab: LabColor;
  itaAngle: number;
  contrastDeltaL: number;
  skinChroma: number;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function hexToRgb(hex: string): RgbColor {
  const clean = String(hex || '').replace('#', '').trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return {
      r: Number.isNaN(r) ? 128 : clamp(r, 0, 255),
      g: Number.isNaN(g) ? 128 : clamp(g, 0, 255),
      b: Number.isNaN(b) ? 128 : clamp(b, 0, 255),
    };
  }
  if (clean.length !== 6) {
    return { r: 128, g: 128, b: 128 };
  }
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return {
    r: Number.isNaN(r) ? 128 : clamp(r, 0, 255),
    g: Number.isNaN(g) ? 128 : clamp(g, 0, 255),
    b: Number.isNaN(b) ? 128 : clamp(b, 0, 255),
  };
}

export function rgbToHex(rgb: RgbColor): string {
  const toHex = (n: number) =>
    clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0').toUpperCase();
  return `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`;
}

/**
 * Converts sRGB (0..255) into CIE L*a*b* using D65 standard illuminant.
 */
export function rgbToLab(rgb: RgbColor): LabColor {
  const toLinear = (c255: number) => {
    const c = clamp(c255, 0, 255) / 255;
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };

  const r = toLinear(rgb.r);
  const g = toLinear(rgb.g);
  const b = toLinear(rgb.b);

  const x = (r * 0.4124564 + g * 0.3575761 + b * 0.1804375) / 0.95047;
  const y = (r * 0.2126729 + g * 0.7151522 + b * 0.072175) / 1.0;
  const z = (r * 0.0193339 + g * 0.119192 + b * 0.9503041) / 1.08883;

  const f = (t: number) =>
    t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;

  const fx = f(x);
  const fy = f(y);
  const fz = f(z);

  return {
    L: 116 * fy - 16,
    a: 500 * (fx - fy),
    b: 200 * (fy - fz),
  };
}

/**
 * Computes Individual Typology Angle (ITA°) in degrees from CIE L*a*b*.
 */
export function computeItaAngle(lab: LabColor): number {
  const deg = Math.atan2(lab.L - 50, lab.b) * (180 / Math.PI);
  return Math.round(deg * 10) / 10;
}

/**
 * Maps sampled skin, hair, and eye HEX swatches onto the 4 Korean personal color axes (-100..+100).
 */
export function analyzePixelsToAxes(input: PixelScanInput): PixelScanAnalysis {
  const skinLab = rgbToLab(hexToRgb(input.skinHex));
  const hairLab = rgbToLab(hexToRgb(input.hairHex));
  const eyeLab = rgbToLab(hexToRgb(input.eyeHex));
  const lightingOffset = clamp(input.lightingOffset ?? 0, -25, 25);

  const temperature = clamp(
    Math.round((skinLab.b - skinLab.a * 0.95 - 5.5) * 9.5 + lightingOffset * 2.2),
    -100,
    100
  );

  const weightedL = skinLab.L * 0.55 + hairLab.L * 0.3 + eyeLab.L * 0.15;
  const value = clamp(Math.round((weightedL - 48) * 3.4), -100, 100);

  const contrastDeltaL =
    Math.abs(skinLab.L - hairLab.L) * 0.65 +
    Math.abs(skinLab.L - eyeLab.L) * 0.35;
  const contrast = clamp(Math.round((contrastDeltaL - 34) * 3.6), -100, 100);

  const skinChroma = Math.hypot(skinLab.a, skinLab.b);
  const chroma = clamp(
    Math.round((skinChroma - 17) * 4.5 + contrast * 0.35),
    -100,
    100
  );

  return {
    axes: { temperature, value, chroma, contrast },
    skinLab,
    hairLab,
    eyeLab,
    itaAngle: computeItaAngle(skinLab),
    contrastDeltaL: Math.round(contrastDeltaL * 10) / 10,
    skinChroma: Math.round(skinChroma * 10) / 10,
  };
}

/**
 * Samples the average HEX color in a (2*radius+1)^2 pixel neighborhood safely clamped inside canvas bounds.
 */
export function sampleAverageHexFromCanvas(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius = 4
): string {
  const width = ctx.canvas.width;
  const height = ctx.canvas.height;
  if (width <= 0 || height <= 0) return '#808080';

  const safeRadius = Math.max(0, Math.min(16, Math.round(radius)));
  const x0 = clamp(Math.round(cx) - safeRadius, 0, width - 1);
  const y0 = clamp(Math.round(cy) - safeRadius, 0, height - 1);
  const x1 = clamp(Math.round(cx) + safeRadius, 0, width - 1);
  const y1 = clamp(Math.round(cy) + safeRadius, 0, height - 1);

  const w = Math.max(1, x1 - x0 + 1);
  const h = Math.max(1, y1 - y0 + 1);
  const data = ctx.getImageData(x0, y0, w, h).data;

  let rSum = 0;
  let gSum = 0;
  let bSum = 0;
  let count = 0;

  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] === 0) continue;
    rSum += data[i];
    gSum += data[i + 1];
    bSum += data[i + 2];
    count++;
  }

  if (count === 0) return '#808080';
  return rgbToHex({
    r: rSum / count,
    g: gSum / count,
    b: bSum / count,
  });
}
