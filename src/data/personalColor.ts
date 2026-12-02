import type { Language } from '../lib/translations';

export type PersonalColorBaseSeason = 'spring' | 'summer' | 'autumn' | 'winter';
export type PersonalColorUndertone = 'warm' | 'cool';
export type PersonalColorSubtone = 'light' | 'bright' | 'true' | 'mute' | 'deep';

export type PersonalColorId =
  | 'spring-light'
  | 'spring-bright'
  | 'spring-true'
  | 'summer-light'
  | 'summer-mute'
  | 'summer-true'
  | 'autumn-mute'
  | 'autumn-true'
  | 'autumn-deep'
  | 'winter-bright'
  | 'winter-true'
  | 'winter-deep';

export interface LocalizedCopy {
  en: string;
  es: string;
  pt: string;
  ko: string;
}

export interface ColorSwatch {
  hex: string;
  name: LocalizedCopy;
}

/**
 * 4-axis diagnostic profile scaled on -100..+100:
 * - temperature: -100 (Cool) to +100 (Warm)
 * - value:       -100 (Deep) to +100 (Light)
 * - chroma:      -100 (Muted) to +100 (Clear)
 * - contrast:    -100 (Low) to +100 (High)
 */
export interface PersonalColorAxes {
  temperature: number;
  value: number;
  chroma: number;
  contrast: number;
}

export interface PersonalColorIdolReference {
  name: string;
  group: string;
  note: LocalizedCopy;
}

export interface PersonalColorSeason {
  id: PersonalColorId;
  shortCode: string;
  baseSeason: PersonalColorBaseSeason;
  undertone: PersonalColorUndertone;
  subtone: PersonalColorSubtone;
  name: LocalizedCopy;
  koreanLabel: string;
  tagline: LocalizedCopy;
  summary: LocalizedCopy;
  accentHex: string;
  surfaceTintHex: string;
  axisTargets: PersonalColorAxes;
  bestColors: ColorSwatch[];
  avoidColors: ColorSwatch[];
  makeup: {
    lip: { hex: string; shade: LocalizedCopy };
    blush: { hex: string; shade: LocalizedCopy };
    eye: { hex: string; shade: LocalizedCopy };
    finish: LocalizedCopy;
  };
  styling: {
    metals: LocalizedCopy;
    hairColors: LocalizedCopy;
    fabrics: LocalizedCopy;
    seoulVibe: LocalizedCopy;
  };
  idolReferences: PersonalColorIdolReference[];
  sisterSeasonId: PersonalColorId;
  relatedChemistryGroup:
    | 'bts'
    | 'blackpink'
    | 'stray-kids'
    | 'twice'
    | 'enhypen'
    | 'aespa'
    | 'le-sserafim';
  relatedQuizSlug: string;
}

export interface PersonalColorOption {
  label: LocalizedCopy;
  detail: LocalizedCopy;
  swatches: string[];
  weights: PersonalColorAxes;
}

export interface PersonalColorQuestion {
  id: string;
  category: 'undertone' | 'drape' | 'features' | 'contrast';
  prompt: LocalizedCopy;
  hint: LocalizedCopy;
  options: [
    PersonalColorOption,
    PersonalColorOption,
    PersonalColorOption,
    PersonalColorOption,
  ];
}

export function pickPersonalColorCopy(copy: LocalizedCopy, lang: Language): string {
  if (lang === 'ko') return copy.ko;
  if (lang === 'es') return copy.es;
  if (lang === 'pt') return copy.pt;
  return copy.en;
}

export const PERSONAL_COLOR_SEASONS: PersonalColorSeason[] = [
  // ==================== SPRING (WARM · LIGHT / CLEAR) ====================
  {
    id: 'spring-light',
    shortCode: 'SL',
    baseSeason: 'spring',
    undertone: 'warm',
    subtone: 'light',
    name: {
      en: 'Spring Warm Light',
      es: 'Primavera Cálida Clara',
      pt: 'Primavera Quente Clara',
      ko: '봄 웜 라이트',
    },
    koreanLabel: '봄 웜 라이트',
    tagline: {
      en: 'Translucent peach pastels with soft sunlit warmth',
      es: 'Pasteles durazno translúcidos con calidez solar suave',
      pt: 'Tons pêssego translúcidos com calor solar suave',
      ko: '맑고 가벼운 피치·파스텔이 생기를 밝혀주는 톤',
    },
    summary: {
      en: 'High brightness and warm ivory undertones make clear, milky pastels your strongest match. Heavy charcoal, muddy olive, and dark burgundy weigh down your natural radiance.',
      es: 'Tu alta luminosidad y subtono marfil cálido brillan con pasteles claros y lechosos. El carbón pesado, el oliva turbio y el burdeos oscuro apagan tu luz natural.',
      pt: 'Sua alta luminosidade e subtom marfim quente combinam com pastéis claros e suaves. Tons escuros pesados, oliva turvo e vinho profundo pesam na sua expressão.',
      ko: '높은 명도와 따뜻한 아이보리 베이스가 특징으로, 투명하고 뽀얀 파스텔 컬러를 입을 때 얼굴이 가장 화사해집니다. 무거운 블랙이나 탁한 다크 컬러는 피하는 편이 좋습니다.',
    },
    accentHex: '#F29479',
    surfaceTintHex: '#FFF6F2',
    axisTargets: { temperature: 60, value: 80, chroma: 25, contrast: -55 },
    bestColors: [
      { hex: '#F9B8A3', name: { en: 'Apricot Milk', es: 'Leche Durazno', pt: 'Leite Damasco', ko: '살구 밀크' } },
      { hex: '#FCE29B', name: { en: 'Buttercream', es: 'Crema Mantequilla', pt: 'Creme Manteiga', ko: '버터 옐로우' } },
      { hex: '#F59782', name: { en: 'Soft Coral', es: 'Coral Suave', pt: 'Coral Suave', ko: '소프트 코랄' } },
      { hex: '#A5D8C1', name: { en: 'Mint Sherbet', es: 'Sorbete Menta', pt: 'Sorvete Menta', ko: '민트 셔벗' } },
      { hex: '#94C9E4', name: { en: 'Clear Sky', es: 'Cielo Claro', pt: 'Céu Claro', ko: '클리어 스카이' } },
      { hex: '#FBF4E6', name: { en: 'Warm Ivory', es: 'Marfil Cálido', pt: 'Marfim Quente', ko: '웜 아이보리' } },
      { hex: '#D9B69A', name: { en: 'Light Camel', es: 'Camello Claro', pt: 'Camelo Claro', ko: '라이트 카멜' } },
      { hex: '#C6B9EB', name: { en: 'Periwinkle Mist', es: 'Bruma Lavanda', pt: 'Névoa Lavanda', ko: '페리윙클' } },
    ],
    avoidColors: [
      { hex: '#14151A', name: { en: 'Jet Black', es: 'Negro Puro', pt: 'Preto Puro', ko: '제트 블랙' } },
      { hex: '#541E2B', name: { en: 'Deep Burgundy', es: 'Burdeos Oscuro', pt: 'Vinho Escuro', ko: '다크 버건디' } },
      { hex: '#4F5741', name: { en: 'Muddy Khaki', es: 'Caqui Turbio', pt: 'Cáqui Turvo', ko: '탁한 카키' } },
      { hex: '#7A2865', name: { en: 'Dark Plum', es: 'Ciruela Oscura', pt: 'Ameixa Escura', ko: '다크 플럼' } },
    ],
    makeup: {
      lip: { hex: '#F2826B', shade: { en: 'Translucent Peach Coral', es: 'Coral Durazno Translúcido', pt: 'Coral Pêssego Translúcido', ko: '투명한 피치 코랄 글로스' } },
      blush: { hex: '#F7AC97', shade: { en: 'Warm Apricot Veil', es: 'Velo Albaricoque Cálido', pt: 'Véu Damasco Quente', ko: '뽀용한 살구 블러셔' } },
      eye: { hex: '#D8B296', shade: { en: 'Champagne Gold & Milk Tea', es: 'Champán Dorado y Té con Leche', pt: 'Champanhe Dourado e Chá', ko: '샴페인 골드 & 밀크티 음영' } },
      finish: {
        en: 'Dewy glass skin with sheer watercolor tints',
        es: 'Piel luminosa efecto cristal y tintas acuarela suaves',
        pt: 'Pele luminosa e acabamento leve tipo aquarela',
        ko: '수분감 있는 맑은 글로우 피부와 여리여리한 수채화 발색',
      },
    },
    styling: {
      metals: {
        en: 'Light 14K yellow gold and delicate champagne rose gold',
        es: 'Oro amarillo 14K suave y oro rosa champán delicado',
        pt: 'Ouro amarelo 14K leve e ouro rosé champanhe',
        ko: '얇고 은은한 14K 옐로우 골드 & 샴페인 골드',
      },
      hairColors: {
        en: 'Milk tea beige, honey blonde, and warm caramel brown',
        es: 'Beige té con leche, rubio miel y castaño caramelo',
        pt: 'Bege chá com leite, loiro mel e castanho caramelo',
        ko: '밀크티 브라운, 허니 골드, 밝은 애프리콧 브라운',
      },
      fabrics: {
        en: 'Sheer chiffon, fine ribbed knit, poplin cotton, and light linen',
        es: 'Gasa ligera, punto fino, algodón popelín y lino claro',
        pt: 'Chiffon leve, tricô fino, algodão tricoline e linho claro',
        ko: '얇은 시폰, 잔골지 니트, 코튼 포플린, 내추럴 린넨',
      },
      seoulVibe: {
        en: 'Dosan Park brunch tailoring in ivory and apricot knits',
        es: 'Estilo brunch en Dosan Park con tejidos marfil y durazno',
        pt: 'Estilo brunch em Dosan Park com tricôs marfim e damasco',
        ko: '도산공원 브런치 룩 — 화사한 아이보리 니트와 피치 포인트',
      },
    },
    idolReferences: [
      {
        name: 'Yoona',
        group: 'SNSD',
        note: {
          en: 'Signature ivory, butter yellow, and soft coral stage palettes',
          es: 'Paleta insignia de marfil, amarillo mantequilla y coral suave',
          pt: 'Paleta clássica em marfim, amarelo manteiga e coral suave',
          ko: '화사한 아이보리·버터 옐로우 스타일링의 정석',
        },
      },
      {
        name: 'Nayeon',
        group: 'TWICE',
        note: {
          en: 'Fresh peach blush and translucent pastel knitwear aesthetic',
          es: 'Rubor durazno fresco y estética pastel luminosa',
          pt: 'Blush pêssego fresco e estética pastel luminosa',
          ko: '과즙미 넘치는 살구 블러셔와 파스텔 룩 레퍼런스',
        },
      },
      {
        name: 'J-Hope',
        group: 'BTS',
        note: {
          en: 'Sunlit pastel tailoring and warm honey highlights',
          es: 'Sastrería pastel soleada y tonos miel cálidos',
          pt: 'Alfaiataria pastel ensolarada e destaques em tom mel',
          ko: '따뜻한 파스텔 재킷과 허니 톤 소화력이 뛰어난 웜 라이트 무드',
        },
      },
    ],
    sisterSeasonId: 'summer-light',
    relatedChemistryGroup: 'twice',
    relatedQuizSlug: 'which-twice-member-are-you',
  },
  {
    id: 'spring-bright',
    shortCode: 'SB',
    baseSeason: 'spring',
    undertone: 'warm',
    subtone: 'bright',
    name: {
      en: 'Spring Warm Bright',
      es: 'Primavera Cálida Brillante',
      pt: 'Primavera Quente Brilhante',
      ko: '봄 웜 브라이트',
    },
    koreanLabel: '봄 웜 브라이트',
    tagline: {
      en: 'High-clarity tangerine, poppy coral, and crisp warm contrast',
      es: 'Mandarina vibrante, coral amapola y contraste cálido nítido',
      pt: 'Tangerina vibrante, coral papoula e contraste quente nítido',
      ko: '고채도 비비드 코랄·터콰이즈가 돋보이는 선명한 톤',
    },
    summary: {
      en: 'Clear chroma sits at the center of your palette. Saturated poppy coral, bright turquoise, and clean ivory-black contrast look effortlessly balanced, while dusty grey-browns dull your sparkle.',
      es: 'La alta saturación limpia define tu paleta. El coral amapola, el turquesa vivo y el contraste nítido te favorecen, mientras que los marrones grises apagan tu brillo.',
      pt: 'A alta saturação limpa define sua paleta. Coral vivo, turquesa claro e contraste nítido valorizam você, enquanto tons acinzentados opacos diminuem seu brilho.',
      ko: '온도감보다 선명한 고채도(청량감)가 핵심인 타입입니다. 쨍한 팝 코랄, 에메랄드, 깨끗한 아이보리 대비가 잘 어울리며 회기가 섞인 텁텁한 컬러는 답답해 보일 수 있습니다.',
    },
    accentHex: '#FF6B4A',
    surfaceTintHex: '#FFF3EE',
    axisTargets: { temperature: 60, value: 35, chroma: 85, contrast: 50 },
    bestColors: [
      { hex: '#FF6B57', name: { en: 'Poppy Coral', es: 'Coral Amapola', pt: 'Coral Papoula', ko: '파피 코랄' } },
      { hex: '#FF9838', name: { en: 'Vivid Tangerine', es: 'Mandarina Viva', pt: 'Tangerina Viva', ko: '비비드 탠저린' } },
      { hex: '#F7D23E', name: { en: 'Marigold Pop', es: 'Caléndula Viva', pt: 'Calêndula Viva', ko: '메리골드' } },
      { hex: '#28C29F', name: { en: 'Clear Aqua', es: 'Agua Marina', pt: 'Água Clara', ko: '클리어 아쿠아' } },
      { hex: '#3888F2', name: { en: 'Spring Cobalt', es: 'Cobalto Primaveral', pt: 'Cobalto Primavera', ko: '스프링 코발트' } },
      { hex: '#FF4F79', name: { en: 'Watermelon Pink', es: 'Rosa Sandía', pt: 'Rosa Melancia', ko: '수박 핑크' } },
      { hex: '#FAF4E8', name: { en: 'Crisp Ivory', es: 'Marfil Nítido', pt: 'Marfim Nítido', ko: '크리스프 아이보리' } },
      { hex: '#3B2B23', name: { en: 'Espresso Contrast', es: 'Espresso Nítido', pt: 'Espresso Nítido', ko: '에스프레소 브라운' } },
    ],
    avoidColors: [
      { hex: '#9A8C85', name: { en: 'Dusty Taupe', es: 'Topo Polvoriento', pt: 'Taupe Empoeirado', ko: '탁한 토프' } },
      { hex: '#88948C', name: { en: 'Muted Sage', es: 'Salvia Apagada', pt: 'Sálvia Apagada', ko: '뮤트 세이지' } },
      { hex: '#B49FA8', name: { en: 'Greyed Mauve', es: 'Malva Grisáceo', pt: 'Malva Acinzentado', ko: '회색빛 모브' } },
      { hex: '#4B3A2C', name: { en: 'Muddy Umber', es: 'Sombra Turbia', pt: 'Marrom Turvo', ko: '칙칙한 어스 브라운' } },
    ],
    makeup: {
      lip: { hex: '#FF5349', shade: { en: 'Glossy Cherry Coral', es: 'Coral Cereza Brillante', pt: 'Coral Cereja Glossy', ko: '유리알 체리 코랄 틴트' } },
      blush: { hex: '#FF8D78', shade: { en: 'Clear Grapefruit Tint', es: 'Tinte Pomelo Claro', pt: 'Blush Toranja Vivo', ko: '맑은 자몽 워터 블러셔' } },
      eye: { hex: '#D89A6C', shade: { en: 'Fine Champagne Glitter & Warm Liner', es: 'Glitter Champán y Delineado Cálido', pt: 'Glitter Champanhe e Delineado', ko: '맑은 애교살 글리터 & 또렷한 아이라인' } },
      finish: {
        en: 'Clean radiant base with high-clarity glossy lips',
        es: 'Piel limpia radiante con labios brillantes de alta claridad',
        pt: 'Pele radiante limpa com lábios vibrantes e gloss',
        ko: '깨끗한 피부 표현 위에 맑은 글로시 립 포인트',
      },
    },
    styling: {
      metals: {
        en: 'Polished 18K yellow gold and glossy enamel accents',
        es: 'Oro amarillo 18K pulido y detalles esmaltados brillantes',
        pt: 'Ouro amarelo 18K polido e detalhes esmaltados vibrantes',
        ko: '반짝이는 유광 18K 옐로우 골드 & 컬러 에나멜 주얼리',
      },
      hairColors: {
        en: 'Glossy natural black-brown, amber chestnut, or warm copper highlight',
        es: 'Castaño oscuro brillante, ámbar cálido o cobre luminoso',
        pt: 'Castanho escuro brilhante, âmbar ou cobre luminoso',
        ko: '윤기 도는 딥 브라운, 오렌지 브라운, 클리어 블랙',
      },
      fabrics: {
        en: 'Crisp cotton twill, glossy satin, smooth scuba knit, and patent trim',
        es: 'Sarga de algodón nítida, satén brillante y punto liso',
        pt: 'Sarja de algodão, cetim luminoso e malha estruturada',
        ko: '탄탄한 코튼, 광택감 있는 새틴, 깔끔한 실루엣 니트',
      },
      seoulVibe: {
        en: 'Apgujeong Rodeo editorial pop with crisp ivory and coral statement coats',
        es: 'Editorial en Apgujeong Rodeo con marfil nítido y acentos coral',
        pt: 'Editorial em Apgujeong Rodeo com marfim nítido e toques coral',
        ko: '압구정 로데오 감성 — 깔끔한 화이트·아이보리에 비비드 코랄 포인트',
      },
    },
    idolReferences: [
      {
        name: 'IU',
        group: 'Solo',
        note: {
          en: 'Bright coral lips and crisp high-clarity pastel styling',
          es: 'Labios coral brillantes y estilismo claro de alto contraste',
          pt: 'Lábios coral vivos e visual claro de alto contraste',
          ko: '투명한 피부에 비비드 코랄·레드 립이 돋보이는 브라이트 무드',
        },
      },
      {
        name: 'Lisa',
        group: 'BLACKPINK',
        note: {
          en: 'Electric warm brights, tangerine pops, and polished gold jewelry',
          es: 'Tonos cálidos vibrantes, mandarina y joyería dorada pulida',
          pt: 'Tons quentes vibrantes, tangerina e joias douradas',
          ko: '쨍한 비비드 컬러와 18K 골드 주얼리를 완벽하게 소화하는 톤',
        },
      },
      {
        name: 'Jang Wonyoung',
        group: 'IVE',
        note: {
          en: 'Glossy cherry-coral tints and luminous spring jewel tones',
          es: 'Tintes coral cereza y tonos joya primaverales luminosos',
          pt: 'Tints coral cereja e tons vibrantes de primavera',
          ko: '맑은 유리알 광택과 화사한 스프링 컬러 스타일링의 대표 주자',
        },
      },
    ],
    sisterSeasonId: 'winter-bright',
    relatedChemistryGroup: 'blackpink',
    relatedQuizSlug: 'which-blackpink-member-are-you',
  },
  {
    id: 'spring-true',
    shortCode: 'ST',
    baseSeason: 'spring',
    undertone: 'warm',
    subtone: 'true',
    name: {
      en: 'Spring Warm True',
      es: 'Primavera Cálida Pura',
      pt: 'Primavera Quente Pura',
      ko: '봄 웜 트루',
    },
    koreanLabel: '봄 웜 트루',
    tagline: {
      en: 'Golden sunlit apricot, warm leaf green, and sunlit camel',
      es: 'Albaricoque dorado, verde hoja cálido y camello luminoso',
      pt: 'Damasco dourado, verde folha quente e camelo solar',
      ko: '노란기 도는 맑은 개나리·피치·카멜이 감도는 정석 봄 웜톤',
    },
    summary: {
      en: 'Warm golden temperature is your strongest driver. Sun-drenched coral, warm saffron yellow, leaf green, and honey camel align naturally with your skin, while icy lavender and blue-grey cool you down.',
      es: 'La temperatura cálida dorada es tu eje principal. El coral solar, amarillo azafrán, verde hoja y camello miel armonizan contigo, mientras los grises fríos y lavandas heladas te apagan.',
      pt: 'A temperatura quente dourada é o seu ponto forte. Coral ensolarado, amarelo açafrão, verde folha e camelo combinam com sua pele, enquanto cinzas frios apagam seu brilho.',
      ko: '따뜻한 옐로우 베이스가 가장 중요한 정석 봄 웜톤입니다. 복숭아, 살구, 개나리, 라이트 카멜이 얼굴에 생기를 주며 차가운 블루·그레이 계열은 창백해 보이기 쉽습니다.',
    },
    accentHex: '#E9963A',
    surfaceTintHex: '#FFF8EC',
    axisTargets: { temperature: 90, value: 45, chroma: 50, contrast: 0 },
    bestColors: [
      { hex: '#F38D68', name: { en: 'Warm Peach', es: 'Durazno Cálido', pt: 'Pêssego Quente', ko: '웜 피치' } },
      { hex: '#F2B830', name: { en: 'Saffron Gold', es: 'Oro Azafrán', pt: 'Ouro Açafrão', ko: '샤프란 골드' } },
      { hex: '#7BC45A', name: { en: 'Leaf Green', es: 'Verde Hoja', pt: 'Verde Folha', ko: '리프 그린' } },
      { hex: '#38B3A2', name: { en: 'Warm Turquoise', es: 'Turquesa Cálido', pt: 'Turquesa Quente', ko: '웜 터콰이즈' } },
      { hex: '#F56A4D', name: { en: 'Persimmon Red', es: 'Rojo Caqui', pt: 'Vermelho Caqui', ko: '다홍 레드' } },
      { hex: '#D8A367', name: { en: 'Honey Camel', es: 'Camello Miel', pt: 'Camelo Mel', ko: '허니 카멜' } },
      { hex: '#FBF0D9', name: { en: 'Sunlit Cream', es: 'Crema Solar', pt: 'Creme Solar', ko: '선릿 크림' } },
      { hex: '#7A5438', name: { en: 'Milk Chocolate', es: 'Chocolate con Leche', pt: 'Chocolate ao Leite', ko: '밀크 초코' } },
    ],
    avoidColors: [
      { hex: '#9EB1C9', name: { en: 'Icy Steel Blue', es: 'Azul Acero Helado', pt: 'Azul Aço Gelo', ko: '아이스 스틸 블루' } },
      { hex: '#C7B8E0', name: { en: 'Cool Lilac', es: 'Lila Frío', pt: 'Lilás Frio', ko: '쿨 라일락' } },
      { hex: '#6F7782', name: { en: 'Cool Slate Grey', es: 'Gris Pizarra Frío', pt: 'Cinza Ardósia Frio', ko: '쿨 슬레이트 그레이' } },
      { hex: '#C9428B', name: { en: 'Blue-Based Magenta', es: 'Magenta Azulado', pt: 'Magenta Azulado', ko: '푸른 마젠타' } },
    ],
    makeup: {
      lip: { hex: '#EA6B4A', shade: { en: 'Sunlit Coral Red', es: 'Rojo Coral Solar', pt: 'Vermelho Coral Solar', ko: '생기 있는 다홍 코랄 립' } },
      blush: { hex: '#F29F74', shade: { en: 'Golden Tangerine Cream', es: 'Crema Mandarina Dorada', pt: 'Creme Tangerina Dourada', ko: '금빛 펄 피치 크림 블러셔' } },
      eye: { hex: '#C8925C', shade: { en: 'Toasted Honey & Apricot Brown', es: 'Miel Tostada y Marrón Albaricoque', pt: 'Mel Tostado e Marrom Damasco', ko: '토스트 허니 & 살구 브라운' } },
      finish: {
        en: 'Healthy sunlit satin with warm golden sheen',
        es: 'Acabado satén solar con brillo dorado cálido',
        pt: 'Acabamento acetinado com brilho dourado saudável',
        ko: '건강한 윤기가 도는 웜 새틴 피부 표현',
      },
    },
    styling: {
      metals: {
        en: 'Classic 18K yellow gold and warm brushed brass',
        es: 'Oro amarillo 18K clásico y latón cepillado cálido',
        pt: 'Ouro amarelo 18K clássico e latão escovado quente',
        ko: '클래식한 18K 옐로우 골드 & 빈티지 골드',
      },
      hairColors: {
        en: 'Warm chestnut, honey brown, and golden cinnamon',
        es: 'Castaño cálido, marrón miel y canela dorada',
        pt: 'Castanho quente, marrom mel e canela dourada',
        ko: '내추럴 골드 브라운, 허니 체스트넛, 따뜻한 모카 브라운',
      },
      fabrics: {
        en: 'Soft cashmere, crisp linen-cotton blend, suede, and fine knitwear',
        es: 'Cachemir suave, lino con algodón, ante y punto fino',
        pt: 'Cashmere leve, linho com algodão, camurça e tricô fino',
        ko: '포근한 캐시미어, 코튼 린넨, 라이트 스웨이드, 트위드',
      },
      seoulVibe: {
        en: 'Hannam-dong sunlit gallery look with camel trench and coral knit',
        es: 'Look galería en Hannam-dong con gabardina camello y punto coral',
        pt: 'Visual galeria em Hannam-dong com trench camelo e tricô coral',
        ko: '한남동 갤러리 데일리 룩 — 밝은 카멜 트렌치 & 코랄 니트',
      },
    },
    idolReferences: [
      {
        name: 'Sana',
        group: 'TWICE',
        note: {
          en: 'Warm apricot cheek tints and sunlit golden-brown styling',
          es: 'Rubor albaricoque cálido y estilo castaño dorado solar',
          pt: 'Blush damasco quente e estilo castanho dourado',
          ko: '화사한 살구·코랄 메이크업과 따뜻한 골드 톤의 아이콘',
        },
      },
      {
        name: 'V (Taehyung)',
        group: 'BTS',
        note: {
          en: 'Warm camel tailoring, saffron accents, and golden-hour neutrals',
          es: 'Sastrería camello cálida y neutros en tonos hora dorada',
          pt: 'Alfaiataria camelo quente e neutros dourados',
          ko: '따뜻한 카멜·골드 톤 재킷과 빈티지 웜 무드가 자연스러운 스타일',
        },
      },
      {
        name: 'Chaewon',
        group: 'LE SSERAFIM',
        note: {
          en: 'Clean peach-coral lip colors and light warm neutrals',
          es: 'Labios coral durazno limpios y neutros cálidos claros',
          pt: 'Lábios pêssego coral e neutros quentes leves',
          ko: '깔끔한 피치 코랄 포인트와 옐로우 톤 니트 스타일링',
        },
      },
    ],
    sisterSeasonId: 'autumn-true',
    relatedChemistryGroup: 'le-sserafim',
    relatedQuizSlug: 'which-le-sserafim-member-are-you',
  },

  // ==================== SUMMER (COOL · LIGHT / MUTED) ====================
  {
    id: 'summer-light',
    shortCode: 'UL',
    baseSeason: 'summer',
    undertone: 'cool',
    subtone: 'light',
    name: {
      en: 'Summer Cool Light',
      es: 'Verano Frío Claro',
      pt: 'Verão Frio Claro',
      ko: '여름 쿨 라이트',
    },
    koreanLabel: '여름 쿨 라이트',
    tagline: {
      en: 'Watercolor lavender, powder blue, and airy petal pink',
      es: 'Lavanda acuarela, azul empolvado y rosa pétalo aireado',
      pt: 'Lavanda aquarela, azul pó e rosa pétala leve',
      ko: '맑은 라벤더·파우더 블루·흰기 도는 핑크가 청순한 톤',
    },
    summary: {
      en: 'High brightness combined with cool rose-blue undertones gives you an airy, translucent presence. Pale lavender, ice blue, and soft strawberry milk brighten your complexion instantly, whereas dark espresso and warm rust feel heavy.',
      es: 'La alta claridad con subtono rosado frío te da una presencia etérea y luminosa. El lavanda pálido, azul hielo y rosa fresa suave iluminan tu rostro al instante.',
      pt: 'A alta luminosidade com subtom rosado frio cria uma presença leve e fresca. Lavanda suave, azul gelo e rosa claro iluminam seu rosto imediatamente.',
      ko: '흰기가 감도는 맑고 시원한 파스텔이 가장 잘 받는 타입입니다. 파우더 블루, 연보라, 딸기우유 핑크가 피부를 맑게 정돈해주며, 어둡고 칙칙한 브라운이나 주황빛은 피하는 것이 좋습니다.',
    },
    accentHex: '#9EB7E5',
    surfaceTintHex: '#F3F7FD',
    axisTargets: { temperature: -60, value: 80, chroma: -15, contrast: -60 },
    bestColors: [
      { hex: '#F3BBD0', name: { en: 'Petal Pink', es: 'Rosa Pétalo', pt: 'Rosa Pétala', ko: '페탈 핑크' } },
      { hex: '#C7B8E8', name: { en: 'Milk Lavender', es: 'Lavanda Leche', pt: 'Lavanda Leite', ko: '밀크 라벤더' } },
      { hex: '#A9CBEF', name: { en: 'Powder Sky', es: 'Cielo Empolvado', pt: 'Azul Pó', ko: '파우더 스카이' } },
      { hex: '#98D4CB', name: { en: 'Cool Mint', es: 'Menta Fría', pt: 'Menta Fria', ko: '쿨 민트' } },
      { hex: '#F4F5F8', name: { en: 'Soft Cloud White', es: 'Blanco Nube', pt: 'Branco Nuvem', ko: '클라우드 화이트' } },
      { hex: '#C8CCD6', name: { en: 'Silver Dove', es: 'Gris Paloma', pt: 'Cinza Prata', ko: '실버 도브' } },
      { hex: '#E398BA', name: { en: 'Rose Quartz', es: 'Cuarzo Rosa', pt: 'Quartzo Rosa', ko: '로즈 쿼츠' } },
      { hex: '#889EC5', name: { en: 'Periwinkle Blue', es: 'Azul Pervinca', pt: 'Azul Pervinca', ko: '소라색 블루' } },
    ],
    avoidColors: [
      { hex: '#D96426', name: { en: 'Burnt Orange', es: 'Naranja Quemado', pt: 'Laranja Queimado', ko: '번트 오렌지' } },
      { hex: '#3D271D', name: { en: 'Dark Espresso', es: 'Espresso Oscuro', pt: 'Espresso Escuro', ko: '다크 에스프레소' } },
      { hex: '#C8A22B', name: { en: 'Mustard Gold', es: 'Oro Mostaza', pt: 'Ouro Mostarda', ko: '머스타드' } },
      { hex: '#14151A', name: { en: 'Heavy Black', es: 'Negro Pesado', pt: 'Preto Pesado', ko: '헤비 블랙' } },
    ],
    makeup: {
      lip: { hex: '#E28AA8', shade: { en: 'Sheer Roseberry Milk', es: 'Rosa Baya Suave', pt: 'Rosa Berry Suave', ko: '여리한 로즈 베리 밀크 틴트' } },
      blush: { hex: '#DFB6DA', shade: { en: 'Cool Lavender Pink', es: 'Rosa Lavanda Frío', pt: 'Rosa Lavanda Frio', ko: '라벤더 핑크 블러셔' } },
      eye: { hex: '#B9B1C4', shade: { en: 'Cool Ash Taupe & Pearl Shimmer', es: 'Topo Ceniza y Perla Fría', pt: 'Taupe Frio e Pérola', ko: '애쉬 토프 음영 & 화이트 실버 펄' } },
      finish: {
        en: 'Semi-matte porcelain base with soft blurred edges',
        es: 'Base porcelana semi-mate con difuminado suave',
        pt: 'Pele porcelana semi-matte com esfumado suave',
        ko: '보송하고 투명한 세미 매트 피부에 수채화 치크',
      },
    },
    styling: {
      metals: {
        en: 'Delicate sterling silver, white gold, and freshwater pearls',
        es: 'Plata esterlina delicada, oro blanco y perlas de agua dulce',
        pt: 'Prata esterlina delicada, ouro branco e pérolas',
        ko: '실버, 화이트 골드, 잔잔한 담수 진주 주얼리',
      },
      hairColors: {
        en: 'Natural soft black, cool ash brown, or muted milk brown',
        es: 'Negro suave natural, castaño ceniza o marrón leche frío',
        pt: 'Preto suave natural, castanho cinza ou marrom frio',
        ko: '내추럴 다크 브라운, 쿨 애쉬 브라운, 실버 애쉬 하이라이트',
      },
      fabrics: {
        en: 'Fine silk, sheer organza, light washed denim, and soft cashmere',
        es: 'Seda fina, organza ligera, denim lavado claro y cachemir',
        pt: 'Seda fina, organza leve, jeans lavado claro e cashmere',
        ko: '가벼운 실크, 시스루 오간자, 연청 데님, 파스텔 캐시미어',
      },
      seoulVibe: {
        en: 'Yeonnam-dong sunlit cafe style in powder blue shirts and pearl studs',
        es: 'Estilo café en Yeonnam-dong con camisa azul pastel y perlas',
        pt: 'Visual café em Yeonnam-dong com camisa azul pó e pérolas',
        ko: '연남동 감성 데일리 — 화이트·연소라 셔츠와 실버 진주 포인트',
      },
    },
    idolReferences: [
      {
        name: 'Winter',
        group: 'aespa',
        note: {
          en: 'Porcelain cool pink, silver pearl, and pastel sky styling',
          es: 'Rosa porcelana frío, perla plateada y azul cielo pastel',
          pt: 'Rosa porcelana frio, pérola prateada e azul céu pastel',
          ko: '투명한 파우더 블루와 페탈 핑크 스타일링이 빛나는 여쿨 라이트',
        },
      },
      {
        name: 'Taeyeon',
        group: 'SNSD',
        note: {
          en: 'Lavender blush, soft cloud whites, and sheer rose lip palettes',
          es: 'Rubor lavanda, blancos suaves y labios rosa translúcido',
          pt: 'Blush lavanda, brancos suaves e lábios rosa leve',
          ko: '라벤더 치크와 쿨 핑크 스타일링의 정석 레퍼런스',
        },
      },
      {
        name: 'Sunghoon',
        group: 'ENHYPEN',
        note: {
          en: 'Ice blue knits, silver metals, and crisp pale cool neutrals',
          es: 'Tejidos azul hielo, metales plateados y neutros claros fríos',
          pt: 'Tricôs azul gelo, prata e neutros claros frios',
          ko: '아이스 블루와 화이트 실버 무드가 돋보이는 맑은 쿨톤 레퍼런스',
        },
      },
    ],
    sisterSeasonId: 'spring-light',
    relatedChemistryGroup: 'aespa',
    relatedQuizSlug: 'which-aespa-member-are-you',
  },
  {
    id: 'summer-mute',
    shortCode: 'UM',
    baseSeason: 'summer',
    undertone: 'cool',
    subtone: 'mute',
    name: {
      en: 'Summer Cool Mute',
      es: 'Verano Frío Suave',
      pt: 'Verão Frio Suave',
      ko: '여름 쿨 뮤트',
    },
    koreanLabel: '여름 쿨 뮤트',
    tagline: {
      en: 'Smoky mauve, dusty rose, and muted cocoa-taupe elegance',
      es: 'Malva ahumado, rosa empolvado y elegancia topo cacao',
      pt: 'Malva esfumado, rosa seco e elegância taupe cacau',
      ko: '차분한 회기 감도는 모브·더스티 로즈·코코아 그레이가 고급스러운 톤',
    },
    summary: {
      en: 'Softness and cool grey-muted harmony are your signature. Dusty rose, mauve plum, slate blue, and cocoa taupe look effortlessly refined on you, while neon brights and vivid orange overwhelm your features.',
      es: 'La suavidad y la armonía fría agrisada son tu sello. El rosa empolvado, malva ciruela, azul pizarra y topo cacao lucen refinados en ti, mientras los neones te saturan.',
      pt: 'Suavidade e harmonia fria acinzentada são sua marca. Rosa queimado, malva, azul ardósia e taupe cacau ficam sofisticados, enquanto neons saturam seu visual.',
      ko: '채도가 한 톤 빠진 차분하고 우아한 회색빛 쿨톤입니다. 더스티 로즈, 모브, 라벤더 그레이, 코코아 브라운이 고급스러운 분위기를 만들어주며 형광색이나 원색은 떠 보이기 쉽습니다.',
    },
    accentHex: '#B68597',
    surfaceTintHex: '#F9F3F5',
    axisTargets: { temperature: -55, value: 15, chroma: -80, contrast: -45 },
    bestColors: [
      { hex: '#C6909F', name: { en: 'Dusty Rose', es: 'Rosa Empolvado', pt: 'Rosa Queimado', ko: '더스티 로즈' } },
      { hex: '#9E85A3', name: { en: 'Smoky Mauve', es: 'Malva Ahumado', pt: 'Malva Esfumado', ko: '스모키 모브' } },
      { hex: '#8FA4B8', name: { en: 'Muted Slate Blue', es: 'Azul Pizarra Suave', pt: 'Azul Ardósia Suave', ko: '뮤트 슬레이트 블루' } },
      { hex: '#9DB8B0', name: { en: 'Seafoam Sage', es: 'Salvia Marina', pt: 'Sálvia Marinha', ko: '그레이시 민트' } },
      { hex: '#A39193', name: { en: 'Cocoa Taupe', es: 'Topo Cacao', pt: 'Taupe Cacau', ko: '코코아 토프' } },
      { hex: '#86586C', name: { en: 'Muted Plum', es: 'Ciruela Suave', pt: 'Ameixa Suave', ko: '뮤트 플럼' } },
      { hex: '#EAE5E8', name: { en: 'Soft Pearl Grey', es: 'Gris Perla Suave', pt: 'Cinza Pérola Suave', ko: '펄 그레이 화이트' } },
      { hex: '#5D667A', name: { en: 'Soft Charcoal Blue', es: 'Azul Carbón Suave', pt: 'Azul Carvão Suave', ko: '소프트 차콜 네이비' } },
    ],
    avoidColors: [
      { hex: '#FF5E1A', name: { en: 'Neon Orange', es: 'Naranja Neón', pt: 'Laranja Neon', ko: '네온 오렌지' } },
      { hex: '#D8DF22', name: { en: 'Acid Lime', es: 'Lima Ácida', pt: 'Lima Ácida', ko: '형광 라임' } },
      { hex: '#F2C12E', name: { en: 'Bright Mustard', es: 'Mostaza Viva', pt: 'Mostarda Viva', ko: '쨍한 머스타드' } },
      { hex: '#111111', name: { en: 'Stark Jet Black', es: 'Negro Contraste', pt: 'Preto Intenso', ko: '고대비 블랙' } },
    ],
    makeup: {
      lip: { hex: '#B47486', shade: { en: 'MLBB Dried Rose Mauve', es: 'Malva Rosa Seca MLBB', pt: 'Malva Rosa Seco MLBB', ko: '차분한 MLBB 말린 장미 모브' } },
      blush: { hex: '#C79AA6', shade: { en: 'Muted Fig & Dusty Pink', es: 'Higo Suave y Rosa Polvo', pt: 'Figo Suave e Rosa Pó', ko: '톤 다운된 무화과 로즈' } },
      eye: { hex: '#94838E', shade: { en: 'Cool Cashmere Taupe & Soft Plum', es: 'Topo Cachemir y Ciruela Suave', pt: 'Taupe Cashmere e Ameixa Suave', ko: '회빛 도는 캐시미어 토프·그레이시 브라운' } },
      finish: {
        en: 'Velvet soft-focus matte skin with blurred MLBB lip',
        es: 'Piel aterciopelada suave con labios MLBB difuminados',
        pt: 'Pele aveludada suave com lábios MLBB esfumados',
        ko: '보송한 벨벳 피부 위에 그라데이션 MLBB 립',
      },
    },
    styling: {
      metals: {
        en: 'Brushed silver, muted pewter, and matte platinum',
        es: 'Plata cepillada, peltre suave y platino mate',
        pt: 'Prata escovada, estanho suave e platina fosca',
        ko: '광택을 덜어낸 무광 실버, 백금, 차분한 스털링 주얼리',
      },
      hairColors: {
        en: 'Ash cocoa, smoky mocha, and soft dark ash brown',
        es: 'Cacao ceniza, moka ahumado y castaño ceniza oscuro',
        pt: 'Cacau cinza, mocha esfumado e castanho cinza escuro',
        ko: '애쉬 모카 브라운, 애쉬 블랙, 부드러운 그레이지 브라운',
      },
      fabrics: {
        en: 'Brushed wool, matte silk crepe, washed linen, and fine mohair',
        es: 'Lana cepillada, crepé de seda mate y lino lavado',
        pt: 'Lã escovada, crepe de seda fosco e linho lavado',
        ko: '부드러운 울, 무광 실크 크레이프, 워싱 린넨, 스웨이드',
      },
      seoulVibe: {
        en: 'Seongsu-dong quiet luxury in dusty rose knits and slate trousers',
        es: 'Lujo silencioso en Seongsu con punto rosa seco y sastrería pizarra',
        pt: 'Luxo discreto em Seongsu com tricô rosa seco e alfaiataria cinza',
        ko: '성수동 미니멀 무드 — 더스티 로즈 니트와 슬레이트 그레이 슬랙스',
      },
    },
    idolReferences: [
      {
        name: 'Kim Go-eun',
        group: 'K-Drama Icon',
        note: {
          en: 'Signature muted mauve, oat-taupe tailoring, and quiet MLBB tones',
          es: 'Malva suave característico, sastrería topo y tonos MLBB serenos',
          pt: 'Malva suave, alfaiataria taupe e tons MLBB serenos',
          ko: '차분한 모브·그레이시 뉴트럴과 절제된 MLBB 메이크업의 대표 무드',
        },
      },
      {
        name: 'Mina',
        group: 'TWICE',
        note: {
          en: 'Dusty rose palettes, matte pearl grays, and soft silk silhouettes',
          es: 'Paletas rosa empolvado, grises perla mate y seda suave',
          pt: 'Paletas rosa seco, cinza pérola fosco e seda fluida',
          ko: '우아하고 차분한 더스티 로즈·실버 그레이 톤이 돋보이는 뮤트 톤',
        },
      },
      {
        name: 'Wonwoo',
        group: 'SEVENTEEN',
        note: {
          en: 'Muted charcoal, slate blue outerwear, and brushed silver details',
          es: 'Carbón suave, abrigos azul pizarra y plata cepillada',
          pt: 'Carvão suave, casacos azul ardósia e prata fosca',
          ko: '차분한 슬레이트 블루와 무광 실버 안경·니트가 잘 어울리는 분위기',
        },
      },
    ],
    sisterSeasonId: 'autumn-mute',
    relatedChemistryGroup: 'twice',
    relatedQuizSlug: 'which-twice-member-are-you',
  },
  {
    id: 'summer-true',
    shortCode: 'UT',
    baseSeason: 'summer',
    undertone: 'cool',
    subtone: 'true',
    name: {
      en: 'Summer Cool True',
      es: 'Verano Frío Puro',
      pt: 'Verão Frio Puro',
      ko: '여름 쿨 트루',
    },
    koreanLabel: '여름 쿨 트루',
    tagline: {
      en: 'Crisp raspberry rose, cool denim blue, and clean silver neutrals',
      es: 'Rosa frambuesa fresco, azul denim frío y neutros plateados',
      pt: 'Rosa framboesa fresco, azul denim frio e neutros prateados',
      ko: '시원하고 청량한 블루·라즈베리 로즈가 피부를 깨끗하게 잡아주는 정석 쿨톤',
    },
    summary: {
      en: 'Pure cool temperature sits at the heart of your palette. Clean sky blue, raspberry pink, cool navy, and crisp silver grey clarify redness and illuminate your skin, while yellow-gold and earthy rust feel out of sync.',
      es: 'La temperatura fría pura es el centro de tu paleta. El azul cielo limpio, rosa frambuesa, marino frío y gris plata aclaran tu piel de inmediato.',
      pt: 'A temperatura fria pura é o centro da sua paleta. Azul céu limpo, rosa framboesa, marinho frio e cinza prata iluminam sua pele imediatamente.',
      ko: '노란기 없이 시원하고 깨끗한 블루 베이스가 핵심인 정석 여름 쿨톤입니다. 쿨 블루, 라즈베리 핑크, 깔끔한 네이비가 얼굴의 붉은기·노란기를 잡아주며 카키나 오렌지 계열은 피해 주세요.',
    },
    accentHex: '#4F84C4',
    surfaceTintHex: '#F0F6FC',
    axisTargets: { temperature: -90, value: 35, chroma: -25, contrast: -10 },
    bestColors: [
      { hex: '#D85F92', name: { en: 'Raspberry Rose', es: 'Rosa Frambuesa', pt: 'Rosa Framboesa', ko: '라즈베리 로즈' } },
      { hex: '#5A90D6', name: { en: 'Cool Cornflower', es: 'Azul Aciano Frío', pt: 'Azul Centáurea Frio', ko: '콘플라워 블루' } },
      { hex: '#9D7BC9', name: { en: 'Orchid Violet', es: 'Violeta Orquídea', pt: 'Violeta Orquídea', ko: '오키드 바이올렛' } },
      { hex: '#4AA8A6', name: { en: 'Cool Lagoon', es: 'Laguna Fría', pt: 'Lagoa Fria', ko: '쿨 라군' } },
      { hex: '#344973', name: { en: 'Summer Navy', es: 'Marino Verano', pt: 'Marinho Verão', ko: '서머 네이비' } },
      { hex: '#9FA8B8', name: { en: 'Cool Pewter', es: 'Peltre Frío', pt: 'Estanho Frio', ko: '쿨 퓨터 그레이' } },
      { hex: '#F3F6FA', name: { en: 'Crisp Chalk White', es: 'Blanco Tiza Frío', pt: 'Branco Giz Frio', ko: '초크 화이트' } },
      { hex: '#9C426E', name: { en: 'Berry Sorbet', es: 'Sorbete Baya', pt: 'Sorvete Berry', ko: '베리 소르베' } },
    ],
    avoidColors: [
      { hex: '#C87828', name: { en: 'Golden Amber', es: 'Ámbar Dorado', pt: 'Âmbar Dourado', ko: '골든 앰버' } },
      { hex: '#7A6836', name: { en: 'Warm Olive', es: 'Oliva Cálido', pt: 'Oliva Quente', ko: '웜 올리브' } },
      { hex: '#E38E54', name: { en: 'Apricot Orange', es: 'Naranja Albaricoque', pt: 'Laranja Damasco', ko: '살구 오렌지' } },
      { hex: '#8F4228', name: { en: 'Warm Terracotta', es: 'Terracota Cálido', pt: 'Terracota Quente', ko: '웜 테라코타' } },
    ],
    makeup: {
      lip: { hex: '#CE5084', shade: { en: 'Cool Raspberry Rose Tint', es: 'Tinte Rosa Frambuesa Frío', pt: 'Tint Rosa Framboesa Frio', ko: '청량한 라즈베리 로즈 틴트' } },
      blush: { hex: '#DF8EB3', shade: { en: 'Clear Cool Pink', es: 'Rosa Frío Limpio', pt: 'Rosa Frio Limpo', ko: '맑은 쿨 핑크 블러셔' } },
      eye: { hex: '#887B94', shade: { en: 'Cool Rose Taupe & Silver Shimmer', es: 'Topo Rosa Frío y Plata', pt: 'Taupe Rosa Frio e Prata', ko: '쿨 로즈 브라운 & 은은한 실버 쉬머' } },
      finish: {
        en: 'Fresh luminous porcelain finish with crisp cool cheek flush',
        es: 'Acabado porcelana fresco con rubor frío limpio',
        pt: 'Acabamento porcelana fresco com blush frio limpo',
        ko: '깨끗하고 맑은 도자기 결에 시원한 쿨 핑크 포인트',
      },
    },
    styling: {
      metals: {
        en: 'Crisp sterling silver, platinum, and white gold',
        es: 'Plata esterlina nítida, platino y oro blanco',
        pt: 'Prata esterlina nítida, platino e ouro branco',
        ko: '깨끗한 925 실버, 화이트 골드, 플래티넘 주얼리',
      },
      hairColors: {
        en: 'Natural cool black, blue-black, or clean ash dark brown',
        es: 'Negro frío natural, negro azulado o castaño ceniza oscuro',
        pt: 'Preto frio natural, preto azulado ou castanho cinza escuro',
        ko: '내추럴 쿨 블랙, 블루 블랙, 깔끔한 다크 애쉬',
      },
      fabrics: {
        en: 'Crisp poplin cotton, medium cool denim, fine wool, and structured linen',
        es: 'Popelín fresco, denim medio frío, lana fina y lino limpio',
        pt: 'Tricoline fresca, jeans médio frio, lã fina e linho limpo',
        ko: '바삭한 코튼 포플린, 깔끔한 중청 데님, 쿨톤 울 트위드',
      },
      seoulVibe: {
        en: 'Cheongdam effortless blue shirt, crisp navy blazer, and silver hoops',
        es: 'Camisa azul limpia en Cheongdam, blazer marino y aros de plata',
        pt: 'Camisa azul limpa em Cheongdam, blazer marinho e argolas prata',
        ko: '청담 데일리 클린 룩 — 시원한 스트라이프 셔츠, 네이비 자켓, 실버 링',
      },
    },
    idolReferences: [
      {
        name: 'Irene',
        group: 'Red Velvet',
        note: {
          en: 'Crisp raspberry lips, cool blue tailoring, and luminous silver tones',
          es: 'Labios frambuesa nítidos, sastrería azul fría y tonos plata',
          pt: 'Lábios framboesa nítidos, alfaiataria azul fria e prata',
          ko: '정석 여름 쿨 트루의 상징 — 시원한 블루와 베리 로즈 립',
        },
      },
      {
        name: 'Jisoo',
        group: 'BLACKPINK',
        note: {
          en: 'Refined cool rose makeup, classic navy, and platinum silver pairings',
          es: 'Maquillaje rosa frío refinado, azul marino y plata platino',
          pt: 'Maquiagem rosa fria refinada, marinho clássico e prata',
          ko: '단아한 쿨 로즈 립과 네이비·실버 스타일링이 조화로운 무드',
        },
      },
      {
        name: 'Jin',
        group: 'BTS',
        note: {
          en: 'Clean sky-blue shirting, cool charcoal suits, and crisp white',
          es: 'Camisas azul cielo limpias, trajes carbón frío y blanco nítido',
          pt: 'Camisas azul céu limpas, ternos grafite frios e branco nítido',
          ko: '깔끔한 화이트·스카이 블루 셔츠가 얼굴빛을 살려주는 정석 쿨톤',
        },
      },
    ],
    sisterSeasonId: 'winter-true',
    relatedChemistryGroup: 'blackpink',
    relatedQuizSlug: 'which-blackpink-member-are-you',
  },

  // ==================== AUTUMN (WARM · MUTED / DEEP) ====================
  {
    id: 'autumn-mute',
    shortCode: 'AM',
    baseSeason: 'autumn',
    undertone: 'warm',
    subtone: 'mute',
    name: {
      en: 'Autumn Warm Mute',
      es: 'Otoño Cálido Suave',
      pt: 'Outono Quente Suave',
      ko: '가을 웜 뮤트',
    },
    koreanLabel: '가을 웜 뮤트',
    tagline: {
      en: 'Warm oatmeal, sage olive, dried fig, and latte suede neutrals',
      es: 'Avena cálida, oliva salvia, higo seco y gamuza café con leche',
      pt: 'Aveia quente, oliva sálvia, figo seco e camurça café com leite',
      ko: '따뜻한 오트밀·라떼 브라운·세이지 카키가 분위기 있게 스며드는 톤',
    },
    summary: {
      en: 'Warm, softened earth tones create instant harmony with your skin. Oatmeal beige, sage olive, muted salmon, and latte brown feel effortlessly chic, while icy pastels and harsh neon contrast overpower your warmth.',
      es: 'Los tonos tierra cálidos y suavizados armonizan al instante contigo. El beige avena, verde salvia, salmón suave y marrón latte lucen elegantes sin esfuerzo.',
      pt: 'Tons terrosos quentes e suaves harmonizam na hora com você. Bege aveia, verde sálvia, salmão suave e marrom latte trazem elegância natural.',
      ko: '따뜻하면서도 부드럽게 톤 다운된 뉴트럴 컬러가 가장 잘 어울리는 타입입니다. 오트밀, 세이지 카키, 말린 살구, 밀크티 브라운이 우아한 분위기를 주며 차가운 파스텔이나 원색은 피하세요.',
    },
    accentHex: '#C28C6E',
    surfaceTintHex: '#FAF5F0',
    axisTargets: { temperature: 55, value: 5, chroma: -80, contrast: -45 },
    bestColors: [
      { hex: '#E6DBC9', name: { en: 'Warm Oatmeal', es: 'Avena Cálida', pt: 'Aveia Quente', ko: '웜 오트밀' } },
      { hex: '#C8A889', name: { en: 'Soft Latte', es: 'Latte Suave', pt: 'Latte Suave', ko: '소프트 라떼' } },
      { hex: '#D89079', name: { en: 'Muted Terracotta Rose', es: 'Rosa Terracota Suave', pt: 'Rosa Terracota Suave', ko: '뮤트 살몬 로즈' } },
      { hex: '#8F9B76', name: { en: 'Sage Olive', es: 'Oliva Salvia', pt: 'Oliva Sálvia', ko: '세이지 올리브' } },
      { hex: '#C99B4E', name: { en: 'Soft Ochre', es: 'Ocre Suave', pt: 'Ocre Suave', ko: '소프트 오커' } },
      { hex: '#698C88', name: { en: 'Muted Teal', es: 'Verde Azulado Suave', pt: 'Verde Petróleo Suave', ko: '뮤트 틸' } },
      { hex: '#9E6B5E', name: { en: 'Spiced Rosebrown', es: 'Marrón Rosa Especiado', pt: 'Marrom Rosado', ko: '스파이스드 로즈' } },
      { hex: '#6B5849', name: { en: 'Mocha Suede', es: 'Gamuza Moca', pt: 'Camurça Mocha', ko: '모카 스웨이드' } },
    ],
    avoidColors: [
      { hex: '#FF2A85', name: { en: 'Neon Hot Pink', es: 'Rosa Neón', pt: 'Rosa Neon', ko: '형광 핫핑크' } },
      { hex: '#2D68FF', name: { en: 'Electric Cobalt', es: 'Cobalto Eléctrico', pt: 'Cobalto Elétrico', ko: '일렉트릭 코발트' } },
      { hex: '#DCEAF7', name: { en: 'Icy Baby Blue', es: 'Azul Bebé Helado', pt: 'Azul Gelo', ko: '아이스 파스텔 블루' } },
      { hex: '#0E0F12', name: { en: 'Stark Pure Black', es: 'Negro Puro Duro', pt: 'Preto Puro Intenso', ko: '생 블랙' } },
    ],
    makeup: {
      lip: { hex: '#B97866', shade: { en: 'Warm Almond Rose MLBB', es: 'Rosa Almendra Cálido MLBB', pt: 'Rosa Amêndoa Quente MLBB', ko: '아몬드 피치·누드 브라운 MLBB' } },
      blush: { hex: '#D09B84', shade: { en: 'Baked Apricot Beige', es: 'Beige Albaricoque Tostado', pt: 'Bege Damasco Queimado', ko: '구운 아몬드·살구 베이지 블러셔' } },
      eye: { hex: '#9A7C65', shade: { en: 'Matte Oat, Ginger & Soft Cocoa', es: 'Avena Mate, Jengibre y Cacao', pt: 'Aveia Matte, Gengibre e Cacau', ko: '매트 오트·진저·소프트 코코아 음영' } },
      finish: {
        en: 'Natural matte-satin skin with earthy tone-on-tone shading',
        es: 'Piel mate satinada natural con sombras tierra tono sobre tono',
        pt: 'Pele matte acetinada com esfumado terroso tom sobre tom',
        ko: '보송한 세미 매트 피부에 톤온톤 음영 메이크업',
      },
    },
    styling: {
      metals: {
        en: 'Matte brushed gold, champagne bronze, and warm tortoiseshell',
        es: 'Oro cepillado mate, bronce champán y carey cálido',
        pt: 'Ouro fosco escovado, bronze champanhe e tartaruga quente',
        ko: '무광 브러시드 골드, 샴페인 브론즈, 호박·톨토이즈 쉘',
      },
      hairColors: {
        en: 'Soft milk brown, warm ash beige, and muted hazel brown',
        es: 'Marrón leche suave, beige cálido ceniza y avellana suave',
        pt: 'Marrom leite suave, bege quente e avelã suave',
        ko: '소프트 밀크 브라운, 카키 브라운, 차분한 헤이즐 브라운',
      },
      fabrics: {
        en: 'Brushed suede, herringbone wool, oatmeal cashmere, and raw linen',
        es: 'Ante cepillado, lana espiga, cachemir avena y lino natural',
        pt: 'Camurça escovada, lã espinha de peixe, cashmere e linho cru',
        ko: '스웨이드, 헤링본 울, 부클 니트, 내추럴 코튼·린넨',
      },
      seoulVibe: {
        en: 'Samcheong-dong autumn afternoon in oatmeal knitwear and suede loafers',
        es: 'Tarde de otoño en Samcheong-dong con punto avena y mocasines de ante',
        pt: 'Tarde de outono em Samcheong-dong com tricô aveia e mocassim camurça',
        ko: '삼청동 가을 무드 — 오트밀 니트, 카멜 스웨이드 백과 톤온톤 코디',
      },
    },
    idolReferences: [
      {
        name: 'Jennie',
        group: 'BLACKPINK',
        note: {
          en: 'Iconic oatmeal beige, almond MLBB lips, and soft matte contour',
          es: 'Beige avena icónico, labios almendra MLBB y contorno mate suave',
          pt: 'Bege aveia icônico, lábios amêndoa MLBB e contorno matte suave',
          ko: '오트밀·아몬드 뉴트럴과 분위기 있는 뮤트 음영 메이크업',
        },
      },
      {
        name: 'Kazuha',
        group: 'LE SSERAFIM',
        note: {
          en: 'Understated latte knitwear, muted olive, and clean warm neutrals',
          es: 'Tejidos latte discretos, oliva suave y neutros cálidos limpios',
          pt: 'Tricôs latte discretos, oliva suave e neutros quentes',
          ko: '차분한 라떼·베이지 톤온톤 룩이 우아하게 어울리는 분위기',
        },
      },
      {
        name: 'I.N',
        group: 'Stray Kids',
        note: {
          en: 'Soft camel coats, muted khaki layers, and warm brushed textiles',
          es: 'Abrigos camello suave, capas caqui y texturas cálidas suaves',
          pt: 'Casacos camelo suave, caqui discreto e tecidos texturizados',
          ko: '부드러운 오트밀·카키 레이어드가 자연스럽게 스며드는 웜 뮤트 톤',
        },
      },
    ],
    sisterSeasonId: 'summer-mute',
    relatedChemistryGroup: 'le-sserafim',
    relatedQuizSlug: 'which-le-sserafim-member-are-you',
  },
  {
    id: 'autumn-true',
    shortCode: 'AT',
    baseSeason: 'autumn',
    undertone: 'warm',
    subtone: 'true',
    name: {
      en: 'Autumn Warm True',
      es: 'Otoño Cálido Puro',
      pt: 'Outono Quente Puro',
      ko: '가을 웜 트루',
    },
    koreanLabel: '가을 웜 트루',
    tagline: {
      en: 'Rich terracotta, golden mustard, forest olive, and roasted espresso',
      es: 'Terracota rico, mostaza dorada, oliva bosque y espresso tostado',
      pt: 'Terracota rico, mostarda dourada, oliva floresta e espresso tostado',
      ko: '깊은 테라코타·머스타드·카멜·브라운이 풍성하게 살아나는 정석 가을 웜톤',
    },
    summary: {
      en: 'Rich, earthy warmth defines your best palette. Terracotta brick, golden mustard, moss olive, and warm saddle brown make your features look sculpted and radiant, while cool pastel pinks and blue-grey wash out your glow.',
      es: 'La calidez terrosa rica define tu mejor paleta. El ladrillo terracota, mostaza dorada, verde musgo y marrón cuero realzan tus rasgos con calidez natural.',
      pt: 'O calor terroso rico define sua melhor paleta. Terracota, mostarda dourada, verde musgo e marrom couro valorizam seus traços naturalmente.',
      ko: '깊고 진한 골든 언더톤이 매력적인 정석 가을 웜톤입니다. 벽돌빛 테라코타, 머스타드, 카키, 짙은 카멜 브라운이 입체감을 살려주며 차가운 파스텔이나 푸른빛 그레이는 겉돌 수 있습니다.',
    },
    accentHex: '#B8532E',
    surfaceTintHex: '#FCF4EF',
    axisTargets: { temperature: 90, value: -35, chroma: -10, contrast: 15 },
    bestColors: [
      { hex: '#C0563B', name: { en: 'Terracotta Brick', es: 'Ladrillo Terracota', pt: 'Tijolo Terracota', ko: '테라코타 브릭' } },
      { hex: '#D49A2A', name: { en: 'Golden Mustard', es: 'Mostaza Dorada', pt: 'Mostarda Dourada', ko: '골든 머스타드' } },
      { hex: '#636B36', name: { en: 'Moss Olive', es: 'Oliva Musgo', pt: 'Oliva Musgo', ko: '모스 올리브' } },
      { hex: '#9E4B26', name: { en: 'Roasted Pumpkin', es: 'Calabaza Tostada', pt: 'Abóbora Tostada', ko: '로스티드 펌킨' } },
      { hex: '#287A72', name: { en: 'Warm Peacock Teal', es: 'Verde Pavo Real Cálido', pt: 'Azul Pavão Quente', ko: '피콕 틸' } },
      { hex: '#A46838', name: { en: 'Saddle Camel', es: 'Camello Cuero', pt: 'Camelo Couro', ko: '새들 카멜' } },
      { hex: '#ECE0C6', name: { en: 'Warm Cream', es: 'Crema Cálida', pt: 'Creme Quente', ko: '웜 에크루' } },
      { hex: '#4F3424', name: { en: 'Dark Roasted Coffee', es: 'Café Tostado Oscuro', pt: 'Café Torrado Escuro', ko: '로스티드 커피' } },
    ],
    avoidColors: [
      { hex: '#F0B6D5', name: { en: 'Cool Cotton Candy', es: 'Rosa Algodón Frío', pt: 'Rosa Algodão Frio', ko: '쿨 파스텔 핑크' } },
      { hex: '#2B57B8', name: { en: 'Icy Cobalt Blue', es: 'Azul Cobalto Frío', pt: 'Azul Cobalto Frio', ko: '쿨 코발트 블루' } },
      { hex: '#B7C0CC', name: { en: 'Cool Steel Grey', es: 'Gris Acero Frío', pt: 'Cinza Aço Frio', ko: '쿨 실버 그레이' } },
      { hex: '#E1DDF0', name: { en: 'Frost Lavender', es: 'Lavanda Escarcha', pt: 'Lavanda Gelo', ko: '프로스트 라벤더' } },
    ],
    makeup: {
      lip: { hex: '#B44732', shade: { en: 'Spiced Brick Terracotta', es: 'Terracota Ladrillo Especiado', pt: 'Terracota Tijolo Quente', ko: '고추장·칠리 브릭 레드 매트립' } },
      blush: { hex: '#C67350', shade: { en: 'Warm Cinnamon Peach', es: 'Durazno Canela Cálido', pt: 'Pêssego Canela Quente', ko: '시나몬 피치·번트 베이지 치크' } },
      eye: { hex: '#8A5838', shade: { en: 'Warm Bronze, Ginger & Deep Umber', es: 'Bronce Cálido y Sombra Tostada', pt: 'Bronze Quente e Marrom Tostado', ko: '골드 브론즈 & 딥 웜 브라운 음영' } },
      finish: {
        en: 'Sculpted velvet matte finish with warm bronze dimension',
        es: 'Acabado mate aterciopelado con dimensión bronce cálida',
        pt: 'Acabamento matte aveludado com contorno bronze quente',
        ko: '고급스러운 벨벳 매트 베이스에 깊은 음영 셰이딩',
      },
    },
    styling: {
      metals: {
        en: 'Rich antique yellow gold, hammered bronze, and amber',
        es: 'Oro amarillo antiguo, bronce martillado y ámbar',
        pt: 'Ouro amarelo antigo, bronze escovado e âmbar',
        ko: '묵직한 빈티지 골드, 해머드 브론즈, 호박 원석 주얼리',
      },
      hairColors: {
        en: 'Rich chestnut, roasted coffee brown, and warm mahogany',
        es: 'Castaño rico, marrón café tostado y caoba cálido',
        pt: 'Castanho rico, marrom café torrado e mogno quente',
        ko: '밤빛 체스트넛, 로스티드 브라운, 다크 웜 초코',
      },
      fabrics: {
        en: 'Supple leather, corduroy, chunky wool knit, and rich tweed',
        es: 'Cuero flexible, pana, punto de lana grueso y tweed rico',
        pt: 'Couro macio, veludo cotelê, tricô encorpado e tweed',
        ko: '탄탄한 가죽, 코듀로이, 케이블 울 니트, 헤비 트위드',
      },
      seoulVibe: {
        en: 'Itaewon vintage leather trench, terracotta knit, and gold watch',
        es: 'Gabardina de cuero vintage, punto terracota y reloj dorado',
        pt: 'Trench de couro vintage, tricô terracota e relógio dourado',
        ko: '이태원 빈티지 시크 — 브라운 레더 자켓, 테라코타 니트 & 골드 워치',
      },
    },
    idolReferences: [
      {
        name: 'Hyunjin',
        group: 'Stray Kids',
        note: {
          en: 'Warm espresso tailoring, bronze highlights, and earthy leather layers',
          es: 'Sastrería espresso cálida, brillos bronce y capas de cuero',
          pt: 'Alfaiataria espresso quente, brilho bronze e couro terroso',
          ko: '짙은 브라운 레더와 웜 브론즈 음영을 압도적으로 소화하는 가을 톤',
        },
      },
      {
        name: 'Hwasa',
        group: 'MAMAMOO',
        note: {
          en: 'Iconic brick chili lips, golden bronze glow, and camel leather',
          es: 'Labios ladrillo icónicos, brillo bronce dorado y cuero camello',
          pt: 'Lábios tijolo icônicos, brilho bronze dourado e couro camelo',
          ko: '칠리 브릭 립과 글래머러스한 브론즈 룩의 대표 레퍼런스',
        },
      },
      {
        name: 'RM',
        group: 'BTS',
        note: {
          en: 'Earthy khaki utility jackets, roasted wood tones, and heritage denim',
          es: 'Chaquetas caqui terrosas, tonos madera tostada y denim clásico',
          pt: 'Jaquetas cáqui terrosas, tons madeira e denim clássico',
          ko: '어스 톤 워크웨어와 카키·브라운 셋업이 자연스러운 정석 웜톤',
        },
      },
    ],
    sisterSeasonId: 'spring-true',
    relatedChemistryGroup: 'stray-kids',
    relatedQuizSlug: 'which-stray-kids-member-are-you',
  },
  {
    id: 'autumn-deep',
    shortCode: 'AD',
    baseSeason: 'autumn',
    undertone: 'warm',
    subtone: 'deep',
    name: {
      en: 'Autumn Warm Deep',
      es: 'Otoño Cálido Profundo',
      pt: 'Outono Quente Profundo',
      ko: '가을 웜 딥',
    },
    koreanLabel: '가을 웜 딥',
    tagline: {
      en: 'Dark espresso, oxblood burgundy, deep forest, and antique gold',
      es: 'Espresso oscuro, burdeos intenso, bosque profundo y oro antiguo',
      pt: 'Espresso escuro, vinho profundo, verde floresta e ouro antigo',
      ko: '깊고 그윽한 에스프레소·딥 버건디·다크 올리브가 카리스마를 더하는 톤',
    },
    summary: {
      en: 'Low value and rich warm depth bring striking presence to your features. Deep burgundy, forest pine, espresso black, and dark bronze create luxury without looking harsh, while pale milky pastels flatten your contrast.',
      es: 'La baja luminosidad con profundidad cálida aporta gran presencia a tus facciones. El burdeos intenso, verde pino, espresso y bronce oscuro crean elegancia instantánea.',
      pt: 'A baixa luminosidade com profundidade quente traz presença marcante aos seus traços. Vinho intenso, verde pinho, espresso e bronze escuro criam sofisticação imediata.',
      ko: '명도가 낮고 깊이 있는 다크 웜 컬러가 또렷한 이목구비를 극대화하는 타입입니다. 에스프레소 브라운, 딥 버건디, 다크 포레스트, 앤티크 골드가 잘 어울리며 흰기 많은 파스텔은 붕 떠 보일 수 있습니다.',
    },
    accentHex: '#7A2E26',
    surfaceTintHex: '#F9F2F0',
    axisTargets: { temperature: 60, value: -80, chroma: 15, contrast: 65 },
    bestColors: [
      { hex: '#6F2426', name: { en: 'Oxblood Wine', es: 'Vino Sangre de Buey', pt: 'Vinho Profundo', ko: '옥스블러드 버건디' } },
      { hex: '#284534', name: { en: 'Deep Pine Forest', es: 'Pino Profundo', pt: 'Pinho Profundo', ko: '딥 포레스트 그린' } },
      { hex: '#382218', name: { en: 'Dark Espresso', es: 'Espresso Oscuro', pt: 'Espresso Escuro', ko: '다크 에스프레소' } },
      { hex: '#9E4224', name: { en: 'Burnt Sienna', es: 'Siena Tostada', pt: 'Siena Queimada', ko: '번트 시에나' } },
      { hex: '#1B5A5E', name: { en: 'Deep Peacock', es: 'Pavo Real Oscuro', pt: 'Pavão Escuro', ko: '딥 틸 그린' } },
      { hex: '#B47F34', name: { en: 'Antique Gold', es: 'Oro Antiguo', pt: 'Ouro Antigo', ko: '앤티크 골드' } },
      { hex: '#D8C7AF', name: { en: 'Warm Sand Neutral', es: 'Arena Cálida', pt: 'Areia Quente', ko: '웜 샌드' } },
      { hex: '#24211E', name: { en: 'Warm Charcoal Black', es: 'Carbón Cálido', pt: 'Carvão Quente', ko: '웜 차콜 블랙' } },
    ],
    avoidColors: [
      { hex: '#D7ECFA', name: { en: 'Pale Sky Pastel', es: 'Cielo Pastel Pálido', pt: 'Azul Pastel Claro', ko: '흰기 많은 스카이' } },
      { hex: '#FBE5ED', name: { en: 'Milky Baby Pink', es: 'Rosa Bebé Lechoso', pt: 'Rosa Bebê Claro', ko: '밀키 베이비 핑크' } },
      { hex: '#A6D9B8', name: { en: 'Pastel Mint', es: 'Menta Pastel', pt: 'Menta Pastel', ko: '파스텔 민트' } },
      { hex: '#919AA6', name: { en: 'Pale Cool Ash', es: 'Ceniza Fría Pálida', pt: 'Cinza Claro Frio', ko: '밝은 쿨 그레이' } },
    ],
    makeup: {
      lip: { hex: '#7D2824', shade: { en: 'Deep Plum-Brick & Dark Chili', es: 'Chili Oscuro y Ciruela Ladrillo', pt: 'Chili Escuro e Ameixa Quente', ko: '딥 칠리 브릭 & 다크 로즈우드' } },
      blush: { hex: '#A45A48', shade: { en: 'Toasted Fig & Warm Bronze', es: 'Higo Tostado y Bronce Cálido', pt: 'Figo Tostado e Bronze Quente', ko: '구운 무화과·딥 테라코타 치크' } },
      eye: { hex: '#543528', shade: { en: 'Smoky Espresso & Antique Gold', es: 'Espresso Ahumado y Oro Antiguo', pt: 'Espresso Esfumado e Ouro Antigo', ko: '딥 에스프레소 스모키 & 앤티크 골드 펄' } },
      finish: {
        en: 'Satin-velvet complexion with defined moody eye contour',
        es: 'Tez terciopelo satinado con contorno de ojos profundo',
        pt: 'Pele veludo acetinada com olhar esfumado profundo',
        ko: '고급스러운 새틴 피부에 깊이감 있는 스모키 아이 음영',
      },
    },
    styling: {
      metals: {
        en: 'Burnished yellow gold, antique brass, and deep smoked bronze',
        es: 'Oro bruñido, latón antiguo y bronce oscuro',
        pt: 'Ouro envelhecido, latão antigo e bronze escuro',
        ko: '딥 앤티크 골드, 묵직한 브라스, 골드 체인 액세서리',
      },
      hairColors: {
        en: 'Deep espresso black, dark warm chocolate, and rich chestnut',
        es: 'Negro espresso profundo, chocolate cálido oscuro y castaño',
        pt: 'Preto espresso profundo, chocolate escuro e castanho rico',
        ko: '딥 에스프레소 블랙, 다크 초코 브라운, 흑갈색',
      },
      fabrics: {
        en: 'Full-grain leather, heavy cashmere wool, silk velvet, and structured gabardine',
        es: 'Cuero estructurado, lana cachemir pesada, terciopelo de seda y gabardina',
        pt: 'Couro estruturado, lã cashmere pesada, veludo e gabardine',
        ko: '딥 가죽 자켓, 헤비 울 코트, 실크 벨벳, 구조적인 개버딘',
      },
      seoulVibe: {
        en: 'Gangnam evening tailoring in espresso trench coats and oxblood leather',
        es: 'Sastrería nocturna en Gangnam con abrigo espresso y cuero burdeos',
        pt: 'Alfaiataria noturna em Gangnam com casaco espresso e couro vinho',
        ko: '강남 이브닝 클래식 — 에스프레소 롱코트와 옥스블러드 레더 포인트',
      },
    },
    idolReferences: [
      {
        name: 'Mingyu',
        group: 'SEVENTEEN',
        note: {
          en: 'Rich espresso wool tailoring, antique gold watches, and deep warm tones',
          es: 'Sastrería en lana espresso, reloj dorado y tonos cálidos profundos',
          pt: 'Alfaiataria em lã espresso, relógio dourado e tons quentes profundos',
          ko: '깊은 다크 브라운 수트와 앤티크 골드가 카리스마 있게 어울리는 딥 톤',
        },
      },
      {
        name: 'Jungkook',
        group: 'BTS',
        note: {
          en: 'Deep dark espresso leather, warm black outerwear, and rich bronze',
          es: 'Cuero espresso oscuro, abrigos negros cálidos y bronce intenso',
          pt: 'Couro espresso escuro, casacos escuros quentes e bronze rico',
          ko: '어두운 에스프레소·다크 웜 블랙 아우터에서 존재감이 살아나는 스타일',
        },
      },
      {
        name: 'Ningning',
        group: 'aespa',
        note: {
          en: 'Deep oxblood velvet lips and dramatic dark-chocolate smoky eye look',
          es: 'Labios terciopelo burdeos intenso y ojos ahumados chocolate oscuro',
          pt: 'Lábios veludo vinho profundo e olhos esfumados chocolate escuro',
          ko: '딥 버건디 립과 고혹적인 다크 웜 스모키 아이 레퍼런스',
        },
      },
    ],
    sisterSeasonId: 'winter-deep',
    relatedChemistryGroup: 'bts',
    relatedQuizSlug: 'which-bts-member-is-your-soulmate',
  },

  // ==================== WINTER (COOL · CLEAR / DEEP) ====================
  {
    id: 'winter-bright',
    shortCode: 'WB',
    baseSeason: 'winter',
    undertone: 'cool',
    subtone: 'bright',
    name: {
      en: 'Winter Cool Bright',
      es: 'Invierno Frío Brillante',
      pt: 'Inverno Frio Brilhante',
      ko: '겨울 쿨 브라이트',
    },
    koreanLabel: '겨울 쿨 브라이트',
    tagline: {
      en: 'Optic white, electric cobalt, magenta berry, and razor-sharp contrast',
      es: 'Blanco óptico, cobalto eléctrico, magenta y contraste nítido',
      pt: 'Branco óptico, cobalto elétrico, magenta e contraste nítido',
      ko: '순백의 화이트·일렉트릭 블루·푸시아 마젠타 대비가 강렬한 톤',
    },
    summary: {
      en: 'High clarity plus cool high contrast makes vivid jewel colors and crisp black-and-white look effortlessly sharp on you. Muted oatmeal, dusty beige, and earthy camel flatten your edge.',
      es: 'Alta claridad y alto contraste frío hacen que los colores joya vivos y el blanco-negro luzcan impecables. Los tonos avena y camello apagan tu fuerza.',
      pt: 'Alta saturação limpa com alto contraste frio deixa cores joia vivas e preto-e-branco impecáveis em você. Bege opaco e camelo tiram seu impacto.',
      ko: '선명한 고채도 쿨 컬러와 극적인 명암 대비를 입을 때 이목구비가 가장 또렷해지는 타입입니다. 퓨어 화이트·블랙 대비, 로얄 블루, 푸시아 핑크가 잘 어울리며 탁한 어스 톤은 피해야 합니다.',
    },
    accentHex: '#D81B60',
    surfaceTintHex: '#FDF2F6',
    axisTargets: { temperature: -60, value: 5, chroma: 90, contrast: 80 },
    bestColors: [
      { hex: '#D81B60', name: { en: 'Electric Magenta', es: 'Magenta Eléctrico', pt: 'Magenta Elétrico', ko: '일렉트릭 마젠타' } },
      { hex: '#1E54D8', name: { en: 'Royal Cobalt', es: 'Cobalto Real', pt: 'Cobalto Real', ko: '로얄 코발트' } },
      { hex: '#009E8E', name: { en: 'Clear Emerald', es: 'Esmeralda Pura', pt: 'Esmeralda Pura', ko: '클리어 에메랄드' } },
      { hex: '#E61E4D', name: { en: 'Icy Crimson', es: 'Carmesí Helado', pt: 'Carmesim Gelo', ko: '아이스 크림슨' } },
      { hex: '#6F32D6', name: { en: 'Vivid Violet', es: 'Violeta Vivo', pt: 'Violeta Vivo', ko: '비비드 바이올렛' } },
      { hex: '#9EE8F5', name: { en: 'Icy Cyan', es: 'Cian Helado', pt: 'Ciano Gelo', ko: '아이스 시안' } },
      { hex: '#FFFFFF', name: { en: 'Optic Pure White', es: 'Blanco Óptico Puro', pt: 'Branco Óptico Puro', ko: '옵틱 퓨어 화이트' } },
      { hex: '#14151A', name: { en: 'Crisp Jet Black', es: 'Negro Azabache', pt: 'Preto Puro', ko: '크리스프 블랙' } },
    ],
    avoidColors: [
      { hex: '#D9C7AE', name: { en: 'Warm Oatmeal', es: 'Avena Cálida', pt: 'Aveia Quente', ko: '웜 오트밀 베이지' } },
      { hex: '#9C8D77', name: { en: 'Muddy Taupe', es: 'Topo Apagado', pt: 'Taupe Apagado', ko: '탁한 토프' } },
      { hex: '#B57234', name: { en: 'Warm Mustard Camel', es: 'Camello Mostaza', pt: 'Camelo Mostarda', ko: '웜 카멜' } },
      { hex: '#6E7351', name: { en: 'Dusty Olive', es: 'Oliva Polvoriento', pt: 'Oliva Empoeirado', ko: '탁한 카키' } },
    ],
    makeup: {
      lip: { hex: '#D81B60', shade: { en: 'Vivid Cool Cherry Fuchsia', es: 'Fucsia Cereza Frío Vivo', pt: 'Fúcsia Cereja Frio Vivo', ko: '선명한 쿨 체리·푸시아 레드 립' } },
      blush: { hex: '#E86DA0', shade: { en: 'Clear Translucent Berry', es: 'Baya Translúcida Viva', pt: 'Berry Translúcido Vivo', ko: '맑고 투명한 쿨 베리 블러셔' } },
      eye: { hex: '#2B2D36', shade: { en: 'Minimal Icy Diamond & Crisp Black Wing', es: 'Diamante Helado y Delineado Negro', pt: 'Brilho Gelo e Delineado Preto', ko: '깔끔한 화이트 다이아 펄 & 블랙 아이라인' } },
      finish: {
        en: 'Glass-clear porcelain skin with razor-sharp lip contrast',
        es: 'Piel porcelana cristalina con labios de contraste nítido',
        pt: 'Pele porcelana cristalina com contraste nítido nos lábios',
        ko: '깨끗한 도자기 피부에 선명한 아이라인 & 고채도 쿨 립',
      },
    },
    styling: {
      metals: {
        en: 'Mirror-polish platinum, silver, and sparkling white stones',
        es: 'Platino espejo, plata pulida y cristales blancos',
        pt: 'Platina espelhada, prata polida e cristais brancos',
        ko: '반짝이는 유광 화이트 골드, 플래티넘, 맑은 크리스탈·다이아',
      },
      hairColors: {
        en: 'Blue-black, jet obsidian black, or icy silver highlight',
        es: 'Negro azulado, negro obsidiana o mechas plata hielo',
        pt: 'Preto azulado, preto ônix ou mechas prata gelo',
        ko: '푸른빛 감도는 블루 블랙, 흑발, 쿨 실버 하이라이트',
      },
      fabrics: {
        en: 'Crisp poplin, smooth scuba jersey, silk satin, and glossy patent',
        es: 'Popelín nítido, punto estructurado, satén de seda y charol',
        pt: 'Tricoline nítida, malha estruturada, cetim de seda e verniz',
        ko: '매끈한 실크 새틴, 고밀도 코튼, 깔끔한 흑백 테일러링',
      },
      seoulVibe: {
        en: 'Cheongdam runway minimalism with crisp optic white shirts and cobalt bags',
        es: 'Minimalismo de pasarela con camisa blanca óptica y bolso cobalto',
        pt: 'Minimalismo de passarela com camisa branca pura e bolsa cobalto',
        ko: '청담 런웨이 미니멀 — 깔끔한 순백 셔츠·블랙 수트에 로얄 블루 포인트',
      },
    },
    idolReferences: [
      {
        name: 'Karina',
        group: 'aespa',
        note: {
          en: 'Jet black hair, optic white, electric blue, and crisp fuchsia lips',
          es: 'Cabello negro azabache, blanco óptico y labios fucsia nítidos',
          pt: 'Cabelo preto ônix, branco óptico e lábios fúcsia nítidos',
          ko: '흑발과 옵틱 화이트·일렉트릭 블루 대비가 극대화되는 겨쿨 브라이트',
        },
      },
      {
        name: 'Jihyo',
        group: 'TWICE',
        note: {
          en: 'High-clarity crimson and cobalt statement looks with sharp black',
          es: 'Estilismos carmesí y cobalto de alta claridad con negro nítido',
          pt: 'Visuais carmesim e cobalto nítidos com preto contrastante',
          ko: '시원한 비비드 레드·코발트와 고대비 블랙 룩이 잘 어울리는 스타일',
        },
      },
      {
        name: 'SUGA',
        group: 'BTS',
        note: {
          en: 'Crisp monochrome black-and-white tailoring and cool silver accents',
          es: 'Sastrería monocromática blanco-negro nítida y plata fría',
          pt: 'Alfaiataria monocromática preto e branco nítida com prata',
          ko: '깔끔한 블랙·화이트 모노톤과 실버 주얼리가 피부를 밝혀주는 무드',
        },
      },
    ],
    sisterSeasonId: 'spring-bright',
    relatedChemistryGroup: 'aespa',
    relatedQuizSlug: 'which-aespa-member-are-you',
  },
  {
    id: 'winter-true',
    shortCode: 'WT',
    baseSeason: 'winter',
    undertone: 'cool',
    subtone: 'true',
    name: {
      en: 'Winter Cool True',
      es: 'Invierno Frío Puro',
      pt: 'Inverno Frio Puro',
      ko: '겨울 쿨 트루',
    },
    koreanLabel: '겨울 쿨 트루',
    tagline: {
      en: 'True crimson, midnight navy, sapphire blue, and cool icy white',
      es: 'Carmesí puro, azul medianoche, zafiro y blanco hielo frío',
      pt: 'Carmesim puro, azul meia-noite, safira e branco gelo frio',
      ko: '차가운 로얄 네이비·트루 레드·아이스 그레이가 도시적인 정석 겨울 쿨톤',
    },
    summary: {
      en: 'Uncompromised cool temperature and crisp contrast define your look. True cool crimson, sapphire blue, pure white, and dark charcoal make your complexion look ultra-clear, while warm gold and rusty orange muddy your clarity.',
      es: 'Temperatura fría pura y contraste nítido definen tu estilo. El rojo carmesí frío, azul zafiro, blanco puro y carbón aclaran tu rostro de inmediato.',
      pt: 'Temperatura fria pura e contraste nítido definem seu visual. Vermelho carmesim frio, azul safira, branco puro e grafite trazem clareza imediata.',
      ko: '노란기가 전혀 섞이지 않은 차갑고 정갈한 쿨톤 대비가 핵심입니다. 트루 쿨 레드, 사파이어 블루, 미드나잇 네이비, 순백과 블랙의 조화가 가장 세련되며 웜 브라운·골드는 피해야 합니다.',
    },
    accentHex: '#254AA5',
    surfaceTintHex: '#EFF3FC',
    axisTargets: { temperature: -90, value: -35, chroma: 55, contrast: 65 },
    bestColors: [
      { hex: '#C4163D', name: { en: 'True Cool Crimson', es: 'Carmesí Frío Puro', pt: 'Carmesim Frio Puro', ko: '트루 쿨 레드' } },
      { hex: '#1B3E94', name: { en: 'Sapphire Blue', es: 'Azul Zafiro', pt: 'Azul Safira', ko: '사파이어 블루' } },
      { hex: '#162447', name: { en: 'Midnight Navy', es: 'Marino Medianoche', pt: 'Marinho Meia-Noite', ko: '미드나잇 네이비' } },
      { hex: '#8E1D68', name: { en: 'Royal Berry', es: 'Baya Real', pt: 'Berry Real', ko: '로얄 베리' } },
      { hex: '#00736E', name: { en: 'Cool Pine Emerald', es: 'Esmeralda Pino Frío', pt: 'Esmeralda Pinho Frio', ko: '쿨 파인 그린' } },
      { hex: '#E3EEF7', name: { en: 'Ice Glacier White', es: 'Blanco Glaciar', pt: 'Branco Glaciar', ko: '아이스 화이트' } },
      { hex: '#4B525E', name: { en: 'Cool Graphite', es: 'Grafito Frío', pt: 'Grafite Frio', ko: '쿨 그라파이트' } },
      { hex: '#0D0E12', name: { en: 'Pure Ink Black', es: 'Negro Tinta Puro', pt: 'Preto Tinta Puro', ko: '퓨어 블랙' } },
    ],
    avoidColors: [
      { hex: '#C86D28', name: { en: 'Warm Rust Orange', es: 'Óxido Naranja', pt: 'Ferrugem Quente', ko: '웜 오렌지 러스트' } },
      { hex: '#C49A45', name: { en: 'Warm Yellow Gold', es: 'Oro Amarillo Cálido', pt: 'Ouro Amarelo Quente', ko: '옐로우 골드' } },
      { hex: '#D8B78E', name: { en: 'Warm Sand Beige', es: 'Beige Arena Cálido', pt: 'Bege Areia Quente', ko: '웜 베이지' } },
      { hex: '#6B5934', name: { en: 'Golden Olive', es: 'Oliva Dorado', pt: 'Oliva Dourado', ko: '골든 카키' } },
    ],
    makeup: {
      lip: { hex: '#B91844', shade: { en: 'Blue-Based True Red or Plum Berry', es: 'Rojo Puro Azulado o Baya Ciruela', pt: 'Vermelho Frio Puro ou Berry', ko: '푸른기 감도는 트루 레드 & 플럼 베리' } },
      blush: { hex: '#C97B9A', shade: { en: 'Subtle Cool Orchid Wash', es: 'Toque Orquídea Frío Sutil', pt: 'Toque Orquídea Frio Sutil', ko: '맑게 스치듯 올리는 쿨 핑크·플럼 치크' } },
      eye: { hex: '#494E59', shade: { en: 'Cool Charcoal Contour & Crisp Eyeliner', es: 'Contorno Carbón Frío y Delineado Nítido', pt: 'Contorno Grafite Frio e Delineado', ko: '깔끔한 쿨 그레이 음영 & 선명한 블랙 아이라인' } },
      finish: {
        en: 'Clean matte-satin porcelain skin anchored by one crisp lip statement',
        es: 'Piel porcelana limpia con un único foco intenso en los labios',
        pt: 'Pele porcelana limpa ancorada em lábios marcantes',
        ko: '깨끗한 도자기 베이스에 정갈한 아이라인·립 원포인트',
      },
    },
    styling: {
      metals: {
        en: 'Cool polished silver, white gold, and rhodium',
        es: 'Plata pulida fría, oro blanco y rodio',
        pt: 'Prata polida fria, ouro branco e ródio',
        ko: '차가운 실버, 화이트 골드, 백금 주얼리',
      },
      hairColors: {
        en: 'Jet black, cool blue-black, and deep espresso ash',
        es: 'Negro azabache, negro azulado y ceniza profundo',
        pt: 'Preto puro, preto azulado e cinza profundo',
        ko: '염색하지 않은 내추럴 흑발, 블루 블랙, 다크 애쉬',
      },
      fabrics: {
        en: 'Structured wool gabardine, crisp poplin, sleek silk, and fine merino',
        es: 'Gabardina de lana estructurada, popelín nítido y seda lisa',
        pt: 'Gabardine estruturada, tricoline nítida e seda lisa',
        ko: '매끈한 울 개버딘, 탄탄한 블랙 수트, 크리스프 셔츠, 캐시미어',
      },
      seoulVibe: {
        en: 'Gwanghwamun architectural monochrome with sapphire coats and silver frames',
        es: 'Monocromo arquitectónico con abrigo zafiro y monturas plateadas',
        pt: 'Monocromático arquitetônico com casaco safira e detalhes prata',
        ko: '광화문 어반 모던 룩 — 블랙·화이트 모노톤에 사파이어·실버 포인트',
      },
    },
    idolReferences: [
      {
        name: 'Jimin',
        group: 'BTS',
        note: {
          en: 'Crisp black tailoring, icy white silk shirting, and platinum silver',
          es: 'Sastrería negra nítida, camisas blanco hielo y plata platino',
          pt: 'Alfaiataria preta nítida, camisas branco gelo e prata',
          ko: '흑발·은발과 퓨어 화이트, 미드나잇 네이비가 빛나는 정석 겨울 쿨',
        },
      },
      {
        name: 'Seohyun',
        group: 'SNSD',
        note: {
          en: 'Classic blue-red lip contrast, midnight navy dresses, and silver jewelry',
          es: 'Contraste rojo azulado clásico, marino medianoche y plata',
          pt: 'Contraste vermelho frio clássico, marinho e joias prata',
          ko: '단정하고 도시적인 네이비·트루 레드 립의 대표 스타일링',
        },
      },
      {
        name: 'Sunoo',
        group: 'ENHYPEN',
        note: {
          en: 'Cool berry lip tints, obsidian hair, and glacial blue-white palettes',
          es: 'Tintes baya fría, cabello obsidiana y paletas blanco glacial',
          pt: 'Tints berry frios, cabelo preto e paletas azul glacial',
          ko: '차가운 블랙·화이트 대비와 플럼 베리 포인트가 돋보이는 쿨톤 무드',
        },
      },
    ],
    sisterSeasonId: 'summer-true',
    relatedChemistryGroup: 'enhypen',
    relatedQuizSlug: 'which-enhypen-member-are-you',
  },
  {
    id: 'winter-deep',
    shortCode: 'WD',
    baseSeason: 'winter',
    undertone: 'cool',
    subtone: 'deep',
    name: {
      en: 'Winter Cool Deep',
      es: 'Invierno Frío Profundo',
      pt: 'Inverno Frio Profundo',
      ko: '겨울 쿨 딥',
    },
    koreanLabel: '겨울 쿨 딥',
    tagline: {
      en: 'Black cherry, deep plum, obsidian black, and dark emerald drama',
      es: 'Cereza negra, ciruela profunda, negro obsidiana y esmeralda oscuro',
      pt: 'Cereja negra, ameixa profunda, preto ônix e esmeralda escuro',
      ko: '고혹적인 블랙 체리·딥 플럼·올블랙이 압도적인 분위기를 만드는 톤',
    },
    summary: {
      en: 'Deep value paired with cool richness gives you effortless presence in dark, dramatic shades. Black cherry, midnight plum, obsidian black, and dark forest emerald sharpen your features, while dusty beige pastels dilute your power.',
      es: 'La baja luminosidad con riqueza fría te da una presencia magnética en tonos oscuros. La cereza negra, ciruela medianoche y negro obsidiana realzan tus facciones.',
      pt: 'A profundidade escura com subtom frio traz presença magnética. Cereja negra, ameixa meia-noite e preto ônix destacam seus traços com força.',
      ko: '깊고 어두운 쿨톤 컬러에서 가장 극적인 매력과 고급스러움이 살아나는 타입입니다. 블랙 체리, 딥 플럼, 다크 에메랄드, 올블랙 스타일링이 완벽하며 옅은 베이지나 밝은 파스텔은 밋밋해 보일 수 있습니다.',
    },
    accentHex: '#631D46',
    surfaceTintHex: '#F7F1F5',
    axisTargets: { temperature: -60, value: -85, chroma: 25, contrast: 85 },
    bestColors: [
      { hex: '#5D1535', name: { en: 'Black Cherry', es: 'Cereza Negra', pt: 'Cereja Negra', ko: '블랙 체리' } },
      { hex: '#3B184B', name: { en: 'Midnight Plum', es: 'Ciruela Medianoche', pt: 'Ameixa Meia-Noite', ko: '미드나잇 플럼' } },
      { hex: '#141B38', name: { en: 'Deep Ink Navy', es: 'Marino Tinta Oscuro', pt: 'Marinho Escuro', ko: '딥 잉크 네이비' } },
      { hex: '#0F4A42', name: { en: 'Dark Pine Emerald', es: 'Esmeralda Oscuro', pt: 'Esmeralda Escuro', ko: '다크 에메랄드' } },
      { hex: '#7E1A32', name: { en: 'Dark Mulberry', es: 'Mora Oscura', pt: 'Amora Escura', ko: '다크 멀베리' } },
      { hex: '#2A2F38', name: { en: 'Cool Iron Charcoal', es: 'Carbón Hierro Frío', pt: 'Grafite Ferro Frio', ko: '아이언 차콜' } },
      { hex: '#ECEEF2', name: { en: 'Ice Contrast White', es: 'Blanco Contraste', pt: 'Branco Contraste', ko: '아이스 화이트' } },
      { hex: '#090A0D', name: { en: 'Obsidian Black', es: 'Negro Obsidiana', pt: 'Preto Ônix', ko: '옵시디언 블랙' } },
    ],
    avoidColors: [
      { hex: '#E3B98E', name: { en: 'Warm Peach Beige', es: 'Beige Durazno Cálido', pt: 'Bege Pêssego Quente', ko: '웜 피치 베이지' } },
      { hex: '#F3D299', name: { en: 'Light Butter Yellow', es: 'Amarillo Mantequilla', pt: 'Amarelo Manteiga', ko: '파스텔 버터 옐로우' } },
      { hex: '#C78A5B', name: { en: 'Warm Tan Camel', es: 'Camello Claro Cálido', pt: 'Camelo Claro Quente', ko: '밝은 카멜' } },
      { hex: '#D4E4CC', name: { en: 'Pale Warm Sage', es: 'Salvia Clara Cálida', pt: 'Sálvia Clara Quente', ko: '옅은 파스텔 민트' } },
    ],
    makeup: {
      lip: { hex: '#6E1838', shade: { en: 'Black Cherry & Deep Mulberry Wine', es: 'Cereza Negra y Vino Mora', pt: 'Cereja Negra e Vinho Amora', ko: '블랙 체리 & 딥 플럼 뱀파이어 립' } },
      blush: { hex: '#A55777', shade: { en: 'Sheer Plum Berry Veil', es: 'Velo Baya Ciruela Sutil', pt: 'Véu Ameixa Sutil', ko: '투명하게 물든 딥 플럼 치크' } },
      eye: { hex: '#3D3744', shade: { en: 'Cool Espresso-Charcoal & Sharp Liner', es: 'Carbón Ahumado Frío y Delineado', pt: 'Carvão Esfumado Frio e Delineado', ko: '쿨 다크 그레이 스모키 & 선명한 블랙 라인' } },
      finish: {
        en: 'Velvet-matte sculpted skin with deep berry lip focus',
        es: 'Piel mate aterciopelada esculpida con labios baya profundos',
        pt: 'Pele matte aveludada esculpida com foco em lábios vinho',
        ko: '고급스러운 벨벳 매트 피부에 블랙 체리 립 포인트',
      },
    },
    styling: {
      metals: {
        en: 'Oxidized silver, polished platinum, onyx, and dark gunmetal',
        es: 'Plata oxidada, platino pulido, ónix y acero oscuro',
        pt: 'Prata oxidada, platina polida, ônix e grafite escuro',
        ko: '실버, 오닉스·블랙 스톤, 다크 건메탈, 화이트 골드',
      },
      hairColors: {
        en: 'Obsidian jet black, blue-black, and cool deep burgundy tint',
        es: 'Negro obsidiana, negro azulado y tinte borgoña frío oscuro',
        pt: 'Preto ônix, preto azulado e borgonha frio escuro',
        ko: '딥 흑발, 블루 블랙, 차가운 다크 플럼 틴트',
      },
      fabrics: {
        en: 'Sleek black leather, heavy wool coat, silk velvet, and structured crepe',
        es: 'Cuero negro liso, abrigo de lana densa, terciopelo y crepé',
        pt: 'Couro preto liso, casaco de lã pesada, veludo e crepe',
        ko: '블랙 가죽, 헤비 캐시미어 코트, 다크 실크 벨벳, 새틴',
      },
      seoulVibe: {
        en: 'Hannam night architectural all-black coat with deep plum lip and silver hardware',
        es: 'Abrigo total negro arquitectónico con labios ciruela y herrajes plata',
        pt: 'Casaco all-black arquitetônico com lábios ameixa e prata',
        ko: '한남 나잇 시크 — 완벽한 올블랙 코트에 블랙 체리 립 & 실버 포인트',
      },
    },
    idolReferences: [
      {
        name: 'Han So-hee',
        group: 'K-Drama Icon',
        note: {
          en: 'All-black leather, dark plum lips, and striking icy contrast',
          es: 'Cuero total negro, labios ciruela oscuros y contraste frío',
          pt: 'Couro all-black, lábios ameixa escuros e alto contraste',
          ko: '올블랙 스타일링과 블랙 체리 립이 독보적인 겨울 쿨 딥 레퍼런스',
        },
      },
      {
        name: 'Bang Chan',
        group: 'Stray Kids',
        note: {
          en: 'Structured black outerwear, silver chains, and midnight navy tailoring',
          es: 'Abrigos negros estructurados, cadenas plata y marino medianoche',
          pt: 'Casacos pretos estruturados, correntes prata e marinho escuro',
          ko: '올블랙·다크 네이비 셋업과 실버 액세서리가 강렬한 딥 쿨 톤',
        },
      },
      {
        name: 'Heeseung',
        group: 'ENHYPEN',
        note: {
          en: 'Black cherry stage styling, obsidian hair, and crisp silver details',
          es: 'Estilismo cereza negra, cabello obsidiana y detalles plateados',
          pt: 'Visual cereja negra, cabelo preto e detalhes prateados',
          ko: '다크 뱀파이어 컨셉과 블랙 체리·미드나잇 네이비가 어울리는 딥 톤',
        },
      },
    ],
    sisterSeasonId: 'autumn-deep',
    relatedChemistryGroup: 'enhypen',
    relatedQuizSlug: 'which-enhypen-member-are-you',
  },
];

export const PERSONAL_COLOR_MAP: Record<PersonalColorId, PersonalColorSeason> =
  Object.fromEntries(PERSONAL_COLOR_SEASONS.map((s) => [s.id, s])) as Record<
    PersonalColorId,
    PersonalColorSeason
  >;

export function getPersonalColorById(
  id: string | null | undefined
): PersonalColorSeason | undefined {
  if (!id) return undefined;
  return PERSONAL_COLOR_MAP[id as PersonalColorId];
}

export function getPersonalColorByShortCode(
  code: string | null | undefined
): PersonalColorSeason | undefined {
  if (!code) return undefined;
  const upper = code.trim().toUpperCase();
  return PERSONAL_COLOR_SEASONS.find((s) => s.shortCode === upper);
}

/**
 * 10-step Seoul studio draping diagnostic.
 * Each option carries real RGB swatches so users judge visual harmony,
 * and weights cover all 4 axes (-100..+100 after normalization) so every
 * 12-season tone is cleanly reachable.
 */
export const PERSONAL_COLOR_QUESTIONS: PersonalColorQuestion[] = [
  {
    id: 'vein-undertone',
    category: 'undertone',
    prompt: {
      en: 'Check your inner wrist veins in natural daylight. Which color family feels closest?',
      es: 'Observa las venas de tu muñeca bajo luz natural. ¿Qué tono se acerca más?',
      pt: 'Observe as veias do seu pulso na luz natural. Qual tom parece mais próximo?',
      ko: '자연광 아래 손목 안쪽 혈관 색상을 보면 어떤 계열에 가깝나요?',
    },
    hint: {
      en: 'Look near the wrist crease by a window rather than under warm indoor lamps.',
      es: 'Mira cerca de una ventana y evita luces amarillas de interior.',
      pt: 'Olhe perto de uma janela, longe de lâmpadas amareladas.',
      ko: '노란 실내등 대신 창가 자연광에서 보면 가장 정확합니다.',
    },
    options: [
      {
        label: {
          en: 'Mostly olive-green or warm teal',
          es: 'Sobre todo verde oliva o turquesa cálido',
          pt: 'Mais verde-oliva ou turquesa quente',
          ko: '대체로 초록빛 · 웜한 올리브빛',
        },
        detail: {
          en: 'Golden skin pigment filters blue veins toward green',
          es: 'El pigmento dorado vuelve verdosas las venas',
          pt: 'O pigmento dourado deixa as veias esverdeadas',
          ko: '피부 노란기가 혈관의 푸른빛과 섞여 초록빛이 감돎',
        },
        swatches: ['#4B7F62', '#7BA074', '#E8CEAD'],
        weights: { temperature: 25, value: 0, chroma: 5, contrast: 0 },
      },
      {
        label: {
          en: 'Clearly blue, indigo, or violet',
          es: 'Claramente azul, índigo o violeta',
          pt: 'Claramente azul, índigo ou violeta',
          ko: '뚜렷한 파란색 · 보랏빛',
        },
        detail: {
          en: 'Cool rosy or porcelain skin lets blue-violet show directly',
          es: 'La piel rosada o fría deja ver el tono azul violeta',
          pt: 'A pele fria rosada mostra o azul-violeta direto',
          ko: '붉은기·푸른기 베이스로 혈관이 선명하게 푸르거나 보라색임',
        },
        swatches: ['#3F65A8', '#6B5EA8', '#ECD8DE'],
        weights: { temperature: -25, value: 0, chroma: 5, contrast: 0 },
      },
      {
        label: {
          en: 'Soft olive-blue blend with golden warmth',
          es: 'Mezcla oliva-azul con calidez dorada suave',
          pt: 'Mistura oliva-azul com leve calor dourado',
          ko: '푸른빛과 초록빛이 섞인 따뜻한 뉴트럴',
        },
        detail: {
          en: 'Balanced neutral undertone that leans slightly warm',
          es: 'Subtono neutro equilibrado con inclinación cálida',
          pt: 'Subtom neutro equilibrado puxado para o quente',
          ko: '중립에 가깝지만 은은한 온기가 감도는 톤',
        },
        swatches: ['#58817E', '#89A192', '#E5D3BF'],
        weights: { temperature: 14, value: 4, chroma: -8, contrast: -4 },
      },
      {
        label: {
          en: 'Soft lavender-blue with cool beige skin',
          es: 'Azul lavanda suave sobre piel beige fría',
          pt: 'Azul lavanda suave em pele bege fria',
          ko: '회빛·보랏빛이 은은히 섞인 차분한 뉴트럴',
        },
        detail: {
          en: 'Balanced neutral undertone that leans slightly cool',
          es: 'Subtono neutro equilibrado con inclinación fría',
          pt: 'Subtom neutro equilibrado puxado para o frio',
          ko: '중립에 가깝지만 차분한 쿨빛이 도는 톤',
        },
        swatches: ['#6B799E', '#8D8EAA', '#DFD3D8'],
        weights: { temperature: -14, value: 4, chroma: -8, contrast: -4 },
      },
    ],
  },
  {
    id: 'metal-drape',
    category: 'drape',
    prompt: {
      en: 'Hold jewelry metals near your collarbone. Which finish brightens your face cleanest?',
      es: 'Acerca metales junto a tu clavícula. ¿Qué acabado ilumina mejor tu rostro?',
      pt: 'Aproxime metais do seu colo. Qual acabamento ilumina melhor seu rosto?',
      ko: '쇄골 근처에 주얼리를 대봤을 때 얼굴이 가장 깔끔하게 살아나는 금속은?',
    },
    hint: {
      en: 'Check whether your under-eye shadows look softer or sharper next to each metal.',
      es: 'Nota si las ojeras se suavizan o se marcan más junto a cada metal.',
      pt: 'Observe se as olheiras suavizam ou ficam marcadas com cada metal.',
      ko: '다크서클과 피부 결점이 덜 도드라지고 윤곽이 깔끔해 보이는 쪽을 고르세요.',
    },
    options: [
      {
        label: {
          en: 'Polished 18K yellow gold',
          es: 'Oro amarillo 18K pulido',
          pt: 'Ouro amarelo 18K polido',
          ko: '반짝이는 유광 18K 옐로우 골드',
        },
        detail: {
          en: 'Rich golden reflection adds instant warmth and glow',
          es: 'El reflejo dorado aporta calidez y luz inmediata',
          pt: 'O reflexo dourado traz calor e viço na hora',
          ko: '화사한 노란 빛 반사가 얼굴에 건강하고 또렷한 생기를 줌',
        },
        swatches: ['#E5B84B', '#F4D57E', '#B88728'],
        weights: { temperature: 25, value: 4, chroma: 15, contrast: 5 },
      },
      {
        label: {
          en: 'Crisp sterling silver or platinum',
          es: 'Plata esterlina o platino nítido',
          pt: 'Prata esterlina ou platina nítida',
          ko: '깨끗한 유광 실버 · 플래티넘',
        },
        detail: {
          en: 'Cool mirror shine sharpens skin clarity without yellowing',
          es: 'El brillo frío aclara la piel sin amarillear',
          pt: 'O brilho frio clareia a pele sem amarelar',
          ko: '노란기를 지우고 피부를 하얗고 또렷하게 정리해 줌',
        },
        swatches: ['#DDE3EC', '#B8C2D1', '#FFFFFF'],
        weights: { temperature: -25, value: 0, chroma: 15, contrast: 10 },
      },
      {
        label: {
          en: 'Soft champagne rose gold or brushed brass',
          es: 'Oro rosa champán o latón cepillado suave',
          pt: 'Ouro rosé champanhe ou latão fosco',
          ko: '은은한 샴페인 골드 · 무광 로즈골드',
        },
        detail: {
          en: 'Muted warm metal melts gently without harsh reflection',
          es: 'Metal cálido suave que se funde sin reflejos duros',
          pt: 'Metal quente suave que harmoniza sem brilho excessivo',
          ko: '번쩍이지 않고 부드럽게 피부 톤과 어우러지는 저채도 웜 메탈',
        },
        swatches: ['#DFB4A3', '#C9A489', '#EBD5C5'],
        weights: { temperature: 12, value: 8, chroma: -15, contrast: -10 },
      },
      {
        label: {
          en: 'Matte pewter, satin silver, or white pearl',
          es: 'Peltre mate, plata satinada o perla blanca',
          pt: 'Estanho fosco, prata acetinada ou pérola branca',
          ko: '차분한 무광 실버 · 진주 · 화이트 골드',
        },
        detail: {
          en: 'Soft cool sheen keeps delicate skin smooth and serene',
          es: 'Brillo frío satinado que mantiene la piel serena',
          pt: 'Brilho frio acetinado que suaviza a expressão',
          ko: '부담스럽지 않은 잔잔한 광택이 피부를 맑고 우아하게 감쌈',
        },
        swatches: ['#C8CDD6', '#F3F1ED', '#9EA4B0'],
        weights: { temperature: -16, value: 4, chroma: -16, contrast: -10 },
      },
    ],
  },
  {
    id: 'white-drape',
    category: 'drape',
    prompt: {
      en: 'In Seoul studio draping, which white shirt makes your skin look clearest?',
      es: 'En la prueba de telas blanca, ¿qué tono aclara más tu piel?',
      pt: 'No teste de tecidos brancos, qual tom deixa sua pele mais limpa?',
      ko: '화이트 천 드레이핑 시 얼굴이 가장 맑고 깨끗해 보이는 흰색은?',
    },
    hint: {
      en: 'Compare snow white vs creamy ivory right under your jawline.',
      es: 'Compara blanco nieve frente a marfil cremoso bajo la mandíbula.',
      pt: 'Compare branco neve contra marfim cremoso abaixo do queixo.',
      ko: '턱선 바로 아래에서 형광빛 순백과 따뜻한 크림색의 차이를 떠올려 보세요.',
    },
    options: [
      {
        label: {
          en: 'Soft milk ivory',
          es: 'Marfil leche suave',
          pt: 'Marfim leite suave',
          ko: '뽀얗고 맑은 밀크 아이보리',
        },
        detail: {
          en: 'Pure optic white looks slightly cold, while ivory lights you up',
          es: 'El blanco óptico se ve frío, el marfil te ilumina',
          pt: 'O branco óptico parece frio, o marfim ilumina',
          ko: '생화이트보다 따뜻한 우유빛 아이보리가 피부를 밝고 부드럽게 함',
        },
        swatches: ['#FBF4E6', '#F5E7CE', '#EAD6B5'],
        weights: { temperature: 16, value: 20, chroma: 6, contrast: -14 },
      },
      {
        label: {
          en: 'Warm oatmeal or toasted ecru',
          es: 'Avena cálida o crudo tostado',
          pt: 'Aveia quente ou cru tostado',
          ko: '차분한 오트밀 · 에크루 베이지',
        },
        detail: {
          en: 'Bright optic white feels stark compared to earthy cream tones',
          es: 'El blanco puro resalta demasiado frente a cremas terrosos',
          pt: 'O branco puro pesa diante de cremes terrosos',
          ko: '새하얀 흰색은 붕 떠 보이고 노란기 도는 차분한 크림색이 자연스러움',
        },
        swatches: ['#E8DCC8', '#D5C3AA', '#C2AE93'],
        weights: { temperature: 20, value: -6, chroma: -20, contrast: -10 },
      },
      {
        label: {
          en: 'Soft cloud white or pale cool mist',
          es: 'Blanco nube suave o niebla fría',
          pt: 'Branco nuvem suave ou névoa fria',
          ko: '은은한 클라우드 화이트 · 스노우 그레이',
        },
        detail: {
          en: 'Yellow ivory looks dull; soft cool white feels fresh',
          es: 'El marfil amarillento apaga; el blanco suave refresca',
          pt: 'O marfim amarelado apaga; o branco suave refresca',
          ko: '누런 아이보리는 칙칙해 보이고, 살짝 힘 뺀 쿨 화이트가 청순함',
        },
        swatches: ['#F3F5F8', '#E3E7EE', '#D2D8E3'],
        weights: { temperature: -16, value: 16, chroma: -16, contrast: -14 },
      },
      {
        label: {
          en: 'Crisp optic pure white',
          es: 'Blanco óptico puro y nítido',
          pt: 'Branco óptico puro e nítido',
          ko: '선명한 옵틱 퓨어 화이트',
        },
        detail: {
          en: 'Stark snow white gives instant contrast and sharp clarity',
          es: 'El blanco nieve da contraste inmediato y gran nitidez',
          pt: 'O branco neve traz contraste imediato e alta nitidez',
          ko: '순백의 형광 화이트를 대도 전혀 밀리지 않고 이목구비가 또렷해짐',
        },
        swatches: ['#FFFFFF', '#F2F6FC', '#14151A'],
        weights: { temperature: -20, value: -4, chroma: 20, contrast: 20 },
      },
    ],
  },
  {
    id: 'lip-drape',
    category: 'drape',
    prompt: {
      en: 'Which lipstick shade makes your teeth and skin look healthiest with minimal eye makeup?',
      es: '¿Qué tono de labial te favorece más incluso sin maquillaje de ojos?',
      pt: 'Qual tom de batom valoriza mais seu rosto mesmo sem maquiagem nos olhos?',
      ko: '눈 화장 없이 입술만 발랐을 때 가장 얼굴빛이 살고 치아가 깨끗해 보이는 립은?',
    },
    hint: {
      en: 'Ignore trend preferences and pick the shade that removes dullness right away.',
      es: 'Elige el tono que borra el cansancio del rostro al instante.',
      pt: 'Escolha a cor que apaga o aspecto cansado imediatamente.',
      ko: '평소 취향보다 칙칙함을 바로 지워주고 생기를 살려주는 색을 선택하세요.',
    },
    options: [
      {
        label: {
          en: 'Fresh peach coral or apricot tint',
          es: 'Coral durazno fresco o albaricoque',
          pt: 'Coral pêssego fresco ou damasco',
          ko: '생기 있는 피치 코랄 · 살구 틴트',
        },
        detail: {
          en: 'Lifts skin radiance brightly without looking heavy',
          es: 'Aporta luminosidad fresca sin verse pesado',
          pt: 'Ilumina o rosto com leveza imediata',
          ko: '탁함 없이 맑고 화사하게 얼굴 톤을 밝혀줌',
        },
        swatches: ['#F37B63', '#F7A188', '#EA5B49'],
        weights: { temperature: 20, value: 16, chroma: 16, contrast: 0 },
      },
      {
        label: {
          en: 'Dusty rose, muted mauve, or soft fig',
          es: 'Rosa empolvado, malva suave o higo',
          pt: 'Rosa queimado, malva ou figo suave',
          ko: '차분한 더스티 로즈 · 모브 MLBB',
        },
        detail: {
          en: 'Blends into natural lip tone; bright neons look detached',
          es: 'Se funde con el labio natural; los tonos neón resaltan de más',
          pt: 'Se funde ao tom natural; cores neon parecem artificiais',
          ko: '채도 높은 레드는 입술만 동동 뜨고 말린 장미·모브 계열이 가장 자연스러움',
        },
        swatches: ['#B87989', '#9F6D81', '#C899A2'],
        weights: { temperature: -14, value: 6, chroma: -26, contrast: -14 },
      },
      {
        label: {
          en: 'Cool berry fuchsia or true blue-red',
          es: 'Fucsia baya frío o rojo azulado puro',
          pt: 'Fúcsia berry frio ou vermelho azulado',
          ko: '선명한 쿨 베리 푸시아 · 트루 체리 레드',
        },
        detail: {
          en: 'Instant editorial clarity; pale beige looks washed out',
          es: 'Claridad inmediata; los beige pálidos apagan el rostro',
          pt: 'Clareza imediata; nudes pálidos deixam o rosto apagado',
          ko: '누드 립은 아파 보이고 쨍한 베리·쿨 레드를 바를 때 가장 화사함',
        },
        swatches: ['#D11C5E', '#A81B4C', '#E04D88'],
        weights: { temperature: -24, value: -10, chroma: 26, contrast: 20 },
      },
      {
        label: {
          en: 'Brick chili, terracotta, or toasted almond',
          es: 'Ladrillo chili, terracota o almendra tostada',
          pt: 'Tijolo chili, terracota ou amêndoa tostada',
          ko: '벽돌빛 칠리 브릭 · 테라코타 · 아몬드 브라운',
        },
        detail: {
          en: 'Adds rich warmth and depth; cool pink clashes noticeably',
          es: 'Aporta calidez y profundidad; el rosa frío choca',
          pt: 'Traz calor e profundidade; o rosa frio destoa',
          ko: '붉은 벽돌·오렌지 브라운이 고급스럽게 붙고 쿨 핑크는 겉돎',
        },
        swatches: ['#AE432E', '#842E25', '#BA6D50'],
        weights: { temperature: 22, value: -20, chroma: -4, contrast: 14 },
      },
    ],
  },
  {
    id: 'feature-contrast',
    category: 'contrast',
    prompt: {
      en: 'Look at a black-and-white selfie in daylight. How strong is the contrast between your hair, eyes, and skin?',
      es: 'En una foto en blanco y negro, ¿qué tan fuerte es el contraste entre cabello, ojos y piel?',
      pt: 'Em uma foto preto e branco, qual é o nível de contraste entre cabelo, olhos e pele?',
      ko: '자연광 셀카를 흑백 필터로 바꿨을 때, 머리카락·눈동자·피부 명암 대비는 어떤가요?',
    },
    hint: {
      en: 'Focus on light-to-dark value jump rather than skin tone.',
      es: 'Fíjate en la diferencia entre tonos claros y oscuros.',
      pt: 'Observe a diferença entre áreas claras e escuras.',
      ko: '피부 색상이 아니라 밝기 차이(명암)의 강도를 봅니다.',
    },
    options: [
      {
        label: {
          en: 'Light & delicate — everything sits in bright tones',
          es: 'Claro y delicado — todo en tonos luminosos',
          pt: 'Claro e delicado — tudo em tons luminosos',
          ko: '전체적으로 밝고 여리여리한 저대비',
        },
        detail: {
          en: 'Soft brows, lighter iris or soft skin-hair transition',
          es: 'Cejas suaves y transición ligera entre piel y cabello',
          pt: 'Sobrancelhas suaves e transição leve entre pele e cabelo',
          ko: '피부와 눈썹·눈동자의 경계가 부드럽고 밝은 인상',
        },
        swatches: ['#F3E8E1', '#C8B8AD', '#9B897E'],
        weights: { temperature: 0, value: 25, chroma: 0, contrast: -25 },
      },
      {
        label: {
          en: 'Soft & blended — medium tones with gentle edges',
          es: 'Suave y difuminado — tonos medios sin cortes bruscos',
          pt: 'Suave e esfumado — tons médios sem cortes fortes',
          ko: '은은하고 부드럽게 이어지는 중저대비',
        },
        detail: {
          en: 'Harmonious mid-values without stark black-white jumps',
          es: 'Valores medios armoniosos sin saltos extremos',
          pt: 'Tons médios harmônicos sem saltos extremos',
          ko: '강한 선보다는 부드러운 음영과 중간 명도가 조화로운 인상',
        },
        swatches: ['#DFD3CC', '#9F928B', '#6D625D'],
        weights: { temperature: 0, value: 6, chroma: -22, contrast: -20 },
      },
      {
        label: {
          en: 'Defined & rich — clear jump into deep tones',
          es: 'Definido y rico — salto claro hacia tonos profundos',
          pt: 'Definido e rico — salto claro para tons profundos',
          ko: '깊이 있고 또렷하게 구분되는 중·고대비',
        },
        detail: {
          en: 'Rich dark iris or brows anchor the face strongly',
          es: 'Ojos o cejas oscuras anclan con fuerza el rostro',
          pt: 'Olhos ou sobrancelhas escuras marcam bem o rosto',
          ko: '눈동자·모발에 깊이감이 있어 진한 컬러에서도 인상이 또렷함',
        },
        swatches: ['#EAE0D8', '#6B5549', '#2E221D'],
        weights: { temperature: 0, value: -16, chroma: 8, contrast: 18 },
      },
      {
        label: {
          en: 'Razor-sharp high contrast — bright white vs deep black',
          es: 'Contraste alto y nítido — luz clara frente a negro intenso',
          pt: 'Contraste alto e nítido — claro brilhante contra preto intenso',
          ko: '흑백 경계가 선명하고 강렬한 고대비',
        },
        detail: {
          en: 'Crisp sclera-iris contrast and dramatic black hair pop',
          es: 'Contraste marcado entre iris, esclerótica y cabello oscuro',
          pt: 'Contraste marcante entre olhos, pele e cabelo escuro',
          ko: '흰자위·눈동자·눈썹의 명암 차이가 뚜렷하고 선이 굵은 인상',
        },
        swatches: ['#F6F7FA', '#505561', '#111216'],
        weights: { temperature: 0, value: -20, chroma: 20, contrast: 25 },
      },
    ],
  },
  {
    id: 'hair-sheen',
    category: 'features',
    prompt: {
      en: 'Which hair color range feels most harmonious with your un-dyed brows and skin?',
      es: '¿Qué gama de color de cabello armoniza mejor con tus cejas y piel?',
      pt: 'Qual faixa de cor de cabelo harmoniza melhor com suas sobrancelhas e pele?',
      ko: '가장 얼굴빛과 위화감 없이 잘 어울리는 헤어 컬러 스펙트럼은?',
    },
    hint: {
      en: 'Think about which salon color made people ask what skincare you changed.',
      es: 'Piensa en el tono que hizo lucir tu piel más descansada.',
      pt: 'Pense no tom de cabelo que deixou sua pele mais descansada.',
      ko: '염색했을 때 피부가 가장 깨끗하고 자연스러워 보였던 톤을 떠올려 보세요.',
    },
    options: [
      {
        label: {
          en: 'Milk tea beige, honey gold, or light warm brown',
          es: 'Beige té con leche, miel dorada o castaño claro cálido',
          pt: 'Bege chá com leite, loiro mel ou castanho claro quente',
          ko: '밝은 밀크티 브라운 · 허니 골드 브라운',
        },
        detail: {
          en: 'Jet black hair feels too harsh and heavy on you',
          es: 'El negro azabache se siente demasiado duro o pesado',
          pt: 'O preto intenso parece duro ou pesado demais',
          ko: '새까만 흑발은 답답해 보이고 밝은 웜 브라운에서 생기가 살아남',
        },
        swatches: ['#C8A173', '#D9B98F', '#9E7850'],
        weights: { temperature: 18, value: 22, chroma: 8, contrast: -12 },
      },
      {
        label: {
          en: 'Cool ash brown, smoky mocha, or soft grey-brown',
          es: 'Castaño ceniza frío, moka ahumado o marrón grisáceo',
          pt: 'Castanho cinza frio, mocha esfumado ou marrom acinzentado',
          ko: '애쉬 브라운 · 쿨 코코아 · 스모키 모카',
        },
        detail: {
          en: 'Reddish-orange brassy hair clashes; ash cools everything cleanly',
          es: 'Los reflejos naranjas chocan; el ceniza equilibra todo',
          pt: 'Reflexos alaranjados destoam; o acinzentado equilibra tudo',
          ko: '붉은기·노란기 도는 염색은 뜨고 애쉬 계열이 고급스럽게 붙음',
        },
        swatches: ['#7D716C', '#9E908A', '#564E4B'],
        weights: { temperature: -18, value: 10, chroma: -18, contrast: -12 },
      },
      {
        label: {
          en: 'Warm chestnut, roasted coffee, or deep chocolate',
          es: 'Castaño cálido, café tostado o chocolate profundo',
          pt: 'Castanho quente, café torrado ou chocolate profundo',
          ko: '딥 초코 브라운 · 로스티드 밤색 · 마호가니',
        },
        detail: {
          en: 'Rich dark browns add warmth without turning pale',
          es: 'Los castaños oscuros ricos aportan calidez sin palidecer',
          pt: 'Castanhos escuros ricos trazem calor sem apagar o rosto',
          ko: '깊이 있는 다크 브라운이 고급스럽고 탈색모는 푸석해 보임',
        },
        swatches: ['#5E3926', '#7F5036', '#3A2318'],
        weights: { temperature: 18, value: -20, chroma: 0, contrast: 12 },
      },
      {
        label: {
          en: 'Pure jet black, blue-black, or icy dark espresso',
          es: 'Negro azabache puro, negro azulado o espresso frío',
          pt: 'Preto puro, preto azulado ou espresso frio escuro',
          ko: '윤기 나는 생 흑발 · 블루 블랙 · 다크 애쉬 블랙',
        },
        detail: {
          en: 'Warm golden brown turns dull; pure black makes features pop',
          es: 'El castaño dorado opaca; el negro puro realza las facciones',
          pt: 'Castanho dourado apaga; o preto puro destaca seus traços',
          ko: '갈색 염색보다 자연 흑발일 때 피부 톤이 가장 맑고 시크해 보임',
        },
        swatches: ['#12141A', '#1E2538', '#333640'],
        weights: { temperature: -18, value: -22, chroma: 16, contrast: 22 },
      },
    ],
  },
  {
    id: 'sun-cheek-flush',
    category: 'features',
    prompt: {
      en: 'How does your bare skin respond to sun exposure and natural blushing?',
      es: '¿Cómo reacciona tu piel sin maquillaje al sol y al rubor natural?',
      pt: 'Como sua pele sem maquiagem reage ao sol e ao rubor natural?',
      ko: '민낯일 때 볼 홍조나 햇볕을 받은 후 피부 반응은 어떤가요?',
    },
    hint: {
      en: 'Notice whether your natural flush looks peach-coral or berry-pink.',
      es: 'Observa si tu rubor natural tira hacia durazno o rosa frío.',
      pt: 'Observe se seu rubor natural puxa para pêssego ou rosa frio.',
      ko: '운동 후나 더울 때 올라오는 자연 홍조 색감을 떠올려 보세요.',
    },
    options: [
      {
        label: {
          en: 'Peach-apricot flush and light golden tan',
          es: 'Rubor durazno y bronceado dorado ligero',
          pt: 'Rubor pêssego e bronzeado dourado leve',
          ko: '살구·피치빛 홍조 & 맑게 황금빛으로 탐',
        },
        detail: {
          en: 'Skin keeps a luminous honey-peach undertone',
          es: 'La piel mantiene un subtono miel durazno luminoso',
          pt: 'A pele mantém um subtom mel pêssego luminoso',
          ko: '따뜻한 피치빛이 돌며 건강하게 빛나는 톤',
        },
        swatches: ['#F6C7AE', '#F29D80', '#DFB089'],
        weights: { temperature: 22, value: 8, chroma: 12, contrast: -4 },
      },
      {
        label: {
          en: 'Soft rosy pink cheeks and burns easily',
          es: 'Mejillas rosa suave y se enrojece fácil al sol',
          pt: 'Bochechas rosa suave e fica vermelha fácil no sol',
          ko: '여리한 핑크빛 홍조 & 햇볕에 쉽게 붉어짐',
        },
        detail: {
          en: 'Cool rosy blood tone peeks cleanly through light skin',
          es: 'El subtono rosado frío asoma con suavidad en la piel clara',
          pt: 'O subtom rosado frio aparece suavemente na pele clara',
          ko: '붉은기·핑크기가 은은히 비치며 맑고 밝은 편',
        },
        swatches: ['#F5DFE4', '#E6A3B7', '#D6B9C7'],
        weights: { temperature: -20, value: 18, chroma: -10, contrast: -15 },
      },
      {
        label: {
          en: 'Tans smoothly to warm olive-bronze',
          es: 'Se broncea fácil en tono oliva bronce cálido',
          pt: 'Bronzeia com facilidade em tom oliva bronze quente',
          ko: '은은한 올리브·브론즈 톤으로 차분하게 잘 탐',
        },
        detail: {
          en: 'Warm earth undertone deepens evenly with muted or rich glow',
          es: 'El subtono tierra cálido gana profundidad uniforme',
          pt: 'O subtom terroso quente ganha profundidade uniforme',
          ko: '깊고 건강한 웜 톤으로 자연스럽게 톤이 잡힘',
        },
        swatches: ['#C89A78', '#A57554', '#7F563D'],
        weights: { temperature: 20, value: -18, chroma: -6, contrast: 14 },
      },
      {
        label: {
          en: 'Cool porcelain or deep cool olive without golden warmth',
          es: 'Porcelana fría u oliva frío profundo sin reflejo dorado',
          pt: 'Porcelana fria ou oliva frio sem brilho dourado',
          ko: '노란기 없이 맑은 쿨톤 · 딥 쿨 올리브',
        },
        detail: {
          en: 'Cool red-berry flush or sharp neutral undertone',
          es: 'Rubor baya fría o subtono neutro frío marcado',
          pt: 'Rubor berry frio ou subtom neutro frio definido',
          ko: '황금빛보다는 차분하고 깔끔한 쿨 베이스가 유지됨',
        },
        swatches: ['#EDE1E7', '#B76883', '#968D93'],
        weights: { temperature: -22, value: -16, chroma: 14, contrast: 18 },
      },
    ],
  },
  {
    id: 'fabric-palette',
    category: 'drape',
    prompt: {
      en: 'Pick the 4-color fabric bundle you could wear right next to your face with full confidence.',
      es: 'Elige el grupo de 4 telas que llevarías cerca del rostro con total seguridad.',
      pt: 'Escolha o conjunto de 4 tecidos que você usaria perto do rosto com confiança.',
      ko: '얼굴 바로 아래에 대고 입었을 때 가장 자신 있게 소화할 수 있는 4색 팔레트는?',
    },
    hint: {
      en: 'Choose the group where none of the four shades feels tiring or out of place.',
      es: 'Elige el bloque donde ninguno de los cuatro tonos te apague.',
      pt: 'Escolha o grupo onde nenhuma das quatro cores pareça deslocada.',
      ko: '네 가지 색 모두 칙칙해 보이지 않고 조화롭게 느껴지는 묶음을 골라주세요.',
    },
    options: [
      {
        label: {
          en: 'Airy sorbet pastels (apricot, lavender, sky, mint)',
          es: 'Pasteles sorbete ligeros (durazno, lavanda, cielo, menta)',
          pt: 'Pastéis leves (damasco, lavanda, céu, menta)',
          ko: '화사한 파스텔 셔벗 (살구 · 라벤더 · 소라 · 민트)',
        },
        detail: {
          en: 'High brightness and gentle lightness first',
          es: 'Prioriza alta claridad y ligereza suave',
          pt: 'Prioriza alta luminosidade e suavidade',
          ko: '높은 명도와 뽀얀 파스텔 무드가 최우선',
        },
        swatches: ['#F9B8A3', '#C7B8E8', '#A9CBEF', '#A5D8C1'],
        weights: { temperature: 0, value: 25, chroma: -4, contrast: -20 },
      },
      {
        label: {
          en: 'Muted atelier tones (oatmeal, dusty rose, sage, cocoa)',
          es: 'Tonos suaves de estudio (avena, rosa polvo, salvia, cacao)',
          pt: 'Tons suaves de ateliê (aveia, rosa seco, sálvia, cacau)',
          ko: '차분한 뮤트 아틀리에 (오트밀 · 더스티 로즈 · 세이지 · 코코아)',
        },
        detail: {
          en: 'Soft, softened pigments with low visual noise',
          es: 'Pigmentos suavizados sin estridencia',
          pt: 'Pigmentos suaves com baixo contraste',
          ko: '채도가 한 톤 빠진 차분하고 세련된 무드',
        },
        swatches: ['#E6DBC9', '#C6909F', '#8F9B76', '#A39193'],
        weights: { temperature: 0, value: 4, chroma: -28, contrast: -14 },
      },
      {
        label: {
          en: 'Deep jewel & heritage earth (oxblood, forest, navy, espresso)',
          es: 'Joyas oscuras y tierra profunda (burdeos, pino, marino, espresso)',
          pt: 'Joias escuras e terra profunda (vinho, pinho, marinho, espresso)',
          ko: '깊이 있는 딥 컬러 (버건디 · 포레스트 · 네이비 · 에스프레소)',
        },
        detail: {
          en: 'Low value and rich intensity anchor the silhouette',
          es: 'Baja luminosidad y riqueza profunda',
          pt: 'Baixa luminosidade e intensidade rica',
          ko: '묵직하고 깊은 컬러감에서 존재감이 살아남',
        },
        swatches: ['#6F2426', '#284534', '#162447', '#382218'],
        weights: { temperature: 0, value: -25, chroma: 6, contrast: 18 },
      },
      {
        label: {
          en: 'Vivid pure pigments (coral, cobalt, magenta, emerald)',
          es: 'Pigmentos puros vibrantes (coral, cobalto, magenta, esmeralda)',
          pt: 'Pigmentos puros vibrantes (coral, cobalto, magenta, esmeralda)',
          ko: '선명한 비비드 컬러 (코랄 · 코발트 · 마젠타 · 에메랄드)',
        },
        detail: {
          en: 'Clean high chroma and sharp energy',
          es: 'Alta saturación limpia y energía definida',
          pt: 'Alta saturação limpa e energia marcante',
          ko: '탁함 없는 고채도 원색 계열에서 이목구비가 빛남',
        },
        swatches: ['#FF6B57', '#1E54D8', '#D81B60', '#009E8E'],
        weights: { temperature: 0, value: 2, chroma: 28, contrast: 20 },
      },
    ],
  },
  {
    id: 'neutral-coat',
    category: 'contrast',
    prompt: {
      en: 'Which everyday trench coat or blazer neutral looks cleanest without washing you out?',
      es: '¿Qué abrigo o blazer neutro diario se ve más limpio sin apagar tu rostro?',
      pt: 'Qual casaco ou blazer neutro do dia a dia fica mais limpo sem apagar seu rosto?',
      ko: '매일 걸치는 아우터(코트·블레이저) 중 가장 얼굴이 깨끗하고 세련돼 보이는 기본 색은?',
    },
    hint: {
      en: 'Notice whether black looks too stark or camel looks too yellow.',
      es: 'Nota si el negro parece muy duro o el camello muy amarillo.',
      pt: 'Veja se o preto parece pesado ou se o camelo amarela seu rosto.',
      ko: '블랙이 너무 세 보이는지, 카멜이 얼굴을 누렇게 만드는지 비교해 보세요.',
    },
    options: [
      {
        label: {
          en: 'Warm honey camel or light beige',
          es: 'Camello miel cálido o beige claro',
          pt: 'Camelo mel quente ou bege claro',
          ko: '따뜻한 허니 카멜 · 라이트 베이지',
        },
        detail: {
          en: 'Adds sunlit softness far better than pure black',
          es: 'Aporta suavidad solar mejor que el negro puro',
          pt: 'Traz leveza solar melhor que o preto puro',
          ko: '무거운 블랙보다 따뜻한 베이지·카멜이 인상을 화사하게 밝혀줌',
        },
        swatches: ['#D8A367', '#E8D5B7', '#B88750'],
        weights: { temperature: 20, value: 12, chroma: 0, contrast: -6 },
      },
      {
        label: {
          en: 'Cool dove grey, silver slate, or medium cool navy',
          es: 'Gris paloma frío, pizarra o azul marino medio',
          pt: 'Cinza prata frio, ardósia ou marinho médio',
          ko: '시원한 도브 그레이 · 쿨 네이비',
        },
        detail: {
          en: 'Clean cool neutral without brownish warmth',
          es: 'Neutro frío limpio sin calidez marrón',
          pt: 'Neutro frio limpo sem calor amarronzado',
          ko: '브라운·카멜보다 깨끗한 그레이·네이비에서 세련됨이 돋보임',
        },
        swatches: ['#A8B1BE', '#5D6B82', '#344973'],
        weights: { temperature: -20, value: 12, chroma: -20, contrast: -14 },
      },
      {
        label: {
          en: 'Deep roasted espresso, dark chocolate, or khaki olive',
          es: 'Espresso tostado, chocolate oscuro o verde oliva',
          pt: 'Espresso torrado, chocolate escuro ou verde oliva',
          ko: '짙은 에스프레소 브라운 · 다크 카키',
        },
        detail: {
          en: 'Rich dark earth grounds the look with warmth',
          es: 'Tierra oscura rica que aporta presencia cálida',
          pt: 'Tom terroso escuro que traz presença quente',
          ko: '진한 커피·초콜릿 브라운 아우터가 깊이감 있고 고급스럽게 어울림',
        },
        swatches: ['#4A3224', '#635B3A', '#2E1F18'],
        weights: { temperature: 18, value: -22, chroma: -6, contrast: 14 },
      },
      {
        label: {
          en: 'Jet black, cool charcoal, or deep ink navy',
          es: 'Negro azabache, carbón frío o marino tinta',
          pt: 'Preto puro, grafite frio ou marinho escuro',
          ko: '선명한 제트 블랙 · 쿨 차콜',
        },
        detail: {
          en: 'Crisp black frames your face cleanly with zero heaviness',
          es: 'El negro nítido enmarca tu rostro con total frescura',
          pt: 'O preto nítido emoldura seu rosto com clareza',
          ko: '블랙을 입어도 칙칙해지지 않고 오히려 피부가 더 깨끗하고 시크해짐',
        },
        swatches: ['#111216', '#2B303A', '#151E33'],
        weights: { temperature: -18, value: -22, chroma: 18, contrast: 22 },
      },
    ],
  },
  {
    id: 'eyeliner-clarity',
    category: 'contrast',
    prompt: {
      en: 'Which eye definition style looks most natural and balanced on you?',
      es: '¿Qué estilo de delineado y definición ocular se ve más armónico en ti?',
      pt: 'Qual estilo de delineado e definição dos olhos parece mais harmônico em você?',
      ko: '아이 메이크업 시 눈매가 가장 자연스럽고 예뻐 보이는 음영·아이라인 강도는?',
    },
    hint: {
      en: 'Think about whether thick black liner feels balanced or overpowering.',
      es: 'Piensa si el delineado negro grueso se integra o endurece tu mirada.',
      pt: 'Pense se o delineado preto marcado harmoniza ou pesa no olhar.',
      ko: '진한 블랙 아이라인을 그렸을 때 인상이 또렷해지는지, 답답해 보이는지 떠올려 보세요.',
    },
    options: [
      {
        label: {
          en: 'Soft taupe, milk-tea shadow, and sheer shimmer',
          es: 'Topo suave, sombra té con leche y brillo ligero',
          pt: 'Taupe suave, sombra chá com leite e brilho leve',
          ko: '연한 밀크티·타우페 음영 & 맑은 쉬머 펄',
        },
        detail: {
          en: 'Heavy black liner looks harsh; soft diffused edges win',
          es: 'El negro fuerte endurece; los bordes suaves favorecen',
          pt: 'O preto pesado endurece; bordas suaves favorecem',
          ko: '두꺼운 아이라인보다 맑고 가벼운 음영만 주었을 때 가장 청순함',
        },
        swatches: ['#CBBBA8', '#B3A7AC', '#F2ECE6'],
        weights: { temperature: 0, value: 20, chroma: -16, contrast: -20 },
      },
      {
        label: {
          en: 'Warm amber brown, copper shimmer, and soft brown liner',
          es: 'Marrón ámbar cálido, cobre y delineado marrón',
          pt: 'Marrom âmbar quente, cobre e delineado marrom',
          ko: '따뜻한 앰버 브라운 음영 & 브라운 아이라이너',
        },
        detail: {
          en: 'Golden-brown definition illuminates eyes with sunlit warmth',
          es: 'La definición marrón dorada aporta calidez luminosa',
          pt: 'A definição marrom dourada ilumina com calor suave',
          ko: '블랙 대신 따뜻한 브라운·골드 펄 아이라인이 눈매를 환하게 밝혀줌',
        },
        swatches: ['#9A613A', '#C88D55', '#5C3A23'],
        weights: { temperature: 20, value: 6, chroma: 14, contrast: 4 },
      },
      {
        label: {
          en: 'Cool smoky grey, muted plum, and charcoal shadow',
          es: 'Gris ahumado frío, ciruela suave y sombra carbón',
          pt: 'Cinza esfumado frio, ameixa suave e sombra grafite',
          ko: '쿨 스모키 그레이 · 뮤트 플럼 음영',
        },
        detail: {
          en: 'Smudged cool charcoal adds depth without warm orange cast',
          es: 'El carbón frío difuminado da profundidad sin tonos naranja',
          pt: 'O grafite frio esfumado aprofunda o olhar sem calor laranja',
          ko: '노란기 없는 그레이시 브라운·플럼 음영으로 은은한 분위기 연출',
        },
        swatches: ['#5A5764', '#7C6574', '#393B44'],
        weights: { temperature: -18, value: -8, chroma: -12, contrast: 8 },
      },
      {
        label: {
          en: 'Crisp jet black wing with minimal shadow or bold pop',
          es: 'Delineado negro nítido con párpado limpio o toque vibrante',
          pt: 'Delineado preto nítido com pálpebra limpa ou ponto vibrante',
          ko: '깔끔한 눈두덩이 위 또렷한 블랙 아이라인 원포인트',
        },
        detail: {
          en: 'Thick smoky shadow blurs you; sharp black line looks effortless',
          es: 'El exceso de sombra difusa apaga; la línea negra nítida brilla',
          pt: 'Excesso de sombra esfumada pesa; o traço preto nítido brilha',
          ko: '지저분한 음영보다 깨끗한 눈매에 선명한 블랙 라인이 가장 세련됨',
        },
        swatches: ['#101114', '#F3F4F6', '#D81B60'],
        weights: { temperature: -14, value: -14, chroma: 24, contrast: 25 },
      },
    ],
  },
];
