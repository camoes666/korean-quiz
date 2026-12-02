'use client';

import React, { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  Copy,
  Crosshair,
  Download,
  Droplets,
  Eye,
  Layers,
  Palette,
  RotateCcw,
  Share2,
  SlidersHorizontal,
  Sun,
  Video,
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { useGame } from '@/context/GameContext';
import type { Language } from '@/lib/translations';
import { localizePath, toSiteLocale } from '@/lib/i18nRoutes';
import { getPersonalColorFaq } from '@/lib/pageSeo';
import { saveUserProfile } from '@/lib/userProfile';
import {
  PERSONAL_COLOR_QUESTIONS,
  PERSONAL_COLOR_SEASONS,
  getPersonalColorById,
  pickPersonalColorCopy,
  type PersonalColorBaseSeason,
  type PersonalColorId,
  type PersonalColorSeason,
} from '@/data/personalColor';
import {
  analyzePersonalColor,
  buildPersonalColorFromSeasonId,
  buildPersonalColorShareQuery,
  parsePersonalColorQuery,
  type PersonalColorResult,
} from '@/lib/personalColorEngine';
import { downloadPersonalColorCard } from '@/lib/renderPersonalColorCard';
import { downloadPersonalColorFourCut } from '@/lib/renderPersonalColorFourCut';
import DrapingDuelStage from './personal-color/DrapingDuelStage';
import PixelScannerStage, {
  type PixelTelemetrySummary,
} from './personal-color/PixelScannerStage';
import DrapeMirrorPanel from './personal-color/DrapeMirrorPanel';
import {
  trackPersonalColorCardDownload,
  trackPersonalColorComplete,
  trackPersonalColorCtaClick,
  trackPersonalColorDrapeToggle,
  trackPersonalColorShare,
  trackPersonalColorStart,
} from '@/lib/analytics';

interface CopyStrings {
  eyebrow: string;
  headline: string;
  subhead: string;
  samplerTitle: string;
  samplerMeta: string;
  spotlightBadge: string;
  spotlightCta: string;
  spotlightInspect: string;
  stepLabel: string;
  ofLabel: string;
  backLabel: string;
  restartLabel: string;
  progressCardTitle: string;
  progressEmpty: string;
  categoryLabels: Record<'undertone' | 'drape' | 'features' | 'contrast', string>;
  axisShort: {
    warmCool: [string, string];
    lightDeep: [string, string];
    clearMute: [string, string];
    contrast: [string, string];
  };
  specimenNotice: string;
  sharedNotice: string;
  takeOwnCta: string;
  confidenceLabel: string;
  warmUndertone: string;
  coolUndertone: string;
  baseSeasonNames: Record<PersonalColorBaseSeason, string>;
  runnerUpLabel: string;
  sisterLabel: string;
  axesHeading: string;
  best8Heading: string;
  best8Hint: string;
  avoid4Heading: string;
  avoid4Hint: string;
  copiedHexLabel: string;
  drapeHeading: string;
  drapePrivacy: string;
  singleDrapeLabel: string;
  splitCompareLabel: string;
  bestSideLabel: string;
  avoidSideLabel: string;
  uploadPhotoLabel: string;
  replacePhotoLabel: string;
  clearPhotoLabel: string;
  drapeFallbackNote: string;
  saveCardLabel: string;
  savingCardLabel: string;
  savedCardLabel: string;
  copyLinkLabel: string;
  copiedLinkLabel: string;
  shareWhatsapp: string;
  shareX: string;
  retakeLabel: string;
  makeupHeading: string;
  lipLabel: string;
  blushLabel: string;
  eyeLabel: string;
  finishLabel: string;
  stylingHeading: string;
  metalsLabel: string;
  hairLabel: string;
  fabricsLabel: string;
  seoulVibeLabel: string;
  idolHeading: string;
  idolDisclaimer: string;
  bridgesHeading: string;
  bridgeChemistry: string;
  bridgeKoreanName: string;
  bridgeQuiz: string;
  matrixHeading: string;
  matrixDesc: string;
  matrixFilterAll: string;
  inspectPaletteBtn: string;
  faqHeading: string;
}

const UI_COPY: Record<'en' | 'es' | 'pt' | 'ko', CopyStrings> = {
  en: {
    eyebrow: 'Seoul 12-season color atelier',
    headline: 'Find your Korean personal color in 60 seconds',
    subhead:
      'Complete 10 visual draping comparisons to uncover your exact 12-season tone, 8 HEX color swatches, K-Beauty makeup shades, and a local virtual drape mirror.',
    samplerTitle: '12-season Seoul studio palette specimen',
    samplerMeta: '12 sub-tones · 10 visual steps · 100% browser local',
    spotlightBadge: 'Selected palette spotlight',
    spotlightCta: 'Test if this is your season',
    spotlightInspect: 'Open full palette & drape mirror',
    stepLabel: 'Step',
    ofLabel: 'of',
    backLabel: 'Previous',
    restartLabel: 'Reset',
    progressCardTitle: 'Draping swatch log',
    progressEmpty: 'Select a swatch comparison to start mapping your four color axes.',
    categoryLabels: {
      undertone: 'Undertone',
      drape: 'Color drape',
      features: 'Natural features',
      contrast: 'Contrast',
    },
    axisShort: {
      warmCool: ['Cool', 'Warm'],
      lightDeep: ['Deep', 'Light'],
      clearMute: ['Muted', 'Clear'],
      contrast: ['Low contrast', 'High contrast'],
    },
    specimenNotice: 'Viewing studio palette specimen',
    sharedNotice: 'Viewing shared diagnosis profile',
    takeOwnCta: 'Take my 60s diagnosis',
    confidenceLabel: 'match',
    warmUndertone: 'Warm undertone',
    coolUndertone: 'Cool undertone',
    baseSeasonNames: {
      spring: 'Spring',
      summer: 'Summer',
      autumn: 'Autumn',
      winter: 'Winter',
    },
    runnerUpLabel: 'Closest runner-up',
    sisterLabel: 'Korean sister tone',
    axesHeading: 'Four-axis Korean color profile',
    best8Heading: 'Best 8 signature swatches',
    best8Hint: 'Tap any swatch to copy its HEX code and drape it in the mirror.',
    avoid4Heading: '4 shades to avoid',
    avoid4Hint: 'Tap an avoid swatch to compare it side by side in the mirror.',
    copiedHexLabel: 'Copied',
    drapeHeading: 'Virtual drape mirror',
    drapePrivacy: 'Stays on your device',
    singleDrapeLabel: 'Single drape',
    splitCompareLabel: 'Split compare',
    bestSideLabel: 'Best',
    avoidSideLabel: 'Avoid',
    uploadPhotoLabel: 'Try with your photo',
    replacePhotoLabel: 'Change photo',
    clearPhotoLabel: 'Remove photo',
    drapeFallbackNote:
      'Previewing on studio silhouette. Optional photos stay in local browser memory only.',
    saveCardLabel: 'Save 9:16 Palette Card (PNG)',
    savingCardLabel: 'Rendering card…',
    savedCardLabel: 'Palette card saved',
    copyLinkLabel: 'Copy result link',
    copiedLinkLabel: 'Link copied',
    shareWhatsapp: 'WhatsApp',
    shareX: 'Post on X',
    retakeLabel: 'Retake diagnosis',
    makeupHeading: 'K-Beauty makeup prescription',
    lipLabel: 'Best lip tint',
    blushLabel: 'Best blush shade',
    eyeLabel: 'Eye & contour',
    finishLabel: 'Recommended skin finish',
    stylingHeading: 'Seoul wardrobe & hair direction',
    metalsLabel: 'Jewelry metals',
    hairLabel: 'Hair tones',
    fabricsLabel: 'Textures & fabrics',
    seoulVibeLabel: 'Seoul aesthetic',
    idolHeading: 'K-Pop palette inspiration',
    idolDisclaimer:
      'Editorial styling and stage palette references associated with this seasonal harmony.',
    bridgesHeading: 'Continue your Korean profile',
    bridgeChemistry: 'Check K-Saju × MBTI Idol Chemistry',
    bridgeKoreanName: 'Issue your K-Saju Korean Name ID',
    bridgeQuiz: 'Take matching K-Pop personality test',
    matrixHeading: 'Korean 12-season personal color reference',
    matrixDesc:
      'Browse all 12 Korean seasonal sub-tones with core HEX swatches and inspect any full palette inside the draping studio.',
    matrixFilterAll: 'All 12 tones',
    inspectPaletteBtn: 'Inspect palette',
    faqHeading: 'Frequently asked questions',
  },
  es: {
    eyebrow: 'Estudio coreano de colorimetría (12 estaciones)',
    headline: 'Descubre tu colorimetría coreana en 60 segundos',
    subhead:
      'Completa 10 comparaciones visuales de draping para obtener tu estación exacta, 8 códigos HEX ideales, tonos de maquillaje K-Beauty y un espejo virtual en tu dispositivo.',
    samplerTitle: 'Muestra de las 12 estaciones estilo Seúl',
    samplerMeta: '12 subtonos · 10 pasos visuales · 100% local',
    spotlightBadge: 'Paleta destacada seleccionada',
    spotlightCta: 'Comprobar si es tu estación',
    spotlightInspect: 'Abrir paleta y espejo virtual',
    stepLabel: 'Paso',
    ofLabel: 'de',
    backLabel: 'Anterior',
    restartLabel: 'Reiniciar',
    progressCardTitle: 'Registro visual de telas',
    progressEmpty:
      'Elige una opción visual para comenzar a trazar tus cuatro ejes de color.',
    categoryLabels: {
      undertone: 'Subtono',
      drape: 'Prueba de tela',
      features: 'Rasgos naturales',
      contrast: 'Contraste',
    },
    axisShort: {
      warmCool: ['Frío', 'Cálido'],
      lightDeep: ['Profundo', 'Claro'],
      clearMute: ['Suave', 'Puro'],
      contrast: ['Bajo contraste', 'Alto contraste'],
    },
    specimenNotice: 'Viendo muestra de paleta del estudio',
    sharedNotice: 'Viendo resultado compartido',
    takeOwnCta: 'Hacer mi propio test',
    confidenceLabel: 'afinidad',
    warmUndertone: 'Subtono cálido',
    coolUndertone: 'Subtono frío',
    baseSeasonNames: {
      spring: 'Primavera',
      summer: 'Verano',
      autumn: 'Otoño',
      winter: 'Invierno',
    },
    runnerUpLabel: 'Segunda coincidencia',
    sisterLabel: 'Estación hermana',
    axesHeading: 'Perfil coreano en 4 ejes',
    best8Heading: '8 tonos estrella con código HEX',
    best8Hint:
      'Toca cualquier tono para copiar su código HEX y probarlo en el espejo.',
    avoid4Heading: '4 tonos a evitar',
    avoid4Hint: 'Toca un tono a evitar para compararlo en el espejo dividido.',
    copiedHexLabel: 'Copiado',
    drapeHeading: 'Espejo virtual de draping',
    drapePrivacy: 'Solo en tu dispositivo',
    singleDrapeLabel: 'Tela única',
    splitCompareLabel: 'Comparar lado a lado',
    bestSideLabel: 'Ideal',
    avoidSideLabel: 'Evitar',
    uploadPhotoLabel: 'Probar con tu foto',
    replacePhotoLabel: 'Cambiar foto',
    clearPhotoLabel: 'Quitar foto',
    drapeFallbackNote:
      'Vista previa en silueta de estudio. Tu foto permanece solo en tu navegador.',
    saveCardLabel: 'Guardar Tarjeta 9:16 (PNG)',
    savingCardLabel: 'Generando tarjeta…',
    savedCardLabel: 'Tarjeta guardada',
    copyLinkLabel: 'Copiar enlace',
    copiedLinkLabel: 'Enlace copiado',
    shareWhatsapp: 'WhatsApp',
    shareX: 'Publicar en X',
    retakeLabel: 'Repetir diagnóstico',
    makeupHeading: 'Guía de maquillaje K-Beauty',
    lipLabel: 'Tinte labial ideal',
    blushLabel: 'Rubor recomendado',
    eyeLabel: 'Sombras y contorno',
    finishLabel: 'Acabado de piel',
    stylingHeading: 'Vestuario, metales y cabello',
    metalsLabel: 'Metales de joyería',
    hairLabel: 'Tonos de cabello',
    fabricsLabel: 'Tejidos y texturas',
    seoulVibeLabel: 'Estilo Seúl',
    idolHeading: 'Referencias de paleta K-Pop',
    idolDisclaimer:
      'Inspiración editorial y de estilismo escénico asociada a esta armonía estacional.',
    bridgesHeading: 'Completa tu perfil coreano',
    bridgeChemistry: 'Calcular Química K-Saju × MBTI',
    bridgeKoreanName: 'Crear tu Nombre Coreano K-Saju',
    bridgeQuiz: 'Hacer test de personalidad K-Pop',
    matrixHeading: 'Guía completa de las 12 estaciones coreanas',
    matrixDesc:
      'Explora las 12 subestaciones de colorimetría coreana con sus códigos HEX e inspecciona cualquier paleta en el espejo.',
    matrixFilterAll: 'Las 12 estaciones',
    inspectPaletteBtn: 'Inspeccionar paleta',
    faqHeading: 'Preguntas frecuentes',
  },
  pt: {
    eyebrow: 'Estúdio coreano de coloração (12 estações)',
    headline: 'Descubra sua coloração pessoal coreana em 60 segundos',
    subhead:
      'Responda 10 comparações visuais de tecidos para encontrar sua subestação exata, 8 códigos HEX ideais, maquiagem K-Beauty e espelho virtual local.',
    samplerTitle: 'Amostra das 12 estações estilo Seul',
    samplerMeta: '12 subtons · 10 etapas visuais · 100% local',
    spotlightBadge: 'Cartela em destaque',
    spotlightCta: 'Testar se esta é sua estação',
    spotlightInspect: 'Abrir cartela e espelho virtual',
    stepLabel: 'Etapa',
    ofLabel: 'de',
    backLabel: 'Anterior',
    restartLabel: 'Recomeçar',
    progressCardTitle: 'Registro visual de cores',
    progressEmpty:
      'Selecione uma comparação visual para começar a mapear seus quatro eixos.',
    categoryLabels: {
      undertone: 'Subtom',
      drape: 'Teste de tecido',
      features: 'Traços naturais',
      contrast: 'Contraste',
    },
    axisShort: {
      warmCool: ['Frio', 'Quente'],
      lightDeep: ['Escuro', 'Claro'],
      clearMute: ['Suave', 'Vivo'],
      contrast: ['Baixo contraste', 'Alto contraste'],
    },
    specimenNotice: 'Visualizando amostra de cartela do estúdio',
    sharedNotice: 'Visualizando resultado compartilhado',
    takeOwnCta: 'Fazer meu próprio teste',
    confidenceLabel: 'afinidade',
    warmUndertone: 'Subtom quente',
    coolUndertone: 'Subtom frio',
    baseSeasonNames: {
      spring: 'Primavera',
      summer: 'Verão',
      autumn: 'Outono',
      winter: 'Inverno',
    },
    runnerUpLabel: 'Segunda opção próxima',
    sisterLabel: 'Estação irmã',
    axesHeading: 'Perfil coreano em 4 eixos',
    best8Heading: '8 cores principais com código HEX',
    best8Hint:
      'Toque em qualquer cor para copiar o código HEX e testar no espelho.',
    avoid4Heading: '4 tons para evitar',
    avoid4Hint: 'Toque em um tom para evitar e compare lado a lado no espelho.',
    copiedHexLabel: 'Copiado',
    drapeHeading: 'Espelho virtual de draping',
    drapePrivacy: 'Fica no seu aparelho',
    singleDrapeLabel: 'Cor única',
    splitCompareLabel: 'Comparar lado a lado',
    bestSideLabel: 'Ideal',
    avoidSideLabel: 'Evitar',
    uploadPhotoLabel: 'Testar com sua foto',
    replacePhotoLabel: 'Trocar foto',
    clearPhotoLabel: 'Remover foto',
    drapeFallbackNote:
      'Prévia com silhueta de estúdio. Sua foto permanece apenas no navegador.',
    saveCardLabel: 'Salvar Cartão 9:16 (PNG)',
    savingCardLabel: 'Gerando cartão…',
    savedCardLabel: 'Cartão salvo',
    copyLinkLabel: 'Copiar link',
    copiedLinkLabel: 'Link copiado',
    shareWhatsapp: 'WhatsApp',
    shareX: 'Postar no X',
    retakeLabel: 'Refazer diagnóstico',
    makeupHeading: 'Guia de maquiagem K-Beauty',
    lipLabel: 'Batom / lip tint ideal',
    blushLabel: 'Blush recomendado',
    eyeLabel: 'Olhos e contorno',
    finishLabel: 'Acabamento de pele',
    stylingHeading: 'Guarda-roupa, metais e cabelo',
    metalsLabel: 'Metais de joias',
    hairLabel: 'Tons de cabelo',
    fabricsLabel: 'Tecidos e texturas',
    seoulVibeLabel: 'Estilo Seul',
    idolHeading: 'Referências de paleta K-Pop',
    idolDisclaimer:
      'Referência editorial de paleta e estilo associada a esta estação.',
    bridgesHeading: 'Continue seu perfil coreano',
    bridgeChemistry: 'Calcular Química K-Saju × MBTI',
    bridgeKoreanName: 'Gerar seu Nome Coreano K-Saju',
    bridgeQuiz: 'Fazer teste de personalidade K-Pop',
    matrixHeading: 'Guia completo das 12 estações coreanas',
    matrixDesc:
      'Explore todas as 12 subestações da coloração pessoal coreana com seus códigos HEX e teste no espelho.',
    matrixFilterAll: 'Todas as 12',
    inspectPaletteBtn: 'Ver cartela',
    faqHeading: 'Perguntas frequentes',
  },
  ko: {
    eyebrow: '서울 스튜디오 12계절 퍼스널 컬러 아틀리에',
    headline: '60초 만에 알아보는 나의 12계절 한국 퍼스널 컬러',
    subhead:
      '10단계 시각적 천 드레이핑 비교를 통해 나의 세부 톤, 베스트 8 HEX 컬러 칩, K-뷰티 립·치크 추천과 기기 내 가상 드레이핑을 무료로 확인하세요.',
    samplerTitle: '12계절 퍼스널 컬러 스펙트럼 미리보기',
    samplerMeta: '12가지 세부 톤 · 10단계 진단 · 100% 브라우저 로컬 처리',
    spotlightBadge: '선택된 톤 스포트라이트',
    spotlightCta: '내가 이 톤인지 60초 진단하기',
    spotlightInspect: '전체 팔레트 및 가상 드레이핑 보기',
    stepLabel: '질문',
    ofLabel: '/',
    backLabel: '이전',
    restartLabel: '처음으로',
    progressCardTitle: '선택한 드레이핑 기록',
    progressEmpty:
      '비교 카드를 선택하면 4가지 색채 축의 실시간 균형이 여기에 기록됩니다.',
    categoryLabels: {
      undertone: '언더톤',
      drape: '드레이핑',
      features: '신체 특징',
      contrast: '명암 대비',
    },
    axisShort: {
      warmCool: ['쿨 (Cool)', '웜 (Warm)'],
      lightDeep: ['딥 (Deep)', '라이트 (Light)'],
      clearMute: ['뮤트 (Muted)', '클리어 (Clear)'],
      contrast: ['저대비', '고대비'],
    },
    specimenNotice: '스튜디오 팔레트 도감 미리보기',
    sharedNotice: '공유된 퍼스널 컬러 리포트',
    takeOwnCta: '내 톤 직접 진단하기',
    confidenceLabel: '일치도',
    warmUndertone: '웜 언더톤',
    coolUndertone: '쿨 언더톤',
    baseSeasonNames: {
      spring: '봄',
      summer: '여름',
      autumn: '가을',
      winter: '겨울',
    },
    runnerUpLabel: '2순위 근접 톤',
    sisterLabel: '한국식 호환 톤',
    axesHeading: '4대 색채 정밀 밸런스',
    best8Heading: '베스트 시그니처 컬러 8',
    best8Hint: '컬러 칩을 누르면 HEX 코드가 복사되고 오른쪽 거울에 바로 적용됩니다.',
    avoid4Heading: '피해야 할 워스트 컬러 4',
    avoid4Hint: '워스트 칩을 누르면 거울 반반 비교에 바로 띄워볼 수 있습니다.',
    copiedHexLabel: '복사됨',
    drapeHeading: '가상 드레이핑 천 대보기',
    drapePrivacy: '서버 전송 없음 · 기기 내 실행',
    singleDrapeLabel: '단색 드레이핑',
    splitCompareLabel: '베스트 vs 워스트 반반 비교',
    bestSideLabel: '베스트',
    avoidSideLabel: '워스트',
    uploadPhotoLabel: '내 사진으로 대보기',
    replacePhotoLabel: '사진 변경',
    clearPhotoLabel: '사진 지우기',
    drapeFallbackNote:
      '기본 스튜디오 실루엣으로 표시 중입니다. 업로드한 사진은 브라우저 메모리에서만 처리됩니다.',
    saveCardLabel: '9:16 팔레트 카드 저장 (PNG)',
    savingCardLabel: '카드 생성 중…',
    savedCardLabel: '팔레트 카드 저장 완료',
    copyLinkLabel: '결과 링크 복사',
    copiedLinkLabel: '링크 복사됨',
    shareWhatsapp: 'WhatsApp',
    shareX: 'X에 공유',
    retakeLabel: '다시 진단하기',
    makeupHeading: 'K-뷰티 메이크업 처방',
    lipLabel: '베스트 립 컬러',
    blushLabel: '베스트 블러셔',
    eyeLabel: '아이 음영 & 셰딩',
    finishLabel: '추천 피부 표현',
    stylingHeading: '주얼리 · 헤어 · 스타일링 가이드',
    metalsLabel: '어울리는 주얼리 금속',
    hairLabel: '추천 헤어 컬러',
    fabricsLabel: '소재 & 텍스처',
    seoulVibeLabel: '서울 스타일 무드',
    idolHeading: 'K-Pop 스타일 팔레트 레퍼런스',
    idolDisclaimer:
      '해당 계절 톤의 색채 조화를 이해하기 위한 에디토리얼 스타일링 참고 예시입니다.',
    bridgesHeading: '나의 K-컬처 프로필 이어서 확인하기',
    bridgeChemistry: '아이돌 K-사주 × MBTI 궁합 보기',
    bridgeKoreanName: 'K-사주 한국 이름 ID 발급받기',
    bridgeQuiz: '어울리는 K-Pop 성향 테스트 풀기',
    matrixHeading: '한국 퍼스널 컬러 12계절 전체 도감',
    matrixDesc:
      '봄·여름·가을·겨울 12가지 세부 톤의 핵심 HEX 팔레트를 한눈에 비교하고 클릭해 가상 드레이핑해 보세요.',
    matrixFilterAll: '전체 12계절',
    inspectPaletteBtn: '팔레트 살펴보기',
    faqHeading: '자주 묻는 질문',
  },
};

function getCopy(lang: Language): CopyStrings {
  if (lang === 'es' || lang === 'pt' || lang === 'ko') {
    return UI_COPY[lang];
  }
  return UI_COPY.en;
}

const STUDIO_EXTRAS_COPY: Record<
  'en' | 'es' | 'pt' | 'ko',
  {
    modeDuelLabel: string;
    modeDuelBadge: string;
    modeScannerLabel: string;
    modeQuizLabel: string;
    telemetryTitle: string;
    telemetrySkin: string;
    telemetryHair: string;
    telemetryEye: string;
    telemetryIta: string;
    telemetryContrast: string;
    saveFourCutLabel: string;
    savingFourCutLabel: string;
    savedFourCutLabel: string;
  }
> = {
  en: {
    modeDuelLabel: 'Live Draping Duel',
    modeDuelBadge: '7 rounds',
    modeScannerLabel: '3-Point Photo Scanner',
    modeQuizLabel: '10-Step Classic Quiz',
    telemetryTitle: 'Measured photo pixels (CIE Lab)',
    telemetrySkin: 'Skin',
    telemetryHair: 'Hair',
    telemetryEye: 'Eye',
    telemetryIta: 'ITA',
    telemetryContrast: 'Contrast',
    saveFourCutLabel: 'Save 4-Cut Photo Strip (PNG)',
    savingFourCutLabel: 'Rendering 4-Cut…',
    savedFourCutLabel: '4-Cut strip saved',
  },
  es: {
    modeDuelLabel: 'Duelo de Draping en Vivo',
    modeDuelBadge: '7 rondas',
    modeScannerLabel: 'Escáner de Foto 3 Puntos',
    modeQuizLabel: 'Quiz Clásico (10 pasos)',
    telemetryTitle: 'Píxeles medidos en tu foto (CIE Lab)',
    telemetrySkin: 'Piel',
    telemetryHair: 'Cabello',
    telemetryEye: 'Ojo',
    telemetryIta: 'ITA',
    telemetryContrast: 'Contraste',
    saveFourCutLabel: 'Guardar Cabina 4 Fotos (PNG)',
    savingFourCutLabel: 'Generando 4 Fotos…',
    savedFourCutLabel: 'Tira de 4 Fotos guardada',
  },
  pt: {
    modeDuelLabel: 'Duelo de Draping ao Vivo',
    modeDuelBadge: '7 rodadas',
    modeScannerLabel: 'Scanner de Foto 3 Pontos',
    modeQuizLabel: 'Quiz Clássico (10 etapas)',
    telemetryTitle: 'Pixels medidos na foto (CIE Lab)',
    telemetrySkin: 'Pele',
    telemetryHair: 'Cabelo',
    telemetryEye: 'Olho',
    telemetryIta: 'ITA',
    telemetryContrast: 'Contraste',
    saveFourCutLabel: 'Salvar Cabine 4 Fotos (PNG)',
    savingFourCutLabel: 'Gerando 4 Fotos…',
    savedFourCutLabel: 'Tira 4 Fotos salva',
  },
  ko: {
    modeDuelLabel: '실시간 천 드레이핑 배틀',
    modeDuelBadge: '7라운드 · 추천',
    modeScannerLabel: '3점 피부 픽셀 스캐너',
    modeQuizLabel: '10단계 클래식 퀴즈',
    telemetryTitle: '사진 실측 색채 데이터 (CIE Lab)',
    telemetrySkin: '볼 피부',
    telemetryHair: '모발',
    telemetryEye: '눈동자',
    telemetryIta: 'ITA°',
    telemetryContrast: '명암차 ΔL',
    saveFourCutLabel: '인생네컷 4컷 포토 저장 (PNG)',
    savingFourCutLabel: '4컷 생성 중…',
    savedFourCutLabel: '인생네컷 저장 완료',
  },
};

function getExtrasCopy(lang: Language) {
  if (lang === 'es' || lang === 'pt' || lang === 'ko') {
    return STUDIO_EXTRAS_COPY[lang];
  }
  return STUDIO_EXTRAS_COPY.en;
}

const subscribeToNothing = () => () => {};
const getClientSearch = () => window.location.search;
const getServerSearch = () => '';

function isLightHex(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.45;
}

export default function PersonalColorClient() {
  const search = useSyncExternalStore(
    subscribeToNothing,
    getClientSearch,
    getServerSearch
  );
  const queryState = useMemo(
    () => parsePersonalColorQuery(new URLSearchParams(search)),
    [search]
  );

  const { lang } = useLanguage();
  const { addXP } = useGame();
  const copy = getCopy(lang);
  const extras = getExtrasCopy(lang);
  const siteLocale = toSiteLocale(lang);
  const faqs = useMemo(() => getPersonalColorFaq(siteLocale), [siteLocale]);

  const [diagnosisMode, setDiagnosisMode] = useState<'duel' | 'scanner' | 'quiz'>('duel');
  const [answers, setAnswers] = useState<number[]>([]);
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [completedAnswers, setCompletedAnswers] = useState<number[] | null>(
    null
  );
  const [customResult, setCustomResult] = useState<PersonalColorResult | null>(
    null
  );
  const [pixelTelemetry, setPixelTelemetry] =
    useState<PixelTelemetrySummary | null>(null);
  const [previewSeasonId, setPreviewSeasonId] =
    useState<PersonalColorId | null>(null);
  const [localOverrideMode, setLocalOverrideMode] = useState<
    'none' | 'taking-quiz' | 'result'
  >('none');

  const [selectedSwatchHex, setSelectedSwatchHex] = useState<string | null>(
    null
  );
  const [avoidSwatchHex, setAvoidSwatchHex] = useState<string | null>(null);
  const [splitCompare, setSplitCompare] = useState<boolean>(false);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);

  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [isSavingCard, setIsSavingCard] = useState<boolean>(false);
  const [savedCardNotice, setSavedCardNotice] = useState<boolean>(false);
  const [isSavingFourCut, setIsSavingFourCut] = useState<boolean>(false);
  const [savedFourCutNotice, setSavedFourCutNotice] = useState<boolean>(false);
  const [matrixFilter, setMatrixFilter] = useState<
    'all' | PersonalColorBaseSeason
  >('all');

  const awardedXpRef = useRef<boolean>(false);
  const startedTrackedRef = useRef<boolean>(false);
  const studioRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return () => {
      if (photoUrl) {
        URL.revokeObjectURL(photoUrl);
      }
    };
  }, [photoUrl]);

  const activeResult: PersonalColorResult | null = useMemo(() => {
    if (customResult !== null) {
      return customResult;
    }
    if (completedAnswers !== null) {
      return analyzePersonalColor(completedAnswers);
    }
    if (previewSeasonId !== null) {
      return buildPersonalColorFromSeasonId(previewSeasonId);
    }
    if (localOverrideMode === 'none' && queryState.mode === 'shared-result') {
      return analyzePersonalColor(queryState.answers);
    }
    return null;
  }, [customResult, completedAnswers, previewSeasonId, localOverrideMode, queryState]);

  const spotlightSeason: PersonalColorSeason | null = useMemo(() => {
    if (
      localOverrideMode === 'none' &&
      !activeResult &&
      queryState.mode === 'season-spotlight'
    ) {
      return getPersonalColorById(queryState.seasonId) || null;
    }
    return null;
  }, [localOverrideMode, activeResult, queryState]);

  const isSpecimenView = useMemo(() => {
    if (previewSeasonId !== null) return true;
    return false;
  }, [previewSeasonId]);

  const isSharedView = useMemo(() => {
    return (
      customResult === null &&
      completedAnswers === null &&
      previewSeasonId === null &&
      localOverrideMode === 'none' &&
      queryState.mode === 'shared-result'
    );
  }, [customResult, completedAnswers, previewSeasonId, localOverrideMode, queryState]);

  const activeQuestion =
    PERSONAL_COLOR_QUESTIONS[currentStep] || PERSONAL_COLOR_QUESTIONS[0];

  const activeBestHex =
    selectedSwatchHex || activeResult?.primary.bestColors[0].hex || '#F9B8A3';
  const activeAvoidHex =
    avoidSwatchHex || activeResult?.primary.avoidColors[0].hex || '#14151A';

  const scrollToStudio = () => {
    window.requestAnimationFrame(() => {
      studioRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const finalizeDiagnosisResult = (
    computed: PersonalColorResult,
    options: {
      quizAnswers?: number[] | null;
      telemetry?: PixelTelemetrySummary | null;
    } = {}
  ) => {
    setCompletedAnswers(options.quizAnswers ?? null);
    setCustomResult(options.quizAnswers ? null : computed);
    setPixelTelemetry(options.telemetry ?? null);
    setPreviewSeasonId(null);
    setLocalOverrideMode('result');
    setSelectedSwatchHex(computed.primary.bestColors[0].hex);
    setAvoidSwatchHex(computed.primary.avoidColors[0].hex);

    if (!awardedXpRef.current) {
      awardedXpRef.current = true;
      addXP(80);
    }

    saveUserProfile({ lastPersonalColorId: computed.primary.id });
    trackPersonalColorComplete({
      seasonId: computed.primary.id,
      baseSeason: computed.primary.baseSeason,
      undertone: computed.primary.undertone,
      confidence: computed.matchConfidence,
      lang,
    });

    try {
      const q = buildPersonalColorShareQuery(computed);
      window.history.replaceState({}, '', `${window.location.pathname}?${q}`);
    } catch {
      // Safe fallback if replaceState is restricted
    }
    scrollToStudio();
  };

  const handleSelectOption = (optionIdx: number) => {
    if (!startedTrackedRef.current) {
      startedTrackedRef.current = true;
      trackPersonalColorStart({ lang, source: 'quiz_start' });
    }

    const updated = [...answers];
    updated[currentStep] = optionIdx;
    setAnswers(updated);

    if (currentStep < PERSONAL_COLOR_QUESTIONS.length - 1) {
      setCurrentStep(currentStep + 1);
      return;
    }

    const finalAnswers = PERSONAL_COLOR_QUESTIONS.map((_, i) => updated[i] ?? 0);
    const computed = analyzePersonalColor(finalAnswers);
    finalizeDiagnosisResult(computed, { quizAnswers: finalAnswers });
  };

  const handleBackStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleRestartQuiz = (
    source: 'quiz_start' | 'spotlight_cta' | 'draping_duel' | 'pixel_scanner' = 'quiz_start'
  ) => {
    setAnswers([]);
    setCurrentStep(0);
    setCompletedAnswers(null);
    setCustomResult(null);
    setPixelTelemetry(null);
    setPreviewSeasonId(null);
    setLocalOverrideMode('taking-quiz');
    setSelectedSwatchHex(null);
    setAvoidSwatchHex(null);
    setSplitCompare(false);
    startedTrackedRef.current = true;
    trackPersonalColorStart({ lang, source });

    try {
      window.history.replaceState({}, '', window.location.pathname);
    } catch {
      // Safe fallback
    }
    scrollToStudio();
  };

  const handleInspectSeason = (seasonId: PersonalColorId) => {
    const target = getPersonalColorById(seasonId);
    if (!target) return;
    setCompletedAnswers(null);
    setCustomResult(null);
    setPixelTelemetry(null);
    setPreviewSeasonId(seasonId);
    setLocalOverrideMode('result');
    setSelectedSwatchHex(target.bestColors[0].hex);
    setAvoidSwatchHex(target.avoidColors[0].hex);
    trackPersonalColorDrapeToggle({
      action: 'matrix_preview',
      seasonId,
      lang,
    });
    scrollToStudio();
  };

  const handlePhotoSelect = (
    nextUrl: string | null,
    source: 'upload' | 'camera' = 'upload'
  ) => {
    setPhotoUrl((prev) => {
      if (prev && prev !== nextUrl) URL.revokeObjectURL(prev);
      return nextUrl;
    });
    if (activeResult && nextUrl) {
      trackPersonalColorDrapeToggle({
        action: source === 'camera' ? 'live_camera_capture' : 'upload_photo',
        seasonId: activeResult.primary.id,
        lang,
      });
    }
  };

  const handleClearPhoto = () => {
    setPhotoUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    if (activeResult) {
      trackPersonalColorDrapeToggle({
        action: 'clear_photo',
        seasonId: activeResult.primary.id,
        lang,
      });
    }
  };

  const handleCopyAndSelectSwatch = async (
    hex: string,
    role: 'best' | 'avoid'
  ) => {
    if (role === 'best') {
      setSelectedSwatchHex(hex);
    } else {
      setAvoidSwatchHex(hex);
      setSplitCompare(true);
    }
    if (activeResult) {
      trackPersonalColorDrapeToggle({
        action: 'select_swatch',
        seasonId: activeResult.primary.id,
        lang,
      });
      trackPersonalColorShare({
        method: 'hex_copy',
        seasonId: activeResult.primary.id,
        lang,
      });
    }
    try {
      await navigator.clipboard.writeText(hex.toUpperCase());
      setCopiedHex(hex);
      window.setTimeout(() => setCopiedHex(null), 1800);
    } catch {
      setCopiedHex(hex);
      window.setTimeout(() => setCopiedHex(null), 1800);
    }
  };

  const handleSaveCard = async () => {
    if (!activeResult || isSavingCard) return;
    try {
      setIsSavingCard(true);
      trackPersonalColorCardDownload({
        seasonId: activeResult.primary.id,
        lang,
        cardFormat: 'palette_card',
      });
      await downloadPersonalColorCard(activeResult, lang);
      setSavedCardNotice(true);
      window.setTimeout(() => setSavedCardNotice(false), 3200);
    } catch (err) {
      console.error('Failed to save personal color card:', err);
    } finally {
      setIsSavingCard(false);
    }
  };

  const handleSaveFourCut = async () => {
    if (!activeResult || isSavingFourCut) return;
    try {
      setIsSavingFourCut(true);
      trackPersonalColorCardDownload({
        seasonId: activeResult.primary.id,
        lang,
        cardFormat: 'four_cut',
      });
      await downloadPersonalColorFourCut(activeResult, lang, photoUrl);
      setSavedFourCutNotice(true);
      window.setTimeout(() => setSavedFourCutNotice(false), 3200);
    } catch (err) {
      console.error('Failed to save 4-cut photo strip:', err);
    } finally {
      setIsSavingFourCut(false);
    }
  };

  const buildShareUrl = () => {
    if (!activeResult) return 'https://kpulsequiz.com/personal-color';
    const origin =
      typeof window !== 'undefined'
        ? window.location.origin
        : 'https://kpulsequiz.com';
    const path = localizePath('/personal-color', lang);
    const query = buildPersonalColorShareQuery(activeResult);
    return `${origin}${path}?${query}`;
  };

  const handleCopyShareLink = async () => {
    if (!activeResult) return;
    const url = buildShareUrl();
    trackPersonalColorShare({
      method: 'link_copy',
      seasonId: activeResult.primary.id,
      lang,
    });
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2400);
    } catch {
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2400);
    }
  };

  const shareText = activeResult
    ? lang === 'ko'
      ? `나의 한국 12계절 퍼스널 컬러는 ${pickPersonalColorCopy(activeResult.primary.name, lang)} (${activeResult.primary.koreanLabel}) 입니다.`
      : lang === 'es'
      ? `Mi colorimetría coreana es ${pickPersonalColorCopy(activeResult.primary.name, lang)} (${activeResult.primary.koreanLabel}).`
      : lang === 'pt'
      ? `Minha coloração pessoal coreana é ${pickPersonalColorCopy(activeResult.primary.name, lang)} (${activeResult.primary.koreanLabel}).`
      : `My Korean 12-Season Personal Color is ${pickPersonalColorCopy(activeResult.primary.name, lang)} (${activeResult.primary.koreanLabel}).`
    : '';

  const shareUrl = buildShareUrl();
  const whatsappHref = `https://api.whatsapp.com/send?text=${encodeURIComponent(
    `${shareText} ${shareUrl}`
  )}`;
  const twitterHref = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    `${shareText} #KoreanPersonalColor #KBeauty`
  )}&url=${encodeURIComponent(shareUrl)}`;

  const filteredMatrixSeasons = useMemo(() => {
    if (matrixFilter === 'all') return PERSONAL_COLOR_SEASONS;
    return PERSONAL_COLOR_SEASONS.filter((s) => s.baseSeason === matrixFilter);
  }, [matrixFilter]);

  const answeredProgressDots = useMemo(() => {
    return PERSONAL_COLOR_QUESTIONS.map((q, idx) => {
      const optIdx = answers[idx];
      if (optIdx === undefined) return null;
      return q.options[optIdx]?.swatches[0] || null;
    });
  }, [answers]);

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#14151A]">
      {/* 1. EDITORIAL ATELIER HERO */}
      <section className="border-b border-stone-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 rounded-lg border border-stone-200 bg-[#FAF8F5] px-3 py-1.5 text-xs font-medium text-stone-700">
                <span className="flex items-center gap-1" aria-hidden="true">
                  <span className="w-2 h-2 rounded-full bg-[#F29479]" />
                  <span className="w-2 h-2 rounded-full bg-[#9EB7E5]" />
                  <span className="w-2 h-2 rounded-full bg-[#B8532E]" />
                  <span className="w-2 h-2 rounded-full bg-[#254AA5]" />
                </span>
                <span>{copy.eyebrow}</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-[#14151A] leading-[1.15]">
                {copy.headline}
              </h1>

              <p className="text-sm sm:text-base text-stone-600 max-w-2xl leading-relaxed">
                {copy.subhead}
              </p>
            </div>

            {/* Right: Spotlight Card (from ?season=...) OR 4-Season Atelier Sampler */}
            <div className="lg:col-span-5">
              {spotlightSeason ? (
                <div className="rounded-2xl border border-stone-200 bg-[#FAF8F5] p-5 space-y-4">
                  <div className="flex items-center justify-between gap-2 text-xs text-stone-600">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <Palette className="w-4 h-4 text-stone-700" strokeWidth={1.5} />
                      <span>{copy.spotlightBadge}</span>
                    </span>
                    <span className="font-mono text-stone-500">
                      {spotlightSeason.koreanLabel}
                    </span>
                  </div>

                  <div>
                    <h2 className="text-xl font-semibold text-[#14151A]">
                      {pickPersonalColorCopy(spotlightSeason.name, lang)}
                    </h2>
                    <p className="text-xs text-stone-600 mt-1 leading-relaxed">
                      {pickPersonalColorCopy(spotlightSeason.tagline, lang)}
                    </p>
                  </div>

                  <div className="grid grid-cols-4 gap-2">
                    {spotlightSeason.bestColors.slice(0, 8).map((sw) => (
                      <div key={sw.hex} className="space-y-1">
                        <div
                          className="h-9 rounded-lg border border-stone-900/10"
                          style={{ backgroundColor: sw.hex }}
                        />
                        <div className="font-mono text-[10px] text-stone-500 text-center tabular-nums">
                          {sw.hex}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleRestartQuiz('spotlight_cta')}
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#14151A] hover:bg-stone-800 text-white px-4 py-2.5 text-xs font-medium transition-colors"
                    >
                      <span>{copy.spotlightCta}</span>
                      <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleInspectSeason(spotlightSeason.id)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-[#14151A] px-3.5 py-2.5 text-xs font-medium transition-colors"
                    >
                      <span>{copy.spotlightInspect}</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-stone-200 bg-[#FAF8F5] p-5 space-y-4">
                  <div className="flex items-center justify-between gap-2 text-xs text-stone-600">
                    <span className="font-medium text-[#14151A]">
                      {copy.samplerTitle}
                    </span>
                    <span className="font-mono text-[11px] text-stone-500">
                      12 TONES
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {(
                      [
                        'spring-light',
                        'summer-mute',
                        'autumn-deep',
                        'winter-bright',
                      ] as PersonalColorId[]
                    ).map((id) => {
                      const s = getPersonalColorById(id)!;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => handleInspectSeason(id)}
                          className="w-full rounded-xl border border-stone-200 bg-white hover:border-stone-300 p-2.5 flex items-center justify-between gap-3 text-left transition-colors"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-[#14151A] truncate">
                              {pickPersonalColorCopy(s.name, lang)}
                            </div>
                            <div className="text-[11px] font-mono text-stone-500">
                              {s.koreanLabel}
                            </div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            {s.bestColors.slice(0, 5).map((sw) => (
                              <span
                                key={sw.hex}
                                className="w-5 h-5 rounded-md border border-stone-900/10"
                                style={{ backgroundColor: sw.hex }}
                              />
                            ))}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="pt-1 border-t border-stone-200/80 text-[11px] text-stone-500 font-mono">
                    {copy.samplerMeta}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. MAIN STUDIO WORKSPACE (3 MODES OR RESULT) */}
      <section
        ref={studioRef}
        id="color-studio"
        className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10"
      >
        {!activeResult ? (
          <div className="space-y-6">
            {/* 3-Mode Studio Switcher */}
            <div className="inline-flex flex-wrap items-center gap-1.5 rounded-xl border border-stone-200 bg-white p-1.5">
              <button
                type="button"
                onClick={() => setDiagnosisMode('duel')}
                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                  diagnosisMode === 'duel'
                    ? 'bg-[#14151A] text-white'
                    : 'text-stone-700 hover:bg-stone-50'
                }`}
              >
                <Video className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>{extras.modeDuelLabel}</span>
                <span
                  className={`rounded px-1.5 py-0.5 text-[10px] font-mono ${
                    diagnosisMode === 'duel'
                      ? 'bg-white/15 text-white'
                      : 'bg-stone-100 text-stone-600'
                  }`}
                >
                  {extras.modeDuelBadge}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setDiagnosisMode('scanner')}
                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                  diagnosisMode === 'scanner'
                    ? 'bg-[#14151A] text-white'
                    : 'text-stone-700 hover:bg-stone-50'
                }`}
              >
                <Crosshair className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>{extras.modeScannerLabel}</span>
              </button>

              <button
                type="button"
                onClick={() => setDiagnosisMode('quiz')}
                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                  diagnosisMode === 'quiz'
                    ? 'bg-[#14151A] text-white'
                    : 'text-stone-700 hover:bg-stone-50'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>{extras.modeQuizLabel}</span>
              </button>
            </div>

            {diagnosisMode === 'duel' ? (
              <DrapingDuelStage
                lang={lang}
                photoUrl={photoUrl}
                onPhotoSelect={handlePhotoSelect}
                onFirstInteraction={() => {
                  if (!startedTrackedRef.current) {
                    startedTrackedRef.current = true;
                    trackPersonalColorStart({ lang, source: 'draping_duel' });
                  }
                }}
                onCameraStart={() =>
                  trackPersonalColorDrapeToggle({
                    action: 'live_camera_start',
                    seasonId: 'duel-stage',
                    lang,
                  })
                }
                onCameraCapture={() =>
                  trackPersonalColorDrapeToggle({
                    action: 'live_camera_capture',
                    seasonId: 'duel-stage',
                    lang,
                  })
                }
                onComplete={(res) => finalizeDiagnosisResult(res)}
              />
            ) : diagnosisMode === 'scanner' ? (
              <PixelScannerStage
                lang={lang}
                photoUrl={photoUrl}
                onPhotoSelect={(nextUrl) => handlePhotoSelect(nextUrl, 'upload')}
                onComplete={(res, telemetry) => {
                  if (!startedTrackedRef.current) {
                    startedTrackedRef.current = true;
                    trackPersonalColorStart({ lang, source: 'pixel_scanner' });
                  }
                  finalizeDiagnosisResult(res, { telemetry });
                }}
              />
            ) : (
              /* === 10-STEP VISUAL DRAPING DIAGNOSTIC === */
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 rounded-2xl border border-stone-200 bg-white p-5 sm:p-8 space-y-6">
              {/* Top Step Bar */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-stone-100 border border-stone-200 text-xs font-medium text-stone-700">
                      {copy.categoryLabels[activeQuestion.category]}
                    </span>
                    <span className="text-xs font-mono text-stone-500 tabular-nums">
                      {copy.stepLabel} {currentStep + 1} {copy.ofLabel}{' '}
                      {PERSONAL_COLOR_QUESTIONS.length}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleBackStep}
                      disabled={currentStep === 0}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 disabled:opacity-40 disabled:pointer-events-none text-xs font-medium text-stone-700 transition-colors"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
                      <span>{copy.backLabel}</span>
                    </button>
                    {answers.length > 0 && (
                      <button
                        type="button"
                        onClick={() => handleRestartQuiz('quiz_start')}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-xs font-medium text-stone-600 transition-colors"
                      >
                        <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
                        <span>{copy.restartLabel}</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Progress Track */}
                <div className="h-1.5 w-full rounded-full bg-stone-200 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#14151A] transition-[width] duration-300"
                    style={{
                      width: `${Math.round(
                        ((currentStep + 1) / PERSONAL_COLOR_QUESTIONS.length) *
                          100
                      )}%`,
                    }}
                  />
                </div>
              </div>

              {/* Prompt & Hint */}
              <div className="space-y-2">
                <h2 className="text-xl sm:text-2xl font-semibold text-[#14151A] leading-snug">
                  {pickPersonalColorCopy(activeQuestion.prompt, lang)}
                </h2>
                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                  {pickPersonalColorCopy(activeQuestion.hint, lang)}
                </p>
              </div>

              {/* 2x2 Visual Draping Options */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {activeQuestion.options.map((opt, idx) => {
                  const isSelected = answers[currentStep] === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectOption(idx)}
                      className={`group rounded-xl border p-4 text-left transition-colors flex flex-col justify-between gap-3 ${
                        isSelected
                          ? 'border-[#14151A] bg-stone-50 ring-1 ring-[#14151A]'
                          : 'border-stone-200 bg-white hover:border-stone-400 hover:bg-[#FAF8F5]'
                      }`}
                    >
                      {/* Tactile Swatch Strip */}
                      <div className="flex items-stretch gap-1.5 h-10 w-full">
                        {opt.swatches.map((hex) => (
                          <span
                            key={hex}
                            className="flex-1 rounded-lg border border-stone-900/10"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-sm font-semibold text-[#14151A] leading-snug">
                            {pickPersonalColorCopy(opt.label, lang)}
                          </span>
                          {isSelected && (
                            <Check
                              className="w-4 h-4 text-[#14151A] shrink-0 mt-0.5"
                              strokeWidth={1.75}
                            />
                          )}
                        </div>
                        <p className="text-xs text-stone-600 leading-relaxed">
                          {pickPersonalColorCopy(opt.detail, lang)}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right: Live Draping Log */}
            <aside className="lg:col-span-4 rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 space-y-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#14151A]">
                  <SlidersHorizontal
                    className="w-4 h-4 text-stone-500"
                    strokeWidth={1.5}
                  />
                  <span>{copy.progressCardTitle}</span>
                </div>
                <span className="font-mono text-xs text-stone-500 tabular-nums">
                  {answers.filter((a) => a !== undefined).length}/
                  {PERSONAL_COLOR_QUESTIONS.length}
                </span>
              </div>

              <div className="grid grid-cols-5 gap-2">
                {answeredProgressDots.map((hex, i) => (
                  <div
                    key={i}
                    className="h-10 rounded-lg border border-stone-200 flex items-center justify-center text-[11px] font-mono text-stone-400 tabular-nums"
                    style={hex ? { backgroundColor: hex } : undefined}
                  >
                    {!hex ? i + 1 : ''}
                  </div>
                ))}
              </div>

              <p className="text-xs text-stone-600 leading-relaxed">
                {copy.progressEmpty}
              </p>

              <div className="pt-3 border-t border-stone-100 grid grid-cols-2 gap-2 text-xs text-stone-600">
                <div className="rounded-lg bg-[#FAF8F5] border border-stone-200/70 px-3 py-2">
                  <div className="text-[11px] text-stone-500">
                    {copy.axisShort.warmCool[0]} / {copy.axisShort.warmCool[1]}
                  </div>
                  <div className="font-medium text-[#14151A] mt-0.5">
                    {copy.categoryLabels.undertone}
                  </div>
                </div>
                <div className="rounded-lg bg-[#FAF8F5] border border-stone-200/70 px-3 py-2">
                  <div className="text-[11px] text-stone-500">
                    {copy.axisShort.lightDeep[0]} / {copy.axisShort.lightDeep[1]}
                  </div>
                  <div className="font-medium text-[#14151A] mt-0.5">
                    {copy.categoryLabels.drape}
                  </div>
                </div>
                <div className="rounded-lg bg-[#FAF8F5] border border-stone-200/70 px-3 py-2">
                  <div className="text-[11px] text-stone-500">
                    {copy.axisShort.clearMute[0]} / {copy.axisShort.clearMute[1]}
                  </div>
                  <div className="font-medium text-[#14151A] mt-0.5">
                    {copy.categoryLabels.features}
                  </div>
                </div>
                <div className="rounded-lg bg-[#FAF8F5] border border-stone-200/70 px-3 py-2">
                  <div className="text-[11px] text-stone-500">
                    {copy.axisShort.contrast[0]} / {copy.axisShort.contrast[1]}
                  </div>
                  <div className="font-medium text-[#14151A] mt-0.5">
                    {copy.categoryLabels.contrast}
                  </div>
                </div>
              </div>
            </aside>
          </div>
            )}
          </div>
        ) : (
          /* === STUDIO RESULT DASHBOARD === */
          <div className="space-y-8">
            {/* Shared / Specimen Context Strip */}
            {(isSpecimenView || isSharedView) && (
              <div className="rounded-xl border border-stone-200 bg-white px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-medium text-stone-700">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: activeResult.primary.accentHex }}
                  />
                  <span>
                    {isSpecimenView ? copy.specimenNotice : copy.sharedNotice}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleRestartQuiz('quiz_start')}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#14151A] hover:bg-stone-800 text-white px-3.5 py-2 text-xs font-medium transition-colors"
                >
                  <span>{copy.takeOwnCta}</span>
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                </button>
              </div>
            )}

            {/* Official Season Card + 4-Axis Profile */}
            <div className="rounded-2xl border border-stone-200 bg-white overflow-hidden">
              <div
                className="px-5 sm:px-8 py-3 flex items-center justify-between gap-3 text-xs font-mono"
                style={{
                  backgroundColor: activeResult.primary.accentHex,
                  color: isLightHex(activeResult.primary.accentHex)
                    ? '#14151A'
                    : '#FFFFFF',
                }}
              >
                <span className="font-semibold">
                  {activeResult.primary.undertone === 'warm'
                    ? copy.warmUndertone
                    : copy.coolUndertone}{' '}
                  · {copy.baseSeasonNames[activeResult.primary.baseSeason]}
                </span>
                <span className="tabular-nums font-semibold">
                  {activeResult.matchConfidence}% {copy.confidenceLabel} ·{' '}
                  {activeResult.serialCode}
                </span>
              </div>

              <div className="p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-7 space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-1 rounded-md border border-stone-200 bg-[#FAF8F5] text-xs font-mono text-stone-700">
                      {activeResult.primary.koreanLabel}
                    </span>
                    <span className="px-2.5 py-1 rounded-md border border-stone-200 bg-[#FAF8F5] text-xs font-mono text-stone-500">
                      CODE {activeResult.primary.shortCode}
                    </span>
                  </div>

                  <div>
                    <h2 className="text-2xl sm:text-3xl font-semibold text-[#14151A] tracking-tight">
                      {pickPersonalColorCopy(activeResult.primary.name, lang)}
                    </h2>
                    <p className="text-sm font-medium text-stone-700 mt-1">
                      {pickPersonalColorCopy(activeResult.primary.tagline, lang)}
                    </p>
                  </div>

                  <p className="text-sm text-stone-600 leading-relaxed">
                    {pickPersonalColorCopy(activeResult.primary.summary, lang)}
                  </p>

                  {pixelTelemetry && (
                    <div className="rounded-xl border border-stone-200 bg-[#FAF8F5] p-3.5 space-y-2">
                      <div className="text-[11px] font-mono text-stone-500">
                        {extras.telemetryTitle}
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-xs">
                        {[
                          { label: extras.telemetrySkin, hex: pixelTelemetry.skinHex },
                          { label: extras.telemetryHair, hex: pixelTelemetry.hairHex },
                          { label: extras.telemetryEye, hex: pixelTelemetry.eyeHex },
                        ].map((m) => (
                          <span
                            key={m.label}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-2.5 py-1 font-mono text-[11px] text-[#14151A] tabular-nums"
                          >
                            <span
                              className="w-3 h-3 rounded-full border border-stone-900/15"
                              style={{ backgroundColor: m.hex }}
                            />
                            <span>
                              {m.label} {m.hex}
                            </span>
                          </span>
                        ))}
                        <span className="font-mono text-[11px] text-stone-600 tabular-nums">
                          {extras.telemetryIta} {pixelTelemetry.analysis.itaAngle}° ·{' '}
                          {extras.telemetryContrast} {pixelTelemetry.analysis.contrastDeltaL}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Closest Runner-up & Sister Season */}
                  <div className="flex flex-wrap gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        handleInspectSeason(activeResult.secondary.id)
                      }
                      className="rounded-xl border border-stone-200 bg-[#FAF8F5] hover:border-stone-300 px-3.5 py-2 text-left transition-colors"
                    >
                      <div className="text-[11px] text-stone-500">
                        {copy.runnerUpLabel}
                      </div>
                      <div className="text-xs font-semibold text-[#14151A] mt-0.5 flex items-center gap-1.5">
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-stone-900/15"
                          style={{
                            backgroundColor: activeResult.secondary.accentHex,
                          }}
                        />
                        <span>
                          {pickPersonalColorCopy(
                            activeResult.secondary.name,
                            lang
                          )}
                        </span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleInspectSeason(activeResult.sisterSeason.id)
                      }
                      className="rounded-xl border border-stone-200 bg-[#FAF8F5] hover:border-stone-300 px-3.5 py-2 text-left transition-colors"
                    >
                      <div className="text-[11px] text-stone-500">
                        {copy.sisterLabel}
                      </div>
                      <div className="text-xs font-semibold text-[#14151A] mt-0.5 flex items-center gap-1.5">
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-stone-900/15"
                          style={{
                            backgroundColor:
                              activeResult.sisterSeason.accentHex,
                          }}
                        />
                        <span>
                          {pickPersonalColorCopy(
                            activeResult.sisterSeason.name,
                            lang
                          )}
                        </span>
                      </div>
                    </button>
                  </div>
                </div>

                {/* 4-Axis Balance Bars */}
                <div className="lg:col-span-5 rounded-xl border border-stone-200 bg-[#FAF8F5] p-5 space-y-4">
                  <div className="text-xs font-semibold text-[#14151A]">
                    {copy.axesHeading}
                  </div>
                  {[
                    {
                      pair: copy.axisShort.warmCool,
                      pct: activeResult.meters.warmPct,
                    },
                    {
                      pair: copy.axisShort.lightDeep,
                      pct: activeResult.meters.lightPct,
                    },
                    {
                      pair: copy.axisShort.clearMute,
                      pct: activeResult.meters.clearPct,
                    },
                    {
                      pair: copy.axisShort.contrast,
                      pct: activeResult.meters.contrastPct,
                    },
                  ].map((row) => (
                    <div key={row.pair[0]} className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] text-stone-600 font-medium">
                        <span>{row.pair[0]}</span>
                        <span className="font-mono text-[#14151A] tabular-nums">
                          {row.pct}%
                        </span>
                        <span>{row.pair[1]}</span>
                      </div>
                      <div className="relative h-2 rounded-full bg-stone-200">
                        <div
                          className="absolute top-0 bottom-0 left-1/2 w-px bg-stone-400/60"
                          aria-hidden="true"
                        />
                        <span
                          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full border-2 border-[#14151A]"
                          style={{
                            left: `${row.pct}%`,
                            backgroundColor: activeResult.primary.accentHex,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Swatches + Interactive Virtual Drape Mirror */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left 7 Cols: Best 8 & Avoid 4 Swatch Grid */}
              <div className="lg:col-span-7 space-y-6">
                <div className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 space-y-4">
                  <div>
                    <h3 className="text-base font-semibold text-[#14151A]">
                      {copy.best8Heading}
                    </h3>
                    <p className="text-xs text-stone-600 mt-0.5">
                      {copy.best8Hint}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {activeResult.primary.bestColors.map((sw) => {
                      const isActive =
                        activeBestHex.toUpperCase() === sw.hex.toUpperCase();
                      const isCopied = copiedHex === sw.hex;
                      return (
                        <button
                          key={sw.hex}
                          type="button"
                          onClick={() =>
                            handleCopyAndSelectSwatch(sw.hex, 'best')
                          }
                          className={`rounded-xl border p-2 text-left transition-colors ${
                            isActive
                              ? 'border-[#14151A] ring-1 ring-[#14151A] bg-stone-50'
                              : 'border-stone-200 bg-white hover:border-stone-300'
                          }`}
                        >
                          <div
                            className="h-16 rounded-lg border border-stone-900/10"
                            style={{ backgroundColor: sw.hex }}
                          />
                          <div className="mt-2 px-0.5">
                            <div className="text-xs font-medium text-[#14151A] truncate">
                              {pickPersonalColorCopy(sw.name, lang)}
                            </div>
                            <div className="flex items-center justify-between gap-1 mt-0.5 text-[11px] font-mono text-stone-500 tabular-nums">
                              <span>
                                {isCopied
                                  ? copy.copiedHexLabel
                                  : sw.hex.toUpperCase()}
                              </span>
                              {isCopied ? (
                                <Check
                                  className="w-3 h-3 text-emerald-700"
                                  strokeWidth={1.75}
                                />
                              ) : (
                                <Copy className="w-3 h-3" strokeWidth={1.5} />
                              )}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Avoid 4 Swatches */}
                <div className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 space-y-4">
                  <div>
                    <h3 className="text-base font-semibold text-[#14151A]">
                      {copy.avoid4Heading}
                    </h3>
                    <p className="text-xs text-stone-600 mt-0.5">
                      {copy.avoid4Hint}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {activeResult.primary.avoidColors.map((sw) => {
                      const isSelectedAvoid =
                        splitCompare &&
                        activeAvoidHex.toUpperCase() === sw.hex.toUpperCase();
                      const isCopied = copiedHex === sw.hex;
                      return (
                        <button
                          key={sw.hex}
                          type="button"
                          onClick={() =>
                            handleCopyAndSelectSwatch(sw.hex, 'avoid')
                          }
                          className={`rounded-xl border p-2.5 text-left transition-colors ${
                            isSelectedAvoid
                              ? 'border-[#14151A] ring-1 ring-[#14151A] bg-stone-50'
                              : 'border-stone-200 bg-white hover:border-stone-300'
                          }`}
                        >
                          <div className="relative h-11 rounded-lg border border-stone-900/10 overflow-hidden">
                            <div
                              className="w-full h-full"
                              style={{ backgroundColor: sw.hex }}
                            />
                            <span
                              aria-hidden="true"
                              className="absolute inset-0 flex items-center justify-center"
                            >
                              <span
                                className="w-full h-0.5 -rotate-12 opacity-60"
                                style={{
                                  backgroundColor: isLightHex(sw.hex)
                                    ? '#14151A'
                                    : '#FFFFFF',
                                }}
                              />
                            </span>
                          </div>
                          <div className="mt-2">
                            <div className="text-xs font-medium text-stone-700 truncate">
                              {pickPersonalColorCopy(sw.name, lang)}
                            </div>
                            <div className="text-[11px] font-mono text-stone-500 tabular-nums mt-0.5">
                              {isCopied
                                ? copy.copiedHexLabel
                                : sw.hex.toUpperCase()}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right 5 Cols: Local Virtual Drape Mirror (Live Camera + Before/After Slider) */}
              <DrapeMirrorPanel
                lang={lang}
                seasonId={activeResult.primary.id}
                baseSeason={activeResult.primary.baseSeason}
                activeBestHex={activeBestHex}
                activeAvoidHex={activeAvoidHex}
                splitCompare={splitCompare}
                onToggleSplit={(next) => {
                  setSplitCompare(next);
                  trackPersonalColorDrapeToggle({
                    action: 'split_compare',
                    seasonId: activeResult.primary.id,
                    swatchHex: next ? activeAvoidHex : activeBestHex,
                    lang,
                  });
                }}
                photoUrl={photoUrl}
                onPhotoSelect={handlePhotoSelect}
                onClearPhoto={handleClearPhoto}
                onLiveCameraStart={() =>
                  trackPersonalColorDrapeToggle({
                    action: 'live_camera_start',
                    seasonId: activeResult.primary.id,
                    lang,
                  })
                }
                onLiveCameraCapture={() =>
                  trackPersonalColorDrapeToggle({
                    action: 'live_camera_capture',
                    seasonId: activeResult.primary.id,
                    lang,
                  })
                }
                onSliderChange={() =>
                  trackPersonalColorDrapeToggle({
                    action: 'split_slider',
                    seasonId: activeResult.primary.id,
                    swatchHex: activeBestHex,
                    lang,
                  })
                }
              />
            </div>

            {/* Action Bar: PNG Exports (4-Cut Strip + 9:16 Palette Card) & Sharing */}
            <div className="rounded-2xl border border-stone-200 bg-white p-4 sm:p-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleSaveFourCut}
                disabled={isSavingFourCut}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#14151A] hover:bg-stone-800 disabled:opacity-60 text-white px-5 py-3 text-xs sm:text-sm font-medium transition-colors"
              >
                <Camera className="w-4 h-4" strokeWidth={1.5} />
                <span>
                  {isSavingFourCut
                    ? extras.savingFourCutLabel
                    : savedFourCutNotice
                    ? extras.savedFourCutLabel
                    : extras.saveFourCutLabel}
                </span>
              </button>

              <button
                type="button"
                onClick={handleSaveCard}
                disabled={isSavingCard}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-stone-300 bg-[#FAF8F5] hover:bg-stone-100 disabled:opacity-60 text-[#14151A] px-4 py-3 text-xs sm:text-sm font-medium transition-colors"
              >
                <Download className="w-4 h-4" strokeWidth={1.5} />
                <span>
                  {isSavingCard
                    ? copy.savingCardLabel
                    : savedCardNotice
                    ? copy.savedCardLabel
                    : copy.saveCardLabel}
                </span>
              </button>

              <button
                type="button"
                onClick={handleCopyShareLink}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-[#14151A] px-4 py-3 text-xs font-medium transition-colors"
              >
                {copiedLink ? (
                  <Check className="w-4 h-4 text-emerald-700" strokeWidth={1.5} />
                ) : (
                  <Share2 className="w-4 h-4" strokeWidth={1.5} />
                )}
                <span>
                  {copiedLink ? copy.copiedLinkLabel : copy.copyLinkLabel}
                </span>
              </button>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackPersonalColorShare({
                    method: 'whatsapp',
                    seasonId: activeResult.primary.id,
                    lang,
                  })
                }
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-[#14151A] px-4 py-3 text-xs font-medium transition-colors"
              >
                <span>{copy.shareWhatsapp}</span>
              </a>

              <a
                href={twitterHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackPersonalColorShare({
                    method: 'twitter',
                    seasonId: activeResult.primary.id,
                    lang,
                  })
                }
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-[#14151A] px-4 py-3 text-xs font-medium transition-colors"
              >
                <span>{copy.shareX}</span>
              </a>

              <button
                type="button"
                onClick={() => handleRestartQuiz('quiz_start')}
                className="sm:ml-auto inline-flex items-center justify-center gap-1.5 rounded-xl border border-stone-200 bg-[#FAF8F5] hover:bg-stone-100 text-stone-700 px-4 py-3 text-xs font-medium transition-colors"
              >
                <RotateCcw className="w-4 h-4" strokeWidth={1.5} />
                <span>{copy.retakeLabel}</span>
              </button>
            </div>

            {/* K-Beauty Makeup & Seoul Wardrobe Prescription */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 space-y-4">
                <div className="flex items-center gap-2 text-base font-semibold text-[#14151A]">
                  <Droplets className="w-4 h-4 text-stone-600" strokeWidth={1.5} />
                  <h3>{copy.makeupHeading}</h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    {
                      label: copy.lipLabel,
                      hex: activeResult.primary.makeup.lip.hex,
                      value: pickPersonalColorCopy(
                        activeResult.primary.makeup.lip.shade,
                        lang
                      ),
                    },
                    {
                      label: copy.blushLabel,
                      hex: activeResult.primary.makeup.blush.hex,
                      value: pickPersonalColorCopy(
                        activeResult.primary.makeup.blush.shade,
                        lang
                      ),
                    },
                    {
                      label: copy.eyeLabel,
                      hex: activeResult.primary.makeup.eye.hex,
                      value: pickPersonalColorCopy(
                        activeResult.primary.makeup.eye.shade,
                        lang
                      ),
                    },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-xl border border-stone-200 bg-[#FAF8F5] p-3.5 flex items-start gap-3"
                    >
                      <span
                        className="w-8 h-8 rounded-full border border-stone-900/10 shrink-0 mt-0.5"
                        style={{ backgroundColor: item.hex }}
                      />
                      <div className="min-w-0">
                        <div className="text-[11px] font-medium text-stone-500">
                          {item.label}
                        </div>
                        <div className="text-xs font-semibold text-[#14151A] mt-0.5 leading-snug">
                          {item.value}
                        </div>
                        <div className="text-[10px] font-mono text-stone-500 mt-0.5">
                          {item.hex}
                        </div>
                      </div>
                    </div>
                  ))}

                  <div className="rounded-xl border border-stone-200 bg-[#FAF8F5] p-3.5 flex items-start gap-3">
                    <Sun className="w-5 h-5 text-stone-600 shrink-0 mt-0.5" strokeWidth={1.5} />
                    <div>
                      <div className="text-[11px] font-medium text-stone-500">
                        {copy.finishLabel}
                      </div>
                      <div className="text-xs font-semibold text-[#14151A] mt-0.5 leading-snug">
                        {pickPersonalColorCopy(
                          activeResult.primary.makeup.finish,
                          lang
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 space-y-4">
                <div className="flex items-center gap-2 text-base font-semibold text-[#14151A]">
                  <Layers className="w-4 h-4 text-stone-600" strokeWidth={1.5} />
                  <h3>{copy.stylingHeading}</h3>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="rounded-xl border border-stone-200 bg-[#FAF8F5] p-3.5">
                    <div className="text-[11px] font-medium text-stone-500">
                      {copy.metalsLabel}
                    </div>
                    <div className="font-semibold text-[#14151A] mt-0.5">
                      {pickPersonalColorCopy(
                        activeResult.primary.styling.metals,
                        lang
                      )}
                    </div>
                  </div>
                  <div className="rounded-xl border border-stone-200 bg-[#FAF8F5] p-3.5">
                    <div className="text-[11px] font-medium text-stone-500">
                      {copy.hairLabel}
                    </div>
                    <div className="font-semibold text-[#14151A] mt-0.5">
                      {pickPersonalColorCopy(
                        activeResult.primary.styling.hairColors,
                        lang
                      )}
                    </div>
                  </div>
                  <div className="rounded-xl border border-stone-200 bg-[#FAF8F5] p-3.5">
                    <div className="text-[11px] font-medium text-stone-500">
                      {copy.fabricsLabel}
                    </div>
                    <div className="font-semibold text-[#14151A] mt-0.5">
                      {pickPersonalColorCopy(
                        activeResult.primary.styling.fabrics,
                        lang
                      )}
                    </div>
                  </div>
                  <div className="rounded-xl border border-stone-200 bg-[#FAF8F5] p-3.5">
                    <div className="text-[11px] font-medium text-stone-500">
                      {copy.seoulVibeLabel}
                    </div>
                    <div className="font-semibold text-[#14151A] mt-0.5">
                      {pickPersonalColorCopy(
                        activeResult.primary.styling.seoulVibe,
                        lang
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* K-Pop Palette Inspiration & Cross-Studio Links */}
            <div className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 space-y-5">
              <div>
                <div className="flex items-center gap-2 text-base font-semibold text-[#14151A]">
                  <Eye className="w-4 h-4 text-stone-600" strokeWidth={1.5} />
                  <h3>{copy.idolHeading}</h3>
                </div>
                <p className="text-xs text-stone-500 mt-1">
                  {copy.idolDisclaimer}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {activeResult.primary.idolReferences.map((ref) => (
                  <div
                    key={ref.name}
                    className="rounded-xl border border-stone-200 bg-[#FAF8F5] p-4 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#14151A]">
                        {ref.name}
                      </span>
                      <span className="text-[11px] font-mono text-stone-500">
                        {ref.group}
                      </span>
                    </div>
                    <p className="text-xs text-stone-600 leading-relaxed">
                      {pickPersonalColorCopy(ref.note, lang)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-stone-200 space-y-3">
                <div className="text-xs font-medium text-stone-500">
                  {copy.bridgesHeading}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <Link
                    href={localizePath(
                      `/chemistry/${activeResult.primary.relatedChemistryGroup}`,
                      lang
                    )}
                    onClick={() =>
                      trackPersonalColorCtaClick({
                        target: 'chemistry',
                        seasonId: activeResult.primary.id,
                        lang,
                      })
                    }
                    className="rounded-xl border border-stone-200 bg-[#FAF8F5] hover:bg-stone-100 p-3.5 flex items-center justify-between gap-2 text-xs font-medium text-[#14151A] transition-colors"
                  >
                    <span>{copy.bridgeChemistry}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                  </Link>

                  <Link
                    href={localizePath('/korean-name', lang)}
                    onClick={() =>
                      trackPersonalColorCtaClick({
                        target: 'korean_name',
                        seasonId: activeResult.primary.id,
                        lang,
                      })
                    }
                    className="rounded-xl border border-stone-200 bg-[#FAF8F5] hover:bg-stone-100 p-3.5 flex items-center justify-between gap-2 text-xs font-medium text-[#14151A] transition-colors"
                  >
                    <span>{copy.bridgeKoreanName}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                  </Link>

                  <Link
                    href={localizePath(
                      `/quiz/${activeResult.primary.relatedQuizSlug}`,
                      lang
                    )}
                    onClick={() =>
                      trackPersonalColorCtaClick({
                        target: 'quiz',
                        seasonId: activeResult.primary.id,
                        lang,
                      })
                    }
                    className="rounded-xl border border-stone-200 bg-[#FAF8F5] hover:bg-stone-100 p-3.5 flex items-center justify-between gap-2 text-xs font-medium text-[#14151A] transition-colors"
                  >
                    <span>{copy.bridgeQuiz}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 3. ALWAYS-RENDERED 12-SEASON REFERENCE MATRIX (SEO & ADSENSE CONTENT) */}
      <section className="border-t border-stone-200 bg-white py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <h2 className="text-2xl font-semibold text-[#14151A] tracking-tight">
                {copy.matrixHeading}
              </h2>
              <p className="text-sm text-stone-600 max-w-2xl leading-relaxed">
                {copy.matrixDesc}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(
                ['all', 'spring', 'summer', 'autumn', 'winter'] as const
              ).map((tab) => {
                const isActive = matrixFilter === tab;
                const label =
                  tab === 'all'
                    ? copy.matrixFilterAll
                    : copy.baseSeasonNames[tab];
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setMatrixFilter(tab)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
                      isActive
                        ? 'bg-[#14151A] text-white border-[#14151A]'
                        : 'bg-[#FAF8F5] text-stone-700 border-stone-200 hover:bg-stone-100'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredMatrixSeasons.map((season) => (
              <div
                key={season.id}
                className="rounded-xl border border-stone-200 bg-[#FAF8F5] p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-semibold text-[#14151A]">
                        {pickPersonalColorCopy(season.name, lang)}
                      </h3>
                      <div className="text-xs font-mono text-stone-500 mt-0.5">
                        {season.koreanLabel} · {season.shortCode}
                      </div>
                    </div>
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-stone-900/15 shrink-0 mt-1"
                      style={{ backgroundColor: season.accentHex }}
                    />
                  </div>

                  <div className="grid grid-cols-5 gap-1.5">
                    {season.bestColors.slice(0, 5).map((sw) => (
                      <div key={sw.hex} className="space-y-1">
                        <div
                          className="h-8 rounded-md border border-stone-900/10"
                          style={{ backgroundColor: sw.hex }}
                        />
                        <div className="font-mono text-[9px] text-stone-500 text-center tabular-nums">
                          {sw.hex}
                        </div>
                      </div>
                    ))}
                  </div>

                  <p className="text-xs text-stone-600 leading-relaxed">
                    {pickPersonalColorCopy(season.tagline, lang)}
                  </p>
                </div>

                <div className="pt-3 border-t border-stone-200/80 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-stone-500 truncate">
                    {pickPersonalColorCopy(season.makeup.lip.shade, lang)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleInspectSeason(season.id)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#14151A] hover:underline shrink-0"
                  >
                    <span>{copy.inspectPaletteBtn}</span>
                    <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. FAQ SECTION (MATCHES JSON-LD EXACTLY) */}
      <section className="border-t border-stone-200 bg-[#FAF8F5] py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-6">
          <h2 className="text-2xl font-semibold text-[#14151A] tracking-tight">
            {copy.faqHeading}
          </h2>
          <div className="space-y-3">
            {faqs.map((faq) => (
              <div
                key={faq.question}
                className="rounded-xl border border-stone-200 bg-white p-5 space-y-2"
              >
                <h3 className="text-sm sm:text-base font-semibold text-[#14151A]">
                  {faq.question}
                </h3>
                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
