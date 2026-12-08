/**
 * Jyotish Vidya Peeth — Cohesive Vedic & Applied Numerology + Lal Kitab Module
 * 1. Birth Numerology (Mulank, Bhagyank, Personal Year & Month, Graha Mapping)
 * 2. Lo Shu Grid (3x3 Magic Square [4-9-2 / 3-5-7 / 8-1-6], Planes, Repeating/Missing)
 * 3. Name Numerology (Chaldean 1-8 & Pythagorean 1-9 + Variant Comparison)
 * 4. Lal Kitab (House-Centric Placements, Karmic Debts / Rin & Everyday Upay)
 */
(function (global) {
  'use strict';

  const Lore = global.JyotishLore;

  const NUM_PLANET_MAP = {
    1: { planet: 'Sun', sanskrit: 'Surya', element: 'Fire', friends: [1, 2, 3, 9], neutrals: [5], enemies: [4, 6, 7, 8],
      traits: 'Independent, natural leader, creative, dignified, strong sense of purpose.',
      strengths: 'Initiative, self-confidence, original vision, integrity.',
      yearFocus: 'Step into visible leadership, initiate new projects, and back your convictions.' },
    2: { planet: 'Moon', sanskrit: 'Chandra', element: 'Water', friends: [1, 2, 5], neutrals: [3, 6, 9], enemies: [4, 7, 8],
      traits: 'Empathic, intuitive, diplomatic, imaginative, sensitive to emotional environments.',
      strengths: 'Cooperation, emotional intelligence, artistic taste, nurturing calm.',
      yearFocus: 'Prioritize partnerships, patience, emotional peace, and creative collaboration.' },
    3: { planet: 'Jupiter', sanskrit: 'Guru', element: 'Ether / Fire', friends: [1, 2, 3, 9], neutrals: [4, 7, 8], enemies: [5, 6],
      traits: 'Optimistic, expressive, philosophical, generous, natural teacher and communicator.',
      strengths: 'Wisdom, storytelling, mentoring, ethical clarity, enthusiasm.',
      yearFocus: 'Expand your voice—teach, write, learn new skills, and share joyful creativity.' },
    4: { planet: 'Rahu', sanskrit: 'Rahu', element: 'Air', friends: [5, 6, 8], neutrals: [3, 7], enemies: [1, 2, 4, 9],
      traits: 'Practical builder, unconventional thinker, methodical, detail-oriented, resilient.',
      strengths: 'Systems design, discipline, endurance, breaking outdated molds.',
      yearFocus: 'Build solid foundations, organize finances/routines, and commit to steady effort.' },
    5: { planet: 'Mercury', sanskrit: 'Budha', element: 'Earth', friends: [1, 5, 6], neutrals: [3, 7, 8, 9], enemies: [2, 4],
      traits: 'Quick-witted, versatile, communicative, curious, commercially agile.',
      strengths: 'Adaptability, networking, commerce, travel, clever problem-solving.',
      yearFocus: 'Embrace smart change, travel or upskill, negotiate, and stay mentally flexible.' },
    6: { planet: 'Venus', sanskrit: 'Shukra', element: 'Water', friends: [4, 5, 6, 8], neutrals: [7, 9], enemies: [1, 2, 3],
      traits: 'Harmonious, artistic, responsible, affectionate, drawn to beauty and family warmth.',
      strengths: 'Hospitality, aesthetics, diplomacy, loyalty, steady prosperity.',
      yearFocus: 'Invest in home, relationships, creative refinement, and balanced responsibility.' },
    7: { planet: 'Ketu', sanskrit: 'Ketu', element: 'Fire / Ether', friends: [2, 6, 8], neutrals: [1, 3, 5, 9], enemies: [4, 7],
      traits: 'Introspective, analytical, spiritual, research-minded, values authenticity over noise.',
      strengths: 'Deep inquiry, intuition, technical/scholarly mastery, inner serenity.',
      yearFocus: 'Reflect, research deeply, refine expertise, and protect quiet contemplative time.' },
    8: { planet: 'Saturn', sanskrit: 'Shani', element: 'Air', friends: [4, 5, 6], neutrals: [3, 7], enemies: [1, 2, 8, 9],
      traits: 'Ambitious, enduring, justice-minded, strategic, builds lasting material legacy.',
      strengths: 'Executive discipline, realism, resilience under pressure, long-term fairness.',
      yearFocus: 'Claim financial & career stewardship, honor commitments, and scale steadily.' },
    9: { planet: 'Mars', sanskrit: 'Mangala', element: 'Fire', friends: [1, 2, 3, 9], neutrals: [5, 6, 7], enemies: [4, 8],
      traits: 'Courageous, compassionate humanitarian, decisive, energetic, protective.',
      strengths: 'Fearless action, generosity, finishing cycles cleanly, athletic drive.',
      yearFocus: 'Complete open chapters, release what no longer fits, and act with generous courage.' }
  };

  function reduceToDigit(num, keepMaster) {
    let n = Math.abs(Math.floor(num));
    if (n === 0) return { root: 0, master: null, rawSum: 0 };
    const rawSum = n;
    let master = null;
    while (n > 9) {
      if (keepMaster && (n === 11 || n === 22 || n === 33) && !master) {
        master = n;
      }
      n = String(n).split('').reduce((a, d) => a + Number(d), 0);
    }
    return { root: n, master, rawSum };
  }

  function sumDigitsOfString(str) {
    return String(str).replace(/[^0-9]/g, '').split('').reduce((a, d) => a + Number(d), 0);
  }

  function getNumberRelation(n1, n2) {
    if (!n1 || !n2) return 'Neutral';
    if (n1 === n2) return 'Harmonious';
    const info = NUM_PLANET_MAP[n1];
    if (info.friends.includes(n2)) return 'Harmonious';
    if (info.enemies.includes(n2)) return 'Friction';
    return 'Neutral';
  }

  /**
   * 1. Birth Numerology (Mulank, Bhagyank, Personal Year & Month)
   */
  function calculateBirthNumerology(year, month, day, kundali) {
    const dayInfo = reduceToDigit(day, true);
    const mulank = dayInfo.root;
    const mulankMaster = (day === 11 || day === 22) ? day : dayInfo.master;

    const fullDigitsSum = sumDigitsOfString(`${year}${String(month).padStart(2, '0')}${String(day).padStart(2, '0')}`);
    const bhagyankInfo = reduceToDigit(fullDigitsSum, true);
    const bhagyank = bhagyankInfo.root;
    const bhagyankMaster = bhagyankInfo.master;

    const now = new Date();
    const curYear = now.getFullYear();
    const curMonth = now.getMonth() + 1;
    const pySum = sumDigitsOfString(`${curYear}${String(month).padStart(2, '0')}${String(day).padStart(2, '0')}`);
    const personalYear = reduceToDigit(pySum, false).root;
    const personalMonth = reduceToDigit(personalYear + curMonth, false).root;

    const mulankInfo = NUM_PLANET_MAP[mulank];
    const bhagyankInfoMap = NUM_PLANET_MAP[bhagyank];
    const pyInfo = NUM_PLANET_MAP[personalYear];

    // Lagna / Rashi planetary harmony
    let lagnaCompat = '';
    if (kundali) {
      const lagnaLord = kundali.lagna.lordId;
      const moonLord = kundali.planets.Moon.rashi.ruler;
      const mRel = Lore.PLANETS[mulankInfo.planet].friends.includes(lagnaLord)
        ? 'Friendly alignment'
        : (Lore.PLANETS[mulankInfo.planet].enemies.includes(lagnaLord) ? 'Dynamic tension (requires conscious balance)' : 'Neutral working rapport');
      const bRel = Lore.PLANETS[bhagyankInfoMap.planet].friends.includes(moonLord)
        ? 'Supportive resonance'
        : (Lore.PLANETS[bhagyankInfoMap.planet].enemies.includes(moonLord) ? 'Contrasting rhythm' : 'Balanced interplay');
      lagnaCompat = `Mulank (${mulank} · ${mulankInfo.planet}) has ${mRel} with your ${kundali.lagna.rashi.id} Lagna lord ${lagnaLord}; Bhagyank (${bhagyank} · ${bhagyankInfoMap.planet}) shows ${bRel} with your ${kundali.planets.Moon.rashi.id} Moon lord ${moonLord}.`;
    }

    return {
      mulank,
      mulankMaster,
      mulankInfo,
      bhagyank,
      bhagyankMaster,
      bhagyankInfo: bhagyankInfoMap,
      personalYear,
      personalMonth,
      currentYear: curYear,
      currentMonth: curMonth,
      pyInfo,
      mulankBhagyankRelation: getNumberRelation(mulank, bhagyank),
      lagnaCompat
    };
  }

  /**
   * 2. Lo Shu Grid (3x3 Magic Square)
   */
  const LOSHU_LAYOUT = [
    [4, 9, 2],
    [3, 5, 7],
    [8, 1, 6]
  ];

  const LOSHU_DIGIT_MEANINGS = {
    1: { name: 'Career, Communication & Self-Expression', missing: 'Practice speaking your ideas clearly and tracking one career goal at a time.', repeat: 'Strong drive and eloquence; guard against over-assertiveness or restlessness.' },
    2: { name: 'Intuition, Sensitivity & Relationships', missing: 'Build mindful listening habits and daily calm to tune into emotional cues.', repeat: 'Deep empathy and psychic sensitivity; set gentle emotional boundaries.' },
    3: { name: 'Wisdom, Creativity & Growth', missing: 'Schedule creative study, journaling, or mentoring to keep curiosity active.', repeat: 'Vibrant imagination and expressive flair; channel scattered ideas into one craft.' },
    4: { name: 'Order, Wealth Discipline & Practical Systems', missing: 'Use checklists, calendars, and automated savings to build practical structure.', repeat: 'Sharp organizational tenacity; avoid rigid perfectionism or worry.' },
    5: { name: 'Emotional Center, Balance & Adaptability', missing: 'Anchor your week with grounding habits—walking, breathwork, and honest dialogue.', repeat: 'Magnetic versatility and adaptability; keep commitments steady amid change.' },
    6: { name: 'Home, Family Harmony & Support', missing: 'Nurture family bonds intentionally and create a warm, peaceful living corner.', repeat: 'Deep devotion to loved ones; balance caretaking with personal rest.' },
    7: { name: 'Spiritual Insight, Research & Reflection', missing: 'Carve out quiet reflection, reading, or nature walks away from screens.', repeat: 'Profound inner wisdom and investigative depth; share trust openly with allies.' },
    8: { name: 'Practical Wisdom, Finance & Karma', missing: 'Practice patient long-term planning and financial literacy step by step.', repeat: 'High resilience and executive endurance; balance work with joyful play.' },
    9: { name: 'Ambition, Idealism & Humanitarian Energy', missing: 'Set inspiring stretch goals and volunteer or help a meaningful community cause.', repeat: 'Passionate idealism and courage; pace fiery energy to avoid burnout.' }
  };

  const LOSHU_PLANES = [
    { name: 'Mental Plane (Top Row)', digits: [4, 9, 2], desc: 'Analytical memory, planning, and intellectual clarity.' },
    { name: 'Emotional / Soul Plane (Middle Row)', digits: [3, 5, 7], desc: 'Heart wisdom, intuition, spirituality, and emotional balance.' },
    { name: 'Practical / Material Plane (Bottom Row)', digits: [8, 1, 6], desc: 'Real-world execution, career stability, and home wealth.' },
    { name: 'Thought Plane (Left Column)', digits: [4, 3, 8], desc: 'Conceptualizing ideas and translating vision into structure.' },
    { name: 'Will Plane (Center Column)', digits: [9, 5, 1], desc: 'Determination, persistence, and inner drive to succeed.' },
    { name: 'Action Plane (Right Column)', digits: [2, 7, 6], desc: 'Putting plans into motion through people, timing, and care.' }
  ];

  function calculateLoShuGrid(year, month, day, mulank, bhagyank, includeDrivers) {
    const rawStr = `${year}${String(month).padStart(2, '0')}${String(day).padStart(2, '0')}`;
    const digits = rawStr.split('').map(Number).filter((d) => d >= 1 && d <= 9);
    if (includeDrivers) {
      if (mulank >= 1 && mulank <= 9) digits.push(mulank);
      if (bhagyank >= 1 && bhagyank <= 9) digits.push(bhagyank);
    }

    const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 };
    digits.forEach((d) => { counts[d] += 1; });

    const cells = LOSHU_LAYOUT.flat().map((digit) => ({
      digit,
      count: counts[digit],
      repeatedText: counts[digit] > 0 ? String(digit).repeat(counts[digit]) : '—',
      status: counts[digit] === 0 ? 'missing' : (counts[digit] === 1 ? 'present' : 'repeating'),
      meaning: LOSHU_DIGIT_MEANINGS[digit]
    }));

    const repeating = [];
    const missing = [];
    for (let d = 1; d <= 9; d++) {
      if (counts[d] === 0) missing.push({ digit: d, ...LOSHU_DIGIT_MEANINGS[d] });
      else if (counts[d] >= 2) repeating.push({ digit: d, count: counts[d], text: String(d).repeat(counts[d]), ...LOSHU_DIGIT_MEANINGS[d] });
    }

    const planes = LOSHU_PLANES.map((pl) => {
      const presentCount = pl.digits.filter((d) => counts[d] > 0).length;
      const status = presentCount === 3 ? 'Complete (Strong)' : (presentCount === 2 ? 'Partial (2/3)' : (presentCount === 1 ? 'Developing (1/3)' : 'Missing (0/3)'));
      return { ...pl, presentCount, status };
    });

    return {
      includeDrivers: Boolean(includeDrivers),
      counts,
      cells,
      repeating,
      missing,
      missingDigitsList: missing.map((m) => m.digit),
      planes
    };
  }

  /**
   * 3. Name Numerology (Chaldean 1-8 & Pythagorean 1-9)
   */
  const CHALDEAN_MAP = {
    A: 1, I: 1, J: 1, Q: 1, Y: 1,
    B: 2, K: 2, R: 2,
    C: 3, G: 3, L: 3, S: 3,
    D: 4, M: 4, T: 4,
    E: 5, H: 5, N: 5, X: 5,
    U: 6, V: 6, W: 6,
    O: 7, Z: 7,
    F: 8, P: 8
  };

  const PYTHAGOREAN_MAP = {
    A: 1, J: 1, S: 1,
    B: 2, K: 2, T: 2,
    C: 3, L: 3, U: 3,
    D: 4, M: 4, V: 4,
    E: 5, N: 5, W: 5,
    F: 6, O: 6, X: 6,
    G: 7, P: 7, Y: 7,
    H: 8, Q: 8, Z: 8,
    I: 9, R: 9
  };

  const CHALDEAN_FAVORABLE = new Set([1, 3, 5, 6, 10, 14, 15, 19, 21, 23, 24, 27, 32, 33, 37, 41, 42, 45, 46, 50, 51]);
  const CHALDEAN_CHALLENGING = new Set([12, 13, 16, 18, 22, 26, 28, 29, 31, 35, 38, 43, 44, 48]);

  function analyzeSingleName(nameStr, mulank, bhagyank) {
    const letters = String(nameStr || '').toUpperCase().replace(/[^A-Z]/g, '').split('');
    if (!letters.length) return null;

    let chaldeanCompound = 0;
    let pythTotal = 0;
    let soulTotal = 0;
    let persTotal = 0;
    const vowels = new Set(['A', 'E', 'I', 'O', 'U']);

    letters.forEach((ch) => {
      chaldeanCompound += CHALDEAN_MAP[ch] || 0;
      const pv = PYTHAGOREAN_MAP[ch] || 0;
      pythTotal += pv;
      if (vowels.has(ch)) soulTotal += pv;
      else persTotal += pv;
    });

    const chaldeanRoot = reduceToDigit(chaldeanCompound, false).root;
    const chaldeanTone = CHALDEAN_FAVORABLE.has(chaldeanCompound)
      ? 'Favorable Compound'
      : (CHALDEAN_CHALLENGING.has(chaldeanCompound) ? 'Dynamic / Tested Compound' : 'Balanced Compound');

    const pythExpr = reduceToDigit(pythTotal, true);
    const pythSoul = reduceToDigit(soulTotal || pythTotal, true);
    const pythPers = reduceToDigit(persTotal || pythTotal, true);

    const chVsMulank = getNumberRelation(chaldeanRoot, mulank);
    const chVsBhagyank = getNumberRelation(chaldeanRoot, bhagyank);
    const pyVsMulank = getNumberRelation(pythExpr.root, mulank);

    let overallMatch = 'Neutral';
    let matchNote = `Name vibration (${chaldeanRoot} Chaldean / ${pythExpr.root} Pythagorean) works steadily alongside your Mulank ${mulank} & Bhagyank ${bhagyank}.`;
    if ((chVsMulank === 'Harmonious' && chVsBhagyank !== 'Friction') || (chVsBhagyank === 'Harmonious' && pyVsMulank === 'Harmonious')) {
      overallMatch = 'Harmonious';
      matchNote = `Strong resonance! Chaldean root ${chaldeanRoot} (${NUM_PLANET_MAP[chaldeanRoot].planet}) harmonizes naturally with your birth numbers (${mulank} & ${bhagyank}), supporting recognition and smooth self-expression.`;
    } else if (chVsMulank === 'Friction' || chVsBhagyank === 'Friction') {
      overallMatch = 'Friction';
      matchNote = `Mild energetic contrast: Chaldean root ${chaldeanRoot} (${NUM_PLANET_MAP[chaldeanRoot].planet}) carries a different planetary rhythm than Mulank ${mulank} or Bhagyank ${bhagyank}—testing a subtle spelling or nickname variant can smooth public flow.`;
    }

    return {
      rawName: nameStr,
      letterCount: letters.length,
      chaldean: {
        compound: chaldeanCompound,
        root: chaldeanRoot,
        planet: NUM_PLANET_MAP[chaldeanRoot].planet,
        tone: chaldeanTone
      },
      pythagorean: {
        expression: pythExpr.root,
        expressionMaster: pythExpr.master,
        expressionRaw: pythTotal,
        soulUrge: pythSoul.root,
        soulMaster: pythSoul.master,
        personality: pythPers.root,
        personalityMaster: pythPers.master
      },
      overallMatch,
      matchNote,
      chVsMulank,
      chVsBhagyank
    };
  }

  function calculateNameNumerology(primaryName, variantName, mulank, bhagyank) {
    return {
      primary: analyzeSingleName(primaryName, mulank, bhagyank),
      variant: variantName && variantName.trim() ? analyzeSingleName(variantName.trim(), mulank, bhagyank) : null
    };
  }

  /**
   * 4. Lal Kitab Module (House-Centric Placements, Karmic Debts / Rin & Everyday Upay)
   */
  const LAL_KITAB_PAKKA_GHAR = {
    Sun: [1, 5],
    Moon: [4],
    Mars: [3, 8],
    Mercury: [7],
    Jupiter: [2, 5, 9, 12],
    Venus: [7],
    Saturn: [8, 10],
    Rahu: [12],
    Ketu: [6]
  };

  const LAL_KITAB_HOUSE_NOTES = {
    Sun: { good: [1, 4, 5, 8, 9, 11], note: 'Governs vitality, government, and paternal grace; strongest in 1st/5th/9th/11th.' },
    Moon: { good: [1, 2, 3, 4, 7, 9], note: 'Governs mind, mother, and liquid wealth; Pakka Ghar is 4th.' },
    Mars: { good: [1, 2, 3, 5, 6, 9, 10], note: 'Governs courage, brothers, and blood energy; 3rd/8th Pakka Ghar.' },
    Mercury: { good: [1, 2, 4, 5, 6, 7], note: 'Governs intellect, trade, sisters/daughters; Pakka Ghar 7th.' },
    Jupiter: { good: [1, 2, 4, 5, 8, 9, 12], note: 'Governs wisdom, ancestors, and gold/fortune; strongest in 2/5/9/12.' },
    Venus: { good: [1, 2, 3, 4, 7, 12], note: 'Governs spouse, luxury, and artistry; exalted in 12th, Pakka Ghar 7th.' },
    Saturn: { good: [2, 3, 7, 8, 10, 11, 12], note: 'Governs karma, buildings, and endurance; Pakka Ghar 8th & 10th.' },
    Rahu: { good: [3, 6, 11, 12], note: 'Governs sudden breakthroughs and foreign horizons; calmest in 3/6/12.' },
    Ketu: { good: [4, 6, 9, 12], note: 'Governs intuition, sons/spiritual insight, and detachment; Pakka Ghar 6th.' }
  };

  function analyzeLalKitab(kundali) {
    const p = kundali.planets;
    const h = (id) => p[id].d1House;

    const placements = Lore.PLANET_ORDER.map((pid) => {
      const ep = p[pid];
      const lkHouse = ep.d1House;
      const isPakka = LAL_KITAB_PAKKA_GHAR[pid].includes(lkHouse);
      const lkRule = LAL_KITAB_HOUSE_NOTES[pid];
      const isFavorableHouse = lkRule.good.includes(lkHouse);
      const status = isPakka ? 'Pakka Ghar (Anchored)' : (isFavorableHouse ? 'Supportive House' : 'Requires Conscious Upay');
      return {
        planet: pid,
        sanskrit: ep.info.sanskrit,
        house: lkHouse,
        parashariSign: ep.rashi.id,
        status,
        isPakka,
        isFavorableHouse,
        note: lkRule.note
      };
    });

    // Karmic Debts (Rin) Checks based on Lal Kitab principles
    const rinList = [
      {
        name: 'Pitri Rin (Ancestral / Wisdom Debt)',
        active: [2, 5, 9, 12].includes(h('Mercury')) || [2, 5, 9, 12].includes(h('Venus')) || [2, 5, 9, 12].includes(h('Rahu')) || h('Jupiter') === 6 || h('Jupiter') === 10,
        trigger: `Checked Jupiter (H${h('Jupiter')}) & ancestral houses 2/5/9/12 (Mercury H${h('Mercury')}, Venus H${h('Venus')}, Rahu H${h('Rahu')}).`,
        meaning: 'Indicates lessons around honoring family heritage, elders, teachers, and ethical commitments across generations.',
        remedy: 'Offer gratitude and simple charity (yellow lentils, turmeric, or books) with family participation; keep sacred spaces clean and respect elders.'
      },
      {
        name: 'Matri Rin (Maternal & Emotional Debt)',
        active: h('Ketu') === 4 || h('Saturn') === 4 || (h('Moon') === 4 && (h('Rahu') === 4 || h('Ketu') === 4)) || h('Moon') === 8,
        trigger: `Checked 4th House (Home/Mother) & Moon (H${h('Moon')}, Ketu H${h('Ketu')}, Saturn H${h('Saturn')}).`,
        meaning: 'Highlights sensitivity around maternal care, domestic peace, or clean water conservation.',
        remedy: 'Serve mother or maternal figures thoughtfully, avoid wasting clean water, and keep a quiet, clutter-free sanctuary at home.'
      },
      {
        name: 'Stri Rin (Spouse & Partnership Debt)',
        active: h('Sun') === 2 || h('Sun') === 7 || h('Moon') === 2 || h('Rahu') === 2 || h('Rahu') === 7 || h('Venus') === 6,
        trigger: `Checked Venus (H${h('Venus')}) & partnership/family houses 2/7 (Sun H${h('Sun')}, Rahu H${h('Rahu')}).`,
        meaning: 'Points to karmic lessons in mutual respect, speaking gently in partnerships, and honoring commitments.',
        remedy: 'Practice calm, respectful speech at home; feed birds or cows white grains/fodder and keep personal attire neat and fresh.'
      },
      {
        name: 'Kanya / Bua Rin (Sisters, Daughters & Intellect)',
        active: h('Moon') === 3 || h('Moon') === 6 || h('Mars') === 3 || h('Rahu') === 3 || h('Saturn') === 3 || h('Mercury') === 8 || h('Mercury') === 12,
        trigger: `Checked Mercury (H${h('Mercury')}) & 3rd/6th houses (Moon H${h('Moon')}, Mars H${h('Mars')}, Saturn H${h('Saturn')}).`,
        meaning: 'Calls for warm support toward sisters, daughters, nieces, and honest communication.',
        remedy: 'Offer thoughtful small gifts or kindness to sisters/young girls, care for green plants, and keep promises made in conversation.'
      },
      {
        name: 'Swa-Karma Rin (Self-Discipline & Action Debt)',
        active: h('Venus') === 5 || h('Saturn') === 5 || h('Rahu') === 1 || h('Saturn') === 1,
        trigger: `Checked 1st & 5th houses (Saturn H${h('Saturn')}, Rahu H${h('Rahu')}, Venus H${h('Venus')}).`,
        meaning: 'Encourages humility, steady ethical labor, and releasing shortcuts or stubborn pride.',
        remedy: 'Practice consistent service to working people/elders, feed stray dogs or birds, and maintain steady daily routines.'
      }
    ];

    const activeDebts = rinList.filter((r) => r.active);
    const remedies = activeDebts.length
      ? activeDebts.map((r) => ({ title: r.name, action: r.remedy }))
      : [{ title: 'Balanced Baseline (No Major Rin Flagged)', action: 'Continue daily gratitude, feeding birds/animals occasionally, keeping home clean, and practicing honest speech.' }];

    return {
      placements,
      rinList,
      activeDebts,
      activeDebtNames: activeDebts.map((d) => d.name.split(' (')[0]),
      remedies,
      disclaimer: 'Lal Kitab Upay are traditional cultural and mindfulness practices designed for positive habit alignment—not medical, legal, or financial guarantees.'
    };
  }

  global.JyotishNumerologyLalKitab = {
    NUM_PLANET_MAP,
    LOSHU_LAYOUT,
    calculateBirthNumerology,
    calculateLoShuGrid,
    calculateNameNumerology,
    analyzeLalKitab
  };
})(window);
