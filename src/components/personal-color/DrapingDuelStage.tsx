'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  Check,
  RotateCcw,
  Upload,
  Video,
  VideoOff,
  X,
} from 'lucide-react';
import type { Language } from '@/lib/translations';
import { pickPersonalColorCopy } from '@/data/personalColor';
import {
  DRAPING_DUEL_ROUNDS,
  analyzeDrapingDuel,
  type PersonalColorResult,
} from '@/lib/personalColorEngine';
import { PortraitSilhouette } from './PortraitSilhouette';

interface DrapingDuelStageProps {
  lang: Language;
  photoUrl: string | null;
  onPhotoSelect: (nextUrl: string | null, source: 'upload' | 'camera') => void;
  onFirstInteraction: () => void;
  onCameraStart: () => void;
  onCameraCapture: () => void;
  onComplete: (result: PersonalColorResult) => void;
}

interface DuelCopy {
  roundLabel: string;
  ofLabel: string;
  backLabel: string;
  resetLabel: string;
  startCam: string;
  stopCam: string;
  captureCam: string;
  takeSelfie: string;
  uploadPhoto: string;
  clearPhoto: string;
  privacyNote: string;
  cameraDeniedNote: string;
  previewAllLabel: string;
  previewLeftLabel: string;
  previewRightLabel: string;
  chooseLeftBtn: string;
  chooseRightBtn: string;
  sideTitle: string;
  sideDesc: string;
  roundProgressTitle: string;
}

const DUEL_COPY: Record<'en' | 'es' | 'pt' | 'ko', DuelCopy> = {
  en: {
    roundLabel: 'Round',
    ofLabel: 'of',
    backLabel: 'Previous',
    resetLabel: 'Reset',
    startCam: 'Live mirror camera',
    stopCam: 'Turn off camera',
    captureCam: 'Snap for 4-Cut',
    takeSelfie: 'Take selfie',
    uploadPhoto: 'Upload photo',
    clearPhoto: 'Remove photo',
    privacyNote: 'Camera and photos stay strictly inside your browser.',
    cameraDeniedNote:
      'Live camera is blocked in this browser or permission was declined. Use Take selfie or Upload photo instead.',
    previewAllLabel: 'Split A | B',
    previewLeftLabel: 'Full Left',
    previewRightLabel: 'Full Right',
    chooseLeftBtn: 'Left brightens my face',
    chooseRightBtn: 'Right brightens my face',
    sideTitle: 'How the draping duel works',
    sideDesc:
      'Turn on your front camera or load a daylight selfie. Compare the left and right fabric colors around your jawline across 7 rounds and pick whichever makes your skin look clearest.',
    roundProgressTitle: '7-round duel log',
  },
  es: {
    roundLabel: 'Ronda',
    ofLabel: 'de',
    backLabel: 'Anterior',
    resetLabel: 'Reiniciar',
    startCam: 'Cámara espejo en vivo',
    stopCam: 'Apagar cámara',
    captureCam: 'Capturar para 4 Fotos',
    takeSelfie: 'Tomar selfie',
    uploadPhoto: 'Subir foto',
    clearPhoto: 'Quitar foto',
    privacyNote: 'Tu cámara y tus fotos permanecen solo en tu navegador.',
    cameraDeniedNote:
      'La cámara en vivo está bloqueada en este navegador o sin permiso. Usa Tomar selfie o Subir foto.',
    previewAllLabel: 'Dividido A | B',
    previewLeftLabel: 'Solo Izquierda',
    previewRightLabel: 'Solo Derecha',
    chooseLeftBtn: 'La izquierda me ilumina más',
    chooseRightBtn: 'La derecha me ilumina más',
    sideTitle: 'Cómo funciona el duelo de telas',
    sideDesc:
      'Activa tu cámara frontal o sube una foto con luz natural. Compara las telas izquierda y derecha bajo tu rostro durante 7 rondas y elige la que aclare mejor tu piel.',
    roundProgressTitle: 'Registro de 7 rondas',
  },
  pt: {
    roundLabel: 'Rodada',
    ofLabel: 'de',
    backLabel: 'Anterior',
    resetLabel: 'Recomeçar',
    startCam: 'Câmera espelho ao vivo',
    stopCam: 'Desligar câmera',
    captureCam: 'Capturar para 4 Fotos',
    takeSelfie: 'Tirar selfie',
    uploadPhoto: 'Enviar foto',
    clearPhoto: 'Remover foto',
    privacyNote: 'Sua câmera e fotos ficam apenas no seu navegador.',
    cameraDeniedNote:
      'A câmera ao vivo foi bloqueada neste navegador ou sem permissão. Use Tirar selfie ou Enviar foto.',
    previewAllLabel: 'Dividido A | B',
    previewLeftLabel: 'Só Esquerda',
    previewRightLabel: 'Só Direita',
    chooseLeftBtn: 'A esquerda ilumina mais',
    chooseRightBtn: 'A direita ilumina mais',
    sideTitle: 'Como funciona o duelo de tecidos',
    sideDesc:
      'Ligue a câmera frontal ou envie uma foto na luz natural. Compare o tecido esquerdo e direito abaixo do rosto em 7 rodadas e escolha qual deixa sua pele mais limpa.',
    roundProgressTitle: 'Registro das 7 rodadas',
  },
  ko: {
    roundLabel: '라운드',
    ofLabel: '/',
    backLabel: '이전',
    resetLabel: '초기화',
    startCam: '실시간 거울 카메라',
    stopCam: '카메라 끄기',
    captureCam: '인생네컷용 컷 찍기',
    takeSelfie: '셀카 촬영',
    uploadPhoto: '앨범 사진 올리기',
    clearPhoto: '사진 지우기',
    privacyNote: '카메라 영상과 사진은 서버로 전송되지 않고 기기 안에서만 처리됩니다.',
    cameraDeniedNote:
      '인앱 브라우저 보안 정책 또는 권한 설정으로 실시간 카메라가 제한되었습니다. 셀카 촬영 또는 앨범 사진 올리기를 이용해 주세요.',
    previewAllLabel: '좌우 반반 비교',
    previewLeftLabel: '왼쪽 전체',
    previewRightLabel: '오른쪽 전체',
    chooseLeftBtn: '왼쪽 천이 더 환해요 (A)',
    chooseRightBtn: '오른쪽 천이 더 환해요 (B)',
    sideTitle: '실시간 천 드레이핑 배틀 가이드',
    sideDesc:
      '전면 거울 카메라를 켜거나 자연광 셀카를 올린 뒤, 턱선 아래 좌우로 깔리는 7쌍의 드레이핑 천 중 내 얼굴빛이 가장 맑아 보이는 쪽을 바로 골라보세요.',
    roundProgressTitle: '7라운드 선택 기록',
  },
};

function getCopy(lang: Language): DuelCopy {
  if (lang === 'es' || lang === 'pt' || lang === 'ko') {
    return DUEL_COPY[lang];
  }
  return DUEL_COPY.en;
}

export default function DrapingDuelStage({
  lang,
  photoUrl,
  onPhotoSelect,
  onFirstInteraction,
  onCameraStart,
  onCameraCapture,
  onComplete,
}: DrapingDuelStageProps) {
  const copy = getCopy(lang);
  const [roundIdx, setRoundIdx] = useState<number>(0);
  const [choices, setChoices] = useState<number[]>([]);
  const [viewMode, setViewMode] = useState<'split' | 'left' | 'right'>('split');
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<boolean>(false);
  const [snapshotNotice, setSnapshotNotice] = useState<boolean>(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const uploadInputRef = useRef<HTMLInputElement>(null);
  const selfieInputRef = useRef<HTMLInputElement>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  const startCamera = async () => {
    setCameraError(false);
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      setCameraError(true);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 720 },
          height: { ideal: 720 },
        },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
      setCameraActive(true);
      onCameraStart();
    } catch {
      setCameraError(true);
      stopCamera();
    }
  };

  const captureCameraFrame = (): Promise<boolean> => {
    return new Promise((resolve) => {
      const video = videoRef.current;
      if (!video || video.videoWidth <= 0 || video.videoHeight <= 0) {
        resolve(false);
        return;
      }
      const size = Math.min(video.videoWidth, video.videoHeight);
      const sx = Math.max(0, (video.videoWidth - size) / 2);
      const sy = Math.max(0, (video.videoHeight - size) / 2);

      const canvas = document.createElement('canvas');
      canvas.width = 720;
      canvas.height = 720;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(false);
        return;
      }

      // Mirror horizontally to match front-facing mirror view
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(video, sx, sy, size, size, 0, 0, canvas.width, canvas.height);

      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(false);
            return;
          }
          const url = URL.createObjectURL(blob);
          onPhotoSelect(url, 'camera');
          onCameraCapture();
          setSnapshotNotice(true);
          window.setTimeout(() => setSnapshotNotice(false), 2000);
          resolve(true);
        },
        'image/jpeg',
        0.92
      );
    });
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    stopCamera();
    setCameraError(false);
    const url = URL.createObjectURL(file);
    onPhotoSelect(url, 'upload');
    e.target.value = '';
  };

  const currentRound =
    DRAPING_DUEL_ROUNDS[roundIdx] || DRAPING_DUEL_ROUNDS[0];

  const handlePickSide = async (side: 0 | 1) => {
    onFirstInteraction();
    const updated = [...choices];
    updated[roundIdx] = side;
    setChoices(updated);
    setViewMode('split');

    if (roundIdx < DRAPING_DUEL_ROUNDS.length - 1) {
      setRoundIdx(roundIdx + 1);
      return;
    }

    // Freeze a snapshot for 4-Cut strip before turning off live camera if user hasn't uploaded a photo yet
    if (cameraActive && !photoUrl) {
      await captureCameraFrame();
    }
    stopCamera();

    const finalChoices = DRAPING_DUEL_ROUNDS.map((_, i) => updated[i] ?? 0);
    onComplete(analyzeDrapingDuel(finalChoices));
  };

  const handleReset = () => {
    setRoundIdx(0);
    setChoices([]);
    setViewMode('split');
  };

  const leftHex = currentRound.optionA.swatches[0];
  const leftAccentHex = currentRound.optionA.swatches[1];
  const rightHex = currentRound.optionB.swatches[0];
  const rightAccentHex = currentRound.optionB.swatches[1];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 rounded-2xl border border-stone-200 bg-white p-5 sm:p-7 space-y-5">
        {/* Progress & Controls Header */}
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <span className="text-xs font-mono text-stone-600 tabular-nums">
              {copy.roundLabel} {roundIdx + 1} {copy.ofLabel}{' '}
              {DRAPING_DUEL_ROUNDS.length}
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => roundIdx > 0 && setRoundIdx(roundIdx - 1)}
                disabled={roundIdx === 0}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 disabled:opacity-40 disabled:pointer-events-none text-xs font-medium text-stone-700 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>{copy.backLabel}</span>
              </button>
              {choices.length > 0 && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-xs font-medium text-stone-600 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>{copy.resetLabel}</span>
                </button>
              )}
            </div>
          </div>

          <div className="h-1.5 w-full rounded-full bg-stone-200 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#14151A] transition-[width] duration-300"
              style={{
                width: `${Math.round(
                  ((roundIdx + 1) / DRAPING_DUEL_ROUNDS.length) * 100
                )}%`,
              }}
            />
          </div>
        </div>

        {/* Prompt */}
        <div className="space-y-1.5">
          <h2 className="text-lg sm:text-2xl font-semibold text-[#14151A] leading-snug">
            {pickPersonalColorCopy(currentRound.prompt, lang)}
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
            {pickPersonalColorCopy(currentRound.hint, lang)}
          </p>
        </div>

        {/* Media Bar: Live Camera / Selfie Capture / Photo Upload */}
        <input
          ref={selfieInputRef}
          type="file"
          accept="image/*"
          capture="user"
          onChange={handleFileInput}
          className="hidden"
        />
        <input
          ref={uploadInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileInput}
          className="hidden"
        />

        <div className="flex flex-wrap items-center gap-2">
          {!cameraActive ? (
            <button
              type="button"
              onClick={startCamera}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#14151A] hover:bg-stone-800 text-white px-3.5 py-2 text-xs font-medium transition-colors"
            >
              <Video className="w-4 h-4" strokeWidth={1.5} />
              <span>{copy.startCam}</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => void captureCameraFrame()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#14151A] hover:bg-stone-800 text-white px-3.5 py-2 text-xs font-medium transition-colors"
              >
                <Camera className="w-4 h-4" strokeWidth={1.5} />
                <span>{copy.captureCam}</span>
              </button>
              <button
                type="button"
                onClick={stopCamera}
                className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-stone-700 px-3 py-2 text-xs font-medium transition-colors"
              >
                <VideoOff className="w-4 h-4" strokeWidth={1.5} />
                <span>{copy.stopCam}</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => selfieInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-[#FAF8F5] hover:bg-stone-100 text-[#14151A] px-3 py-2 text-xs font-medium transition-colors"
          >
            <Camera className="w-4 h-4" strokeWidth={1.5} />
            <span>{copy.takeSelfie}</span>
          </button>

          <button
            type="button"
            onClick={() => uploadInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-[#FAF8F5] hover:bg-stone-100 text-[#14151A] px-3 py-2 text-xs font-medium transition-colors"
          >
            <Upload className="w-4 h-4" strokeWidth={1.5} />
            <span>{copy.uploadPhoto}</span>
          </button>

          {photoUrl && !cameraActive && (
            <button
              type="button"
              onClick={() => onPhotoSelect(null, 'upload')}
              className="inline-flex items-center gap-1 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-stone-600 px-2.5 py-2 text-xs font-medium transition-colors"
            >
              <X className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>{copy.clearPhoto}</span>
            </button>
          )}
        </div>

        {cameraError && (
          <div className="rounded-xl border border-stone-300 bg-[#FAF8F5] px-3.5 py-2.5 text-xs text-stone-700">
            {copy.cameraDeniedNote}
          </div>
        )}

        {/* Interactive Split Draping Stage */}
        <div className="space-y-3">
          {/* Preview Mode Toggle */}
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="inline-flex rounded-lg border border-stone-200 bg-[#FAF8F5] p-0.5 text-[11px] font-medium">
              {(
                [
                  { id: 'left', label: copy.previewLeftLabel },
                  { id: 'split', label: copy.previewAllLabel },
                  { id: 'right', label: copy.previewRightLabel },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setViewMode(tab.id)}
                  className={`rounded-md px-2.5 py-1 transition-colors ${
                    viewMode === tab.id
                      ? 'bg-[#14151A] text-white'
                      : 'text-stone-600 hover:text-[#14151A]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {snapshotNotice && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                <Check className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>{copy.captureCam}</span>
              </span>
            )}
          </div>

          {/* Drape Canvas + Portrait Center Window */}
          <div className="relative rounded-2xl overflow-hidden border border-stone-200 h-80 sm:h-96 flex items-center justify-center select-none">
            {viewMode === 'split' ? (
              <div className="absolute inset-0 grid grid-cols-2">
                <div
                  className="h-full relative transition-colors duration-200"
                  style={{ backgroundColor: leftHex }}
                >
                  <div
                    className="absolute bottom-0 inset-x-0 h-14 opacity-90"
                    style={{ backgroundColor: leftAccentHex }}
                  />
                </div>
                <div
                  className="h-full relative transition-colors duration-200"
                  style={{ backgroundColor: rightHex }}
                >
                  <div
                    className="absolute bottom-0 inset-x-0 h-14 opacity-90"
                    style={{ backgroundColor: rightAccentHex }}
                  />
                </div>
              </div>
            ) : (
              <div
                className="absolute inset-0 transition-colors duration-200"
                style={{
                  backgroundColor: viewMode === 'left' ? leftHex : rightHex,
                }}
              >
                <div
                  className="absolute bottom-0 inset-x-0 h-16 opacity-90"
                  style={{
                    backgroundColor:
                      viewMode === 'left' ? leftAccentHex : rightAccentHex,
                  }}
                />
              </div>
            )}

            {/* Center Portrait Window (Live Mirror Video, Photo, or Studio Silhouette) */}
            <div className="relative z-10 w-48 h-52 sm:w-56 sm:h-60 rounded-full border-4 border-white/95 bg-[#F5F1EB] overflow-hidden shadow-sm">
              <video
                ref={videoRef}
                playsInline
                muted
                autoPlay
                className={`w-full h-full object-cover scale-x-[-1] ${
                  cameraActive ? 'block' : 'hidden'
                }`}
              />
              {!cameraActive && photoUrl && (
                <img
                  src={photoUrl}
                  alt="Personal color draping face preview"
                  className="w-full h-full object-cover"
                />
              )}
              {!cameraActive && !photoUrl && <PortraitSilhouette />}
            </div>

            {/* Side Drape Labels */}
            {viewMode !== 'right' && (
              <div className="absolute top-3 left-3 z-10 rounded-lg bg-white/95 border border-stone-200 px-2.5 py-1 text-[11px] font-medium text-[#14151A]">
                A · {pickPersonalColorCopy(currentRound.optionA.label, lang)}
              </div>
            )}
            {viewMode !== 'left' && (
              <div className="absolute top-3 right-3 z-10 rounded-lg bg-white/95 border border-stone-200 px-2.5 py-1 text-[11px] font-medium text-[#14151A]">
                B · {pickPersonalColorCopy(currentRound.optionB.label, lang)}
              </div>
            )}
          </div>

          {/* Primary A vs B Selection Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => void handlePickSide(0)}
              className={`rounded-xl border p-4 text-left transition-colors flex items-center justify-between gap-3 ${
                choices[roundIdx] === 0
                  ? 'border-[#14151A] bg-stone-50 ring-1 ring-[#14151A]'
                  : 'border-stone-200 bg-white hover:border-stone-400 hover:bg-[#FAF8F5]'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex items-center shrink-0">
                  <span
                    className="w-7 h-7 rounded-l-md border border-stone-900/15"
                    style={{ backgroundColor: leftHex }}
                  />
                  <span
                    className="w-7 h-7 rounded-r-md border border-l-0 border-stone-900/15"
                    style={{ backgroundColor: leftAccentHex }}
                  />
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#14151A] truncate">
                    {pickPersonalColorCopy(currentRound.optionA.label, lang)}
                  </div>
                  <div className="text-[11px] text-stone-600 mt-0.5">
                    {copy.chooseLeftBtn}
                  </div>
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => void handlePickSide(1)}
              className={`rounded-xl border p-4 text-left transition-colors flex items-center justify-between gap-3 ${
                choices[roundIdx] === 1
                  ? 'border-[#14151A] bg-stone-50 ring-1 ring-[#14151A]'
                  : 'border-stone-200 bg-white hover:border-stone-400 hover:bg-[#FAF8F5]'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex items-center shrink-0">
                  <span
                    className="w-7 h-7 rounded-l-md border border-stone-900/15"
                    style={{ backgroundColor: rightHex }}
                  />
                  <span
                    className="w-7 h-7 rounded-r-md border border-l-0 border-stone-900/15"
                    style={{ backgroundColor: rightAccentHex }}
                  />
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#14151A] truncate">
                    {pickPersonalColorCopy(currentRound.optionB.label, lang)}
                  </div>
                  <div className="text-[11px] text-stone-600 mt-0.5">
                    {copy.chooseRightBtn}
                  </div>
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Right Column: Guide & 7-Round Duel Log */}
      <aside className="lg:col-span-4 rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 space-y-5">
        <div className="space-y-1.5">
          <h3 className="text-sm font-semibold text-[#14151A]">
            {copy.sideTitle}
          </h3>
          <p className="text-xs text-stone-600 leading-relaxed">
            {copy.sideDesc}
          </p>
        </div>

        <div className="space-y-2.5 pt-2 border-t border-stone-100">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[#14151A]">
              {copy.roundProgressTitle}
            </span>
            <span className="font-mono text-stone-500 tabular-nums">
              {choices.filter((c) => c === 0 || c === 1).length}/
              {DRAPING_DUEL_ROUNDS.length}
            </span>
          </div>

          <div className="space-y-2">
            {DRAPING_DUEL_ROUNDS.map((r, i) => {
              const picked = choices[i];
              const isCurrent = i === roundIdx;
              const pickedOption =
                picked === 0 ? r.optionA : picked === 1 ? r.optionB : null;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRoundIdx(i)}
                  className={`w-full rounded-lg border px-3 py-2 flex items-center justify-between gap-2 text-left text-xs transition-colors ${
                    isCurrent
                      ? 'border-[#14151A] bg-[#FAF8F5]'
                      : 'border-stone-200 bg-white hover:bg-stone-50'
                  }`}
                >
                  <span className="font-mono text-[11px] text-stone-500 tabular-nums">
                    0{i + 1}
                  </span>
                  <span className="flex-1 truncate font-medium text-[#14151A]">
                    {pickedOption
                      ? pickPersonalColorCopy(pickedOption.label, lang)
                      : `${pickPersonalColorCopy(r.optionA.label, lang)} vs ${pickPersonalColorCopy(r.optionB.label, lang)}`}
                  </span>
                  <span className="flex items-center gap-1 shrink-0">
                    {pickedOption ? (
                      <span
                        className="w-4 h-4 rounded border border-stone-900/15"
                        style={{ backgroundColor: pickedOption.swatches[0] }}
                      />
                    ) : (
                      <span className="w-4 h-4 rounded border border-dashed border-stone-300" />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <p className="text-[11px] text-stone-500 leading-relaxed pt-2 border-t border-stone-100">
          {copy.privacyNote}
        </p>
      </aside>
    </div>
  );
}
