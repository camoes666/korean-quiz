const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const QUIZZES_DIR = path.join(__dirname, '..', 'src', 'data', 'quizzes');
const OUTPUT_DIR = path.join(__dirname, '..', 'public', 'images', 'og');
const HOBI_PATH = path.join(__dirname, '..', 'public', 'images', 'hobi01.png');

if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

// Color schemes per slug
const THEMES = {
  'blackpink-blink-trivia': {
    bgStart: '#14030d',
    bgMid: '#380922',
    bgEnd: '#db2777',
    accent: '#f43f5e',
    pillBg: '#f43f5e',
    pillText: '#ffffff',
    tag: 'K-POP · BLACKPINK 🖤💖',
  },
  'stray-kids-stay-trivia': {
    bgStart: '#0f0728',
    bgMid: '#2e1065',
    bgEnd: '#be123c',
    accent: '#fb7185',
    pillBg: '#e11d48',
    pillText: '#ffffff',
    tag: 'K-POP · STRAY KIDS 🐺',
  },
  'bts-army-trivia': {
    bgStart: '#0b0217',
    bgMid: '#2e1065',
    bgEnd: '#7c3aed',
    accent: '#c084fc',
    pillBg: '#9333ea',
    pillText: '#ffffff',
    tag: 'K-POP · BTS ARMY 💜',
  },
  'korean-spicy-food': {
    bgStart: '#1a0404',
    bgMid: '#7c2d12',
    bgEnd: '#ea580c',
    accent: '#fb923c',
    pillBg: '#dc2626',
    pillText: '#ffffff',
    tag: 'K-FOOD · SPICY CHALLENGE 🌶️',
  },
  'korean-culture-iq': {
    bgStart: '#020617',
    bgMid: '#1e1b4b',
    bgEnd: '#4338ca',
    accent: '#818cf8',
    pillBg: '#4f46e5',
    pillText: '#ffffff',
    tag: 'CULTURE · ETIQUETTE & IQ 🥢',
  },
  'kpop-fandom-trivia': {
    bgStart: '#09090b',
    bgMid: '#3b0764',
    bgEnd: '#a21caf',
    accent: '#e879f9',
    pillBg: '#c026d3',
    pillText: '#ffffff',
    tag: 'K-POP · ALL FANDOMS 🎤',
  },
  'kdrama-trope-trivia': {
    bgStart: '#022c22',
    bgMid: '#064e3b',
    bgEnd: '#0f766e',
    accent: '#2dd4bf',
    pillBg: '#0d9488',
    pillText: '#ffffff',
    tag: 'K-DRAMA · TROPES & SQUID GAME 🎬',
  },
  'which-stray-kids-member-are-you': {
    bgStart: '#110726',
    bgMid: '#3b0764',
    bgEnd: '#be123c',
    accent: '#fb7185',
    pillBg: '#e11d48',
    pillText: '#ffffff',
    tag: 'PERSONALITY TEST · STRAY KIDS 🔮🐺',
  },
  'which-bts-member-are-you': {
    bgStart: '#0b0217',
    bgMid: '#2e1065',
    bgEnd: '#7c3aed',
    accent: '#c084fc',
    pillBg: '#9333ea',
    pillText: '#ffffff',
    tag: 'PERSONALITY TEST · BTS ARMY 🔮💜',
  },
  'which-bts-member-is-your-soulmate': {
    bgStart: '#1a0420',
    bgMid: '#4a044e',
    bgEnd: '#be185d',
    accent: '#f9a8d4',
    pillBg: '#db2777',
    pillText: '#ffffff',
    tag: 'SOULMATE TEST · BTS',
  },
  'which-blackpink-member-are-you': {
    bgStart: '#14030d',
    bgMid: '#380922',
    bgEnd: '#db2777',
    accent: '#f43f5e',
    pillBg: '#f43f5e',
    pillText: '#ffffff',
    tag: 'PERSONALITY TEST · BLACKPINK 🔮💖',
  },
  'which-twice-member-are-you': {
    bgStart: '#1f0518',
    bgMid: '#701a75',
    bgEnd: '#f43f5e',
    accent: '#f9a8d4',
    pillBg: '#ec4899',
    pillText: '#ffffff',
    tag: 'PERSONALITY TEST · TWICE ONCE 🍭💖',
  },
  'which-enhypen-member-are-you': {
    bgStart: '#090514',
    bgMid: '#3b0764',
    bgEnd: '#9f1239',
    accent: '#fb7185',
    pillBg: '#e11d48',
    pillText: '#ffffff',
    tag: 'PERSONALITY TEST · ENHYPEN 🧛🔥',
  },
  'which-aespa-member-are-you': {
    bgStart: '#040d21',
    bgMid: '#1e1b4b',
    bgEnd: '#0891b2',
    accent: '#67e8f9',
    pillBg: '#06b6d4',
    pillText: '#ffffff',
    tag: 'PERSONALITY TEST · aespa MY 💙✨',
  },
  'which-le-sserafim-member-are-you': {
    bgStart: '#09090b',
    bgMid: '#1e1b4b',
    bgEnd: '#e11d48',
    accent: '#fb7185',
    pillBg: '#f43f5e',
    pillText: '#ffffff',
    tag: 'PERSONALITY TEST · LE SSERAFIM 🔥👑',
  },
  'which-korean-food-are-you': {
    bgStart: '#1c0704',
    bgMid: '#7c2d12',
    bgEnd: '#ea580c',
    accent: '#fb923c',
    pillBg: '#ea580c',
    pillText: '#ffffff',
    tag: 'PERSONALITY TEST · K-FOOD 🔮🍜',
  },
  'which-doctor-x-character-are-you': {
    bgStart: '#09090b',
    bgMid: '#18181b',
    bgEnd: '#881337',
    accent: '#f43f5e',
    pillBg: '#e11d48',
    pillText: '#ffffff',
    tag: 'K-DRAMA · DOCTOR X TEST 🩺',
  },
  'doctor-x-white-mafia-trivia': {
    bgStart: '#09090b',
    bgMid: '#4c0519',
    bgEnd: '#18181b',
    accent: '#fb7185',
    pillBg: '#be123c',
    pillText: '#ffffff',
    tag: 'K-DRAMA · DOCTOR X TRIVIA 🩺',
  },
};

const files = fs.readdirSync(QUIZZES_DIR).filter((f) => f.endsWith('.json'));

async function generateAll() {
  for (const file of files) {
    const quiz = JSON.parse(fs.readFileSync(path.join(QUIZZES_DIR, file), 'utf-8'));
    const theme = THEMES[quiz.slug] || {
      bgStart: '#0f172a',
      bgMid: '#1e293b',
      bgEnd: '#4f46e5',
      accent: '#818cf8',
      pillBg: '#6366f1',
      pillText: '#ffffff',
      tag: 'K-PULSE TRIVIA ✨',
    };

    const tagEscaped = (theme.tag || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const questionCount = quiz.personalityQuestions?.length || quiz.questions?.length || 10;
    const titleEscaped = (quiz.title || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const descEscaped = (quiz.subtitle || quiz.description || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

    // Wrap title if long
    let titleLine1 = titleEscaped;
    let titleLine2 = '';
    if (titleEscaped.length > 32) {
      const words = titleEscaped.split(' ');
      let mid = Math.ceil(words.length / 2);
      titleLine1 = words.slice(0, mid).join(' ');
      titleLine2 = words.slice(mid).join(' ');
    }

    const svg = `
    <svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${theme.bgStart}"/>
          <stop offset="50%" stop-color="${theme.bgMid}"/>
          <stop offset="100%" stop-color="${theme.bgEnd}"/>
        </linearGradient>
        <radialGradient id="glow" cx="80%" cy="30%" r="50%">
          <stop offset="0%" stop-color="${theme.accent}" stop-opacity="0.35"/>
          <stop offset="100%" stop-color="${theme.accent}" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="bottomGlow" cx="20%" cy="80%" r="40%">
          <stop offset="0%" stop-color="${theme.accent}" stop-opacity="0.25"/>
          <stop offset="100%" stop-color="${theme.accent}" stop-opacity="0"/>
        </radialGradient>
      </defs>

      <!-- Background with Rich Glows -->
      <rect width="1200" height="630" fill="url(#bgGrad)"/>
      <rect width="1200" height="630" fill="url(#glow)"/>
      <rect width="1200" height="630" fill="url(#bottomGlow)"/>

      <!-- Border Stroke -->
      <rect x="16" y="16" width="1168" height="598" rx="28" fill="none" stroke="rgba(255, 255, 255, 0.15)" stroke-width="2"/>

      <!-- Category Pill -->
      <g transform="translate(80, 80)">
        <rect width="320" height="46" rx="23" fill="${theme.pillBg}"/>
        <text x="24" y="29" fill="${theme.pillText}" font-family="Arial, Helvetica, sans-serif" font-size="19" font-weight="900" letter-spacing="1">
          ${tagEscaped}
        </text>
      </g>

      <!-- Question Count & Difficulty Badges -->
      <g transform="translate(420, 80)">
        <rect width="170" height="46" rx="23" fill="rgba(255, 255, 255, 0.12)" stroke="rgba(255, 255, 255, 0.25)" stroke-width="1.5"/>
        <text x="85" y="29" fill="#ffffff" font-family="Arial, Helvetica, sans-serif" font-size="18" font-weight="bold" text-anchor="middle">
          ⚡ ${questionCount} Questions
        </text>
      </g>

      <!-- Big Main Title -->
      <text x="80" y="220" fill="#ffffff" font-family="Arial, Helvetica, sans-serif" font-size="52" font-weight="900" letter-spacing="-0.5">
        ${titleLine1}
      </text>
      ${titleLine2 ? `
      <text x="80" y="285" fill="#ffffff" font-family="Arial, Helvetica, sans-serif" font-size="52" font-weight="900" letter-spacing="-0.5">
        ${titleLine2}
      </text>` : ''}

      <!-- Subtitle Description -->
      <text x="80" y="${titleLine2 ? 360 : 310}" fill="rgba(255, 255, 255, 0.85)" font-family="Arial, Helvetica, sans-serif" font-size="24" font-weight="500">
        ${descEscaped.slice(0, 75)}${descEscaped.length > 75 ? '...' : ''}
      </text>

      <!-- Bottom Card: Branding & CTA -->
      <g transform="translate(80, 480)">
        <rect width="260" height="60" rx="30" fill="#ffffff"/>
        <text x="130" y="38" fill="#0f172a" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="900" text-anchor="middle">
          Play Free Now →
        </text>
      </g>

      <text x="370" y="520" fill="rgba(255, 255, 255, 0.9)" font-family="Arial, Helvetica, sans-serif" font-size="24" font-weight="bold">
        kpulsequiz.com
      </text>
    </svg>
    `;

    const outputPath = path.join(OUTPUT_DIR, `${quiz.slug}.png`);

    let mascotFile = HOBI_PATH; if (quiz.slug.includes('food')) mascotFile = path.join(__dirname, '..', 'public', 'images', 'mascot', 'bomi-food.png'); else if (quiz.slug.includes('drama')) mascotFile = path.join(__dirname, '..', 'public', 'images', 'mascot', 'hobi-kdrama.png');
    if (
      quiz.slug === 'blackpink-blink-trivia' ||
      quiz.slug === 'which-blackpink-member-are-you' ||
      quiz.slug === 'which-twice-member-are-you'
    ) {
      const bpMascot = path.join(__dirname, '..', 'public', 'images', 'mascot', 'bomi-blackpink.png');
      if (fs.existsSync(bpMascot)) mascotFile = bpMascot;
    } else if (quiz.slug === 'which-aespa-member-are-you') {
      const aespaMascot = path.join(__dirname, '..', 'public', 'images', 'mascot', 'bomi-aespa.png');
      if (fs.existsSync(aespaMascot)) mascotFile = aespaMascot;
    } else if (quiz.slug === 'which-le-sserafim-member-are-you') {
      const lsfMascot = path.join(__dirname, '..', 'public', 'images', 'mascot', 'bomi-lesserafim.png');
      if (fs.existsSync(lsfMascot)) mascotFile = lsfMascot;
    } else if (quiz.slug === 'bts-army-trivia' || quiz.slug === 'which-bts-member-are-you' || quiz.slug === 'which-bts-member-is-your-soulmate') {
      const btsMascot = path.join(__dirname, '..', 'public', 'images', 'mascot', 'hobi-bts.png');
      if (fs.existsSync(btsMascot)) mascotFile = btsMascot;
    } else if (
      quiz.slug === 'stray-kids-stay-trivia' ||
      quiz.slug === 'which-stray-kids-member-are-you' ||
      quiz.slug === 'which-enhypen-member-are-you'
    ) {
      const skzMascot = path.join(__dirname, '..', 'public', 'images', 'mascot', 'hobi-skz.png');
      if (fs.existsSync(skzMascot)) mascotFile = skzMascot;
    } else if (quiz.slug.includes('doctor-x')) {
      const drxMascot = path.join(__dirname, '..', 'public', 'images', 'mascot', 'doctor-x-main.png');
      if (fs.existsSync(drxMascot)) mascotFile = drxMascot;
    }

    // If mascot exists, resize and composite onto right side of image
    if (fs.existsSync(mascotFile)) {
      const mascotBuffer = await sharp(mascotFile)
        .resize(360, 360, { fit: 'inside' })
        .toBuffer();

      await sharp(Buffer.from(svg))
        .composite([
          {
            input: mascotBuffer,
            top: 135,
            left: 780,
          },
        ])
        .png({ quality: 90 })
        .toFile(outputPath);
    } else {
      await sharp(Buffer.from(svg))
        .png({ quality: 90 })
        .toFile(outputPath);
    }

    console.log(`Generated OG Image for ${quiz.slug} -> ${outputPath}`);
  }

  // Generate dedicated editorial OG banner for K-Saju Korean Name Studio (/korean-name)
  const koreanNameOutputPath = path.join(OUTPUT_DIR, 'korean-name.png');
  const koreanNameSvg = `
    <svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
      <rect width="1200" height="630" fill="#F6F1E7"/>
      <rect x="20" y="20" width="1160" height="590" rx="28" fill="none" stroke="#D5CCC0" stroke-width="3"/>
      <rect x="34" y="34" width="1132" height="562" rx="22" fill="none" stroke="rgba(20, 21, 26, 0.08)" stroke-width="1.5"/>

      <!-- Eyebrow pill -->
      <g transform="translate(76, 72)">
        <rect width="340" height="44" rx="10" fill="#FFFFFF" stroke="#E5DED3" stroke-width="2"/>
        <rect x="20" y="16" width="12" height="12" rx="2" fill="#C8322B"/>
        <text x="44" y="28" fill="#14151A" font-family="Arial, Helvetica, sans-serif" font-size="18" font-weight="700">
          K-SAJU NAME STUDIO
        </text>
      </g>

      <!-- Main Title -->
      <text x="76" y="188" fill="#14151A" font-family="Arial, Helvetica, sans-serif" font-size="50" font-weight="900" letter-spacing="-0.5">
        What Is Your Korean Name?
      </text>
      <text x="76" y="244" fill="#57534E" font-family="Arial, Helvetica, sans-serif" font-size="24" font-weight="600">
        Five Elements Hanja Meaning · Audio · 9:16 Seal ID Card
      </text>

      <!-- Sample Specimen Card -->
      <g transform="translate(76, 286)">
        <rect width="630" height="180" rx="22" fill="#FFFFFF" stroke="#E5DED3" stroke-width="2"/>
        <text x="36" y="64" fill="#14151A" font-family="Arial, Helvetica, sans-serif" font-size="56" font-weight="900">
          한윤서
        </text>
        <text x="36" y="116" fill="#14151A" font-family="Arial, Helvetica, sans-serif" font-size="28" font-weight="700">
          Han Yun-seo · /hahn yoon-suh/
        </text>
        <text x="36" y="150" fill="#57534E" font-family="Arial, Helvetica, sans-serif" font-size="19" font-weight="600">
          Balanced by K-Saju Water &amp; Wood Elements
        </text>

        <!-- Vermilion 2x2 Seal Mark -->
        <g transform="translate(490, 34)">
          <rect width="108" height="108" rx="12" fill="#C8322B"/>
          <rect x="8" y="8" width="92" height="92" rx="8" fill="none" stroke="rgba(255,249,242,0.88)" stroke-width="3"/>
          <text x="74" y="42" fill="#FFF9F2" font-family="Arial, Helvetica, sans-serif" font-size="28" font-weight="900" text-anchor="middle">韓</text>
          <text x="74" y="82" fill="#FFF9F2" font-family="Arial, Helvetica, sans-serif" font-size="28" font-weight="900" text-anchor="middle">潤</text>
          <text x="34" y="42" fill="#FFF9F2" font-family="Arial, Helvetica, sans-serif" font-size="28" font-weight="900" text-anchor="middle">瑞</text>
          <text x="34" y="82" fill="#FFF9F2" font-family="Arial, Helvetica, sans-serif" font-size="28" font-weight="900" text-anchor="middle">印</text>
        </g>
      </g>

      <!-- Bottom CTA -->
      <g transform="translate(76, 502)">
        <rect width="276" height="56" rx="14" fill="#14151A"/>
        <text x="138" y="35" fill="#FFFFFF" font-family="Arial, Helvetica, sans-serif" font-size="20" font-weight="800" text-anchor="middle">
          Issue Name Free →
        </text>
      </g>
      <text x="382" y="537" fill="#C8322B" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="700">
        kpulsequiz.com/korean-name
      </text>
    </svg>
  `;

  if (fs.existsSync(HOBI_PATH)) {
    const hobiBuffer = await sharp(HOBI_PATH)
      .resize(350, 350, { fit: 'inside' })
      .toBuffer();

    await sharp(Buffer.from(koreanNameSvg))
      .composite([
        {
          input: hobiBuffer,
          top: 145,
          left: 785,
        },
      ])
      .png({ quality: 90 })
      .toFile(koreanNameOutputPath);
  } else {
    await sharp(Buffer.from(koreanNameSvg))
      .png({ quality: 90 })
      .toFile(koreanNameOutputPath);
  }
  console.log(`Generated OG Image for korean-name -> ${koreanNameOutputPath}`);

  // Generate dedicated editorial OG banner for Korean Personal Color Studio (/personal-color)
  const personalColorOutputPath = path.join(OUTPUT_DIR, 'personal-color.png');
  const ogSeasons = [
    { label: 'Spring Warm Light', kr: '봄 웜 라이트', chips: ['#F9B8A3', '#FCE29B', '#F59782', '#A5D8C1', '#94C9E4'] },
    { label: 'Summer Cool Mute', kr: '여름 쿨 뮤트', chips: ['#C6909F', '#9E85A3', '#8FA4B8', '#9DB8B0', '#86586C'] },
    { label: 'Autumn Warm Deep', kr: '가을 웜 딥', chips: ['#6F2426', '#284534', '#382218', '#9E4224', '#B47F34'] },
    { label: 'Winter Cool Bright', kr: '겨울 쿨 브라이트', chips: ['#D81B60', '#1E54D8', '#009E8E', '#E61E4D', '#14151A'] },
  ];

  const swatchRowsSvg = ogSeasons
    .map((row, rIdx) => {
      const y = 78 + rIdx * 96;
      const chipsSvg = row.chips
        .map(
          (hex, cIdx) =>
            `<rect x="${18 + cIdx * 76}" y="${y + 34}" width="66" height="40" rx="8" fill="${hex}" stroke="rgba(20,21,26,0.12)" stroke-width="1.5"/>`
        )
        .join('');
      return `
        <text x="20" y="${y + 20}" fill="#14151A" font-family="Arial, Helvetica, sans-serif" font-size="16" font-weight="800">${row.label}</text>
        <text x="398" y="${y + 20}" fill="#78716C" font-family="Malgun Gothic, Arial, sans-serif" font-size="14" font-weight="700" text-anchor="end">${row.kr}</text>
        ${chipsSvg}
      `;
    })
    .join('');

  const personalColorSvg = `
    <svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
      <rect width="1200" height="630" fill="#F7F5F1"/>
      <rect x="20" y="20" width="1160" height="590" rx="28" fill="none" stroke="#DDD7CC" stroke-width="3"/>
      <rect x="34" y="34" width="1132" height="562" rx="22" fill="none" stroke="rgba(20, 21, 26, 0.08)" stroke-width="1.5"/>

      <!-- Eyebrow -->
      <g transform="translate(72, 72)">
        <rect width="412" height="44" rx="10" fill="#FFFFFF" stroke="#E5DED3" stroke-width="2"/>
        <circle cx="24" cy="22" r="6" fill="#F29479"/>
        <circle cx="42" cy="22" r="6" fill="#9EB7E5"/>
        <circle cx="60" cy="22" r="6" fill="#B8532E"/>
        <circle cx="78" cy="22" r="6" fill="#254AA5"/>
        <text x="98" y="28" fill="#14151A" font-family="Arial, Helvetica, sans-serif" font-size="16" font-weight="800">
          SEOUL 12-SEASON COLOR STUDIO
        </text>
      </g>

      <!-- Main Title -->
      <text x="72" y="194" fill="#14151A" font-family="Arial, Helvetica, sans-serif" font-size="45" font-weight="900" letter-spacing="-0.5">
        Korean Personal Color
      </text>
      <text x="72" y="250" fill="#14151A" font-family="Arial, Helvetica, sans-serif" font-size="45" font-weight="900" letter-spacing="-0.5">
        Analysis &amp; Swatch Card
      </text>
      <text x="72" y="312" fill="#57534E" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="600">
        12-Season Palette · K-Beauty Makeup · 9:16 Swatch Card
      </text>

      <!-- Feature Chips -->
      <g transform="translate(72, 354)">
        <rect width="196" height="44" rx="10" fill="#FFFFFF" stroke="#DDD7CC" stroke-width="1.5"/>
        <text x="98" y="28" fill="#14151A" font-family="Arial, Helvetica, sans-serif" font-size="16" font-weight="700" text-anchor="middle">10 Visual Steps</text>
        <rect x="210" width="204" height="44" rx="10" fill="#FFFFFF" stroke="#DDD7CC" stroke-width="1.5"/>
        <text x="312" y="28" fill="#14151A" font-family="Arial, Helvetica, sans-serif" font-size="16" font-weight="700" text-anchor="middle">8 Best HEX Codes</text>
        <rect x="428" width="184" height="44" rx="10" fill="#FFFFFF" stroke="#DDD7CC" stroke-width="1.5"/>
        <text x="520" y="28" fill="#14151A" font-family="Arial, Helvetica, sans-serif" font-size="16" font-weight="700" text-anchor="middle">Virtual Drape</text>
      </g>

      <!-- Bottom CTA -->
      <g transform="translate(72, 488)">
        <rect width="268" height="58" rx="14" fill="#14151A"/>
        <text x="134" y="36" fill="#FFFFFF" font-family="Arial, Helvetica, sans-serif" font-size="20" font-weight="800" text-anchor="middle">
          Start 60s Test →
        </text>
      </g>
      <text x="368" y="524" fill="#57534E" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="700">
        kpulsequiz.com/personal-color
      </text>

      <!-- Right Specimen Card -->
      <g transform="translate(718, 72)">
        <rect width="416" height="482" rx="24" fill="#FFFFFF" stroke="#DDD7CC" stroke-width="2"/>
        <text x="20" y="38" fill="#78716C" font-family="monospace" font-size="15" font-weight="700">K-PULSE · 4-SEASON SPECIMEN</text>
        <line x1="20" y1="54" x2="396" y2="54" stroke="#EBE6DD" stroke-width="1.5"/>
        ${swatchRowsSvg}
      </g>
    </svg>
  `;

  await sharp(Buffer.from(personalColorSvg))
    .png({ quality: 90 })
    .toFile(personalColorOutputPath);
  console.log(`Generated OG Image for personal-color -> ${personalColorOutputPath}`);
}

generateAll().catch(console.error);
