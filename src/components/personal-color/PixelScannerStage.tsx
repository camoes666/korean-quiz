'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Camera,
  Crosshair,
  RotateCcw,
  Sun,
  Upload,
} from 'lucide-react';
import type { Language } from '@/lib/translations';
import {
  analyzePixelsToAxes,
  sampleAverageHexFromCanvas,
  type PixelScanAnalysis,
} from '@/lib/colorScience';
import {
  analyzePersonalColorFromAxes,
  type PersonalColorResult,
} from '@/lib/personalColorEngine';

export interface PixelTelemetrySummary {
  skinHex: string;
  hairHex: string;
  eyeHex: string;
  analysis: PixelScanAnalysis;
}

interface PixelScannerStageProps {
  lang: Language;
  photoUrl: string | null;
  onPhotoSelect: (nextUrl: string | null) => void;
  onComplete: (
    result: PersonalColorResult,
    telemetry: PixelTelemetrySummary
  ) => void;
}

type PinKey = 'skin' | 'hair' | 'eye';

interface PinCoord {
  x: number; // 0..1
  y: number; // 0..1
}

const DEFAULT_PINS: Record<PinKey, PinCoord> = {
  hair: { x: 0.5, y: 0.2 },
  eye: { x: 0.42, y: 0.42 },
  skin: { x: 0.57, y: 0.57 },
};

const CANVAS_W = 480;
const CANVAS_H = 600;

interface ScannerCopy {
  title: string;
  desc: string;
  uploadBtn: string;
  selfieBtn: string;
  emptyTitle: string;
  emptyHint: string;
  dragHint: string;
  resetPins: string;
  pins: Record<PinKey, { label: string; hint: string }>;
  lightingLabel: string;
  lightingWarmLamp: string;
  lightingDaylight: string;
  lightingCoolShade: string;
  analyzeBtn: string;
  privacyNote: string;
  metricsLabel: string;
  itaLabel: string;
  contrastLabel: string;
}

const SCANNER_COPY: Record<'en' | 'es' | 'pt' | 'ko', ScannerCopy> = {
  en: {
    title: '3-point photo pixel scanner',
    desc: 'Load a natural-light selfie and drag the three sampler pins onto your cheek, hair, and iris to measure CIE Lab undertone, lightness, and contrast directly in your browser.',
    uploadBtn: 'Upload daylight photo',
    selfieBtn: 'Take selfie',
    emptyTitle: 'Load a photo to begin pixel sampling',
    emptyHint:
      'Use natural window daylight without filters. Photos stay strictly inside browser memory.',
    dragHint: 'Drag each numbered pin onto cheek skin, hair, and iris.',
    resetPins: 'Reset pins',
    pins: {
      skin: { label: 'Cheek skin', hint: 'Clean lit area without shadow' },
      hair: { label: 'Natural hair', hint: 'Mid-tone near root or crown' },
      eye: { label: 'Iris', hint: 'Colored ring beside pupil' },
    },
    lightingLabel: 'Lighting white-balance trim',
    lightingWarmLamp: 'Warm indoor lamp',
    lightingDaylight: 'Daylight',
    lightingCoolShade: 'Cool blue shade',
    analyzeBtn: 'Analyze measured pixels',
    privacyNote: 'Zero server upload. Pixel RGB sampling runs locally via Canvas.',
    metricsLabel: 'Live CIE Lab telemetry',
    itaLabel: 'ITA angle',
    contrastLabel: 'Skin-hair contrast',
  },
  es: {
    title: 'Escáner de píxeles en 3 puntos',
    desc: 'Carga una foto con luz natural y arrastra los tres puntos sobre tu mejilla, cabello e iris para medir tu subtono CIE Lab, luminosidad y contraste en tu navegador.',
    uploadBtn: 'Subir foto con luz natural',
    selfieBtn: 'Tomar selfie',
    emptyTitle: 'Carga una foto para medir tus píxeles',
    emptyHint:
      'Usa luz natural de ventana sin filtros. Tu foto no sale del navegador.',
    dragHint: 'Arrastra cada pin sobre piel de mejilla, cabello e iris.',
    resetPins: 'Restablecer pines',
    pins: {
      skin: { label: 'Piel mejilla', hint: 'Zona limpia con luz uniforme' },
      hair: { label: 'Cabello', hint: 'Tono medio cerca de la raíz' },
      eye: { label: 'Iris', hint: 'Anillo de color del ojo' },
    },
    lightingLabel: 'Ajuste de luz ambiente',
    lightingWarmLamp: 'Luz cálida interior',
    lightingDaylight: 'Luz natural',
    lightingCoolShade: 'Sombra fría',
    analyzeBtn: 'Analizar píxeles medidos',
    privacyNote: 'Sin subida al servidor. La lectura RGB es local en Canvas.',
    metricsLabel: 'Telemetría CIE Lab en vivo',
    itaLabel: 'Ángulo ITA',
    contrastLabel: 'Contraste piel-cabello',
  },
  pt: {
    title: 'Scanner de pixels em 3 pontos',
    desc: 'Envie uma foto na luz natural e arraste os três pontos para sua bochecha, cabelo e íris para medir subtom CIE Lab, luminosidade e contraste direto no navegador.',
    uploadBtn: 'Enviar foto na luz natural',
    selfieBtn: 'Tirar selfie',
    emptyTitle: 'Envie uma foto para iniciar a leitura',
    emptyHint:
      'Prefira luz natural perto da janela sem filtros. Nenhuma foto sai do navegador.',
    dragHint: 'Arraste cada marcador para pele da bochecha, cabelo e íris.',
    resetPins: 'Resetar pontos',
    pins: {
      skin: { label: 'Pele bochecha', hint: 'Área clara sem sombra' },
      hair: { label: 'Cabelo', hint: 'Tom médio perto da raiz' },
      eye: { label: 'Íris', hint: 'Anel colorido do olho' },
    },
    lightingLabel: 'Ajuste de iluminação',
    lightingWarmLamp: 'Luz quente',
    lightingDaylight: 'Luz do dia',
    lightingCoolShade: 'Sombra fria',
    analyzeBtn: 'Analisar pixels medidos',
    privacyNote: 'Sem envio ao servidor. Leitura RGB 100% local via Canvas.',
    metricsLabel: 'Leitura CIE Lab ao vivo',
    itaLabel: 'Ângulo ITA',
    contrastLabel: 'Contraste pele-cabelo',
  },
  ko: {
    title: '피부 · 헤어 · 눈동자 3점 픽셀 스캐너',
    desc: '자연광 셀카를 올리고 3개의 스포이드 핀을 볼 피부·머리카락·눈동자 위에 끌어다 놓으면, 브라우저 Canvas가 실제 픽셀의 CIE Lab 웜/쿨 지수·명도·대비를 측정해 진단합니다.',
    uploadBtn: '자연광 사진 올리기',
    selfieBtn: '셀카 찍기',
    emptyTitle: '스캔할 자연광 셀카를 선택해 주세요',
    emptyHint:
      '보정 필터 없는 창가 자연광 사진이 가장 정확하며, 사진은 서버로 전송되지 않습니다.',
    dragHint: '세 개의 스포이드 핀을 각각 볼 피부·모발·눈동자 위로 드래그하세요.',
    resetPins: '핀 위치 초기화',
    pins: {
      skin: { label: '볼 피부', hint: '그림자 없는 밝은 볼 중앙' },
      hair: { label: '머리카락', hint: '뿌리·정수리 부근 본연 모발' },
      eye: { label: '눈동자', hint: '홍채 색상이 잘 보이는 부분' },
    },
    lightingLabel: '사진 조명 보정 (화이트밸런스)',
    lightingWarmLamp: '노란 실내등 보정',
    lightingDaylight: '자연광 기준',
    lightingCoolShade: '푸른 그늘 보정',
    analyzeBtn: '실측 픽셀로 퍼스널 컬러 진단하기',
    privacyNote: '서버 전송 0% · 브라우저 내 Canvas 픽셀 연산으로만 동작합니다.',
    metricsLabel: '실시간 CIE Lab 실측값',
    itaLabel: 'ITA° 지수',
    contrastLabel: '피부-모발 명암차 ΔL',
  },
};

function getCopy(lang: Language): ScannerCopy {
  if (lang === 'es' || lang === 'pt' || lang === 'ko') {
    return SCANNER_COPY[lang];
  }
  return SCANNER_COPY.en;
}

export default function PixelScannerStage({
  lang,
  photoUrl,
  onPhotoSelect,
  onComplete,
}: PixelScannerStageProps) {
  const copy = getCopy(lang);
  const [pins, setPins] = useState<Record<PinKey, PinCoord>>(DEFAULT_PINS);
  const [activePin, setActivePin] = useState<PinKey | null>(null);
  const [lightingOffset, setLightingOffset] = useState<number>(0);
  const [sampledHexes, setSampledHexes] = useState<{
    skin: string;
    hair: string;
    eye: string;
  }>({
    skin: '#E6C6B4',
    hair: '#322B29',
    eye: '#4B3A33',
  });

  const stageRef = useRef<HTMLDivElement>(null);
  const offscreenCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const uploadInputRef = useRef<HTMLInputElement>(null);
  const selfieInputRef = useRef<HTMLInputElement>(null);

  const resampleAllPins = useCallback(
    (nextPins: Record<PinKey, PinCoord>) => {
      const canvas = offscreenCanvasRef.current;
      const ctx = canvas?.getContext('2d', { willReadFrequently: true });
      if (!canvas || !ctx) return;

      setSampledHexes({
        skin: sampleAverageHexFromCanvas(
          ctx,
          nextPins.skin.x * canvas.width,
          nextPins.skin.y * canvas.height,
          5
        ),
        hair: sampleAverageHexFromCanvas(
          ctx,
          nextPins.hair.x * canvas.width,
          nextPins.hair.y * canvas.height,
          5
        ),
        eye: sampleAverageHexFromCanvas(
          ctx,
          nextPins.eye.x * canvas.width,
          nextPins.eye.y * canvas.height,
          3
        ),
      });
    },
    []
  );

  // Sync offscreen cover-cropped canvas whenever photoUrl changes
  useEffect(() => {
    if (!photoUrl) {
      offscreenCanvasRef.current = null;
      return;
    }

    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      const canvas = document.createElement('canvas');
      canvas.width = CANVAS_W;
      canvas.height = CANVAS_H;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;

      // Exact center-crop cover matching `object-cover` on the visible 4:5 container
      const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
      const boxRatio = CANVAS_W / CANVAS_H;
      let sx = 0;
      let sy = 0;
      let sw = img.naturalWidth;
      let sh = img.naturalHeight;

      if (imgRatio > boxRatio) {
        sw = img.naturalHeight * boxRatio;
        sx = (img.naturalWidth - sw) / 2;
      } else {
        sh = img.naturalWidth / boxRatio;
        sy = (img.naturalHeight - sh) / 2;
      }

      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, CANVAS_W, CANVAS_H);
      offscreenCanvasRef.current = canvas;
      resampleAllPins(pins);
    };
    img.src = photoUrl;

    return () => {
      cancelled = true;
    };
  }, [photoUrl, pins, resampleAllPins]);

  const updatePinFromPointer = (pinKey: PinKey, clientX: number, clientY: number) => {
    const box = stageRef.current?.getBoundingClientRect();
    if (!box || box.width <= 0 || box.height <= 0) return;

    const x = Math.max(0.05, Math.min(0.95, (clientX - box.left) / box.width));
    const y = Math.max(0.05, Math.min(0.95, (clientY - box.top) / box.height));
    const next = {
      ...pins,
      [pinKey]: { x, y },
    };
    setPins(next);
    resampleAllPins(next);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const url = URL.createObjectURL(file);
    onPhotoSelect(url);
    e.target.value = '';
  };

  const liveAnalysis = useMemo(
    () =>
      analyzePixelsToAxes({
        skinHex: sampledHexes.skin,
        hairHex: sampledHexes.hair,
        eyeHex: sampledHexes.eye,
        lightingOffset,
      }),
    [sampledHexes, lightingOffset]
  );

  const handleAnalyze = () => {
    const seed = `scan:${sampledHexes.skin}-${sampledHexes.hair}-${sampledHexes.eye}:${lightingOffset}`;
    const result = analyzePersonalColorFromAxes(liveAnalysis.axes, seed);
    onComplete(result, {
      skinHex: sampledHexes.skin,
      hairHex: sampledHexes.hair,
      eyeHex: sampledHexes.eye,
      analysis: liveAnalysis,
    });
  };

  const pinBadgeMeta: Record<PinKey, { num: string }> = {
    skin: { num: '1' },
    hair: { num: '2' },
    eye: { num: '3' },
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left 7 Cols: Photo Canvas + 3 Draggable Sampler Pins */}
      <div className="lg:col-span-7 rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 space-y-4">
        <div className="space-y-1">
          <h2 className="text-lg sm:text-xl font-semibold text-[#14151A]">
            {copy.title}
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
            {copy.desc}
          </p>
        </div>

        <input
          ref={uploadInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
        <input
          ref={selfieInputRef}
          type="file"
          accept="image/*"
          capture="user"
          onChange={handleFileChange}
          className="hidden"
        />

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => selfieInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#14151A] hover:bg-stone-800 text-white px-3.5 py-2 text-xs font-medium transition-colors"
          >
            <Camera className="w-4 h-4" strokeWidth={1.5} />
            <span>{copy.selfieBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => uploadInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-[#FAF8F5] hover:bg-stone-100 text-[#14151A] px-3.5 py-2 text-xs font-medium transition-colors"
          >
            <Upload className="w-4 h-4" strokeWidth={1.5} />
            <span>{copy.uploadBtn}</span>
          </button>

          {photoUrl && (
            <button
              type="button"
              onClick={() => {
                setPins(DEFAULT_PINS);
                resampleAllPins(DEFAULT_PINS);
              }}
              className="ml-auto inline-flex items-center gap-1 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-stone-700 px-3 py-2 text-xs font-medium transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>{copy.resetPins}</span>
            </button>
          )}
        </div>

        {photoUrl ? (
          <div className="space-y-2">
            <div
              ref={stageRef}
              onPointerMove={(e) => {
                if (!activePin) return;
                updatePinFromPointer(activePin, e.clientX, e.clientY);
              }}
              onPointerUp={() => setActivePin(null)}
              onPointerCancel={() => setActivePin(null)}
              className="relative mx-auto max-w-sm aspect-[4/5] rounded-2xl border border-stone-200 overflow-hidden bg-stone-100 touch-none select-none"
            >
              <img
                src={photoUrl}
                alt="Photo for 3-point personal color pixel sampling"
                className="w-full h-full object-cover pointer-events-none"
              />

              {(['skin', 'hair', 'eye'] as PinKey[]).map((key) => {
                const pos = pins[key];
                const hex = sampledHexes[key];
                const isDragging = activePin === key;
                return (
                  <button
                    key={key}
                    type="button"
                    aria-label={copy.pins[key].label}
                    onPointerDown={(e) => {
                      e.currentTarget.setPointerCapture(e.pointerId);
                      setActivePin(key);
                      updatePinFromPointer(key, e.clientX, e.clientY);
                    }}
                    style={{
                      left: `${pos.x * 100}%`,
                      top: `${pos.y * 100}%`,
                    }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 touch-none group ${
                      isDragging ? 'z-30 scale-110' : 'z-20'
                    } transition-transform`}
                  >
                    <span className="flex flex-col items-center">
                      <span
                        className="w-9 h-9 rounded-full border-[3px] border-white shadow-md flex items-center justify-center text-[11px] font-mono font-bold text-white"
                        style={{
                          backgroundColor: hex,
                          outline: '2px solid #14151A',
                        }}
                      >
                        <span className="px-1 rounded bg-[#14151A]/75 text-white leading-none py-0.5">
                          {pinBadgeMeta[key].num}
                        </span>
                      </span>
                      <span className="mt-1 px-1.5 py-0.5 rounded bg-white/95 border border-stone-300 text-[10px] font-semibold text-[#14151A] whitespace-nowrap">
                        {copy.pins[key].label}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-center gap-1.5 text-xs text-stone-500">
              <Crosshair className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>{copy.dragHint}</span>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-[#FAF8F5] py-14 px-6 text-center space-y-2">
            <div className="w-10 h-10 rounded-full bg-white border border-stone-200 mx-auto flex items-center justify-center text-stone-600">
              <Upload className="w-4 h-4" strokeWidth={1.5} />
            </div>
            <div className="text-sm font-semibold text-[#14151A]">
              {copy.emptyTitle}
            </div>
            <p className="text-xs text-stone-600 max-w-sm mx-auto leading-relaxed">
              {copy.emptyHint}
            </p>
          </div>
        )}
      </div>

      {/* Right 5 Cols: Sampled Swatches, White Balance & Analyze Action */}
      <aside className="lg:col-span-5 rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 space-y-5">
        <div className="text-sm font-semibold text-[#14151A]">
          {copy.metricsLabel}
        </div>

        {/* 3 Sampled Swatch Readouts */}
        <div className="space-y-2.5">
          {(['skin', 'hair', 'eye'] as PinKey[]).map((key) => {
            const hex = sampledHexes[key];
            return (
              <div
                key={key}
                className="rounded-xl border border-stone-200 bg-[#FAF8F5] p-3 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="w-9 h-9 rounded-lg border border-stone-900/15 shrink-0"
                    style={{ backgroundColor: hex }}
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#14151A]">
                      {pinBadgeMeta[key].num}. {copy.pins[key].label}
                    </div>
                    <div className="text-[11px] text-stone-500 truncate">
                      {copy.pins[key].hint}
                    </div>
                  </div>
                </div>
                <span className="font-mono text-xs font-semibold text-[#14151A] tabular-nums shrink-0">
                  {hex}
                </span>
              </div>
            );
          })}
        </div>

        {/* Lighting White Balance Slider */}
        <div className="rounded-xl border border-stone-200 bg-[#FAF8F5] p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#14151A]">
              <Sun className="w-3.5 h-3.5 text-stone-600" strokeWidth={1.5} />
              <span>{copy.lightingLabel}</span>
            </span>
            <span className="font-mono text-[11px] text-stone-600 tabular-nums">
              {lightingOffset > 0 ? `+${lightingOffset}` : lightingOffset}
            </span>
          </div>
          <input
            type="range"
            min={-20}
            max={20}
            step={1}
            value={lightingOffset}
            onChange={(e) => setLightingOffset(Number(e.target.value))}
            className="w-full accent-[#14151A] cursor-pointer"
          />
          <div className="flex items-center justify-between text-[10px] text-stone-500">
            <span>{copy.lightingWarmLamp}</span>
            <span>{copy.lightingDaylight}</span>
            <span>{copy.lightingCoolShade}</span>
          </div>
        </div>

        {/* Live Lab Stats */}
        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <div className="rounded-xl border border-stone-200 bg-[#FAF8F5] p-3">
            <div className="text-[11px] text-stone-500">{copy.itaLabel}</div>
            <div className="text-base font-mono font-semibold text-[#14151A] mt-0.5 tabular-nums">
              {liveAnalysis.itaAngle}°
            </div>
          </div>
          <div className="rounded-xl border border-stone-200 bg-[#FAF8F5] p-3">
            <div className="text-[11px] text-stone-500">
              {copy.contrastLabel}
            </div>
            <div className="text-base font-mono font-semibold text-[#14151A] mt-0.5 tabular-nums">
              {liveAnalysis.contrastDeltaL}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleAnalyze}
          disabled={!photoUrl}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#14151A] hover:bg-stone-800 disabled:opacity-40 disabled:pointer-events-none text-white px-5 py-3 text-xs sm:text-sm font-medium transition-colors"
        >
          <span>{copy.analyzeBtn}</span>
          <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
        </button>

        <p className="text-[11px] text-stone-500 leading-relaxed">
          {copy.privacyNote}
        </p>
      </aside>
    </div>
  );
}
