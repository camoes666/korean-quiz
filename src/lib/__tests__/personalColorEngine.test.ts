import { describe, it, expect } from 'vitest';
import {
  PERSONAL_COLOR_QUESTIONS,
  PERSONAL_COLOR_SEASONS,
  getPersonalColorById,
  getPersonalColorByShortCode,
  type PersonalColorId,
} from '../../data/personalColor';
import {
  DRAPING_DUEL_ROUNDS,
  analyzeDrapingDuel,
  analyzePersonalColor,
  analyzePersonalColorFromAxes,
  buildPersonalColorFromSeasonId,
  buildPersonalColorShareQuery,
  parsePersonalColorQuery,
} from '../personalColorEngine';
import { getQuizBySlug } from '../../data/quizzes';

const HEX_RE = /^#[0-9A-F]{6}$/i;

describe('personalColor dataset integrity', () => {
  it('contains 12 unique seasons across 4 base seasons with valid swatches and 4-language copy', () => {
    expect(PERSONAL_COLOR_SEASONS).toHaveLength(12);

    const ids = new Set(PERSONAL_COLOR_SEASONS.map((s) => s.id));
    const codes = new Set(PERSONAL_COLOR_SEASONS.map((s) => s.shortCode));
    expect(ids.size).toBe(12);
    expect(codes.size).toBe(12);

    const countsByBase = PERSONAL_COLOR_SEASONS.reduce<Record<string, number>>(
      (acc, s) => {
        acc[s.baseSeason] = (acc[s.baseSeason] || 0) + 1;
        return acc;
      },
      {}
    );
    expect(countsByBase).toEqual({
      spring: 3,
      summer: 3,
      autumn: 3,
      winter: 3,
    });

    for (const season of PERSONAL_COLOR_SEASONS) {
      expect(getPersonalColorById(season.id)?.id).toBe(season.id);
      expect(getPersonalColorByShortCode(season.shortCode)?.id).toBe(season.id);
      expect(getPersonalColorById(season.sisterSeasonId)).toBeDefined();
      expect(getQuizBySlug(season.relatedQuizSlug)).toBeDefined();

      expect(season.accentHex).toMatch(HEX_RE);
      expect(season.surfaceTintHex).toMatch(HEX_RE);
      expect(season.bestColors).toHaveLength(8);
      expect(season.avoidColors).toHaveLength(4);

      for (const sw of [...season.bestColors, ...season.avoidColors]) {
        expect(sw.hex).toMatch(HEX_RE);
        expect(sw.name.en).toBeTruthy();
        expect(sw.name.es).toBeTruthy();
        expect(sw.name.pt).toBeTruthy();
        expect(sw.name.ko).toBeTruthy();
      }

      expect(season.makeup.lip.hex).toMatch(HEX_RE);
      expect(season.makeup.blush.hex).toMatch(HEX_RE);
      expect(season.makeup.eye.hex).toMatch(HEX_RE);

      expect(season.name.en).toBeTruthy();
      expect(season.name.es).toBeTruthy();
      expect(season.name.pt).toBeTruthy();
      expect(season.name.ko).toBeTruthy();
      expect(season.summary.en).toBeTruthy();
      expect(season.summary.ko).toBeTruthy();
      expect(season.idolReferences.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('provides 10 diagnostic questions with 4 localized visual options each', () => {
    expect(PERSONAL_COLOR_QUESTIONS).toHaveLength(10);

    for (const q of PERSONAL_COLOR_QUESTIONS) {
      expect(q.options).toHaveLength(4);
      expect(q.prompt.en).toBeTruthy();
      expect(q.prompt.es).toBeTruthy();
      expect(q.prompt.pt).toBeTruthy();
      expect(q.prompt.ko).toBeTruthy();

      for (const opt of q.options) {
        expect(opt.swatches.length).toBeGreaterThanOrEqual(2);
        for (const hex of opt.swatches) {
          expect(hex).toMatch(HEX_RE);
        }
        expect(opt.label.en).toBeTruthy();
        expect(opt.label.es).toBeTruthy();
        expect(opt.label.pt).toBeTruthy();
        expect(opt.label.ko).toBeTruthy();
      }
    }
  });
});

describe('personalColorEngine', () => {
  it('returns deterministic results with bounded confidence, meters, and distinct secondary season', () => {
    const sample = [0, 0, 0, 0, 0, 0, 0, 0, 0, 1];
    const a = analyzePersonalColor(sample);
    const b = analyzePersonalColor(sample);

    expect(a.primary.id).toBe(b.primary.id);
    expect(a.secondary.id).toBe(b.secondary.id);
    expect(a.primary.id).not.toBe(a.secondary.id);
    expect(a.serialCode).toBe(b.serialCode);
    expect(a.matchConfidence).toBeGreaterThanOrEqual(82);
    expect(a.matchConfidence).toBeLessThanOrEqual(98);

    expect(a.meters.warmPct).toBeGreaterThanOrEqual(0);
    expect(a.meters.warmPct).toBeLessThanOrEqual(100);
    expect(a.meters.lightPct).toBeGreaterThanOrEqual(0);
    expect(a.meters.lightPct).toBeLessThanOrEqual(100);
    expect(a.meters.clearPct).toBeGreaterThanOrEqual(0);
    expect(a.meters.clearPct).toBeLessThanOrEqual(100);
    expect(a.meters.contrastPct).toBeGreaterThanOrEqual(0);
    expect(a.meters.contrastPct).toBeLessThanOrEqual(100);
  });

  it('can reach every single one of the 12 Korean Personal Color seasons from valid answer vectors', () => {
    const reached = new Set<PersonalColorId>();

    // Multi-start coordinate descent toward each target's 4D coordinate
    for (const target of PERSONAL_COLOR_SEASONS) {
      const seeds: number[][] = [];
      for (let a = 0; a < 4; a++) {
        for (let b = 0; b < 4; b++) {
          seeds.push([a, b, a, b, a, b, a, b, a, b]);
        }
      }
      seeds.push(
        PERSONAL_COLOR_QUESTIONS.map((q) => {
          let bestIdx = 0;
          let bestDist = Infinity;
          q.options.forEach((opt, idx) => {
            const d =
              (opt.weights.temperature - target.axisTargets.temperature) ** 2 +
              (opt.weights.value - target.axisTargets.value) ** 2 +
              (opt.weights.chroma - target.axisTargets.chroma) ** 2 +
              (opt.weights.contrast - target.axisTargets.contrast) ** 2;
            if (d < bestDist) {
              bestDist = d;
              bestIdx = idx;
            }
          });
          return bestIdx;
        })
      );

      let foundForTarget = false;
      for (const seed of seeds) {
        const cur = [...seed];
        for (let pass = 0; pass < 4 && !foundForTarget; pass++) {
          for (let qi = 0; qi < PERSONAL_COLOR_QUESTIONS.length; qi++) {
            let bestOpt = cur[qi];
            let minD = Infinity;
            for (let oi = 0; oi < 4; oi++) {
              const cand = [...cur];
              cand[qi] = oi;
              const res = analyzePersonalColor(cand);
              if (res.primary.id === target.id) {
                reached.add(target.id);
                foundForTarget = true;
                break;
              }
              const d =
                1.45 * (res.scores.temperature - target.axisTargets.temperature) ** 2 +
                1.15 * (res.scores.value - target.axisTargets.value) ** 2 +
                1.15 * (res.scores.chroma - target.axisTargets.chroma) ** 2 +
                0.95 * (res.scores.contrast - target.axisTargets.contrast) ** 2;
              if (d < minD) {
                minD = d;
                bestOpt = oi;
              }
            }
            if (foundForTarget) break;
            cur[qi] = bestOpt;
          }
        }
        if (foundForTarget) break;
      }
    }

    const unreachable = PERSONAL_COLOR_SEASONS.map((s) => s.id).filter(
      (id) => !reached.has(id)
    );
    expect(unreachable).toEqual([]);
  });

  it('round-trips shared result and season spotlight query params safely', () => {
    const res = analyzePersonalColor([1, 2, 3, 2, 3, 3, 3, 3, 3, 3]);
    const query = buildPersonalColorShareQuery(res);
    const parsedShared = parsePersonalColorQuery(new URLSearchParams(query));

    expect(parsedShared.mode).toBe('shared-result');
    if (parsedShared.mode === 'shared-result') {
      expect(parsedShared.answers).toEqual([1, 2, 3, 2, 3, 3, 3, 3, 3, 3]);
      expect(parsedShared.seasonId).toBe(res.primary.id);
    }

    const specimen = buildPersonalColorFromSeasonId('summer-mute');
    expect(specimen.primary.id).toBe('summer-mute');
    expect(specimen.secondary.id).not.toBe('summer-mute');

    const spotlightQuery = buildPersonalColorShareQuery(specimen);
    const parsedSpotlight = parsePersonalColorQuery(
      new URLSearchParams(spotlightQuery)
    );
    expect(parsedSpotlight).toEqual({
      mode: 'season-spotlight',
      seasonId: 'summer-mute',
    });

    expect(parsePersonalColorQuery(new URLSearchParams(''))).toEqual({
      mode: 'none',
    });
    expect(
      parsePersonalColorQuery(new URLSearchParams('season=invalid-tone&a=999'))
    ).toEqual({
      mode: 'none',
    });
  });

  it('provides 7 valid draping duel rounds and reaches all 12 seasons across the 128 duel combinations', () => {
    expect(DRAPING_DUEL_ROUNDS).toHaveLength(7);

    for (const round of DRAPING_DUEL_ROUNDS) {
      expect(round.prompt.en).toBeTruthy();
      expect(round.prompt.es).toBeTruthy();
      expect(round.prompt.pt).toBeTruthy();
      expect(round.prompt.ko).toBeTruthy();
      for (const hex of [...round.optionA.swatches, ...round.optionB.swatches]) {
        expect(hex).toMatch(HEX_RE);
      }
    }

    const reached = new Set<PersonalColorId>();
    for (let mask = 0; mask < 128; mask++) {
      const choices = DRAPING_DUEL_ROUNDS.map((_, bit) => (mask >> bit) & 1);
      const res = analyzeDrapingDuel(choices);
      reached.add(res.primary.id);
    }

    const unreachable = PERSONAL_COLOR_SEASONS.map((s) => s.id).filter(
      (id) => !reached.has(id)
    );
    expect(unreachable).toEqual([]);

    const direct = analyzePersonalColorFromAxes(
      { temperature: -55, value: 15, chroma: -80, contrast: -45 },
      'scan-test'
    );
    expect(direct.primary.id).toBe('summer-mute');
  });
});
