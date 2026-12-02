import type { Language } from './translations';
import { localizePath } from './i18nRoutes';
import {
  pickPersonalColorCopy,
  type PersonalColorSeason,
} from '../data/personalColor';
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

function getRelativeLuminance(hex: string): number {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const toLin = (c: number) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  return 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
}

function pickContrastInk(bgHex: string): string {
  return getRelativeLuminance(bgHex) > 0.42 ? '#14151A' : '#FFFFFF';
}

function pickReadableAccentInk(hex: string): string {
  return getRelativeLuminance(hex) > 0.34 ? '#14151A' : hex;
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

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 2
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
      if (lines.length === maxLines) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  if (lines.length > 0 && ctx.measureText(lines[lines.length - 1]).width > maxWidth) {
    let last = lines[lines.length - 1];
    while (last.length > 1 && ctx.measureText(`${last}…`).width > maxWidth) {
      last = last.slice(0, -1);
    }
    lines[lines.length - 1] = `${last}…`;
  }
  return lines;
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

function drawBarcode(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  seedText: string,
  color = '#14151A'
) {
  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i++) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  let cursor = x;
  const endX = x + width;
  let step = 0;

  ctx.fillStyle = color;
  while (cursor < endX - 6) {
    hash = Math.imul(hash ^ (step + 17), 16777619);
    const barW = (Math.abs(hash) % 3) * 2 + 2;
    const gapW = (Math.abs(hash >> 4) % 3) * 2 + 3;
    if (cursor + barW <= endX) {
      ctx.fillRect(cursor, y, barW, height);
    }
    cursor += barW + gapW;
    step++;
  }
}

function getCardCopy(lang: Language) {
  if (lang === 'ko') {
    return {
      header: 'K-PULSE · SEOUL 12-SEASON COLOR ID',
      confidence: '진단 일치도',
      best8: '베스트 시그니처 컬러 8',
      avoid4: '피해야 할 워스트 컬러 4',
      axesTitle: '4대 색채 정밀 밸런스',
      axes: [
        { left: '쿨 (COOL)', right: '웜 (WARM)' },
        { left: '딥 (DEEP)', right: '라이트 (LIGHT)' },
        { left: '뮤트 (SOFT)', right: '클리어 (CLEAR)' },
        { left: '저대비 (LOW)', right: '고대비 (HIGH)' },
      ],
      rxTitle: 'K-뷰티 메이크업 & 서울 스타일링 처방',
      lipLabel: '베스트 립 컬러',
      blushLabel: '베스트 치크',
      metalLabel: '주얼리 & 헤어 톤',
      refLabel: 'K-Pop 스타일 레퍼런스',
      cta: '나의 12계절 퍼스널 컬러 진단하기',
      warmTag: '웜 언더톤',
      coolTag: '쿨 언더톤',
      baseNames: {
        spring: '봄 (SPRING)',
        summer: '여름 (SUMMER)',
        autumn: '가을 (AUTUMN)',
        winter: '겨울 (WINTER)',
      },
    };
  }
  if (lang === 'es') {
    return {
      header: 'K-PULSE · ESTUDIO COLORIMETRÍA SEÚL',
      confidence: 'PRECISIÓN',
      best8: '8 COLORES ESTRELLA',
      avoid4: '4 TONOS A EVITAR',
      axesTitle: 'PERFIL COREANO EN 4 EJES',
      axes: [
        { left: 'FRÍO', right: 'CÁLIDO' },
        { left: 'PROFUNDO', right: 'CLARO' },
        { left: 'SUAVE', right: 'PURO' },
        { left: 'BAJO CONTR.', right: 'ALTO CONTR.' },
      ],
      rxTitle: 'GUÍA K-BEAUTY Y ESTILISMO SEÚL',
      lipLabel: 'LABIAL IDEAL',
      blushLabel: 'RUBOR IDEAL',
      metalLabel: 'METAL Y CABELLO',
      refLabel: 'REFERENCIA DE ESTILO K-POP',
      cta: 'Descubre tu colorimetría coreana',
      warmTag: 'SUBTONO CÁLIDO',
      coolTag: 'SUBTONO FRÍO',
      baseNames: {
        spring: 'PRIMAVERA',
        summer: 'VERANO',
        autumn: 'OTOÑO',
        winter: 'INVIERNO',
      },
    };
  }
  if (lang === 'pt') {
    return {
      header: 'K-PULSE · ESTÚDIO COLORAÇÃO SEUL',
      confidence: 'PRECISÃO',
      best8: '8 CORES PRINCIPAIS',
      avoid4: '4 TONS PARA EVITAR',
      axesTitle: 'PERFIL COREANO EM 4 EIXOS',
      axes: [
        { left: 'FRIO', right: 'QUENTE' },
        { left: 'ESCURO', right: 'CLARO' },
        { left: 'SUAVE', right: 'PURO' },
        { left: 'BAIXO CONTR.', right: 'ALTO CONTR.' },
      ],
      rxTitle: 'PRESCRIÇÃO K-BEAUTY E ESTILO SEUL',
      lipLabel: 'BATOM IDEAL',
      blushLabel: 'BLUSH IDEAL',
      metalLabel: 'METAL E CABELO',
      refLabel: 'REFERÊNCIA DE ESTILO K-POP',
      cta: 'Descubra sua coloração coreana',
      warmTag: 'SUBTOM QUENTE',
      coolTag: 'SUBTOM FRIO',
      baseNames: {
        spring: 'PRIMAVERA',
        summer: 'VERÃO',
        autumn: 'OUTONO',
        winter: 'INVERNO',
      },
    };
  }
  return {
    header: 'K-PULSE · SEOUL 12-SEASON COLOR ID',
    confidence: 'MATCH',
    best8: 'BEST 8 SIGNATURE SWATCHES',
    avoid4: '4 SHADES TO AVOID',
    axesTitle: '4-AXIS KOREAN COLOR PROFILE',
    axes: [
      { left: 'COOL', right: 'WARM' },
      { left: 'DEEP', right: 'LIGHT' },
      { left: 'MUTED', right: 'CLEAR' },
      { left: 'LOW CONTR.', right: 'HIGH CONTR.' },
    ],
    rxTitle: 'K-BEAUTY & SEOUL STYLING PRESCRIPTION',
    lipLabel: 'BEST LIP SHADE',
    blushLabel: 'BEST BLUSH',
    metalLabel: 'METALS & HAIR TONE',
    refLabel: 'K-POP STYLE INSPIRATION',
    cta: 'Find your 12-season color palette',
    warmTag: 'WARM UNDERTONE',
    coolTag: 'COOL UNDERTONE',
    baseNames: {
      spring: 'SPRING',
      summer: 'SUMMER',
      autumn: 'AUTUMN',
      winter: 'WINTER',
    },
  };
}

function drawSeasonSpecimenCard(
  ctx: CanvasRenderingContext2D,
  season: PersonalColorSeason,
  result: PersonalColorResult,
  lang: Language,
  copy: ReturnType<typeof getCardCopy>
) {
  const cardX = 80;
  const cardY = 176;
  const cardW = WIDTH - 160;
  const cardH = 314;
  const bandH = 64;

  ctx.save();
  ctx.shadowColor = 'rgba(20, 21, 26, 0.08)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 28);
  ctx.fill();
  ctx.restore();

  // Top pigment band clipped to rounded card
  ctx.save();
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 28);
  ctx.clip();
  ctx.fillStyle = season.accentHex;
  ctx.fillRect(cardX, cardY, cardW, bandH);
  ctx.restore();

  ctx.strokeStyle = '#DDD7CC';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 28);
  ctx.stroke();

  const bandInk = pickContrastInk(season.accentHex);
  const undertoneTag =
    season.undertone === 'warm' ? copy.warmTag : copy.coolTag;
  const baseTag = copy.baseNames[season.baseSeason];

  ctx.fillStyle = bandInk;
  ctx.font = fontMono(700, 19);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${undertoneTag} · ${baseTag}`, cardX + 36, cardY + bandH / 2);

  ctx.textAlign = 'right';
  ctx.fillText(
    `${result.matchConfidence}% ${copy.confidence}`,
    cardX + cardW - 36,
    cardY + bandH / 2
  );

  // Season Title
  const seasonName = pickPersonalColorCopy(season.name, lang);
  let titleSize = 56;
  ctx.font = fontSans(800, titleSize);
  while (ctx.measureText(seasonName).width > cardW - 88 && titleSize > 38) {
    titleSize -= 2;
    ctx.font = fontSans(800, titleSize);
  }
  ctx.fillStyle = '#14151A';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(seasonName, cardX + 40, cardY + 92);

  // Subtitle pill (Korean label + Short code)
  const subPillText =
    lang === 'ko'
      ? `${season.name.en.toUpperCase()} · ${season.shortCode}`
      : `${season.koreanLabel} · CODE ${season.shortCode}`;
  ctx.font = fontMono(700, 20);
  const pillW = Math.min(cardW - 88, ctx.measureText(subPillText).width + 34);
  ctx.fillStyle = season.surfaceTintHex;
  drawRoundedRect(ctx, cardX + 40, cardY + 168, pillW, 40, 10);
  ctx.fill();
  ctx.strokeStyle = '#E5DFD5';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#14151A';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(subPillText, cardX + 57, cardY + 189);

  // Tagline
  const tagline = pickPersonalColorCopy(season.tagline, lang);
  ctx.fillStyle = '#57534E';
  ctx.font = fontSans(500, 25);
  ctx.textBaseline = 'top';
  const lines = wrapText(ctx, tagline, cardW - 84, 2);
  lines.forEach((line, idx) => {
    ctx.fillText(line, cardX + 40, cardY + 226 + idx * 34);
  });
}

export async function generatePersonalColorCardBlob(
  result: PersonalColorResult,
  lang: Language = 'en'
): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context not available');
  }

  const season = result.primary;
  const copy = getCardCopy(lang);
  const accentInk = pickReadableAccentInk(season.accentHex);

  // 1. Seoul Atelier Warm Paper Backdrop
  ctx.fillStyle = '#F7F5F1';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  ctx.strokeStyle = '#DDD7CC';
  ctx.lineWidth = 2.5;
  drawRoundedRect(ctx, 36, 36, WIDTH - 72, HEIGHT - 72, 32);
  ctx.stroke();

  ctx.strokeStyle = '#EBE6DD';
  ctx.lineWidth = 1.5;
  drawRoundedRect(ctx, 50, 50, WIDTH - 100, HEIGHT - 100, 24);
  ctx.stroke();

  // Top Header Strip
  ctx.fillStyle = season.accentHex;
  ctx.beginPath();
  ctx.arc(96, 108, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(20, 21, 26, 0.16)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#14151A';
  ctx.font = fontMono(700, 21);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(copy.header, 118, 109);

  ctx.fillStyle = '#57534E';
  ctx.font = fontMono(600, 21);
  ctx.textAlign = 'right';
  ctx.fillText(result.serialCode, WIDTH - 84, 109);

  ctx.strokeStyle = '#E5DFD5';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(80, 146);
  ctx.lineTo(WIDTH - 80, 146);
  ctx.stroke();

  // 2. Season Title Specimen Card
  drawSeasonSpecimenCard(ctx, season, result, lang, copy);

  // 3. Best 8 Signature Swatches (4x2 grid)
  const bestLabelY = 516;
  ctx.fillStyle = '#57534E';
  ctx.font = fontMono(700, 19);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(copy.best8, 84, bestLabelY);

  const gridX = 80;
  const gridY = 550;
  const gridGap = 18;
  const tileW = (WIDTH - 160 - gridGap * 3) / 4;
  const tileH = 194;

  season.bestColors.slice(0, 8).forEach((swatch, idx) => {
    const col = idx % 4;
    const row = Math.floor(idx / 4);
    const tx = gridX + col * (tileW + gridGap);
    const ty = gridY + row * (tileH + gridGap);

    ctx.fillStyle = '#FFFFFF';
    drawRoundedRect(ctx, tx, ty, tileW, tileH, 18);
    ctx.fill();
    ctx.strokeStyle = '#E3DDD2';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Swatch pigment chip
    const chipX = tx + 10;
    const chipY = ty + 10;
    const chipW = tileW - 20;
    const chipH = 104;
    ctx.fillStyle = swatch.hex;
    drawRoundedRect(ctx, chipX, chipY, chipW, chipH, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20, 21, 26, 0.1)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Name + Hex
    const swName = pickPersonalColorCopy(swatch.name, lang);
    ctx.fillStyle = '#14151A';
    ctx.font = fontSans(700, 19);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(
      truncateLine(ctx, swName, tileW - 22),
      tx + tileW / 2,
      ty + 126
    );

    ctx.fillStyle = '#78716C';
    ctx.font = fontMono(600, 17);
    ctx.fillText(swatch.hex.toUpperCase(), tx + tileW / 2, ty + 156);
  });

  // 4. Avoid 4 Shades Strip
  const avoidLabelY = 982;
  ctx.fillStyle = '#57534E';
  ctx.font = fontMono(700, 19);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(copy.avoid4, 84, avoidLabelY);

  const avoidY = 1016;
  const avoidH = 92;
  season.avoidColors.slice(0, 4).forEach((swatch, idx) => {
    const ax = gridX + idx * (tileW + gridGap);
    ctx.fillStyle = '#FFFFFF';
    drawRoundedRect(ctx, ax, avoidY, tileW, avoidH, 16);
    ctx.fill();
    ctx.strokeStyle = '#E3DDD2';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Small muted swatch block with subtle diagonal slash
    const sx = ax + 14;
    const sy = avoidY + 22;
    const ss = 48;
    ctx.fillStyle = swatch.hex;
    drawRoundedRect(ctx, sx, sy, ss, ss, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20, 21, 26, 0.14)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.strokeStyle =
      getRelativeLuminance(swatch.hex) > 0.5
        ? 'rgba(20, 21, 26, 0.45)'
        : 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sx + 8, sy + ss - 8);
    ctx.lineTo(sx + ss - 8, sy + 8);
    ctx.stroke();

    const aName = pickPersonalColorCopy(swatch.name, lang);
    ctx.fillStyle = '#44403C';
    ctx.font = fontSans(700, 16);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(truncateLine(ctx, aName, tileW - 78), sx + 60, avoidY + 25);

    ctx.fillStyle = '#78716C';
    ctx.font = fontMono(600, 14);
    ctx.fillText(swatch.hex.toUpperCase(), sx + 60, avoidY + 51);
  });

  // 5. 4-Axis Balance Bars Card
  const axesY = 1134;
  const axesH = 258;
  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(ctx, 80, axesY, WIDTH - 160, axesH, 24);
  ctx.fill();
  ctx.strokeStyle = '#DDD7CC';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#57534E';
  ctx.font = fontMono(700, 19);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(copy.axesTitle, 114, axesY + 24);

  const meterVals = [
    result.meters.warmPct,
    result.meters.lightPct,
    result.meters.clearPct,
    result.meters.contrastPct,
  ];

  copy.axes.forEach((axis, idx) => {
    const rowY = axesY + 76 + idx * 44;
    const pct = meterVals[idx];

    ctx.fillStyle = '#57534E';
    ctx.font = fontMono(600, 16);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(axis.left, 114, rowY);

    const trackX = 286;
    const trackW = 412;
    const trackH = 10;
    ctx.fillStyle = '#ECE8E0';
    drawRoundedRect(ctx, trackX, rowY - trackH / 2, trackW, trackH, 5);
    ctx.fill();

    // Center neutral notch
    ctx.fillStyle = '#CFC8BC';
    ctx.fillRect(trackX + trackW / 2 - 1, rowY - 9, 2, 18);

    // Active position marker
    const dotX = trackX + (pct / 100) * trackW;
    ctx.fillStyle = season.accentHex;
    ctx.beginPath();
    ctx.arc(dotX, rowY, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#14151A';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#57534E';
    ctx.font = fontMono(600, 16);
    ctx.textAlign = 'left';
    ctx.fillText(axis.right, 720, rowY);

    ctx.fillStyle = '#14151A';
    ctx.font = fontMono(700, 17);
    ctx.textAlign = 'right';
    ctx.fillText(`${pct}%`, WIDTH - 114, rowY);
  });

  // 6. K-Beauty & Styling Summary Box
  const rxY = 1418;
  const rxH = 262;
  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(ctx, 80, rxY, WIDTH - 160, rxH, 24);
  ctx.fill();
  ctx.strokeStyle = '#DDD7CC';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#57534E';
  ctx.font = fontMono(700, 19);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(copy.rxTitle, 114, rxY + 24);

  // Subtle cross divider
  ctx.strokeStyle = '#F0ECE4';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(114, rxY + 156);
  ctx.lineTo(WIDTH - 114, rxY + 156);
  ctx.moveTo(WIDTH / 2, rxY + 62);
  ctx.lineTo(WIDTH / 2, rxY + rxH - 22);
  ctx.stroke();

  const colLeftX = 114;
  const colRightX = WIDTH / 2 + 26;
  const colMaxW = WIDTH / 2 - 150;

  // Lip cell
  ctx.fillStyle = season.makeup.lip.hex;
  ctx.beginPath();
  ctx.arc(colLeftX + 18, rxY + 98, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(20, 21, 26, 0.14)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#78716C';
  ctx.font = fontMono(700, 15);
  ctx.fillText(copy.lipLabel, colLeftX + 50, rxY + 72);
  ctx.fillStyle = '#14151A';
  ctx.font = fontSans(700, 21);
  const lipLines = wrapText(
    ctx,
    pickPersonalColorCopy(season.makeup.lip.shade, lang),
    colMaxW - 46,
    2
  );
  lipLines.forEach((l, i) => ctx.fillText(l, colLeftX + 50, rxY + 95 + i * 26));

  // Blush cell
  ctx.fillStyle = season.makeup.blush.hex;
  ctx.beginPath();
  ctx.arc(colRightX + 18, rxY + 98, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(20, 21, 26, 0.14)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#78716C';
  ctx.font = fontMono(700, 15);
  ctx.fillText(copy.blushLabel, colRightX + 50, rxY + 72);
  ctx.fillStyle = '#14151A';
  ctx.font = fontSans(700, 21);
  const blushLines = wrapText(
    ctx,
    pickPersonalColorCopy(season.makeup.blush.shade, lang),
    colMaxW - 46,
    2
  );
  blushLines.forEach((l, i) =>
    ctx.fillText(l, colRightX + 50, rxY + 95 + i * 26)
  );

  // Bottom Left: Metal & Hair
  ctx.fillStyle = '#78716C';
  ctx.font = fontMono(700, 15);
  ctx.fillText(copy.metalLabel, colLeftX, rxY + 172);
  ctx.fillStyle = '#44403C';
  ctx.font = fontSans(600, 19);
  const metalText = pickPersonalColorCopy(season.styling.metals, lang);
  const metalLines = wrapText(ctx, metalText, colMaxW, 2);
  metalLines.forEach((l, i) => ctx.fillText(l, colLeftX, rxY + 196 + i * 25));

  // Bottom Right: K-Pop Style References
  ctx.fillStyle = '#78716C';
  ctx.font = fontMono(700, 15);
  ctx.fillText(copy.refLabel, colRightX, rxY + 172);
  ctx.fillStyle = '#14151A';
  ctx.font = fontSans(700, 20);
  const refNames = season.idolReferences
    .map((r) => `${r.name} (${r.group})`)
    .join(' · ');
  const refLines = wrapText(ctx, refNames, colMaxW, 2);
  refLines.forEach((l, i) => ctx.fillText(l, colRightX, rxY + 196 + i * 26));

  // 7. Bottom Deterministic Barcode & URL Footer
  drawBarcode(
    ctx,
    84,
    1716,
    380,
    68,
    `${result.serialCode}-${season.id}`,
    '#14151A'
  );

  ctx.fillStyle = '#78716C';
  ctx.font = fontMono(700, 20);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(result.serialCode, 84, 1798);

  const siteUrlLabel = `kpulsequiz.com${localizePath('/personal-color', lang)}`;
  ctx.fillStyle = '#14151A';
  ctx.font = fontSans(700, 25);
  ctx.textAlign = 'right';
  ctx.fillText(copy.cta, WIDTH - 84, 1724);

  ctx.fillStyle = accentInk;
  ctx.font = fontMono(700, 23);
  ctx.fillText(siteUrlLabel, WIDTH - 84, 1766);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Failed to create personal color card blob'));
    }, 'image/png');
  });
}

export async function downloadPersonalColorCard(
  result: PersonalColorResult,
  lang: Language = 'en'
): Promise<void> {
  const blob = await generatePersonalColorCardBlob(result, lang);
  const fileName = `kpulse-personal-color-${result.primary.id}.png`;
  const seasonName = pickPersonalColorCopy(result.primary.name, lang);

  if (typeof navigator !== 'undefined' && 'canShare' in navigator) {
    try {
      const file = new File([blob], fileName, { type: 'image/png' });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `${seasonName} (${result.primary.koreanLabel}) — K-Pulse`,
          text:
            lang === 'ko'
              ? `나의 한국 퍼스널 컬러는 ${seasonName}! https://kpulsequiz.com/ko/personal-color`
              : lang === 'es'
              ? `Mi colorimetría coreana es ${seasonName} (${result.primary.koreanLabel}). https://kpulsequiz.com/es/personal-color`
              : lang === 'pt'
              ? `Minha coloração pessoal coreana é ${seasonName} (${result.primary.koreanLabel}). https://kpulsequiz.com/pt/personal-color`
              : `My Korean 12-Season Personal Color is ${seasonName} (${result.primary.koreanLabel}). https://kpulsequiz.com/personal-color`,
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
