'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  Columns2,
  MoveHorizontal,
  Upload,
  Video,
  VideoOff,
  X,
} from 'lucide-react';
import type { Language } from '@/lib/translations';
import type { PersonalColorBaseSeason } from '@/data/personalColor';
import { PortraitSilhouette } from './PortraitSilhouette';

interface DrapeMirrorPanelProps {
  lang: Language;
  seasonId: string;
  baseSeason: PersonalColorBaseSeason;
  activeBestHex: string;
  activeAvoidHex: string;
  splitCompare: boolean;
  onToggleSplit: (next: boolean) => void;
  photoUrl: string | null;
  onPhotoSelect: (nextUrl: string | null, source: 'upload' | 'camera') => void;
  onClearPhoto: () => void;
  onLiveCameraStart: () => void;
  onLiveCameraCapture: () => void;
  onSliderChange: () => void;
}

interface MirrorCopy {
  heading: string;
  privacy: string;
  singleLabel: string;
  splitLabel: string;
  bestLabel: string;
  avoidLabel: string;
  uploadPhoto: string;
  replacePhoto: string;
  clearPhoto: string;
  startCam: string;
  stopCam: string;
  captureCam: string;
  fallbackNote: string;
  cameraBlockedNote: string;
  sliderLabel: string;
}

const MIRROR_COPY: Record<'en' | 'es' | 'pt' | 'ko', MirrorCopy> = {
  en: {
    heading: 'Virtual drape mirror',
    privacy: 'Stays on your device',
    singleLabel: 'Single drape',
    splitLabel: 'Before / After slider',
    bestLabel: 'Best',
    avoidLabel: 'Avoid',
    uploadPhoto: 'Try with your photo',
    replacePhoto: 'Change photo',
    clearPhoto: 'Remove',
    startCam: 'Live camera',
    stopCam: 'Stop camera',
    captureCam: 'Snap for 4-Cut',
    fallbackNote:
      'Use your front camera or upload a photo. Nothing leaves your browser.',
    cameraBlockedNote:
      'Live camera is unavailable in this browser. Upload or take a selfie instead.',
    sliderLabel: 'Drag divider to compare best vs avoid color',
  },
  es: {
    heading: 'Espejo virtual de draping',
    privacy: 'Solo en tu dispositivo',
    singleLabel: 'Tela única',
    splitLabel: 'Comparador deslizable',
    bestLabel: 'Ideal',
    avoidLabel: 'Evitar',
    uploadPhoto: 'Probar con tu foto',
    replacePhoto: 'Cambiar foto',
    clearPhoto: 'Quitar',
    startCam: 'Cámara en vivo',
    stopCam: 'Apagar',
    captureCam: 'Capturar para 4 Fotos',
    fallbackNote:
      'Usa tu cámara frontal o sube una foto. Nada sale de tu navegador.',
    cameraBlockedNote:
      'Cámara bloqueada en este navegador. Sube o toma una foto.',
    sliderLabel: 'Desliza para comparar color ideal frente a evitar',
  },
  pt: {
    heading: 'Espelho virtual de draping',
    privacy: 'Fica no seu aparelho',
    singleLabel: 'Cor única',
    splitLabel: 'Comparador deslizante',
    bestLabel: 'Ideal',
    avoidLabel: 'Evitar',
    uploadPhoto: 'Testar com sua foto',
    replacePhoto: 'Trocar foto',
    clearPhoto: 'Remover',
    startCam: 'Câmera ao vivo',
    stopCam: 'Desligar',
    captureCam: 'Capturar para 4 Fotos',
    fallbackNote:
      'Use sua câmera frontal ou envie uma foto. Nada sai do seu navegador.',
    cameraBlockedNote:
      'Câmera indisponível neste navegador. Envie ou tire uma foto.',
    sliderLabel: 'Arraste para comparar cor ideal contra evitar',
  },
  ko: {
    heading: '가상 드레이핑 거울',
    privacy: '서버 전송 없음 · 기기 내 실행',
    singleLabel: '단색 드레이핑',
    splitLabel: '베스트 ↔ 워스트 슬라이더',
    bestLabel: '베스트',
    avoidLabel: '워스트',
    uploadPhoto: '내 사진으로 대보기',
    replacePhoto: '사진 변경',
    clearPhoto: '지우기',
    startCam: '실시간 거울',
    stopCam: '카메라 끄기',
    captureCam: '인생네컷 컷 찍기',
    fallbackNote:
      '실시간 거울 카메라를 켜거나 사진을 올려 바로 대볼 수 있습니다. 모든 처리는 브라우저 안에서만 실행됩니다.',
    cameraBlockedNote:
      '현재 브라우저에서 실시간 카메라가 제한되어 있습니다. 사진 올리기 버튼으로 이용해 주세요.',
    sliderLabel: '좌우로 드래그해 베스트와 워스트 차이를 비교하세요',
  },
};

function getCopy(lang: Language): MirrorCopy {
  if (lang === 'es' || lang === 'pt' || lang === 'ko') {
    return MIRROR_COPY[lang];
  }
  return MIRROR_COPY.en;
}

export default function DrapeMirrorPanel({
  lang,
  baseSeason,
  activeBestHex,
  activeAvoidHex,
  splitCompare,
  onToggleSplit,
  photoUrl,
  onPhotoSelect,
  onClearPhoto,
  onLiveCameraStart,
  onLiveCameraCapture,
  onSliderChange,
}: DrapeMirrorPanelProps) {
  const copy = getCopy(lang);
  const [splitPct, setSplitPct] = useState<number>(50);
  const [draggingSlider, setDraggingSlider] = useState<boolean>(false);
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<boolean>(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const sliderLoggedRef = useRef<boolean>(false);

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
      onLiveCameraStart();
    } catch {
      setCameraError(true);
      stopCamera();
    }
  };

  const captureFromCamera = () => {
    const video = videoRef.current;
    if (!video || video.videoWidth <= 0 || video.videoHeight <= 0) return;

    const size = Math.min(video.videoWidth, video.videoHeight);
    const sx = Math.max(0, (video.videoWidth - size) / 2);
    const sy = Math.max(0, (video.videoHeight - size) / 2);

    const canvas = document.createElement('canvas');
    canvas.width = 720;
    canvas.height = 720;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, sx, sy, size, size, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        onPhotoSelect(url, 'camera');
        onLiveCameraCapture();
        stopCamera();
      },
      'image/jpeg',
      0.92
    );
  };

  const updateSliderFromClientX = (clientX: number) => {
    const box = stageRef.current?.getBoundingClientRect();
    if (!box || box.width <= 0) return;
    const pct = Math.max(
      8,
      Math.min(92, Math.round(((clientX - box.left) / box.width) * 100))
    );
    setSplitPct(pct);
    if (!sliderLoggedRef.current) {
      sliderLoggedRef.current = true;
      onSliderChange();
    }
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    stopCamera();
    setCameraError(false);
    const nextUrl = URL.createObjectURL(file);
    onPhotoSelect(nextUrl, 'upload');
    e.target.value = '';
  };

  const hairColor =
    baseSeason === 'winter'
      ? '#181A20'
      : baseSeason === 'autumn'
      ? '#4B3224'
      : baseSeason === 'summer'
      ? '#5E5553'
      : '#8E6849';

  return (
    <div className="lg:col-span-5 rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-[#14151A]">
            {copy.heading}
          </h3>
          <div className="text-[11px] font-mono text-stone-500 mt-0.5">
            {copy.privacy}
          </div>
        </div>

        <button
          type="button"
          onClick={() => onToggleSplit(!splitCompare)}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
            splitCompare
              ? 'border-[#14151A] bg-[#14151A] text-white'
              : 'border-stone-200 bg-[#FAF8F5] hover:bg-stone-100 text-[#14151A]'
          }`}
        >
          <Columns2 className="w-3.5 h-3.5" strokeWidth={1.5} />
          <span>{splitCompare ? copy.singleLabel : copy.splitLabel}</span>
        </button>
      </div>

      {/* Drape Frame Stage with Draggable Before/After Split */}
      <div
        ref={stageRef}
        onPointerMove={(e) => {
          if (!draggingSlider || !splitCompare) return;
          updateSliderFromClientX(e.clientX);
        }}
        onPointerUp={() => setDraggingSlider(false)}
        onPointerCancel={() => setDraggingSlider(false)}
        className={`relative rounded-2xl overflow-hidden border border-stone-200 h-80 flex items-center justify-center select-none ${
          splitCompare ? 'touch-none' : ''
        }`}
      >
        {splitCompare ? (
          <>
            <div
              className="absolute inset-y-0 left-0 transition-colors duration-150"
              style={{
                width: `${splitPct}%`,
                backgroundColor: activeBestHex,
              }}
            />
            <div
              className="absolute inset-y-0 right-0 transition-colors duration-150"
              style={{
                width: `${100 - splitPct}%`,
                backgroundColor: activeAvoidHex,
              }}
            />
          </>
        ) : (
          <div
            className="absolute inset-0 transition-colors duration-200"
            style={{ backgroundColor: activeBestHex }}
          />
        )}

        {/* Collar / Portrait Window */}
        <div className="relative z-10 w-44 h-48 rounded-full border-4 border-white/95 bg-[#F5F1EB] overflow-hidden shadow-sm pointer-events-none">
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
              alt="Local personal color draping preview"
              className="w-full h-full object-cover"
            />
          )}
          {!cameraActive && !photoUrl && (
            <PortraitSilhouette hairColor={hairColor} />
          )}
        </div>

        {/* Draggable Split Handle Overlay */}
        {splitCompare && (
          <div
            role="slider"
            tabIndex={0}
            aria-label={copy.sliderLabel}
            aria-valuemin={8}
            aria-valuemax={92}
            aria-valuenow={splitPct}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              setDraggingSlider(true);
              updateSliderFromClientX(e.clientX);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft') setSplitPct((p) => Math.max(8, p - 4));
              if (e.key === 'ArrowRight') setSplitPct((p) => Math.min(92, p + 4));
            }}
            style={{ left: `${splitPct}%` }}
            className="absolute inset-y-0 -translate-x-1/2 z-20 w-8 flex items-center justify-center cursor-ew-resize touch-none"
          >
            <span className="w-0.5 h-full bg-white/95 shadow-xs" />
            <span className="absolute w-7 h-7 rounded-full bg-white border border-stone-300 shadow-sm flex items-center justify-center text-[#14151A]">
              <MoveHorizontal className="w-3.5 h-3.5" strokeWidth={1.75} />
            </span>
          </div>
        )}

        {/* Hex Overlay Badges */}
        {splitCompare ? (
          <>
            <span className="absolute bottom-3 left-3 z-10 rounded-md bg-white/95 border border-stone-200 px-2.5 py-1 text-[11px] font-mono text-[#14151A] tabular-nums">
              {copy.bestLabel} · {activeBestHex}
            </span>
            <span className="absolute bottom-3 right-3 z-10 rounded-md bg-white/95 border border-stone-200 px-2.5 py-1 text-[11px] font-mono text-[#14151A] tabular-nums">
              {copy.avoidLabel} · {activeAvoidHex}
            </span>
          </>
        ) : (
          <span className="absolute bottom-3 left-3 z-10 rounded-md bg-white/95 border border-stone-200 px-2.5 py-1 text-[11px] font-mono text-[#14151A] tabular-nums">
            {activeBestHex}
          </span>
        )}
      </div>

      {splitCompare && (
        <div className="space-y-1">
          <input
            type="range"
            min={8}
            max={92}
            value={splitPct}
            aria-label={copy.sliderLabel}
            onChange={(e) => setSplitPct(Number(e.target.value))}
            className="w-full accent-[#14151A] cursor-pointer"
          />
          <div className="text-[11px] text-stone-500 text-center">
            {copy.sliderLabel}
          </div>
        </div>
      )}

      {/* Photo & Live Camera Controls */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handlePhotoChange}
        className="hidden"
      />

      <div className="flex flex-wrap items-center gap-2">
        {!cameraActive ? (
          <button
            type="button"
            onClick={startCamera}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#14151A] hover:bg-stone-800 text-white px-3.5 py-2.5 text-xs font-medium transition-colors"
          >
            <Video className="w-4 h-4" strokeWidth={1.5} />
            <span>{copy.startCam}</span>
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={captureFromCamera}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#14151A] hover:bg-stone-800 text-white px-3.5 py-2.5 text-xs font-medium transition-colors"
            >
              <Camera className="w-4 h-4" strokeWidth={1.5} />
              <span>{copy.captureCam}</span>
            </button>
            <button
              type="button"
              onClick={stopCamera}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-stone-700 px-3 py-2.5 text-xs font-medium transition-colors"
            >
              <VideoOff className="w-4 h-4" strokeWidth={1.5} />
              <span>{copy.stopCam}</span>
            </button>
          </>
        )}

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-stone-300 bg-[#FAF8F5] hover:bg-stone-100 text-[#14151A] px-3.5 py-2.5 text-xs font-medium transition-colors"
        >
          <Upload className="w-4 h-4" strokeWidth={1.5} />
          <span>{photoUrl ? copy.replacePhoto : copy.uploadPhoto}</span>
        </button>

        {photoUrl && !cameraActive && (
          <button
            type="button"
            onClick={onClearPhoto}
            className="inline-flex items-center justify-center gap-1 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-stone-700 px-3 py-2.5 text-xs font-medium transition-colors"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
            <span>{copy.clearPhoto}</span>
          </button>
        )}
      </div>

      {cameraError && (
        <div className="rounded-xl border border-stone-300 bg-[#FAF8F5] px-3 py-2 text-[11px] text-stone-700">
          {copy.cameraBlockedNote}
        </div>
      )}

      <p className="text-[11px] text-stone-500 leading-relaxed">
        {copy.fallbackNote}
      </p>
    </div>
  );
}
