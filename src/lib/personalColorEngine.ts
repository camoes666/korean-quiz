import {
  PERSONAL_COLOR_QUESTIONS,
  PERSONAL_COLOR_SEASONS,
  getPersonalColorById,
  type LocalizedCopy,
  type PersonalColorAxes,
  type PersonalColorId,
  type PersonalColorSeason,
} from '../data/personalColor';

export interface PersonalColorMeters {
  warmPct: number;
  lightPct: number;
  clearPct: number;
  contrastPct: number;
}

export interface PersonalColorResult {
  primary: PersonalColorSeason;
  secondary: PersonalColorSeason;
  sisterSeason: PersonalColorSeason;
  matchConfidence: number;
  scores: PersonalColorAxes;
  meters: PersonalColorMeters;
  serialCode: string;
  answers: number[];
}

export type PersonalColorQueryState =
  | { mode: 'none' }
  | { mode: 'season-spotlight'; seasonId: PersonalColorId }
  | {
      mode: 'shared-result';
      answers: number[];
      seasonId?: PersonalColorId;
    };

const AXIS_KEYS: (keyof PersonalColorAxes)[] = [
  'temperature',
  'value',
  'chroma',
  'contrast',
];

const AXIS_DISTANCE_WEIGHTS: PersonalColorAxes = {
  temperature: 1.45,
  value: 1.15,
  chroma: 1.15,
  contrast: 0.95,
};

const AXIS_BOUNDS: Record<keyof PersonalColorAxes, { min: number; max: number }> =
  (() => {
    const bounds = {
      temperature: { min: 0, max: 0 },
      value: { min: 0, max: 0 },
      chroma: { min: 0, max: 0 },
      contrast: { min: 0, max: 0 },
    };

    for (const q of PERSONAL_COLOR_QUESTIONS) {
      for (const axis of AXIS_KEYS) {
        const vals = q.options.map((opt) => opt.weights[axis]);
        bounds[axis].min += Math.min(...vals);
        bounds[axis].max += Math.max(...vals);
      }
    }

    return bounds;
  })();

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function normalizeAxis(raw: number, axis: keyof PersonalColorAxes): number {
  const { min, max } = AXIS_BOUNDS[axis];
  const span = max - min;
  if (span <= 0) return 0;
  const scaled = ((raw - min) / span) * 200 - 100;
  return Math.round(clamp(scaled, -100, 100));
}

function computeDistance(a: PersonalColorAxes, b: PersonalColorAxes): number {
  let sum = 0;
  for (const axis of AXIS_KEYS) {
    const diff = a[axis] - b[axis];
    sum += AXIS_DISTANCE_WEIGHTS[axis] * diff * diff;
  }
  return Math.sqrt(sum);
}

function scoresToMeters(scores: PersonalColorAxes): PersonalColorMeters {
  return {
    warmPct: Math.round(clamp((scores.temperature + 100) / 2, 0, 100)),
    lightPct: Math.round(clamp((scores.value + 100) / 2, 0, 100)),
    clearPct: Math.round(clamp((scores.chroma + 100) / 2, 0, 100)),
    contrastPct: Math.round(clamp((scores.contrast + 100) / 2, 0, 100)),
  };
}

function buildSerialCode(shortCode: string, seedText: string): string {
  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i++) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const num = (hash >>> 0) % 10000;
  return `PC-${shortCode}-${String(num).padStart(4, '0')}`;
}

function sanitizeAnswers(rawAnswers: number[]): number[] {
  return PERSONAL_COLOR_QUESTIONS.map((_, idx) => {
    const val = rawAnswers[idx];
    if (typeof val !== 'number' || !Number.isFinite(val)) return 0;
    return clamp(Math.round(val), 0, 3);
  });
}

function rankSeasons(scores: PersonalColorAxes): Array<{
  season: PersonalColorSeason;
  distance: number;
}> {
  return [...PERSONAL_COLOR_SEASONS]
    .map((season) => ({
      season,
      distance: computeDistance(scores, season.axisTargets),
    }))
    .sort((a, b) => {
      if (a.distance !== b.distance) return a.distance - b.distance;
      return a.season.id.localeCompare(b.season.id);
    });
}

/**
 * Maps normalized 4-axis coordinates (-100..+100) directly into a full 12-season PersonalColorResult.
 * Shared by the 10-step quiz, 7-round live draping duel, and 3-point pixel scanner.
 */
export function analyzePersonalColorFromAxes(
  rawScores: PersonalColorAxes,
  seed: string,
  answers: number[] = []
): PersonalColorResult {
  const scores: PersonalColorAxes = {
    temperature: Math.round(clamp(rawScores.temperature, -100, 100)),
    value: Math.round(clamp(rawScores.value, -100, 100)),
    chroma: Math.round(clamp(rawScores.chroma, -100, 100)),
    contrast: Math.round(clamp(rawScores.contrast, -100, 100)),
  };

  const ranked = rankSeasons(scores);
  const primary = ranked[0].season;
  const secondary = ranked[1]?.season || PERSONAL_COLOR_SEASONS[1];
  const sisterSeason = getPersonalColorById(primary.sisterSeasonId) || secondary;

  const d1 = ranked[0].distance;
  const d2 = ranked[1]?.distance ?? d1 + 20;
  const separation = Math.max(0, d2 - d1);
  const baseClarity = Math.max(0, 120 - d1) / 120;
  const gapBonus = Math.min(1, separation / 45);
  const matchConfidence = Math.round(
    clamp(82 + baseClarity * 10 + gapBonus * 6, 82, 98)
  );

  const meters = scoresToMeters(scores);
  const serialCode = buildSerialCode(primary.shortCode, `${primary.id}:${seed}`);

  return {
    primary,
    secondary,
    sisterSeason,
    matchConfidence,
    scores,
    meters,
    serialCode,
    answers,
  };
}

/**
 * Computes a deterministic 12-season Korean Personal Color analysis from 10 answer indices (0..3).
 */
export function analyzePersonalColor(rawAnswers: number[]): PersonalColorResult {
  const answers = sanitizeAnswers(rawAnswers);
  const rawTotals: PersonalColorAxes = {
    temperature: 0,
    value: 0,
    chroma: 0,
    contrast: 0,
  };

  PERSONAL_COLOR_QUESTIONS.forEach((question, qIdx) => {
    const opt = question.options[answers[qIdx]] || question.options[0];
    rawTotals.temperature += opt.weights.temperature;
    rawTotals.value += opt.weights.value;
    rawTotals.chroma += opt.weights.chroma;
    rawTotals.contrast += opt.weights.contrast;
  });

  const scores: PersonalColorAxes = {
    temperature: normalizeAxis(rawTotals.temperature, 'temperature'),
    value: normalizeAxis(rawTotals.value, 'value'),
    chroma: normalizeAxis(rawTotals.chroma, 'chroma'),
    contrast: normalizeAxis(rawTotals.contrast, 'contrast'),
  };

  return analyzePersonalColorFromAxes(scores, answers.join(''), answers);
}

export interface DrapingDuelOption {
  label: LocalizedCopy;
  swatches: [string, string];
  weights: PersonalColorAxes;
}

export interface DrapingDuelRound {
  id: 'metal' | 'lip' | 'white' | 'value' | 'chroma' | 'neutral' | 'accent';
  prompt: LocalizedCopy;
  hint: LocalizedCopy;
  optionA: DrapingDuelOption;
  optionB: DrapingDuelOption;
}

export const DRAPING_DUEL_ROUNDS: DrapingDuelRound[] = [
  {
    id: 'metal',
    prompt: {
      en: 'Compare gold vs silver right under your jawline. Which side brightens your skin cleanly?',
      es: 'Compara dorado frente a plateado bajo tu rostro. ¿Qué lado ilumina más tu piel?',
      pt: 'Compare dourado contra prateado abaixo do rosto. Qual lado ilumina melhor sua pele?',
      ko: '턱 아래 골드와 실버 천을 대보세요. 어느 쪽이 얼굴빛을 더 맑게 밝혀주나요?',
    },
    hint: {
      en: 'Notice where under-eye shadows soften instead of looking grey or yellow.',
      es: 'Observa en qué lado las ojeras y sombras se suavizan.',
      pt: 'Veja em qual lado as olheiras e sombras ficam mais suaves.',
      ko: '다크서클과 피부 잡티가 덜 띄고 턱선이 깔끔해 보이는 쪽을 골라주세요.',
    },
    optionA: {
      label: {
        en: '18K Yellow Gold',
        es: 'Oro Amarillo 18K',
        pt: 'Ouro Amarelo 18K',
        ko: '웜 18K 옐로우 골드',
      },
      swatches: ['#E5B84B', '#F3D37A'],
      weights: { temperature: 35, value: 0, chroma: 0, contrast: 0 },
    },
    optionB: {
      label: {
        en: 'Crisp Platinum Silver',
        es: 'Plata Platino Nítida',
        pt: 'Prata Platina Nítida',
        ko: '쿨 플래티넘 실버',
      },
      swatches: ['#D2DAE6', '#EEF2F7'],
      weights: { temperature: -35, value: 0, chroma: 0, contrast: 0 },
    },
  },
  {
    id: 'lip',
    prompt: {
      en: 'Check coral peach vs cool rose drape. Which shade gives you a healthier glow?',
      es: 'Compara durazno coral frente a rosa frío. ¿Qué lado da más frescura a tu rostro?',
      pt: 'Compare coral pêssego contra rosa frio. Qual lado traz mais viço ao rosto?',
      ko: '피치 코랄과 쿨 라즈베리 로즈를 비교해 보세요. 어느 쪽이 더 생기 있어 보이나요?',
    },
    hint: {
      en: 'Look at your natural lip and cheek tone right beside each color.',
      es: 'Fíjate en la armonía con tus labios y mejillas naturales.',
      pt: 'Observe a harmonia com seus lábios e bochechas naturais.',
      ko: '입술과 볼 주변 혈색이 자연스럽게 살아나는 쪽을 선택하세요.',
    },
    optionA: {
      label: {
        en: 'Warm Peach Coral',
        es: 'Coral Durazno Cálido',
        pt: 'Coral Pêssego Quente',
        ko: '웜 피치 코랄',
      },
      swatches: ['#F2826B', '#F9B8A3'],
      weights: { temperature: 35, value: 10, chroma: 10, contrast: 0 },
    },
    optionB: {
      label: {
        en: 'Cool Raspberry Rose',
        es: 'Rosa Frambuesa Frío',
        pt: 'Rosa Framboesa Frio',
        ko: '쿨 라즈베리 로즈',
      },
      swatches: ['#D85F92', '#F3BBD0'],
      weights: { temperature: -35, value: 10, chroma: -10, contrast: 0 },
    },
  },
  {
    id: 'white',
    prompt: {
      en: 'Warm ivory vs optic pure white. Which white feels smoother against your skin?',
      es: 'Marfil cálido frente a blanco óptico puro. ¿Cuál luce más limpio junto a tu piel?',
      pt: 'Marfim quente contra branco óptico puro. Qual fica mais limpo perto da pele?',
      ko: '따뜻한 밀크 아이보리와 순백 화이트 중 얼굴과 더 잘 어우러지는 흰색은?',
    },
    hint: {
      en: 'Optic white can look stark on soft tones; ivory can look yellow on cool tones.',
      es: 'El blanco puro puede verse duro en tonos suaves; el marfil amarillea en tonos fríos.',
      pt: 'O branco puro pesa em tons suaves; o marfim amarela em tons frios.',
      ko: '순백이 너무 차갑고 떠 보이면 아이보리, 아이보리가 누렇게 보이면 퓨어 화이트를 고르세요.',
    },
    optionA: {
      label: {
        en: 'Warm Milk Ivory',
        es: 'Marfil Leche Cálido',
        pt: 'Marfim Leite Quente',
        ko: '웜 밀크 아이보리',
      },
      swatches: ['#FAF0DA', '#EFE0C2'],
      weights: { temperature: 25, value: 25, chroma: -5, contrast: -25 },
    },
    optionB: {
      label: {
        en: 'Pure Optic White',
        es: 'Blanco Óptico Puro',
        pt: 'Branco Óptico Puro',
        ko: '옵틱 퓨어 화이트',
      },
      swatches: ['#FFFFFF', '#EEF3FA'],
      weights: { temperature: -25, value: -5, chroma: 20, contrast: 30 },
    },
  },
  {
    id: 'value',
    prompt: {
      en: 'Light sorbet pastel vs deep rich wine. Which brightness level fits your features better?',
      es: 'Pastel ligero frente a vino profundo. ¿Qué nivel de luminosidad te favorece más?',
      pt: 'Pastel leve contra vinho escuro. Qual nível de profundidade combina melhor?',
      ko: '밝은 파스텔과 깊이 있는 딥 와인·네이비 중 내 이목구비를 더 살려주는 명도는?',
    },
    hint: {
      en: 'Notice whether dark tones overpower your face or pastels look washed out.',
      es: 'Nota si los oscuros endurecen tus facciones o los claros te apagan.',
      pt: 'Observe se tons escuros pesam ou se tons claros apagam você.',
      ko: '어두운 색이 얼굴을 무겁게 누르는지, 반대로 밝은 색에서 인상이 밋밋해지는지 보세요.',
    },
    optionA: {
      label: {
        en: 'Airy Sorbet Pastel',
        es: 'Pastel Sorbete Claro',
        pt: 'Pastel Sorvete Claro',
        ko: '밝은 파스텔 셔벗',
      },
      swatches: ['#F9B8A3', '#A9CBEF'],
      weights: { temperature: 0, value: 55, chroma: 0, contrast: -35 },
    },
    optionB: {
      label: {
        en: 'Deep Jewel Wine',
        es: 'Vino Joya Profundo',
        pt: 'Vinho Joia Profundo',
        ko: '깊은 딥 와인 · 네이비',
      },
      swatches: ['#6F2426', '#162447'],
      weights: { temperature: 0, value: -55, chroma: 10, contrast: 35 },
    },
  },
  {
    id: 'chroma',
    prompt: {
      en: 'Soft muted atelier vs clear vivid pop. Which saturation feels balanced next to your eyes?',
      es: 'Tonos suaves apagados frente a colores puros vivos. ¿Qué saturación equilibra mejor tu mirada?',
      pt: 'Tons suaves foscos contra cores vivas puras. Qual saturação equilibra melhor seu rosto?',
      ko: '차분한 뮤트 톤과 쨍한 비비드 톤 중 내 눈동자·피부와 더 조화로운 채도는?',
    },
    hint: {
      en: 'Focus on whether bright colors distract from your face or muted shades look flat.',
      es: 'Nota si los tonos vivos distraen la atención o los suaves te dejan sin contraste.',
      pt: 'Veja se cores vivas chamam mais atenção que seu rosto ou se suaves apagam você.',
      ko: '비비드가 얼굴보다 색만 튀는지, 뮤트가 오히려 피부를 칙칙하게 만드는지 확인하세요.',
    },
    optionA: {
      label: {
        en: 'Soft Muted Atelier',
        es: 'Estudio Suave Apagado',
        pt: 'Ateliê Suave Fosco',
        ko: '차분한 뮤트 아틀리에',
      },
      swatches: ['#C6909F', '#E6DBC9'],
      weights: { temperature: 0, value: 5, chroma: -60, contrast: -25 },
    },
    optionB: {
      label: {
        en: 'Clear Vivid Pop',
        es: 'Color Puro Vibrante',
        pt: 'Cor Pura Vibrante',
        ko: '선명한 비비드 팝',
      },
      swatches: ['#FF6B57', '#1E54D8'],
      weights: { temperature: 0, value: 0, chroma: 60, contrast: 30 },
    },
  },
  {
    id: 'neutral',
    prompt: {
      en: 'Everyday coat check: soft light neutral vs rich dark charcoal-espresso.',
      es: 'Abrigo diario: neutro claro suave frente a carbón-espresso oscuro.',
      pt: 'Casaco diário: neutro claro suave contra grafite-espresso escuro.',
      ko: '데일리 아우터 비교: 밝고 가벼운 뉴트럴과 진한 다크 에스프레소·블랙 중 어느 쪽인가요?',
    },
    hint: {
      en: 'See which neutral frames your jawline cleanly without needing heavy makeup.',
      es: 'Comprueba cuál enmarca tu rostro con naturalidad incluso sin maquillaje.',
      pt: 'Veja qual neutro emoldura seu rosto naturalmente mesmo sem maquiagem.',
      ko: '민낯이나 가벼운 메이크업에서도 얼굴 윤곽이 가장 정돈돼 보이는 기본 색을 골라주세요.',
    },
    optionA: {
      label: {
        en: 'Soft Light Neutral',
        es: 'Neutro Claro Suave',
        pt: 'Neutro Claro Suave',
        ko: '소프트 라이트 뉴트럴',
      },
      swatches: ['#D8B78E', '#B5BDC9'],
      weights: { temperature: 0, value: 35, chroma: -15, contrast: -35 },
    },
    optionB: {
      label: {
        en: 'Rich Dark Contrast',
        es: 'Contraste Oscuro Intenso',
        pt: 'Contraste Escuro Intenso',
        ko: '딥 다크 콘트라스트',
      },
      swatches: ['#382218', '#14151A'],
      weights: { temperature: 0, value: -35, chroma: 15, contrast: 35 },
    },
  },
  {
    id: 'accent',
    prompt: {
      en: 'Final check: warm terracotta & gold vs cool berry & sapphire.',
      es: 'Prueba final: terracota y oro cálido frente a baya y zafiro frío.',
      pt: 'Teste final: terracota e ouro quente contra berry e safira fria.',
      ko: '마지막 확인: 따뜻한 테라코타·골드와 차가운 베리·사파이어 중 베스트는?',
    },
    hint: {
      en: 'Pick the accent pair that leaves your skin clearest and brightest.',
      es: 'Elige la pareja de acento que deja tu piel más clara y luminosa.',
      pt: 'Escolha a dupla que deixa sua pele mais limpa e iluminada.',
      ko: '피부 잡티가 정리되고 시선이 얼굴 중심으로 또렷하게 모이는 쪽을 선택하세요.',
    },
    optionA: {
      label: {
        en: 'Warm Terracotta & Gold',
        es: 'Terracota y Oro Cálido',
        pt: 'Terracota e Ouro Quente',
        ko: '웜 테라코타 & 골드',
      },
      swatches: ['#C0563B', '#D49A2A'],
      weights: { temperature: 30, value: -15, chroma: 5, contrast: 10 },
    },
    optionB: {
      label: {
        en: 'Cool Berry & Sapphire',
        es: 'Baya y Zafiro Frío',
        pt: 'Berry e Safira Fria',
        ko: '쿨 베리 & 사파이어',
      },
      swatches: ['#8E1D68', '#1B3E94'],
      weights: { temperature: -30, value: -15, chroma: 20, contrast: 15 },
    },
  },
];

const DUEL_AXIS_BOUNDS: Record<keyof PersonalColorAxes, { min: number; max: number }> =
  (() => {
    const bounds = {
      temperature: { min: 0, max: 0 },
      value: { min: 0, max: 0 },
      chroma: { min: 0, max: 0 },
      contrast: { min: 0, max: 0 },
    };

    for (const round of DRAPING_DUEL_ROUNDS) {
      for (const axis of AXIS_KEYS) {
        const va = round.optionA.weights[axis];
        const vb = round.optionB.weights[axis];
        bounds[axis].min += Math.min(va, vb);
        bounds[axis].max += Math.max(va, vb);
      }
    }
    return bounds;
  })();

function normalizeDuelAxis(raw: number, axis: keyof PersonalColorAxes): number {
  const { min, max } = DUEL_AXIS_BOUNDS[axis];
  const span = max - min;
  if (span <= 0) return 0;
  const scaled = ((raw - min) / span) * 200 - 100;
  return Math.round(clamp(scaled, -100, 100));
}

/**
 * Classifies 7 A-vs-B visual draping choices (0 = Left/A, 1 = Right/B) into a 12-season result.
 */
export function analyzeDrapingDuel(rawChoices: number[]): PersonalColorResult {
  const choices = DRAPING_DUEL_ROUNDS.map((_, idx) => {
    const val = rawChoices[idx];
    return val === 1 ? 1 : 0;
  });

  const rawTotals: PersonalColorAxes = {
    temperature: 0,
    value: 0,
    chroma: 0,
    contrast: 0,
  };

  DRAPING_DUEL_ROUNDS.forEach((round, idx) => {
    const opt = choices[idx] === 1 ? round.optionB : round.optionA;
    rawTotals.temperature += opt.weights.temperature;
    rawTotals.value += opt.weights.value;
    rawTotals.chroma += opt.weights.chroma;
    rawTotals.contrast += opt.weights.contrast;
  });

  const scores: PersonalColorAxes = {
    temperature: normalizeDuelAxis(rawTotals.temperature, 'temperature'),
    value: normalizeDuelAxis(rawTotals.value, 'value'),
    chroma: normalizeDuelAxis(rawTotals.chroma, 'chroma'),
    contrast: normalizeDuelAxis(rawTotals.contrast, 'contrast'),
  };

  return analyzePersonalColorFromAxes(scores, `duel:${choices.join('')}`);
}

/**
 * Builds a clean specimen result directly from a season ID for spotlight previews or direct card exports.
 */
export function buildPersonalColorFromSeasonId(
  seasonId: PersonalColorId
): PersonalColorResult {
  const primary =
    getPersonalColorById(seasonId) || PERSONAL_COLOR_SEASONS[0];
  const scores: PersonalColorAxes = { ...primary.axisTargets };
  const ranked = rankSeasons(scores).filter((r) => r.season.id !== primary.id);
  const secondary = ranked[0]?.season || PERSONAL_COLOR_SEASONS[0];
  const sisterSeason = getPersonalColorById(primary.sisterSeasonId) || secondary;

  return {
    primary,
    secondary,
    sisterSeason,
    matchConfidence: 95,
    scores,
    meters: scoresToMeters(scores),
    serialCode: buildSerialCode(primary.shortCode, `specimen:${primary.id}`),
    answers: [],
  };
}

/**
 * Encodes a completed diagnosis into compact URL search parameters (`s=...&a=...`).
 */
export function buildPersonalColorShareQuery(
  result: PersonalColorResult
): string {
  const params = new URLSearchParams();
  if (result.answers.length === PERSONAL_COLOR_QUESTIONS.length) {
    params.set('s', result.primary.id);
    params.set('a', result.answers.join(''));
  } else {
    params.set('season', result.primary.id);
  }
  return params.toString();
}

/**
 * Parses shared diagnosis (`?s=...&a=...`) or season spotlight (`?season=...`) query parameters.
 */
export function parsePersonalColorQuery(
  params: URLSearchParams
): PersonalColorQueryState {
  const rawAnswers = params.get('a')?.trim() || '';
  const rawSeason = (params.get('season') || params.get('s') || '').trim();
  const validSeason = getPersonalColorById(rawSeason);

  const expectedLen = PERSONAL_COLOR_QUESTIONS.length;
  if (
    rawAnswers.length === expectedLen &&
    new RegExp(`^[0-3]{${expectedLen}}$`).test(rawAnswers)
  ) {
    const answers = rawAnswers.split('').map((ch) => Number(ch));
    return {
      mode: 'shared-result',
      answers,
      ...(validSeason ? { seasonId: validSeason.id } : {}),
    };
  }

  if (validSeason) {
    return {
      mode: 'season-spotlight',
      seasonId: validSeason.id,
    };
  }

  return { mode: 'none' };
}
