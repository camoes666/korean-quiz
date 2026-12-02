'use client';

import { useState } from 'react';
import Link from 'next/link';
import { getAllQuizzes, getHeroQuizzes } from '@/data/quizzes';
import { Category, getLocalizedText } from '@/types/quiz';
import type { ArticleSummary } from '@/types/article';
import QuizCard from '@/components/QuizCard';
import AdPlaceholder from '@/components/AdPlaceholder';
import HeroCarousel from '@/components/HeroCarousel';
import PlayerLevelCard from '@/components/PlayerLevelCard';
import LeaderboardCard from '@/components/LeaderboardCard';
import { Trophy, ArrowRight, Tag, BookOpen, MapPin, Stamp, Clock, Palette } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { useGame } from '@/context/GameContext';
import { trackMapCtaClick } from '@/lib/analytics';
import { localizePath } from '@/lib/i18nRoutes';

const CATEGORIES: Category[] = ['All', 'K-Pop', 'K-Drama', 'Food', 'Culture'];

export default function HomeClient({
  featuredArticles = [],
  totalArticleCount,
}: {
  featuredArticles?: ArticleSummary[];
  totalArticleCount?: number;
}) {
  const { t, lang } = useLanguage();
  const { currentLevel, progressPercent, xpToNextLevel } = useGame();
  const [selectedCategory, setSelectedCategory] = useState<Category>('All');
  const [selectedTag, setSelectedTag] = useState<string>('All');

  const allQuizzes = getAllQuizzes();
  const levelTitle = getLocalizedText(currentLevel, 'title', lang);
  const heroSlides = getHeroQuizzes();

  const getAvailableTags = () => {
    const pool =
      selectedCategory === 'All'
        ? allQuizzes
        : allQuizzes.filter((q) => q.category === selectedCategory);

    const tags = Array.from(new Set(pool.map((q) => q.tag).filter(Boolean))) as string[];
    return ['All', ...tags];
  };

  const availableTags = getAvailableTags();

  const filteredQuizzes = allQuizzes.filter((quiz) => {
    const matchesCategory =
      selectedCategory === 'All' || quiz.category === selectedCategory;
    const matchesTag = selectedTag === 'All' || quiz.tag === selectedTag;
    return matchesCategory && matchesTag;
  });

  const handleCategoryChange = (category: Category) => {
    setSelectedCategory(category);
    setSelectedTag('All');
  };

  const handleQuickJump = (category: Category, tag: string) => {
    setSelectedCategory(category);
    setSelectedTag(tag);
    const el = document.getElementById('quizzes');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const quickFandomChips = [
    { label: 'BLACKPINK', category: 'K-Pop' as Category, tag: 'BLACKPINK' },
    { label: 'BTS', category: 'K-Pop' as Category, tag: 'BTS' },
    { label: 'Stray Kids', category: 'K-Pop' as Category, tag: 'Stray Kids' },
    { label: 'TWICE', category: 'K-Pop' as Category, tag: 'TWICE' },
    { label: 'ENHYPEN', category: 'K-Pop' as Category, tag: 'ENHYPEN' },
    { label: 'aespa', category: 'K-Pop' as Category, tag: 'aespa' },
    { label: 'LE SSERAFIM', category: 'K-Pop' as Category, tag: 'LE SSERAFIM' },
    {
      label: lang === 'ko' ? 'K-푸드' : 'K-Food',
      category: 'Food' as Category,
      tag: 'All',
    },
    {
      label: lang === 'ko' ? 'K-드라마' : 'K-Drama',
      category: 'K-Drama' as Category,
      tag: 'All',
    },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-[#FAFAFA]">
      {/* 1. EDITORIAL STAGE HERO */}
      <section className="relative overflow-hidden py-10 sm:py-14 border-b border-slate-200/80 bg-white">
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-x-8 lg:gap-y-6 items-stretch">
            {/* Left Column (top): Brand Pitch */}
            <div className="lg:col-span-7 lg:row-start-1">
              <div className="inline-flex items-center gap-2 rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-mono font-medium text-slate-700 mb-4">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                <span>{t.heroBadge}</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-950 leading-[1.15]">
                <span>{t.heroTitlePre}</span>{' '}
                <span className="text-slate-950 underline decoration-rose-500 decoration-2 underline-offset-8">
                  {t.heroTitleHighlight}
                </span>
              </h1>

              <p className="mt-4 text-sm sm:text-base text-slate-600 max-w-xl font-normal leading-relaxed">
                {t.heroSubtitle}
              </p>
            </div>

            {/* Right Column: rotating spotlight of featured personality tests */}
            <div className="lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:row-span-2">
              <HeroCarousel slides={heroSlides} />
            </div>

            {/* Left Column (bottom): Fandom Quick-Jump Chips + Level Bar */}
            <div className="lg:col-span-7 lg:row-start-2 flex flex-col justify-end">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] font-mono font-medium text-slate-400 mr-1">
                  {lang === 'ko'
                    ? '인기 테마'
                    : lang === 'es'
                    ? 'Popular'
                    : lang === 'pt'
                    ? 'Em Alta'
                    : 'Hot Picks'}
                </span>
                {quickFandomChips.map((chip) => (
                  <button
                    key={chip.label}
                    onClick={() => handleQuickJump(chip.category, chip.tag)}
                    className="px-2.5 py-1 rounded-full border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-900 hover:text-white hover:border-slate-900 transition-colors active:scale-95"
                  >
                    {chip.label}
                  </button>
                ))}
              </div>

              <div className="mt-6 rounded-2xl bg-slate-50 border border-slate-200/80 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 flex-1 min-w-0">
                  <div className="relative w-11 h-11 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0">
                    <img
                      src="/images/hobi01.webp"
                      alt="Hobi Mascot"
                      className="w-full h-full object-contain"
                    />
                    <span className="absolute -bottom-1 -right-1 text-xs">
                      {currentLevel.badgeEmoji}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between text-xs mb-1.5 gap-2">
                      <span className="font-bold text-slate-900 truncate tabular-nums">
                        Lv.{currentLevel.level} {levelTitle}
                      </span>
                      <span className="font-mono text-[11px] text-slate-500 shrink-0 tabular-nums">
                        {xpToNextLevel > 0
                          ? lang === 'ko'
                            ? `${xpToNextLevel} XP 남음`
                            : lang === 'es'
                            ? `Faltan ${xpToNextLevel} XP`
                            : lang === 'pt'
                            ? `Faltam ${xpToNextLevel} XP`
                            : `${xpToNextLevel} XP to next`
                          : 'MAX'}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-slate-900 transition-all duration-500"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>
                </div>

                <a
                  href="#ranking"
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-800 transition-colors shrink-0"
                >
                  <Trophy className="w-3.5 h-3.5 text-amber-500" />
                  <span>
                    {lang === 'ko'
                      ? '레벨 티어 보기'
                      : lang === 'es'
                      ? 'Ver Niveles'
                      : lang === 'pt'
                      ? 'Ver Níveis'
                      : 'Level & Tier Roadmap'}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 1.4 FEATURED STUDIO: K-SAJU KOREAN NAME GENERATOR */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 w-full">
        <div className="rounded-2xl bg-[#F6F1E7] border border-stone-300/80 p-6 sm:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-3">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded border border-stone-300/80 bg-white text-[11px] font-mono font-medium text-stone-700">
                <span className="w-2 h-2 rounded-xs bg-[#C8322B]" />
                <span>
                  {lang === 'ko'
                    ? '신규 스튜디오 · K-사주 오행 작명소'
                    : lang === 'es'
                    ? 'Estudio K-Saju · Nombre Coreano Oficial'
                    : lang === 'pt'
                    ? 'Estúdio K-Saju · Nome Coreano Oficial'
                    : 'K-Saju Studio · Official Korean Name ID'}
                </span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#14151A] leading-snug">
                {lang === 'ko'
                  ? '생년월일 오행으로 완성하는 나만의 한국 이름과 낙관 ID 카드'
                  : lang === 'es'
                  ? 'Descubre tu nombre coreano según tu fecha de nacimiento y sello K-Saju'
                  : lang === 'pt'
                  ? 'Descubra seu nome coreano pela data de nascimento e selo K-Saju'
                  : 'Get your authentic Korean name balanced by your birthday Five Elements'}
              </h2>

              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed max-w-2xl">
                {lang === 'ko'
                  ? '부족한 오행을 보완하는 한자 이름 3가지, 한국어 음성 발음 듣기, 어울리는 K-Pop 아이돌 궁합, 9:16 한지 낙관 카드를 10초 만에 발급받으세요.'
                  : lang === 'es'
                  ? 'Obtén 3 nombres coreanos auténticos con significado en Hanja, audio en coreano, tu idol compatible y una tarjeta 9:16 con sello tradicional en 10 segundos.'
                  : lang === 'pt'
                  ? 'Receba 3 nomes coreanos autênticos com significado em Hanja, áudio em coreano, seu idol compatível e um cartão 9:16 com selo tradicional em 10 segundos.'
                  : 'Receive 3 curated Korean names with Hanja meanings, native Korean audio pronunciation, your matching K-Pop idol, and a printable 9:16 Hanji ID card.'}
              </p>

              <div className="pt-1">
                <Link
                  href={localizePath('/korean-name', lang)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#14151A] hover:bg-stone-800 text-white font-semibold text-xs sm:text-sm transition-colors"
                >
                  <Stamp className="w-4 h-4 text-[#F87171]" strokeWidth={1.5} />
                  <span>
                    {lang === 'ko'
                      ? '내 한국 이름 발급받기'
                      : lang === 'es'
                      ? 'Crear Mi Nombre Coreano'
                      : lang === 'pt'
                      ? 'Gerar Meu Nome Coreano'
                      : 'Issue My Korean Name'}
                  </span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                </Link>
              </div>
            </div>

            {/* Right: Tactile Mini Specimen Card Preview */}
            <div className="lg:col-span-5">
              <Link
                href={localizePath('/korean-name', lang)}
                className="block rounded-xl bg-white border border-stone-200 p-5 shadow-xs hover:border-stone-300 transition-colors"
              >
                <div className="flex items-center justify-between text-[10px] font-mono text-stone-500 pb-3 border-b border-stone-100">
                  <span>K-PULSE · NAME ID SPECIMEN</span>
                  <span className="text-[#C8322B] font-semibold">WATER 水</span>
                </div>
                <div className="py-4 flex items-center justify-between gap-4">
                  <div>
                    <div className="text-[11px] font-mono text-stone-400">SOFIA →</div>
                    <div className="text-3xl sm:text-4xl font-bold text-[#14151A] tracking-tight mt-0.5">
                      한윤서
                    </div>
                    <div className="text-sm font-medium text-stone-700 mt-1">
                      Han Yun-seo · <span className="text-stone-400">韓潤瑞</span>
                    </div>
                  </div>
                  <div
                    aria-hidden="true"
                    className="w-16 h-16 rounded-lg bg-[#C8322B] text-[#FFF9F2] flex items-center justify-center shrink-0 -rotate-3 border-2 border-[#FFF9F2]/80 outline outline-2 outline-[#C8322B]"
                  >
                    <div className="grid grid-cols-2 gap-x-1.5 gap-y-0.5 text-sm font-bold leading-none">
                      <span>瑞</span>
                      <span>韓</span>
                      <span>印</span>
                      <span>潤</span>
                    </div>
                  </div>
                </div>
                <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-500">
                  <span>
                    {lang === 'ko'
                      ? '오행 보완 + 발음 듣기 + 9:16 저장'
                      : lang === 'es'
                      ? 'Audio coreano + Tarjeta 9:16'
                      : lang === 'pt'
                      ? 'Áudio coreano + Cartão 9:16'
                      : 'Korean audio + 9:16 PNG card'}
                  </span>
                  <span className="font-mono text-[#14151A] font-semibold">→</span>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 1.45 FEATURED STUDIO: KOREAN 12-SEASON PERSONAL COLOR ATELIER */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 w-full">
        <div className="rounded-2xl bg-[#FAF8F5] border border-stone-200 p-6 sm:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-3">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded border border-stone-200 bg-white text-[11px] font-mono font-medium text-stone-700">
                <span className="flex items-center gap-1" aria-hidden="true">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#F29479]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#9EB7E5]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#B8532E]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#254AA5]" />
                </span>
                <span>
                  {lang === 'ko'
                    ? '서울 12계절 퍼스널 컬러 아틀리에'
                    : lang === 'es'
                    ? 'Estudio Coreano de Colorimetría · 12 Estaciones'
                    : lang === 'pt'
                    ? 'Estúdio Coreano de Coloração · 12 Estações'
                    : 'Seoul 12-Season Color Atelier'}
                </span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#14151A] leading-snug">
                {lang === 'ko'
                  ? '60초 서울식 12계절 퍼스널 컬러 진단과 가상 드레이핑 팔레트'
                  : lang === 'es'
                  ? 'Descubre tu estación coreana exacta, 8 códigos HEX y tonos K-Beauty'
                  : lang === 'pt'
                  ? 'Descubra sua estação coreana exata, 8 códigos HEX e tons K-Beauty'
                  : 'Find your Korean 12-season color palette, HEX swatches, and K-Beauty shades'}
              </h2>

              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed max-w-2xl">
                {lang === 'ko'
                  ? '10단계 시각 비교로 나의 세부 톤을 진단하고, 베스트 8 컬러 HEX 코드, 립·치크 추천, 브라우저 내 가상 드레이핑 천 대보기 및 9:16 팔레트 카드를 저장하세요.'
                  : lang === 'es'
                  ? 'Completa 10 comparaciones visuales de telas para recibir 8 tonos ideales, 4 a evitar, espejo virtual en tu dispositivo y tarjeta PNG 9:16.'
                  : lang === 'pt'
                  ? 'Complete 10 comparações visuais de tecidos para receber 8 cores ideais, 4 para evitar, provador virtual local e cartão PNG 9:16.'
                  : 'Complete 10 visual draping steps to get 8 wearable HEX swatches, 4 shades to avoid, a local virtual drape mirror, and a 9:16 PNG palette card.'}
              </p>

              <div className="pt-1">
                <Link
                  href={localizePath('/personal-color', lang)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#14151A] hover:bg-stone-800 text-white font-semibold text-xs sm:text-sm transition-colors"
                >
                  <Palette className="w-4 h-4 text-rose-300" strokeWidth={1.5} />
                  <span>
                    {lang === 'ko'
                      ? '60초 퍼스널 컬러 진단 시작하기'
                      : lang === 'es'
                      ? 'Hacer diagnóstico de 60s'
                      : lang === 'pt'
                      ? 'Fazer diagnóstico em 60s'
                      : 'Take 60s Color Diagnosis'}
                  </span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                </Link>
              </div>
            </div>

            {/* Right: 4-Season Swatch Grid Preview */}
            <div className="lg:col-span-5">
              <Link
                href={localizePath('/personal-color', lang)}
                className="block rounded-xl bg-white border border-stone-200 p-5 shadow-xs hover:border-stone-300 transition-colors space-y-3"
              >
                <div className="flex items-center justify-between text-[10px] font-mono text-stone-500 pb-2.5 border-b border-stone-100">
                  <span>K-PULSE · 12-SEASON PALETTE</span>
                  <span className="text-[#14151A] font-semibold">4-AXIS DRAPING</span>
                </div>

                <div className="space-y-2.5">
                  {[
                    {
                      label: lang === 'ko' ? '봄 웜 라이트' : 'Spring Light',
                      chips: ['#F9B8A3', '#FCE29B', '#F59782', '#A5D8C1', '#94C9E4'],
                    },
                    {
                      label: lang === 'ko' ? '여름 쿨 뮤트' : 'Summer Mute',
                      chips: ['#C6909F', '#9E85A3', '#8FA4B8', '#9DB8B0', '#86586C'],
                    },
                    {
                      label: lang === 'ko' ? '가을 웜 딥' : 'Autumn Deep',
                      chips: ['#6F2426', '#284534', '#382218', '#9E4224', '#B47F34'],
                    },
                    {
                      label: lang === 'ko' ? '겨울 쿨 브라이트' : 'Winter Bright',
                      chips: ['#D81B60', '#1E54D8', '#009E8E', '#E61E4D', '#14151A'],
                    },
                  ].map((row) => (
                    <div key={row.label} className="flex items-center justify-between gap-3">
                      <span className="text-xs font-medium text-stone-700 w-28 truncate">
                        {row.label}
                      </span>
                      <div className="flex items-center gap-1.5 flex-1">
                        {row.chips.map((hex) => (
                          <span
                            key={hex}
                            className="h-5 flex-1 rounded border border-stone-900/10"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-2.5 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-500">
                  <span>
                    {lang === 'ko'
                      ? '가상 드레이핑 + HEX 복사 + 9:16 PNG'
                      : lang === 'es'
                      ? 'Espejo virtual + HEX + PNG 9:16'
                      : lang === 'pt'
                      ? 'Espelho virtual + HEX + PNG 9:16'
                      : 'Virtual drape + HEX copy + 9:16 PNG'}
                  </span>
                  <span className="font-mono text-[#14151A] font-semibold">→</span>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 1.5 SPOTLIGHT BANNERS: IDOL CHEMISTRY + K-POP STAR PILGRIMAGE MAP */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Left: Idol K-Saju × MBTI Chemistry Lab */}
          <div className="relative overflow-hidden rounded-2xl bg-slate-950 text-white p-6 sm:p-7 border border-slate-800 flex flex-col justify-between gap-5">
            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded border border-white/15 bg-white/5 text-[11px] font-mono text-slate-300">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
                <span>
                  {lang === 'ko'
                    ? 'K-사주 오행 × MBTI × 별자리 1:1 궁합'
                    : lang === 'es'
                    ? 'Química K-Saju × MBTI × Zodiaco'
                    : lang === 'pt'
                    ? 'Química K-Saju × MBTI × Zodíaco'
                    : 'K-Saju Five Elements × MBTI × Zodiac'}
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white leading-snug">
                {lang === 'ko'
                  ? '나와 최애 아이돌의 사주·MBTI 궁합은 몇 %일까?'
                  : lang === 'es'
                  ? '¿Cuál es tu % de compatibilidad K-Saju y MBTI con tu Bias?'
                  : lang === 'pt'
                  ? 'Qual é a sua compatibilidade % K-Saju e MBTI com seu Bias?'
                  : 'What Is Your K-Saju & MBTI Compatibility % With Your Bias?'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 font-normal leading-relaxed">
                {lang === 'ko'
                  ? '7개 그룹 44명 멤버의 실제 생년월일(오행)과 MBTI로 10초 만에 내 최애와의 궁합 리포트와 그룹 내 천생연분 순위를 확인하세요.'
                  : lang === 'es'
                  ? 'Analiza tu fecha de nacimiento y MBTI con 44 miembros reales de BTS, Stray Kids, BLACKPINK, TWICE, ENHYPEN, aespa y LE SSERAFIM.'
                  : lang === 'pt'
                  ? 'Analise sua data de nascimento (Cinco Elementos do Saju coreano) e MBTI com 44 idols de BTS, Stray Kids, BLACKPINK, TWICE, ENHYPEN, aespa e LE SSERAFIM.'
                  : 'Match your birth date (Korean Saju Five Elements) & MBTI against 44 idols across 7 top K-Pop groups.'}
              </p>

              {/* Direct Group Shortcut Pills */}
              <div className="flex items-center gap-1.5 flex-wrap pt-1">
                {[
                  { id: 'bts', label: 'BTS' },
                  { id: 'stray-kids', label: 'Stray Kids' },
                  { id: 'blackpink', label: 'BLACKPINK' },
                  { id: 'twice', label: 'TWICE' },
                  { id: 'enhypen', label: 'ENHYPEN' },
                  { id: 'aespa', label: 'aespa' },
                  { id: 'le-sserafim', label: 'LE SSERAFIM' },
                ].map((grp) => (
                  <Link
                    key={grp.id}
                    href={localizePath(`/chemistry/${grp.id}`, lang)}
                    className="px-2.5 py-1 rounded-md bg-white/10 hover:bg-white/20 border border-white/10 text-xs font-medium text-slate-200 transition-colors"
                  >
                    {grp.label}
                  </Link>
                ))}
              </div>
            </div>

            <div>
              <Link
                href={localizePath('/chemistry', lang)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-slate-100 text-slate-950 font-bold text-xs sm:text-sm transition-colors"
              >
                <span>
                  {lang === 'ko'
                    ? '10초 궁합 분석 시작하기'
                    : lang === 'es'
                    ? 'Calcular Mi Química Ahora'
                    : lang === 'pt'
                    ? 'Calcular Química Agora'
                    : 'Check Idol Chemistry Now'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Right: K-Pop Star Pilgrimage Map */}
          <div className="relative overflow-hidden rounded-2xl bg-white text-slate-950 p-6 sm:p-7 border border-slate-200 shadow-sm flex flex-col justify-between gap-5">
            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded border border-pink-200 bg-pink-50 text-[11px] font-mono text-pink-700">
                <MapPin className="w-3 h-3 text-pink-600" />
                <span>
                  {lang === 'ko'
                    ? '한국 K-Pop 성지순례 지도 · 30곳'
                    : lang === 'es'
                    ? 'Mapa K-Pop en Corea · 30 Lugares'
                    : lang === 'pt'
                    ? 'Mapa K-Pop na Coreia · 30 Locais'
                    : lang === 'ru'
                    ? 'K-Pop Карта Кореи · 30 мест'
                    : lang === 'zh'
                    ? '韩国 K-Pop 圣地巡礼地图 · 30处'
                    : 'Interactive Korea K-Map · 30 Spots'}
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-950 leading-snug">
                {lang === 'ko'
                  ? 'BTS·블랙핑크·스트레이키즈 실제 성지순례 K-Map'
                  : lang === 'es'
                  ? 'Explora 30 Lugares Reales de BTS, BLACKPINK y Stray Kids'
                  : lang === 'pt'
                  ? 'Explore 30 Locais Reais de BTS, BLACKPINK e Stray Kids'
                  : lang === 'ru'
                  ? '30 реальных мест BTS, BLACKPINK и Stray Kids в Корее'
                  : lang === 'zh'
                  ? '探索 BTS、BLACKPINK、Stray Kids 韩国 30 处打卡圣地'
                  : 'Explore 30 Real BTS, BLACKPINK & Stray Kids Spots in Korea'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 font-normal leading-relaxed">
                {lang === 'ko'
                  ? '고향·단골 맛집·소속사·뮤비 촬영지까지 실제 사진과 함께 확인하고, 네이버·카카오·구글 지도로 바로 길찾기하세요.'
                  : lang === 'es'
                  ? 'Lugares natales, restaurantes favoritos, agencias y locaciones de MVs con fotos reales y rutas en Naver, Kakao y Google Maps.'
                  : lang === 'pt'
                  ? 'Cidades natais, restaurantes favoritos, agências e locações de MVs com fotos reais e rotas no Naver, Kakao e Google Maps.'
                  : lang === 'ru'
                  ? 'Родные города, любимые рестораны, агентства и места съёмок клипов с фото и маршрутами в Naver, Kakao и Google Maps.'
                  : lang === 'zh'
                  ? '包含故乡、常去美食店、经纪公司、MV取景地实景照片，支持 Naver / Kakao / Google 地图一键导航。'
                  : 'Hometowns, favorite restaurants, agencies & MV filming sites with real photos and 1-tap Naver, Kakao & Google Maps directions.'}
              </p>

              {/* Spot Highlight Pills */}
              <div className="flex items-center gap-1.5 flex-wrap pt-1">
                {[
                  { label: 'BTS · 14', color: 'bg-purple-50 text-purple-700 border-purple-200' },
                  { label: 'BLACKPINK · 8', color: 'bg-pink-50 text-pink-700 border-pink-200' },
                  { label: 'Stray Kids · 8', color: 'bg-red-50 text-red-700 border-red-200' },
                  {
                    label:
                      lang === 'ko'
                        ? '실제 사진 + 3사 지도 연동'
                        : lang === 'es'
                        ? 'Fotos reales + Naver/Google'
                        : lang === 'pt'
                        ? 'Fotos reais + Naver/Google'
                        : 'Real Photos + 3-App Nav',
                    color: 'bg-slate-100 text-slate-700 border-slate-200',
                  },
                ].map((pill) => (
                  <span
                    key={pill.label}
                    className={`px-2.5 py-1 rounded-md border text-xs font-medium ${pill.color}`}
                  >
                    {pill.label}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <Link
                href={localizePath('/map', lang)}
                onClick={() =>
                  trackMapCtaClick({
                    fromSurface: 'home_banner',
                    targetGroup: 'all',
                    lang,
                  })
                }
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm transition-colors"
              >
                <MapPin className="w-4 h-4 text-pink-400" />
                <span>
                  {lang === 'ko'
                    ? 'K-Pop 성지순례 지도 열기'
                    : lang === 'es'
                    ? 'Abrir Mapa K-Pop Ahora'
                    : lang === 'pt'
                    ? 'Abrir Mapa K-Pop Agora'
                    : lang === 'ru'
                    ? 'Открыть K-Pop Карту'
                    : lang === 'zh'
                    ? '打开 K-Pop 圣地地图'
                    : 'Open Interactive K-Map'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 1.8 FEATURED EDITORIAL GUIDES */}
      {featuredArticles.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 w-full">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-medium text-rose-600 uppercase tracking-wider mb-1">
                K-Pulse Editorial
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-950 tracking-tight">
                {lang === 'ko'
                  ? '추천 K-컬처 & 한국 여행 심층 가이드'
                  : lang === 'es'
                  ? 'Guías Editoriales de Cultura Coreana y K-Pop'
                  : lang === 'pt'
                  ? 'Guias Editoriais de Cultura Coreana e K-Pop'
                  : 'Featured K-Culture & K-Pop Guides'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1 font-normal">
                {lang === 'ko'
                  ? '서울·부산 성지순례 동선, 한국 이름 한자·사주, 매운맛·식사 예절 심층 아티클 (영문 제공)'
                  : 'Original long-form field guides on Korea itineraries, Korean names & Saju, food etiquette, and K-Pop history.'}
              </p>
            </div>

            <Link
              href="/articles"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-900 hover:text-rose-700 transition-colors shrink-0"
            >
              <span>
                {totalArticleCount
                  ? `Browse All ${totalArticleCount} Editorial Guides`
                  : 'Browse All Editorial Guides'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {featuredArticles.map((article) => (
              <Link
                key={article.slug}
                href={`/articles/${article.slug}`}
                className="group rounded-2xl border border-slate-200/90 bg-white hover:border-slate-300 hover:shadow-md p-5 flex flex-col justify-between transition-all"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-3">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                      <span>{article.coverEmoji}</span>
                      <span>{article.category}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-500">
                      <Clock className="w-3 h-3" />
                      <span>{article.readingTimeMinutes} min</span>
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-950 group-hover:text-rose-700 transition-colors leading-snug line-clamp-2">
                    {article.title}
                  </h3>
                  <p className="mt-2 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {article.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-900">
                  <span className="font-mono text-[11px] text-slate-400 font-normal">
                    {article.publishedAt}
                  </span>
                  <span className="inline-flex items-center gap-1 group-hover:text-rose-700">
                    <span>Read Guide</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 2. QUIZ COLLECTION SECTION */}
      <section id="quizzes" className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-12 w-full">
        <div className="flex flex-col gap-4 mb-7">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-950 tracking-tight">
                {t.trendingTitle}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1 font-normal">
                {t.trendingDesc}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {CATEGORIES.map((category) => {
                const isActive = selectedCategory === category;
                const categoryLabel = t.categories[category] || category;
                return (
                  <button
                    key={category}
                    onClick={() => handleCategoryChange(category)}
                    className={`rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                      isActive
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'bg-white border border-slate-200/80 hover:border-slate-300 text-slate-700'
                    }`}
                  >
                    {categoryLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {availableTags.length > 1 && (
            <div className="flex items-center gap-1.5 flex-wrap pt-3 border-t border-slate-200/60">
              <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1 mr-1.5">
                <Tag className="w-3 h-3 text-slate-400" />
                {t.filterByTag}
              </span>
              {availableTags.map((tag) => {
                const isActive = selectedTag === tag;
                const tagLabel = tag === 'All' ? t.allTags : t.tags[tag] || tag;
                return (
                  <button
                    key={tag}
                    onClick={() => setSelectedTag(tag)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                      isActive
                        ? 'bg-slate-900 text-white'
                        : 'bg-white border border-slate-200/80 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {tagLabel}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredQuizzes.map((quiz) => (
            <QuizCard key={quiz.slug} quiz={quiz} />
          ))}
        </div>

        {filteredQuizzes.length === 0 && (
          <div className="text-center py-16 text-zinc-400">
            <p className="text-base font-bold">{t.noQuizzesFound}</p>
            <button
              onClick={() => {
                setSelectedCategory('All');
                setSelectedTag('All');
              }}
              className="mt-3 text-xs text-slate-900 font-bold hover:underline"
            >
              {t.resetFilters}
            </button>
          </div>
        )}
      </section>

      {/* 3. PLAYER STATS & HALL OF FAME SECTION */}
      <section id="ranking" className="border-t border-slate-200/80 bg-slate-50 py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="mb-6">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-950 tracking-tight">
              {lang === 'ko'
                ? '내 챌린저 스탯 & 레벨 티어'
                : lang === 'es'
                ? 'Tus Estadísticas y Niveles'
                : lang === 'pt'
                ? 'Suas Estatísticas e Níveis'
                : 'Your Challenger Stats & Tier Roadmap'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 font-normal">
              {lang === 'ko'
                ? '퀴즈를 풀고 XP를 모아 다음 챌린저 등급을 잠금 해제하세요.'
                : lang === 'es'
                ? 'Gana XP resolviendo quizzes y desbloquea los 5 niveles.'
                : lang === 'pt'
                ? 'Ganhe XP resolvendo quizzes e desbloqueie os 5 níveis.'
                : 'Earn XP by completing quizzes on this device and unlock all 5 tiers.'}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <PlayerLevelCard />
            <LeaderboardCard />
          </div>
        </div>
      </section>

      {/* Ad Placement */}
      <div className="max-w-5xl mx-auto px-4 py-4 w-full">
        <AdPlaceholder format="horizontal" label={t.ads.sponsored} />
      </div>

      {/* 4. KNOWLEDGE & LORE GUIDES SECTION */}
      <section className="border-t border-slate-200/80 bg-white py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 bg-slate-50 p-6 sm:p-8 rounded-2xl border border-slate-200/80">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0 text-slate-800">
                <BookOpen className="w-6 h-6" />
              </div>
              <div>
                <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded border border-slate-200 bg-white text-slate-700 font-mono text-[11px] mb-2">
                  <span>
                    {lang === 'en'
                      ? '230+ Verified Facts'
                      : lang === 'es'
                      ? '230+ Hechos Verificados'
                      : lang === 'pt'
                      ? '230+ Fatos Verificados'
                      : '230+개 팩트체크 수록'}
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-slate-950 leading-snug">
                  {lang === 'en'
                    ? 'K-Culture & K-Pop Fan Knowledge Guides'
                    : lang === 'es'
                    ? 'Guías de Lore y Conocimiento K-Pop'
                    : lang === 'pt'
                    ? 'Guias de Lore e Conhecimento K-Pop'
                    : 'K-컬처 & K-Pop 팬 지식 가이드 백과'}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 font-normal mt-1 max-w-xl">
                  {lang === 'en'
                    ? 'Explore verified answers, debut histories, cultural etiquette, and insider fun facts before taking the quizzes.'
                    : lang === 'es'
                    ? 'Descubre las respuestas y explicaciones detrás de cada pregunta sobre BTS, SKZ, BLACKPINK y comida coreana.'
                    : lang === 'pt'
                    ? 'Descubra as respostas verificadas, histórias de debut e curiosidades sobre BTS, SKZ, BLACKPINK e comida coreana.'
                    : 'BTS, Stray Kids, 블랙핑크, 한국 매운맛 순위, 문화 IQ까지 모든 퀴즈의 정답과 심층 해설을 무료로 정독하세요.'}
                </p>
              </div>
            </div>

            <Link
              href={localizePath('/guide', lang)}
              className="w-full md:w-auto shrink-0 flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm transition-colors"
            >
              <BookOpen className="w-4 h-4" />
              <span>
                {lang === 'en'
                  ? 'Explore All Lore Guides'
                  : lang === 'es'
                  ? 'Explorar Guías de Lore'
                  : lang === 'pt'
                  ? 'Explorar Guias de Lore'
                  : '전체 지식 가이드 둘러보기'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. EDITORIAL VALUE SECTION */}
      <section className="border-t border-slate-200/80 bg-slate-50 py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-950">
              {t.whySectionTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-2 font-normal">
              {t.whySectionDesc}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-left">
            {t.whyCards.map((card, idx) => (
              <div
                key={idx}
                className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-2xs"
              >
                <div className="text-2xl mb-3">{card.emoji}</div>
                <h3 className="font-bold text-sm sm:text-base text-slate-950 mb-1.5">
                  {card.title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed font-normal">
                  {card.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
