import type { Language } from './translations';
import { localizePath } from './i18nRoutes';
import { pickPersonalColorCopy } from '../data/personalColor';
import type { PersonalColorResult } from './personalColorEngine';

const WIDTH = 1080;
const HEIGHT = 1920;
const FONT_SANS =
  'system-ui, -apple-system, "Segoe UI", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
const FONT_MONO =
  'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';

function fontSans(weight: number | string, size: number): string {
  return `${weight} ${size}px ${FONT_SANS}`;
}

function fontMono(weight: number | string, size: number): string {
  return `${weight} ${size}px ${FONT_MONO}`;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function truncateLine(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let trimmed = text;
  while (trimmed.length > 1 && ctx.measureText(`${trimmed}…`).width > maxWidth) {
    trimmed = trimmed.slice(0, -1);
  }
  return `${trimmed}…`;
}

async function loadImageFromUrl(
  url: string | null | undefined
): Promise<HTMLImageElement | null> {
  if (!url) return null;
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

function drawStudioSilhouetteInOval(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  hairColor: string
) {
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.clip();

  ctx.fillStyle = '#F5F1EB';
  ctx.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);

  // Shoulders
  ctx.fillStyle = '#E5D7CA';
  ctx.beginPath();
  ctx.ellipse(cx, cy + ry * 0.92, rx * 0.78, ry * 0.42, 0, Math.PI, 0);
  ctx.fill();

  // Neck
  ctx.fillStyle = '#E9D6C6';
  drawRoundedRect(ctx, cx - 28, cy + 48, 56, 70, 18);
  ctx.fill();

  // Back hair
  ctx.fillStyle = hairColor;
  ctx.beginPath();
  ctx.ellipse(cx, cy - 10, rx * 0.54, ry * 0.56, 0, 0, Math.PI * 2);
  ctx.fill();

  // Face oval
  ctx.fillStyle = '#F2E2D4';
  ctx.beginPath();
  ctx.ellipse(cx, cy - 8, rx * 0.39, ry * 0.43, 0, 0, Math.PI * 2);
  ctx.fill();

  // Hair top fringe
  ctx.fillStyle = hairColor;
  ctx.beginPath();
  ctx.ellipse(cx, cy - ry * 0.38, rx * 0.42, ry * 0.22, 0, Math.PI, 0);
  ctx.fill();

  // Minimal brow & lip cues
  ctx.strokeStyle = '#786A63';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 32, cy - 14);
  ctx.quadraticCurveTo(cx - 22, cy - 20, cx - 12, cy - 14);
  ctx.moveTo(cx + 12, cy - 14);
  ctx.quadraticCurveTo(cx + 22, cy - 20, cx + 32, cy - 14);
  ctx.stroke();

  ctx.strokeStyle = '#C58B82';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx - 12, cy + 28);
  ctx.quadraticCurveTo(cx, cy + 35, cx + 12, cy + 28);
  ctx.stroke();

  ctx.restore();
}

function drawCoverImageInOval(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  cx: number,
  cy: number,
  rx: number,
  ry: number
) {
  const boxW = rx * 2;
  const boxH = ry * 2;
  const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
  const boxRatio = boxW / boxH;

  let drawW = boxW;
  let drawH = boxH;
  if (imgRatio > boxRatio) {
    drawH = boxH;
    drawW = boxH * imgRatio;
  } else {
    drawW = boxW;
    drawH = boxW / imgRatio;
  }

  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(img, cx - drawW / 2, cy - drawH / 2, drawW, drawH);
  ctx.restore();
}

function getFourCutCopy(lang: Language) {
  if (lang === 'ko') {
    return {
      masthead: 'K-PULSE · 서울 퍼스널 컬러 인생네컷',
      extraColorsLabel: '함께 쓰면 좋은 서브 컬러 4',
      lipLabel: '베스트 립',
      stamp: 'SEOUL 4-CUT STUDIO · 2026',
    };
  }
  if (lang === 'es') {
    return {
      masthead: 'K-PULSE · CABINA 4 FOTOS SEÚL',
      extraColorsLabel: '4 TONOS COMPLEMENTARIOS',
      lipLabel: 'LABIAL IDEAL',
      stamp: 'SEOUL 4-CUT STUDIO · 2026',
    };
  }
  if (lang === 'pt') {
    return {
      masthead: 'K-PULSE · CABINE 4 FOTOS SEUL',
      extraColorsLabel: '4 TONS COMPLEMENTARES',
      lipLabel: 'BATOM IDEAL',
      stamp: 'SEOUL 4-CUT STUDIO · 2026',
    };
  }
  return {
    masthead: 'K-PULSE · SEOUL 4-CUT DRAPING STUDIO',
    extraColorsLabel: 'COMPLEMENTARY 4 SHADES',
    lipLabel: 'BEST LIP',
    stamp: 'SEOUL 4-CUT STUDIO · 2026',
  };
}

export async function generatePersonalColorFourCutBlob(
  result: PersonalColorResult,
  lang: Language = 'en',
  photoUrl?: string | null
): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context not available');
  }

  const season = result.primary;
  const copy = getFourCutCopy(lang);
  const userImg = await loadImageFromUrl(photoUrl);

  const hairColor =
    season.baseSeason === 'winter'
      ? '#181A20'
      : season.baseSeason === 'autumn'
      ? '#4B3224'
      : season.baseSeason === 'summer'
      ? '#5E5553'
      : '#8E6849';

  // Outer Studio Matte Frame
  ctx.fillStyle = '#F7F5F1';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(ctx, 28, 28, WIDTH - 56, HEIGHT - 56, 30);
  ctx.fill();
  ctx.strokeStyle = '#DDD7CC';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Top Strip Header
  ctx.fillStyle = season.accentHex;
  ctx.beginPath();
  ctx.arc(82, 86, 8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#14151A';
  ctx.font = fontMono(700, 20);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(copy.masthead, 104, 87);

  ctx.fillStyle = '#57534E';
  ctx.font = fontMono(600, 20);
  ctx.textAlign = 'right';
  ctx.fillText(`${season.koreanLabel} · ${result.serialCode}`, WIDTH - 64, 87);

  // 2x2 Four-Cut Grid
  const gridX = 56;
  const gridY = 136;
  const gap = 24;
  const cutW = (WIDTH - gridX * 2 - gap) / 2; // 472
  const cutH = 602;

  season.bestColors.slice(0, 4).forEach((swatch, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const cx = gridX + col * (cutW + gap);
    const cy = gridY + row * (cutH + gap);

    // Full Draping Cut Background
    ctx.fillStyle = swatch.hex;
    drawRoundedRect(ctx, cx, cy, cutW, cutH, 24);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20, 21, 26, 0.12)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Portrait Window inside Drape
    const ovalX = cx + cutW / 2;
    const ovalY = cy + 244;
    const ovalRx = 164;
    const ovalRy = 196;

    if (userImg) {
      drawCoverImageInOval(ctx, userImg, ovalX, ovalY, ovalRx, ovalRy);
    } else {
      drawStudioSilhouetteInOval(ctx, ovalX, ovalY, ovalRx, ovalRy, hairColor);
    }

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(ovalX, ovalY, ovalRx, ovalRy, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Cut Label Strip at Bottom
    const labelX = cx + 18;
    const labelY = cy + cutH - 96;
    const labelW = cutW - 36;
    const labelH = 78;

    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    drawRoundedRect(ctx, labelX, labelY, labelW, labelH, 16);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20, 21, 26, 0.08)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Index badge
    ctx.fillStyle = '#14151A';
    drawRoundedRect(ctx, labelX + 14, labelY + 21, 44, 36, 10);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = fontMono(700, 17);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`0${idx + 1}`, labelX + 36, labelY + 40);

    // Swatch name + HEX
    const swName = pickPersonalColorCopy(swatch.name, lang);
    ctx.fillStyle = '#14151A';
    ctx.font = fontSans(700, 21);
    ctx.textAlign = 'left';
    ctx.fillText(
      truncateLine(ctx, swName, labelW - 186),
      labelX + 72,
      labelY + 40
    );

    ctx.fillStyle = '#57534E';
    ctx.font = fontMono(700, 18);
    ctx.textAlign = 'right';
    ctx.fillText(swatch.hex.toUpperCase(), labelX + labelW - 18, labelY + 40);
  });

  // Bottom Photobooth Caption Card
  const footY = 1390;
  const footH = 472;
  ctx.fillStyle = '#FAF8F5';
  drawRoundedRect(ctx, 56, footY, WIDTH - 112, footH, 26);
  ctx.fill();
  ctx.strokeStyle = '#E2DBD0';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Season Title & Tagline
  const seasonName = pickPersonalColorCopy(season.name, lang);
  let titleSize = 48;
  ctx.font = fontSans(800, titleSize);
  while (ctx.measureText(seasonName).width > 540 && titleSize > 34) {
    titleSize -= 2;
    ctx.font = fontSans(800, titleSize);
  }
  ctx.fillStyle = '#14151A';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(seasonName, 92, footY + 34);

  ctx.fillStyle = '#57534E';
  ctx.font = fontMono(700, 21);
  ctx.fillText(`${season.koreanLabel} · ${result.matchConfidence}%`, 92, footY + 94);

  // Best Lip chip
  ctx.fillStyle = season.makeup.lip.hex;
  ctx.beginPath();
  ctx.arc(112, footY + 170, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(20, 21, 26, 0.14)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#78716C';
  ctx.font = fontMono(700, 15);
  ctx.fillText(copy.lipLabel, 148, footY + 146);

  ctx.fillStyle = '#14151A';
  ctx.font = fontSans(700, 22);
  ctx.fillText(
    truncateLine(ctx, pickPersonalColorCopy(season.makeup.lip.shade, lang), 410),
    148,
    footY + 172
  );

  // Complementary 4 Swatches (5..8)
  ctx.fillStyle = '#78716C';
  ctx.font = fontMono(700, 15);
  ctx.textAlign = 'left';
  ctx.fillText(copy.extraColorsLabel, 610, footY + 40);

  season.bestColors.slice(4, 8).forEach((sw, i) => {
    const sx = 610 + (i % 2) * 188;
    const sy = footY + 72 + Math.floor(i / 2) * 84;
    ctx.fillStyle = '#FFFFFF';
    drawRoundedRect(ctx, sx, sy, 174, 70, 14);
    ctx.fill();
    ctx.strokeStyle = '#E2DBD0';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = sw.hex;
    drawRoundedRect(ctx, sx + 10, sy + 11, 48, 48, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20, 21, 26, 0.1)';
    ctx.stroke();

    ctx.fillStyle = '#14151A';
    ctx.font = fontSans(700, 14);
    ctx.fillText(
      truncateLine(ctx, pickPersonalColorCopy(sw.name, lang), 96),
      sx + 68,
      sy + 17
    );
    ctx.fillStyle = '#78716C';
    ctx.font = fontMono(600, 13);
    ctx.fillText(sw.hex.toUpperCase(), sx + 68, sy + 41);
  });

  // Footer Stamp & URL
  ctx.strokeStyle = '#E5DFD5';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(92, footY + 332);
  ctx.lineTo(WIDTH - 92, footY + 332);
  ctx.stroke();

  ctx.fillStyle = '#78716C';
  ctx.font = fontMono(700, 19);
  ctx.textAlign = 'left';
  ctx.fillText(copy.stamp, 92, footY + 374);

  const siteUrl = `kpulsequiz.com${localizePath('/personal-color', lang)}`;
  ctx.fillStyle = '#14151A';
  ctx.font = fontMono(700, 22);
  ctx.textAlign = 'right';
  ctx.fillText(siteUrl, WIDTH - 92, footY + 372);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Failed to create 4-cut photo strip blob'));
    }, 'image/png');
  });
}

export async function downloadPersonalColorFourCut(
  result: PersonalColorResult,
  lang: Language = 'en',
  photoUrl?: string | null
): Promise<void> {
  const blob = await generatePersonalColorFourCutBlob(result, lang, photoUrl);
  const fileName = `kpulse-4cut-${result.primary.id}.png`;
  const seasonName = pickPersonalColorCopy(result.primary.name, lang);

  if (typeof navigator !== 'undefined' && 'canShare' in navigator) {
    try {
      const file = new File([blob], fileName, { type: 'image/png' });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `${seasonName} 4-Cut — K-Pulse`,
          text:
            lang === 'ko'
              ? `내 퍼스널 컬러 인생네컷 (${seasonName})! https://kpulsequiz.com/ko/personal-color`
              : lang === 'es'
              ? `Mi cabina de 4 fotos de colorimetría coreana (${seasonName}). https://kpulsequiz.com/es/personal-color`
              : lang === 'pt'
              ? `Minha cabine 4 fotos de coloração coreana (${seasonName}). https://kpulsequiz.com/pt/personal-color`
              : `My Seoul 4-Cut Personal Color strip (${seasonName}). https://kpulsequiz.com/personal-color`,
        });
        return;
      }
    } catch (err: unknown) {
      if ((err as Error)?.name === 'AbortError') return;
    }
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
