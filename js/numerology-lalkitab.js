/**
 * Jyotish Vidya Peeth — Cohesive Vedic & Applied Numerology + Lal Kitab Module
 * 1. Birth Numerology (A.D. & B.S. Mulank, Bhagyank, Personal Year & Month, Detailed Graha Mapping)
 * 2. Lo Shu Grid (3x3 Magic Square [4-9-2 / 3-5-7 / 8-1-6], 6 Planes, 2 Diagonals, Detailed 1-9 Readings)
 * 3. Name Numerology (Chaldean 1-8 & Pythagorean 1-9, Rich Breakdowns & Career/Wealth Spelling Optimizer)
 * 4. Lal Kitab (House-Centric Placements, Karmic Debts / Rin & Everyday Upay)
 */
(function (global) {
  'use strict';

  const Lore = global.JyotishLore;

  const NUM_PLANET_MAP = {
    1: {
      planet: 'Sun', sanskrit: 'Surya', element: 'Fire', friends: [1, 2, 3, 9], neutrals: [5], enemies: [4, 6, 7, 8],
      traits: 'Independent, self-driven natural leader with clear original vision and quiet dignity.',
      strengths: 'Initiative, self-confidence, original problem-solving, moral backbone.',
      personalityDetail: 'Ruled by the Sun (Surya), Number 1 carries pioneer energy. You prefer taking ownership of your path rather than waiting for permission, and you feel most alive when building something original where your decisions visibly shape the outcome.',
      careerWealth: 'Thrives in leadership, entrepreneurship, product/strategy ownership, architecture, medicine, public service, and independent consulting. Wealth grows fastest when you step out of pure behind-the-scenes support roles and put your name behind high-responsibility projects.',
      loveStyle: 'Loyal, protective, and generous with loved ones, though pride or busyness can sometimes make you seem guarded. Partnerships flourish when you leave room for your partner’s voice and share vulnerability openly.',
      watchout: 'Watch out for impatience with slower teammates, over-working alone, or tying all self-worth to external achievement.',
      luckyGuidance: { colors: 'Warm Saffron, Gold, Sunrise Amber', days: 'Sunday & Thursday', habit: 'Start mornings with clear priorities and 10 minutes of sunlight.' },
      yearFocus: 'Step into visible leadership, initiate new projects, and back your original convictions.',
      yearDeepDetail: 'Personal Year 1 opens a brand-new 9-year chapter. Seeds you plant now—new career pitches, independent income streams, health resets, or bold creative starts—set the tone for the next decade. Avoid staying stuck in finished chapters just because they feel familiar.'
    },
    2: {
      planet: 'Moon', sanskrit: 'Chandra', element: 'Water', friends: [1, 2, 5], neutrals: [3, 6, 9], enemies: [4, 7, 8],
      traits: 'Empathic, intuitive, diplomatic peacemaker with refined emotional and artistic sensitivity.',
      strengths: 'Cooperation, emotional intelligence, mediation, aesthetic taste, nurturing calm.',
      personalityDetail: 'Ruled by the Moon (Chandra), Number 2 reads the emotional temperature of a room almost instantly. You connect deeply with people, dislike harsh conflict, and often succeed through gentle persuasion, timing, and thoughtful partnership rather than brute force.',
      careerWealth: 'Excels in design, psychology, hospitality, HR/people leadership, healthcare, counseling, media, and client-facing partnerships. Finances improve steadily through collaborations, recurring relationships, and trusting measured intuition rather than rushed speculation.',
      loveStyle: 'Deeply affectionate, attentive, and devoted—emotional safety and warmth matter far more to you than flashy gestures. Guard against absorbing others’ moods or delaying honest conversations to keep temporary peace.',
      watchout: 'Over-thinking small changes in tone, self-doubt during stressful weeks, or saying "yes" when you need rest.',
      luckyGuidance: { colors: 'Pearl White, Soft Cream, Pale Mint', days: 'Monday & Friday', habit: 'Protect quiet evening wind-down time and hydrate mindfully.' },
      yearFocus: 'Prioritize partnerships, patience, emotional balance, and steady behind-the-scenes collaboration.',
      yearDeepDetail: 'Personal Year 2 slows down Year 1’s sprint so roots can deepen. Growth this year comes through alliances, diplomacy, refining your craft, and letting trust compound—avoid forcing overnight results when patience brings better terms.'
    },
    3: {
      planet: 'Jupiter', sanskrit: 'Guru', element: 'Ether / Fire', friends: [1, 2, 3, 9], neutrals: [4, 7, 8], enemies: [5, 6],
      traits: 'Optimistic, expressive, philosophical communicator with natural teaching and creative charisma.',
      strengths: 'Wisdom, storytelling, mentoring, ethical clarity, uplifting enthusiasm.',
      personalityDetail: 'Ruled by Jupiter (Brihaspati / Guru), Number 3 blends intellect with optimism. You learn quickly by discussing big ideas, have a gift for turning complex topics into memorable stories, and naturally inspire people around you with hope and perspective.',
      careerWealth: 'Shines in education, finance/advisory, law, writing, content/speaking, management, tech architecture, and consulting. Wealth flows naturally when you pair your big-picture creativity and communication skills with consistent financial follow-through.',
      loveStyle: 'Warm, playful, and growth-oriented—you crave mentally stimulating conversations, humor, and shared life values. Remember to listen patiently when loved ones just want quiet presence instead of advice.',
      watchout: 'Spreading energy across too many exciting hobbies at once, or promising more than your weekly schedule comfortably holds.',
      luckyGuidance: { colors: 'Marigold Yellow, Saffron, Warm Mustard', days: 'Thursday & Tuesday', habit: 'Keep a single priority list so creative energy turns into finished work.' },
      yearFocus: 'Expand your voice—teach, write, learn high-leverage skills, and share joyful creativity.',
      yearDeepDetail: 'Personal Year 3 activates social visibility, creative expression, and optimistic expansion. Say yes to networking, publishing, courses, and joyful travel—just keep a light budget guard against celebratory overspending.'
    },
    4: {
      planet: 'Rahu', sanskrit: 'Rahu', element: 'Air', friends: [5, 6, 8], neutrals: [3, 7], enemies: [1, 2, 4, 9],
      traits: 'Practical builder, unconventional strategist, methodical organizer with stubborn resilience.',
      strengths: 'Systems thinking, endurance, pattern recognition, breaking outdated rules practically.',
      personalityDetail: 'Governed by Rahu’s structured yet unconventional edge, Number 4 sees flaws in sloppy systems immediately. You rarely trust fluff—you want proof, reliable workflows, and tangible security, often reinventing traditional methods in unexpectedly smart ways.',
      careerWealth: 'Strong fit for software engineering, operations, finance/analytics, architecture, law, research, and scaling businesses. Financial prosperity builds reliably through automated saving, solid contracts, and patient compounding rather than overnight windfalls.',
      loveStyle: 'Steady, fiercely dependable, and protective through actions rather than dramatic speeches. Partners appreciate your loyalty most when you soften rigidity and schedule spontaneous warmth.',
      watchout: 'Sudden mental restlessness, getting overly skeptical during transitions, or carrying heavy work tension in silence.',
      luckyGuidance: { colors: 'Slate Blue, Teal, Earthy Neutral', days: 'Saturday & Wednesday', habit: 'Break big ambitions into clean weekly milestones and keep physical workspaces uncluttered.' },
      yearFocus: 'Build rock-solid systems, organize finances and health routines, and commit to steady execution.',
      yearDeepDetail: 'Personal Year 4 rewards discipline, craftsmanship, and cleaning up loose ends. It can feel slightly slower on the surface, yet every habit, savings system, or skill foundation laid this year becomes your launchpad for Year 5 breakthroughs.'
    },
    5: {
      planet: 'Mercury', sanskrit: 'Budha', element: 'Earth', friends: [1, 5, 6], neutrals: [3, 7, 8, 9], enemies: [2, 4],
      traits: 'Quick-witted, adaptable, commercially sharp communicator who thrives on variety and motion.',
      strengths: 'Versatility, persuasive negotiation, networking, rapid learning, smart agility.',
      personalityDetail: 'Ruled by Mercury (Budha), Number 5 has an alert, youthful, fast-connecting mind. You read trends early, adapt smoothly to unfamiliar people or cities, and easily bridge different worlds—making you a natural connector, trader, and communicator.',
      careerWealth: 'Thrives in business, sales, marketing, software/product growth, trading, media, travel, and multi-disciplinary consulting. Money circulates rapidly around Number 5; wealth sticks best when automated savings capture part of your active cashflow.',
      loveStyle: 'Fun, witty, and freedom-loving—you need breathing room, curiosity, and lively conversation to stay deeply engaged. Grounding impulsive reactions helps long-term bonds stay effortless.',
      watchout: 'Restlessness, changing direction just before a long-term project matures, or scattered attention across too many tabs.',
      luckyGuidance: { colors: 'Emerald Green, Mint, Crisp Ivory', days: 'Wednesday & Friday', habit: 'Batch communications and commit to finishing one core milestone before pivoting.' },
      yearFocus: 'Embrace smart change, network boldly, upskill or travel, and turn adaptability into income.',
      yearDeepDetail: 'Personal Year 5 breaks stagnation! Expect fresh opportunities, pivots, travels, marketing breakthroughs, and lively new contacts. Stay nimble without scattering your commitments—calculated versatility brings major rewards now.'
    },
    6: {
      planet: 'Venus', sanskrit: 'Shukra', element: 'Water', friends: [4, 5, 6, 8], neutrals: [7, 9], enemies: [1, 2, 3],
      traits: 'Harmonious, magnetic, responsibility-minded creator drawn to beauty, comfort, and loyalty.',
      strengths: 'Aesthetic polish, diplomacy, hospitality, financial magnetism, trusted stewardship.',
      personalityDetail: 'Ruled by Venus (Shukra), Number 6 carries natural grace, taste, and a strong protective instinct for family and community. People feel comfortable opening up around you, and you naturally elevate spaces, brands, and relationships to feel calmer and richer.',
      careerWealth: 'Excels in design, brand leadership, finance/wealth management, hospitality, healthcare, law, luxury goods, and people-centric business. Number 6 has strong commercial magnetism for both steady earnings and comfortable lifestyle assets.',
      loveStyle: 'Deeply romantic, devoted, and family-oriented—you express care through reliability, thoughtful gestures, and creating harmony at home. Avoid over-giving to the point of quiet resentment.',
      watchout: 'Taking responsibility for everyone else’s problems, perfectionism about appearances, or comfort spending.',
      luckyGuidance: { colors: 'Cream White, Rose Saffron, Soft Sky Blue', days: 'Friday & Wednesday', habit: 'Invest in calm aesthetics at home while keeping clear boundaries with your time.' },
      yearFocus: 'Invest in relationships, home upgrades, trusted partnerships, and elevated creative value.',
      yearDeepDetail: 'Personal Year 6 centers on home, family milestones, marriage/partnerships, and harmonious prosperity. Career gains come through service quality, reputation, design polish, and trustworthy collaboration.'
    },
    7: {
      planet: 'Ketu', sanskrit: 'Ketu', element: 'Fire / Ether', friends: [2, 6, 8], neutrals: [1, 3, 5, 9], enemies: [4, 7],
      traits: 'Insightful, analytical, truth-seeking thinker who values depth, privacy, and genuine mastery.',
      strengths: 'Deep research, crisp intuition, technical/scholarly mastery, inner composure.',
      personalityDetail: 'Linked to Ketu’s introspective clarity, Number 7 never stops at surface appearances. You naturally ask "why?", notice subtle patterns others miss, and need regular quiet time to recharge so your intuition and intellect stay razor-sharp.',
      careerWealth: 'Excels in technology architecture, data science, research, healing, writing, philosophy, law, auditing, and specialized advisory. Wealth grows best when you position yourself as a deep domain specialist rather than chasing loud mass trends.',
      loveStyle: 'Selective, sincere, and soulful—you prefer one deeply honest connection over dozens of superficial acquaintances. Sharing your inner thoughts gently prevents loved ones from misreading your quietness as distance.',
      watchout: 'Over-analyzing decisions until momentum stalls, or isolating yourself when stressed instead of leaning on trusted allies.',
      luckyGuidance: { colors: 'Smoky Quartz, Soft Gold, Sage White', days: 'Monday & Thursday', habit: 'Pair deep solo thinking blocks with regular social connection and grounded exercise.' },
      yearFocus: 'Refine deep expertise, trust quiet research, upgrade systems, and protect contemplative focus.',
      yearDeepDetail: 'Personal Year 7 favors inner mastery, specialization, research, spiritual grounding, and quality over noisy hustle. Let go of shallow commitments and sharpen a flagship skill—quiet preparation now sets up Year 8 harvest.'
    },
    8: {
      planet: 'Saturn', sanskrit: 'Shani', element: 'Air', friends: [4, 5, 6], neutrals: [3, 7], enemies: [1, 2, 8, 9],
      traits: 'Ambitious, resilient, justice-oriented executive built for scale, responsibility, and legacy.',
      strengths: 'Strategic endurance, realism, institutional leadership, wealth-building discipline.',
      personalityDetail: 'Ruled by Saturn (Shani), Number 8 thinks in decades rather than weekends. Even when early chapters demand patience and hard-earned lessons, you grow steadily stronger with age—capable of managing complex finances, teams, and high-stakes accountability.',
      careerWealth: 'Powerful vibration for executive leadership, real estate, banking, corporate law, infrastructure, manufacturing, and entrepreneurship at scale. Financial mastery arrives through ethical fairness, patience, and compound ownership.',
      loveStyle: 'Committed, protective, and steady in action, though work responsibilities can dominate your attention. Scheduling intentional warmth and softer communication makes partnerships deeply secure.',
      watchout: 'Carrying too much stress alone, all-or-nothing seriousness, or holding grudges when fairness feels violated.',
      luckyGuidance: { colors: 'Deep Indigo, Charcoal, Warm Mustard', days: 'Saturday & Friday', habit: 'Honor work-rest balance and pair ambitious targets with generous humility.' },
      yearFocus: 'Step into financial stewardship, claim earned authority, and structure long-term wealth.',
      yearDeepDetail: 'Personal Year 8 is a harvest and power year—past discipline turns into measurable career promotions, business expansion, real-estate/financial moves, and leadership recognition. Lead with integrity and clean paperwork.'
    },
    9: {
      planet: 'Mars', sanskrit: 'Mangala', element: 'Fire', friends: [1, 2, 3, 9], neutrals: [5, 6, 7], enemies: [4, 8],
      traits: 'Courageous, big-hearted humanitarian with magnetic energy, conviction, and finishing power.',
      strengths: 'Fearless execution, generosity, broad perspective, inspiring leadership under pressure.',
      personalityDetail: 'Ruled by Mars (Mangala), Number 9 carries warrior courage paired with humanitarian compassion. You hate injustice, step up fearlessly in emergencies, and feel deeply fulfilled when your success also uplifts family, community, or a noble cause.',
      careerWealth: 'Thrives in leadership, medicine/wellness, defense/engineering, philanthropy, creative direction, sports, law, and global ventures. Wealth expands when you complete cycles cleanly and avoid giving away too much without healthy boundaries.',
      loveStyle: 'Passionate, protective, and fiercely loyal—you love wholeheartedly and stand up for your people. Learning to pause for 10 seconds before reacting during heated moments transforms relationship harmony.',
      watchout: 'Holding onto expired obligations out of guilt, fiery impatience, or burning out from carrying everyone’s battles.',
      luckyGuidance: { colors: 'Coral Red, Terracotta, Warm Gold', days: 'Tuesday & Thursday', habit: 'Channel physical energy into regular movement and close finished loops cleanly.' },
      yearFocus: 'Complete lingering cycles, release dead weight, and act with generous, decisive courage.',
      yearDeepDetail: 'Personal Year 9 is the culmination of a 9-year cycle—clear out outdated habits, finish major deliverables, forgive cleanly, and give generously. Making space now ensures Year 1 launches cleanly without old clutter.'
    }
  };

  const CHALDEAN_COMPOUND_DETAILS = {
    10: 'Wheel of Fortune — signals public rise, leadership swings toward honor, and strong resilience when acting with integrity.',
    14: 'Movement & Commerce — dynamic communication, travel, adaptability, and business flow; reward comes through steady focus rather than speculation.',
    15: 'The Magician / Venusian Grace — exceptional social charm, artistic taste, hospitality, and effortless attraction of wealth and helpful allies.',
    19: 'Prince of Heaven — one of the most auspicious sun-lit leadership compounds, gifting authority, honor, recovery from setbacks, and broad success.',
    21: 'Crown of the Magi — represents gradual elevation to lasting recognition, creative fulfillment, and respect earned after steady maturity.',
    23: 'Royal Star of the Lion — brings bright intelligence, support from seniors/mentors, fluent communication, and natural entrepreneurial protection.',
    24: 'Venusian Prosperity — prized for harmonious wealth, supportive love/friendships, aesthetic distinction, and assistance from influential people.',
    27: 'The Scepter — blends Mars courage with intuitive wisdom; rewards fearless independent leadership and visionary strategy.',
    32: 'Magical Persuasion — vibrant social magnetism, media/communication agility, networking fortune, and international or cross-cultural reach.',
    33: 'Fortunate Abundance (24 Octave) — carries warm hospitality, strong commercial flow, leadership grace, and loyal community backing.',
    37: 'Royal Friendship & Teamwork — supports love, creative alliances, graceful authority, and success when collaborating closely with key partners.',
    41: 'Strategic Command — sharp communication paired with organized willpower; helps turn specialized ideas into respected public ventures.',
    42: 'Harmony & Fortune — peaceful relationship magnetism combined with artistic refinement and diplomatic financial progress.',
    45: 'High Executive Reach — strong intellectual energy and command; works best when balanced with regular rest and clear agreements.',
    46: 'Crowned Abundance — brings creative recognition, supportive family/partner backing, and steady material uplift.',
    50: 'Versatile Influence — nimble communication, persuasive reach, broad curiosity, and opportunity through networks and modern media.',
    51: 'The Warrior’s Rise — commanding presence, decisive breakthroughs in career, and powerful upward mobility.',
    12: 'The Sacrifice / Service — insightful and patient, yet can attract uncredited hard work unless you set clear boundaries and value your time.',
    13: 'Transformation & Rebuild — powerful capability for reinvention; demands structured discipline so sudden pivots become deliberate upgrades.',
    16: 'Shattered Citadel — warns against ego-driven shortcuts or sudden reputational shocks; thrives only through humility and airtight ethics.',
    18: 'Material vs Spiritual Friction — intense ambition and fighting spirit; watch carefully against legal disputes or burnout.',
    22: 'Illusion & Vigilance — visionary potential that can drift into anxiety or misplaced trust without disciplined written checks.',
    26: 'Heavy Partnerships — warns against unequal business partnerships or carrying others’ liabilities without shared accountability.',
    28: 'Trust & Contract Watch — bright talent that thrives once you avoid vague verbal promises and verify contracts calmly.',
    29: 'Tested Loyalty — teaches discernment in trusting people; intuition protects you when you stay calm under pressure.',
    31: 'Solitary Thinker — original mind that can feel misunderstood until deliberately paired with warm outreach and teamwork.',
    35: 'Restless Ambition — intense drive; keep clear boundaries on financial risk and avoid hasty changes.',
    38: 'Conflict Resolution — sharp strategic capacity that does best when diplomacy leads before confrontation.',
    43: 'Upheaval & Renewal — unconventional brilliance that needs calm grounding so progress stays smooth rather than turbulent.',
    44: 'Heavy Responsibility — serious executive tone; balance heavy obligations with joy and reliable delegation.',
    48: 'Silent Endurance — deep stamina, yet benefits from uplifting social warmth so life does not feel overly uphill.'
  };

  const PYTHAGOREAN_DETAILS = {
    1: 'Signals pioneering drive, self-reliance, and visible personal branding—best for founders, decision-makers, and solo creators.',
    2: 'Brings diplomacy, intuitive listening, teamwork, and soft persuasion—ideal for partnerships, consulting, and relationship-led careers.',
    3: 'Radiates creative charm, verbal fluency, storytelling, and optimism—amplifies visibility, teaching, marketing, and writing.',
    4: 'Projects reliability, methodical precision, and trustworthy execution—reassures employers, banks, and long-term clients.',
    5: 'Creates magnetic curiosity, agility, and commercial sparkle—great for sales, tech growth, media, travel, and networking.',
    6: 'Carries warmth, aesthetic elegance, trustworthiness, and prosperous hospitality—great for brands, leadership, and family harmony.',
    7: 'Conveys quiet authority, analytical depth, and specialist prestige—ideal for research, engineering, medicine, law, and advisory.',
    8: 'Exudes executive command, material competence, and large-scale ambition—supports corporate rise, real estate, and wealth stewardship.',
    9: 'Projects generosity, broad vision, artistic depth, and inspiring ideals—resonates in creative leadership, coaching, and public service.',
    11: 'Master 11 adds charismatic intuition and visionary inspiration, helping your name stand out cleanly in leadership or creative fields.',
    22: 'Master 22 (Master Builder) amplifies large-scale practical execution, turning ambitious visions into lasting institutions.',
    33: 'Master 33 amplifies warm mentorship, community goodwill, and uplifting creative service.'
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

  function computeCalendarCore(year, month, day, nowYear, nowMonth) {
    const dayInfo = reduceToDigit(day, true);
    const mulank = dayInfo.root;
    const mulankMaster = (day === 11 || day === 22) ? day : dayInfo.master;

    const fullDigitsSum = sumDigitsOfString(`${year}${String(month).padStart(2, '0')}${String(day).padStart(2, '0')}`);
    const bhagyankInfo = reduceToDigit(fullDigitsSum, true);
    const bhagyank = bhagyankInfo.root;
    const bhagyankMaster = bhagyankInfo.master;

    const pySum = sumDigitsOfString(`${nowYear}${String(month).padStart(2, '0')}${String(day).padStart(2, '0')}`);
    const personalYear = reduceToDigit(pySum, false).root;
    const personalMonth = reduceToDigit(personalYear + nowMonth, false).root;

    return {
      year,
      month,
      day,
      mulank,
      mulankMaster,
      mulankInfo: NUM_PLANET_MAP[mulank],
      bhagyank,
      bhagyankMaster,
      bhagyankInfo: NUM_PLANET_MAP[bhagyank],
      personalYear,
      personalMonth,
      currentYear: nowYear,
      currentMonth: nowMonth,
      pyInfo: NUM_PLANET_MAP[personalYear],
      pmInfo: NUM_PLANET_MAP[personalMonth],
      mulankBhagyankRelation: getNumberRelation(mulank, bhagyank)
    };
  }

  /**
   * 1. Birth Numerology (Supports both A.D. & Bikram Sambat B.S. dates with comparison)
   */
  function calculateBirthNumerology(year, month, day, kundali, options) {
    const opts = options || {};
    const now = new Date();
    const adNowYear = now.getFullYear();
    const adNowMonth = now.getMonth() + 1;

    const adCore = computeCalendarCore(year, month, day, adNowYear, adNowMonth);
    const bsDate = opts.bsDate || (kundali && kundali.bsDate) || null;
    const bsNow = opts.bsNow || null;

    let bsCore = null;
    if (bsDate && bsDate.year && bsDate.month && bsDate.day) {
      const bsCurY = bsNow && bsNow.year ? bsNow.year : (adNowYear + 57);
      const bsCurM = bsNow && bsNow.month ? bsNow.month : adNowMonth;
      bsCore = computeCalendarCore(bsDate.year, bsDate.month, bsDate.day, bsCurY, bsCurM);
    }

    const activeCal = (opts.calMode === 'bs' && bsCore) ? 'bs' : 'ad';
    const baseActive = activeCal === 'bs' ? bsCore : adCore;
    const otherCore = activeCal === 'bs' ? adCore : bsCore;

    const mOv = Number(opts.mulankOverride);
    const bOv = Number(opts.bhagyankOverride);
    const hasMulankOverride = mOv >= 1 && mOv <= 9;
    const hasBhagyankOverride = bOv >= 1 && bOv <= 9;

    const active = { ...baseActive };
    if (hasMulankOverride) {
      active.mulank = mOv;
      active.mulankMaster = null;
      active.mulankInfo = NUM_PLANET_MAP[mOv];
      active.mulankOverridden = true;
    }
    if (hasBhagyankOverride) {
      active.bhagyank = bOv;
      active.bhagyankMaster = null;
      active.bhagyankInfo = NUM_PLANET_MAP[bOv];
      active.bhagyankOverridden = true;
    }
    active.mulankBhagyankRelation = getNumberRelation(active.mulank, active.bhagyank);

    const adDateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')} A.D.`;
    const bsDateStr = bsDate ? `${bsDate.year}-${String(bsDate.month).padStart(2, '0')}-${String(bsDate.day).padStart(2, '0')} B.S. (${bsDate.monthName} ${bsDate.day})` : '';

    // Lagna / Rashi planetary harmony
    let lagnaCompat = '';
    if (kundali) {
      const lagnaLord = kundali.lagna.lordId;
      const moonLord = kundali.planets.Moon.rashi.ruler;
      const mRel = Lore.PLANETS[active.mulankInfo.planet].friends.includes(lagnaLord)
        ? 'Friendly alignment'
        : (Lore.PLANETS[active.mulankInfo.planet].enemies.includes(lagnaLord) ? 'Dynamic tension (requires conscious balance)' : 'Neutral working rapport');
      const bRel = Lore.PLANETS[active.bhagyankInfo.planet].friends.includes(moonLord)
        ? 'Supportive resonance'
        : (Lore.PLANETS[active.bhagyankInfo.planet].enemies.includes(moonLord) ? 'Contrasting rhythm' : 'Balanced interplay');
      lagnaCompat = `Mulank (${active.mulank} · ${active.mulankInfo.planet}) has ${mRel} with your ${kundali.lagna.rashi.id} Lagna lord ${lagnaLord}; Bhagyank (${active.bhagyank} · ${active.bhagyankInfo.planet}) shows ${bRel} with your ${kundali.planets.Moon.rashi.id} Moon lord ${moonLord}.`;
    }

    let calCompareNote = '';
    if (bsCore) {
      const mDiff = adCore.mulank !== bsCore.mulank;
      const bDiff = adCore.bhagyank !== bsCore.bhagyank;
      if (mDiff || bDiff) {
        calCompareNote = `Because Bikram Sambat (${bsDateStr}) uses a lunar-solar Sankranti date instead of the Gregorian calendar (${adDateStr}), your B.S. Mulank is ${bsCore.mulank}${bsCore.mulankMaster ? ` (Master ${bsCore.mulankMaster})` : ''} & Bhagyank is ${bsCore.bhagyank}${bsCore.bhagyankMaster ? ` (Master ${bsCore.bhagyankMaster})` : ''}, whereas your A.D. Mulank is ${adCore.mulank} & Bhagyank is ${adCore.bhagyank}. Practitioners in Nepal & India read A.D. for modern career/global branding and B.S. for traditional cultural/family resonance.`;
      } else {
        calCompareNote = `Remarkably, both your A.D. (${adDateStr}) and B.S. (${bsDateStr}) dates align on the same Mulank (${adCore.mulank}) and Bhagyank (${adCore.bhagyank}), giving extra consistency across global and traditional rhythms.`;
      }
    }

    return {
      ...active,
      activeCal,
      activeDateLabel: activeCal === 'bs' ? bsDateStr : adDateStr,
      adDateStr,
      bsDateStr,
      adSummary: adCore,
      bsSummary: bsCore,
      otherCalSummary: otherCore ? {
        cal: activeCal === 'bs' ? 'ad' : 'bs',
        dateStr: activeCal === 'bs' ? adDateStr : bsDateStr,
        mulank: otherCore.mulank,
        mulankMaster: otherCore.mulankMaster,
        mulankPlanet: otherCore.mulankInfo.planet,
        bhagyank: otherCore.bhagyank,
        bhagyankMaster: otherCore.bhagyankMaster,
        bhagyankPlanet: otherCore.bhagyankInfo.planet,
        differs: otherCore.mulank !== active.mulank || otherCore.bhagyank !== active.bhagyank
      } : null,
      calCompareNote,
      lagnaCompat,
      isOverridden: hasMulankOverride || hasBhagyankOverride
    };
  }

  /**
   * 2. Lo Shu Grid (3x3 Magic Square — Rich Readings)
   */
  const LOSHU_LAYOUT = [
    [4, 9, 2],
    [3, 5, 7],
    [8, 1, 6]
  ];

  const LOSHU_DIGIT_MEANINGS = {
    1: {
      name: 'Career, Communication & Self-Expression',
      element: 'Water · North Sector',
      coreMeaning: 'Position 1 governs how clearly you express your ideas, step into visible career roles, initiate independent action, and listen to others while staying true to your own direction.',
      presentOnce: 'Appearing once (1), Number 1 gives healthy clarity in speaking your mind and navigating career choices without aggressively bulldozing others. You know how to hold your own calmly.',
      repeat: 'Repeating 1s (11, 111+) amplify communication drive, self-confidence, and independence—you rarely run short of opinions or initiative! At 3× or more, practice patient listening and write down key decisions so restless nervous energy turns into focused execution instead of scattered debates.',
      missing: 'Missing Number 1 does NOT block career success; it simply means speaking up directly for your own ambitions may take deliberate practice early in life. You may naturally let louder voices take center stage or second-guess when choosing a clear career direction. Helpful habits: state your viewpoint once cleanly in meetings, track one measurable career milestone per quarter, and keep a small clean water source or glass tumbler on your northern work desk.'
    },
    2: {
      name: 'Intuition, Sensitivity & Relationships',
      element: 'Earth · Southwest Sector',
      coreMeaning: 'Position 2 is the emotional antenna of your grid—governing gut instinct, empathy, cooperation, artistic harmony, and how naturally you maintain warm, trust-based partnerships.',
      presentOnce: 'Having a single 2 grants warm interpersonal tact and balanced gut feelings. You sense people’s emotions accurately without losing your own grounded center.',
      repeat: 'Repeating 2s (22, 222+) create razor-sharp intuition, vivid empathy, and deep sensitivity to atmosphere and tone. Because you feel others’ stress quickly, protect regular solo quiet time and avoid reading hidden negativity into minor pauses or delayed replies.',
      missing: 'Missing Number 2 suggests you tend to approach life rationally first rather than leaning purely on gut feeling, and may occasionally overlook subtle emotional cues or rush impatiently during sensitive conversations. Build balance by pausing 10 seconds to listen empathetically before problem-solving, journaling intuition checks, and adding warm earth tones or paired decor in your southwest living corner.'
    },
    3: {
      name: 'Wisdom, Creativity & Growth',
      element: 'Wood · East Sector',
      coreMeaning: 'Position 3 reflects Jupiterian wisdom, creative storytelling, optimism, continuous learning, and the joyful spark that helps you grow mentally and socially over time.',
      presentOnce: 'A single 3 gives steady curiosity, pleasant humor, and practical imagination—you appreciate new ideas and learn efficiently when something genuinely sparks your interest.',
      repeat: 'Repeating 3s (33, 333+) supercharge imagination, wit, and expressive creativity! Your mind sparks with ideas effortlessly; the key mastery lesson is avoiding scatter by picking one creative or learning project to finish deeply before starting two more.',
      missing: 'Missing Number 3 doesn’t mean lacking intelligence—it means your growth path prefers proven, practical experience over playful brainstorming, and self-doubt can creep in when pitching creative ideas early. Strengthen Position 3 by keeping a dedicated notebook for new ideas, taking up a joy-first hobby (music, writing, teaching), nurturing green indoor plants in the east, and avoiding harsh self-criticism when learning something new.'
    },
    4: {
      name: 'Order, Wealth Discipline & Practical Systems',
      element: 'Wood · Southeast Sector',
      coreMeaning: 'Position 4 anchors organization, practical step-by-step execution, money management, physical tidiness, and the patience to turn abstract dreams into reliable systems.',
      presentOnce: 'Having one 4 gifts solid practical common sense—you appreciate clear plans, reliable schedules, and getting tangible details done on time without obsession.',
      repeat: 'Repeating 4s (44, 444+) build remarkable technical endurance, detail focus, and logistical grit. Watch gently against becoming overly rigid with rules or getting lost in small imperfections when "good and shipped" would move you forward faster.',
      missing: 'Missing Number 4 is very common and simply reveals an intuitive, big-picture or spontaneous style rather than a rigid checklist temperament—meaning messy desks, skipped budgets, or last-minute sprints can occasionally trip up great ideas. Build simple external guardrails: automate savings on payday, use a 3-item daily task list, keep digital folders clean, and place a healthy green plant or wooden organizer in your southeast corner.'
    },
    5: {
      name: 'Emotional Center, Balance & Adaptability',
      element: 'Earth · Center Core',
      coreMeaning: 'Sitting at the exact heart of the 3×3 square, Position 5 is the stabilizer that connects mind, heart, and action—governing emotional equilibrium, freedom, versatility, and resilience during change.',
      presentOnce: 'A single 5 in the center is a major anchor! It helps you bounce back smoothly from surprises, adapt comfortably around different personalities, and hold your emotional balance steady.',
      repeat: 'Repeating 5s (55, 555+) create magnetic versatility, hunger for variety, and rapid mental agility—you adapt almost anywhere! Channel that high energy intentionally through travel, learning, or business innovation so boredom never nudges you into unnecessary drama.',
      missing: 'Missing Number 5 (the central anchor) means changes in routine, sudden uncertainty, or emotional stress can temporarily knock your grounding off balance until you consciously reset. You thrive when you create simple stabilizing rituals: regular brisk walks outdoors, breathwork, keeping written goals visible, and leaning on harmonious friendships (or wearing soft green/earth tones) during major life pivots.'
    },
    6: {
      name: 'Home, Family Harmony & Support',
      element: 'Metal · Northwest Sector',
      coreMeaning: 'Position 6 represents Venusian warmth, family loyalty, domestic comfort, helpful mentors/allies, and the grace that attracts loyal goodwill and steady resources into your home.',
      presentOnce: 'Having one 6 indicates natural warmth toward loved ones, sound aesthetic taste, and reliable support from home, family, or trusted mentors when you truly need it.',
      repeat: 'Repeating 6s (66, 666+) pour extra devotion, caretaking energy, and protective responsibility into family and home life. Be mindful not to carry every relative’s problems on your shoulders or neglect your own quiet rest and boundaries.',
      missing: 'Missing Number 6 does not prevent a happy family—it highlights a tendency to keep emotional self-reliance high, hide worries instead of asking loved ones for help, or postpone cozy home comforts for "later." Cultivate Position 6 by intentionally calling or dining with family without screens, inviting trustworthy mentors into your corner, and making your daily workspace neat, welcoming, and well-lit.'
    },
    7: {
      name: 'Spiritual Insight, Research & Reflection',
      element: 'Metal · West Sector',
      coreMeaning: 'Position 7 governs inner inquiry, intuition born from real experience, analytical truth-seeking, and learning resilience through reflection—often deepening wisdom significantly with age.',
      presentOnce: 'A single 7 gives thoughtful skepticism paired with genuine curiosity—you verify facts calmly while trusting real inner lessons learned along the way.',
      repeat: 'Repeating 7s (77, 777+) bring unusually deep investigative, technical, or spiritual insight—you read beneath the surface almost automatically. Pair deep private reflection with open emotional trust in loved ones so occasional disappointment never hardens into chronic cynicism.',
      missing: 'Missing Number 7 suggests a very practical, action-oriented or outward-facing style that can sometimes skim past quiet reflection, intuition checks, or deeper emotional processing when life gets busy. Nourish Position 7 with 15 minutes of screen-free reflection, reading philosophy or deep craft books, keeping silver/clean metal accents in the west, and trusting that quiet pauses make outward work twice as effective.'
    },
    8: {
      name: 'Practical Wisdom, Finance & Karma',
      element: 'Earth · Northeast Sector',
      coreMeaning: 'Position 8 measures financial intuition, worldly judgment, patience with long-term effort, and steady administrative grip over money, property, and commitments.',
      presentOnce: 'Having one 8 brings conscientious financial sense, fairness, and respect for honest effort—you usually spot poor deals early and build lasting stability step by step.',
      repeat: 'Repeating 8s (88, 888+) grant formidable stamina, realism, and executive drive around long-term wealth and serious goals. Guard against chronic over-seriousness, restlessness when progress is slow, or measuring every hour purely by productivity.',
      missing: 'Missing Number 8 indicates money and long-term administrative details may require conscious structure rather than running on autopilot—you might trust too quickly or feel impatient with dry paperwork and compound timelines. Build steady Position 8 strength by reviewing finances monthly, reading every contract carefully, setting realistic 3-year wealth milestones, and pacing ambitious goals into sustainable daily habits.'
    },
    9: {
      name: 'Ambition, Idealism & Humanitarian Energy',
      element: 'Fire · South Sector',
      coreMeaning: 'Sitting at the crown of the grid, Position 9 carries Mars courage paired with Jupiterian idealism—governing ambition, reputation, big-picture vision, courage, and desire to make a meaningful mark.',
      presentOnce: 'A single 9 grants balanced ambition, warm idealism, and natural human decency—you aim high while still valuing fairness and community spirit.',
      repeat: 'Repeating 9s (99, 999+) bring intense passion, sharp intelligence, and big humanitarian or leadership drive. Keep pacing smartly: direct fiery energy into meaningful high-impact goals and physical movement so you never burn out fighting small daily annoyances.',
      missing: 'Missing Number 9 is seen more often in 2000s birth dates (which lack century digit 9) and points to a grounded, incremental mindset that sometimes underestimates bold stretch goals or holds back from claiming visible recognition. Awaken Position 9 by writing down one inspiring 5-year vision, volunteering or helping a cause periodically, welcoming warm sunlight/saffron accents, and trusting yourself to aim bigger.'
    }
  };

  const LOSHU_PLANES = [
    {
      name: 'Mental Plane (Top Row)',
      digits: [4, 9, 2],
      presentDesc: 'Complete Mental Plane (4-9-2): Strong memory, sharp analytical reasoning, creative clarity, and long-range planning come together naturally.',
      partialDesc: 'Partial Mental Plane: Strong mental sparks exist, supported by intentional notes and calm prioritization when multiple ideas compete.',
      weakDesc: 'Developing Mental Plane: You learn far better through hands-on real-world experience than dry theory; using simple checklists keeps plans anchored.'
    },
    {
      name: 'Emotional / Soul Plane (Middle Row)',
      digits: [3, 5, 7],
      presentDesc: 'Complete Soul Plane (3-5-7): Rare heart-intuition-wisdom harmony—empathetic, resilient, insightful, and emotionally perceptive across life chapters.',
      partialDesc: 'Partial Soul Plane: Healthy emotional intelligence with steady room to deepen creative expression, reflection, or grounding habits.',
      weakDesc: 'Developing Soul Plane: You lead with practical duty rather than wearing emotions on your sleeve; carving out joyful hobbies and calm reflection unlocks rich balance.'
    },
    {
      name: 'Practical / Material Plane (Bottom Row)',
      digits: [8, 1, 6],
      presentDesc: 'Complete Practical Plane (8-1-6): Powerful worldly grip—combines initiative (1), financial judgment (8), and domestic/ally support (6) to turn plans into real assets.',
      partialDesc: 'Partial Practical Plane: Good real-world momentum; strengthening whichever of 8, 1, or 6 is missing creates noticeably smoother career and wealth stability.',
      weakDesc: 'Developing Practical Plane: High ideals benefit strongly from concrete routines—calendar blocking, regular financial reviews, and reliable follow-through.'
    },
    {
      name: 'Thought Plane (Left Column)',
      digits: [4, 3, 8],
      presentDesc: 'Complete Thought Plane (4-3-8): Structured thinker able to plan strategies cleanly from initial insight to practical execution.',
      partialDesc: 'Partial Thought Plane: Balanced conceptual ability; pairing creative brainstorming with structured timelines makes ideas land fast.',
      weakDesc: 'Developing Thought Plane: You prefer learning in motion rather than prolonged abstract planning—keep quick sketches or bullet outlines to align ideas.'
    },
    {
      name: 'Will Plane (Center Column)',
      digits: [9, 5, 1],
      presentDesc: 'Complete Will Plane (9-5-1): Classic Golden Determination arrow—formidable grit, ambition, emotional steadiness, and comeback power after obstacles.',
      partialDesc: 'Partial Will Plane: Solid personal determination that becomes unstoppable when paired with steady daily habits and patience.',
      weakDesc: 'Developing Will Plane: Motivation works best in supportive environments and clear accountability milestones rather than relying purely on solo willpower.'
    },
    {
      name: 'Action Plane (Right Column)',
      digits: [2, 7, 6],
      presentDesc: 'Complete Action Plane (2-7-6): Smooth mover—turns ideas into real-world results swiftly through intuition, timing, and trusted relationships.',
      partialDesc: 'Partial Action Plane: Capable execution style; trust thoughtful timing and stay consistent even when early steps feel quiet.',
      weakDesc: 'Developing Action Plane: Watch against over-thinking before starting—taking one small real step today unlocks momentum fast.'
    },
    {
      name: 'Golden Raj Yoga Diagonal (Prosperity Arrow)',
      digits: [4, 5, 6],
      isDiagonal: true,
      presentDesc: 'Complete 4-5-6 Diagonal (Raj Yoga Arrow): Prized harmony combining system discipline (4), adaptable center (5), and Venusian family/wealth grace (6)—strong indicator of steady prosperity and upward mobility.',
      partialDesc: 'Partial 4-5-6 Diagonal: Two of the three prosperity pillars are naturally active; building habits around the missing number unlocks remarkable wealth & stability.',
      weakDesc: 'Developing 4-5-6 Diagonal: Prosperity is built intentionally through structured finances, adaptability, and warm supportive networks.'
    },
    {
      name: 'Silver Earth Diagonal (Property & Stability Arrow)',
      digits: [2, 5, 8],
      isDiagonal: true,
      presentDesc: 'Complete 2-5-8 Diagonal (Earth Arrow): Strong instinct for home, real estate, steady patience, and grounded material judgment over time.',
      partialDesc: 'Partial 2-5-8 Diagonal: Natural common sense around comfort and savings; patience compounds steadily into lasting assets.',
      weakDesc: 'Developing 2-5-8 Diagonal: Building long-term asset habits consciously—step-by-step property/savings plans and patient timelines—creates deep security.'
    }
  ];

  function calculateLoShuGrid(year, month, day, mulank, bhagyank, includeDrivers, calInfo) {
    const rawStr = `${year}${String(month).padStart(2, '0')}${String(day).padStart(2, '0')}`;
    const dobDigits = rawStr.split('').map(Number).filter((d) => d >= 1 && d <= 9);
    if (includeDrivers) {
      if (mulank >= 1 && mulank <= 9) dobDigits.push(mulank);
      if (bhagyank >= 1 && bhagyank <= 9) dobDigits.push(bhagyank);
    }

    const extraDigitsStr = String((calInfo && calInfo.extraDigits) || '').replace(/[^1-9]/g, '');
    const extraDigitsArr = extraDigitsStr.split('').map(Number).filter((d) => d >= 1 && d <= 9);

    const dobCounts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 };
    dobDigits.forEach((d) => { dobCounts[d] += 1; });

    const extraCounts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 };
    extraDigitsArr.forEach((d) => { extraCounts[d] += 1; });

    const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 };
    for (let d = 1; d <= 9; d++) counts[d] = dobCounts[d] + extraCounts[d];

    const cells = LOSHU_LAYOUT.flat().map((digit) => {
      const count = counts[digit];
      const addedCnt = extraCounts[digit];
      const fromExtraOnly = dobCounts[digit] === 0 && addedCnt > 0;
      const meaning = LOSHU_DIGIT_MEANINGS[digit];
      const detailText = count === 0 ? meaning.missing : (count === 1 ? meaning.presentOnce : meaning.repeat);
      return {
        digit,
        count,
        dobCount: dobCounts[digit],
        extraCount: addedCnt,
        fromExtraOnly,
        repeatedText: count > 0 ? String(digit).repeat(count) : '—',
        status: count === 0 ? 'missing' : (count === 1 ? 'present' : 'repeating'),
        meaning,
        detailText
      };
    });

    const bonusDigitsFilled = [];
    const presentBalanced = [];
    const repeating = [];
    const missing = [];
    for (let d = 1; d <= 9; d++) {
      if (dobCounts[d] === 0 && counts[d] > 0) bonusDigitsFilled.push(d);
      if (counts[d] === 0) missing.push({ digit: d, ...LOSHU_DIGIT_MEANINGS[d] });
      else if (counts[d] === 1) presentBalanced.push({ digit: d, count: 1, text: String(d), ...LOSHU_DIGIT_MEANINGS[d] });
      else repeating.push({ digit: d, count: counts[d], text: String(d).repeat(counts[d]), ...LOSHU_DIGIT_MEANINGS[d] });
    }

    const planes = LOSHU_PLANES.map((pl) => {
      const dobPresent = pl.digits.filter((d) => dobCounts[d] > 0).length;
      const presentCount = pl.digits.filter((d) => counts[d] > 0).length;
      const status = presentCount === 3 ? 'Complete (3/3)' : (presentCount === 2 ? 'Partial (2/3)' : (presentCount === 1 ? 'Developing (1/3)' : 'Unfilled (0/3)'));
      const desc = presentCount === 3 ? pl.presentDesc : (presentCount === 2 ? pl.partialDesc : pl.weakDesc);
      const newlyUnlocked = presentCount === 3 && dobPresent < 3;
      return { ...pl, presentCount, status, desc, newlyUnlocked };
    });

    return {
      calMode: calInfo && calInfo.calMode ? calInfo.calMode : 'ad',
      dateLabel: calInfo && calInfo.dateLabel ? calInfo.dateLabel : `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
      rawDigitsSource: rawStr,
      extraDigitsStr,
      bonusDigitsFilled,
      unlockedPlanesCount: planes.filter((p) => p.newlyUnlocked).length,
      includeDrivers: Boolean(includeDrivers),
      counts,
      dobCounts,
      cells,
      presentBalanced,
      repeating,
      missing,
      missingDigitsList: missing.map((m) => m.digit),
      planes
    };
  }

  /**
   * 3. Name Numerology (Chaldean 1-8 & Pythagorean 1-9) + Career/Wealth Spelling Optimizer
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

  function getCompoundInsight(compound, root) {
    if (CHALDEAN_COMPOUND_DETAILS[compound]) return CHALDEAN_COMPOUND_DETAILS[compound];
    const pInfo = NUM_PLANET_MAP[root] || NUM_PLANET_MAP[1];
    if (CHALDEAN_FAVORABLE.has(compound)) {
      return `Fortunate ${pInfo.planet}-ruled compound that channels smooth clarity, public credibility, and supportive momentum into your signature.`;
    }
    return `Carries Root ${root} (${pInfo.planet}) traits—rewarding steady, authentic work while channeling ${pInfo.planet}'s core strengths into daily reputation.`;
  }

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
    const pyVsBhagyank = getNumberRelation(pythExpr.root, bhagyank);

    let overallMatch = 'Neutral';
    let matchNote = `Your name’s Chaldean root ${chaldeanRoot} (${NUM_PLANET_MAP[chaldeanRoot].planet}) and Pythagorean Expression ${pythExpr.root} sit on neutral terms with your Mulank ${mulank} & Bhagyank ${bhagyank}. Nothing blocks your progress—it acts as a calm, adaptable frequency whose impact comes largely from your own consistency and habits.`;
    if ((chVsMulank === 'Harmonious' && chVsBhagyank !== 'Friction') || (chVsBhagyank === 'Harmonious' && chVsMulank !== 'Friction') || (pyVsMulank === 'Harmonious' && chVsBhagyank === 'Harmonious')) {
      overallMatch = 'Harmonious';
      matchNote = `Strong alignment! Chaldean root ${chaldeanRoot} (${NUM_PLANET_MAP[chaldeanRoot].planet}) resonates naturally with your Mulank (${mulank} · ${NUM_PLANET_MAP[mulank].planet}) and Bhagyank (${bhagyank} · ${NUM_PLANET_MAP[bhagyank].planet}). In practice, this lowers friction when introducing yourself, signing deals, building a personal brand, and earning recognition for your work.`;
    } else if (chVsMulank === 'Friction' || chVsBhagyank === 'Friction') {
      overallMatch = 'Friction';
      matchNote = `Noticeable energetic contrast: Chaldean root ${chaldeanRoot} (${NUM_PLANET_MAP[chaldeanRoot].planet}) pulls in a slightly different rhythm from your Mulank ${mulank} or Bhagyank ${bhagyank}—which can occasionally show up as needing extra repetition before people recognize your value or delays in first-impression breakthroughs. Testing one of the tailored spelling adjustments below can align your public name smoothly with your birth numbers.`;
    }

    const exprKey = pythExpr.master || pythExpr.root;
    const soulKey = pythSoul.master || pythSoul.root;
    const persKey = pythPers.master || pythPers.root;

    return {
      rawName: nameStr,
      letterCount: letters.length,
      chaldean: {
        compound: chaldeanCompound,
        root: chaldeanRoot,
        planet: NUM_PLANET_MAP[chaldeanRoot].planet,
        tone: chaldeanTone,
        insight: getCompoundInsight(chaldeanCompound, chaldeanRoot),
        careerFit: NUM_PLANET_MAP[chaldeanRoot].careerWealth
      },
      pythagorean: {
        expression: pythExpr.root,
        expressionMaster: pythExpr.master,
        expressionRaw: pythTotal,
        expressionInsight: PYTHAGOREAN_DETAILS[exprKey] || PYTHAGOREAN_DETAILS[pythExpr.root],
        soulUrge: pythSoul.root,
        soulMaster: pythSoul.master,
        soulInsight: PYTHAGOREAN_DETAILS[soulKey] || PYTHAGOREAN_DETAILS[pythSoul.root],
        personality: pythPers.root,
        personalityMaster: pythPers.master,
        personalityInsight: PYTHAGOREAN_DETAILS[persKey] || PYTHAGOREAN_DETAILS[pythPers.root]
      },
      overallMatch,
      matchNote,
      chVsMulank,
      chVsBhagyank,
      pyVsMulank,
      pyVsBhagyank
    };
  }

  /**
   * Generates natural spelling modifications of a person's existing name
   * and evaluates them for Career, Wealth, Relationships & All-Round Harmony.
   */
  const NAME_GOALS = {
    all: {
      id: 'all',
      label: 'All-Round Harmony',
      targetRoots: [1, 3, 5, 6],
      bonusCompounds: new Set([10, 14, 15, 19, 21, 23, 24, 32, 33, 37, 41, 46, 50, 51]),
      summaryLead: 'Harmonizes overall life momentum with your Mulank & Bhagyank'
    },
    career: {
      id: 'career',
      label: 'Career & Authority',
      targetRoots: [1, 3, 5, 8],
      bonusCompounds: new Set([10, 14, 19, 21, 23, 27, 32, 37, 41, 46, 50, 51]),
      summaryLead: 'Elevates executive presence, leadership clarity & professional recognition'
    },
    wealth: {
      id: 'wealth',
      label: 'Wealth & Business',
      targetRoots: [5, 6, 3, 1],
      bonusCompounds: new Set([15, 24, 32, 33, 41, 42, 45, 50, 51]),
      summaryLead: 'Strengthens commercial flow, financial magnetism & client trust'
    },
    relationships: {
      id: 'relationships',
      label: 'Charisma & Relationships',
      targetRoots: [2, 3, 6, 5],
      bonusCompounds: new Set([15, 21, 24, 32, 33, 37, 42]),
      summaryLead: 'Softens first impressions and deepens warmth, charm & loyal rapport'
    }
  };

  function generateNaturalSpellingTweaks(rawName) {
    const clean = String(rawName || '').trim().replace(/\s+/g, ' ');
    if (!clean || !/[a-zA-Z]/.test(clean)) return [];

    const words = clean.split(' ');
    const candidates = new Map(); // normalized lowercase -> { text, reason, naturalness }

    function addCandidate(str, reason, naturalness) {
      const normalized = str.trim().replace(/\s+/g, ' ');
      if (!normalized) return;
      if (normalized.toLowerCase() === clean.toLowerCase()) return;
      const key = normalized.toLowerCase();
      if (!candidates.has(key) || candidates.get(key).naturalness < naturalness) {
        candidates.set(key, { text: normalized, reason, naturalness });
      }
    }

    // Generate single-step natural vowel & phonetic variations on each word
    const singleRules = [
      { re: /([b-df-hj-np-tv-z])a([b-df-hj-np-tv-z])/gi, rep: '$1aa$2', note: (w) => `Extended vowel 'a' → 'aa' in ${w}`, nat: 95 },
      { re: /i([b-df-hj-np-tv-z])/gi, rep: 'ee$1', note: (w) => `Soft phonetic 'i' → 'ee' in ${w}`, nat: 94 },
      { re: /ee/gi, rep: 'i', note: (w) => `Streamlined 'ee' → 'i' in ${w}`, nat: 93 },
      { re: /aa/gi, rep: 'a', note: (w) => `Simplified 'aa' → 'a' in ${w}`, nat: 93 },
      { re: /u([b-df-hj-np-tv-z])/gi, rep: 'oo$1', note: (w) => `Extended 'u' → 'oo' in ${w}`, nat: 91 },
      { re: /oo/gi, rep: 'u', note: (w) => `Crisp 'oo' → 'u' in ${w}`, nat: 91 },
      { re: /([aeiou])n$/i, rep: '$1nn', note: (w) => `Doubled trailing 'n' in ${w}`, nat: 89 },
      { re: /([aeiou])l$/i, rep: '$1ll', note: (w) => `Doubled trailing 'l' in ${w}`, nat: 92 },
      { re: /([aeiou])s$/i, rep: '$1ss', note: (w) => `Doubled trailing 's' in ${w}`, nat: 89 },
      { re: /([aeiou])r$/i, rep: '$1rr', note: (w) => `Doubled trailing 'r' in ${w}`, nat: 88 },
      { re: /([aeiou])sh$/i, rep: '$1shh', note: (w) => `Added resonant 'h' at end of ${w}`, nat: 88 },
      { re: /([aeiou])h$/i, rep: '$1', note: (w) => `Trimmed silent trailing 'h' in ${w}`, nat: 91 },
      { re: /([aeiou])([nrlstmd])([aeiou])/i, rep: '$1$2$2$3', note: (w, m) => `Doubled '${m[2]}' inside ${w}`, nat: 87 },
      { re: /([b-df-hj-np-tv-z])([nrlstmd])\2/i, rep: '$1$2', note: (w, m) => `Simplified double '${m[2]}' in ${w}`, nat: 91 },
      { re: /sh/i, rep: 's', note: (w) => `Subtle 'sh' → 's' shift in ${w}`, nat: 83 },
      { re: /s([aeiou])/i, rep: 'sh$1', note: (w) => `Warm 's' → 'sh' shift in ${w}`, nat: 82 },
      { re: /ph/i, rep: 'f', note: (w) => `Modernized 'ph' → 'f' in ${w}`, nat: 88 },
      { re: /f/i, rep: 'ph', note: (w) => `Classic 'f' → 'ph' spelling in ${w}`, nat: 84 },
      { re: /y$/i, rep: 'i', note: (w) => `Final 'y' → 'i' refinement in ${w}`, nat: 90 },
      { re: /i$/i, rep: 'ee', note: (w) => `Final 'i' → 'ee' lift in ${w}`, nat: 88 },
      { re: /a$/i, rep: 'ah', note: (w) => `Warm trailing 'ah' in ${w}`, nat: 88 }
    ];

    function applyRuleEachMatch(word, rule) {
      const results = [];
      if (!rule.re.global) {
        const m = word.match(rule.re);
        if (m) {
          const updated = word.replace(rule.re, rule.rep);
          if (updated.toLowerCase() !== word.toLowerCase()) results.push({ updated, m });
        }
        return results;
      }
      const rx = new RegExp(rule.re.source, rule.re.flags);
      let m;
      while ((m = rx.exec(word)) !== null) {
        const before = word.slice(0, m.index);
        const after = word.slice(m.index + m[0].length);
        const repText = rule.rep.replace(/\$(\d)/g, (_, idx) => m[Number(idx)] || '');
        const updated = before + repText + after;
        if (updated.toLowerCase() !== word.toLowerCase()) results.push({ updated, m });
        if (m[0].length === 0) rx.lastIndex += 1;
      }
      return results;
    }

    const step1List = [];
    words.forEach((word, wIdx) => {
      if (word.length < 2) return;
      singleRules.forEach((rule) => {
        applyRuleEachMatch(word, rule).forEach(({ updated, m }) => {
          const copy = [...words];
          copy[wIdx] = updated;
          const full = copy.join(' ');
          const reason = rule.note(word, m);
          addCandidate(full, reason, rule.nat);
          step1List.push({ words: copy, wIdx, reason, nat: rule.nat });
        });
      });
      // Trailing silent 'h' only on natural consonant endings (t, d, k, s)
      if (/[tdks]$/i.test(word) && !/h$/i.test(word)) {
        const copyH = [...words];
        copyH[wIdx] = `${word}h`;
        addCandidate(copyH.join(' '), `Added subtle silent 'h' at end of ${word}`, 87);
        step1List.push({ words: copyH, wIdx, reason: `Added silent 'h' to ${word}`, nat: 87 });
      }
      if (/a$/i.test(word)) {
        const copyAA = [...words];
        copyAA[wIdx] = `${word}a`;
        addCandidate(copyAA.join(' '), `Extended ending 'a' → 'aa' in ${word}`, 86);
      }
    });

    // If multi-word name, also include clean initial-style professional signatures
    if (words.length >= 2) {
      const first = words[0];
      const last = words[words.length - 1];
      addCandidate(`${first[0].toUpperCase()}. ${last}`, 'Professional Initial + Surname format (ideal for signatures & LinkedIn)', 86);
      addCandidate(`${first} ${last[0].toUpperCase()}.`, 'First Name + Surname Initial format (crisp personal brand)', 85);
    }

    // Two-step tweaks across DIFFERENT words (or natural vowel+ending combination) so combinations stay clean & readable
    step1List.slice(0, 18).forEach((s1) => {
      s1.words.forEach((word, wIdx) => {
        if (word.length < 2) return;
        if (wIdx === s1.wIdx && s1.words.length > 1) return; // avoid stacking 2 tweaks on same word when surname exists
        for (let r = 0; r < 11; r++) {
          const rule = singleRules[r];
          applyRuleEachMatch(word, rule).slice(0, 1).forEach(({ updated, m }) => {
            const copy2 = [...s1.words];
            copy2[wIdx] = updated;
            addCandidate(copy2.join(' '), `${s1.reason} + ${rule.note(word, m)}`, Math.max(78, s1.nat - 7));
          });
        }
      });
    });

    return Array.from(candidates.values());
  }

  function scoreNameCandidate(analysis, mulank, bhagyank, goalKey, naturalness) {
    const goal = NAME_GOALS[goalKey] || NAME_GOALS.all;
    let score = 40;

    if (analysis.chVsMulank === 'Harmonious') score += 18;
    else if (analysis.chVsMulank === 'Neutral') score += 6;
    else score -= 12;

    if (analysis.chVsBhagyank === 'Harmonious') score += 16;
    else if (analysis.chVsBhagyank === 'Neutral') score += 5;
    else score -= 10;

    if (analysis.pyVsMulank === 'Harmonious') score += 7;
    if (analysis.pyVsBhagyank === 'Harmonious') score += 6;

    if (CHALDEAN_FAVORABLE.has(analysis.chaldean.compound)) score += 14;
    else if (CHALDEAN_CHALLENGING.has(analysis.chaldean.compound)) score -= 14;

    if (goal.bonusCompounds.has(analysis.chaldean.compound)) score += 10;
    if (goal.targetRoots.includes(analysis.chaldean.root)) score += 9;
    if (goal.targetRoots.includes(analysis.pythagorean.expression)) score += 5;
    if (analysis.pythagorean.expressionMaster) score += 4;

    score += Math.round((naturalness - 85) * 0.45);
    return Math.max(18, Math.min(99, score));
  }

  function detectSupportedGoals(analysis, mulank, bhagyank) {
    const tags = [];
    const chRoot = analysis.chaldean.root;
    const comp = analysis.chaldean.compound;
    const pyExp = analysis.pythagorean.expression;

    if ([1, 3, 5, 8].includes(chRoot) || NAME_GOALS.career.bonusCompounds.has(comp)) {
      tags.push('Career & Authority');
    }
    if ([5, 6, 3, 1].includes(chRoot) || NAME_GOALS.wealth.bonusCompounds.has(comp) || [5, 6, 8].includes(pyExp)) {
      tags.push('Wealth & Business');
    }
    if ([2, 3, 6].includes(chRoot) || NAME_GOALS.relationships.bonusCompounds.has(comp) || [2, 6].includes(pyExp)) {
      tags.push('Relationships & Charm');
    }
    if (analysis.overallMatch === 'Harmonious') {
      tags.push('Birth-Chart Harmony');
    }
    return tags.length ? tags.slice(0, 3) : ['Balanced Growth'];
  }

  function buildSuggestionReasonText(baseAnalysis, sugAnalysis, changeSummary, mulank, bhagyank, goalKey) {
    const goal = NAME_GOALS[goalKey] || NAME_GOALS.all;
    const rootInfo = NUM_PLANET_MAP[sugAnalysis.chaldean.root];
    const mInfo = NUM_PLANET_MAP[mulank];
    const bInfo = NUM_PLANET_MAP[bhagyank];

    const shiftNote = baseAnalysis
      ? `Shifts your Chaldean compound from ${baseAnalysis.chaldean.compound} (Root ${baseAnalysis.chaldean.root}) to ${sugAnalysis.chaldean.compound} → Root ${sugAnalysis.chaldean.root} (${rootInfo.planet}), and sets Pythagorean Expression to ${sugAnalysis.pythagorean.expression}${sugAnalysis.pythagorean.expressionMaster ? ` (Master ${sugAnalysis.pythagorean.expressionMaster})` : ''}.`
      : `Resonates at Chaldean ${sugAnalysis.chaldean.compound} → Root ${sugAnalysis.chaldean.root} (${rootInfo.planet}) and Pythagorean Expression ${sugAnalysis.pythagorean.expression}.`;

    const birthFit = sugAnalysis.overallMatch === 'Harmonious'
      ? `Because ${rootInfo.planet} (Root ${sugAnalysis.chaldean.root}) harmonizes with your Mulank ${mulank} (${mInfo.planet}) and Bhagyank ${bhagyank} (${bInfo.planet}), it smooths public visibility and helps people trust your work faster.`
      : `It balances ${rootInfo.planet} strengths cleanly with your birth numbers (${mulank} & ${bhagyank}), avoiding jarring friction.`;

    const compoundText = getCompoundInsight(sugAnalysis.chaldean.compound, sugAnalysis.chaldean.root);

    return `${shiftNote} ${birthFit} ${goal.summaryLead}: ${compoundText}`;
  }

  function suggestNameSpellings(primaryName, mulank, bhagyank, goalKey) {
    const baseAnalysis = analyzeSingleName(primaryName, mulank, bhagyank);
    const goal = goalKey && NAME_GOALS[goalKey] ? goalKey : 'all';
    const rawCandidates = generateNaturalSpellingTweaks(primaryName);
    if (!rawCandidates.length) return [];

    const scored = rawCandidates.map((cand) => {
      const analysis = analyzeSingleName(cand.text, mulank, bhagyank);
      if (!analysis) return null;
      const fitScore = scoreNameCandidate(analysis, mulank, bhagyank, goal, cand.naturalness);
      return {
        suggestedName: cand.text,
        changeSummary: cand.reason,
        naturalness: cand.naturalness,
        fitScore,
        analysis,
        goalsSupported: detectSupportedGoals(analysis, mulank, bhagyank),
        whyItHelps: buildSuggestionReasonText(baseAnalysis, analysis, cand.reason, mulank, bhagyank, goal)
      };
    }).filter(Boolean);

    // Prefer genuine non-abbreviated spelling variants before initial shortcuts, sorted by fitScore
    scored.sort((a, b) => {
      const aAbbr = a.suggestedName.includes('.') ? 1 : 0;
      const bAbbr = b.suggestedName.includes('.') ? 1 : 0;
      if (aAbbr !== bAbbr && (b.fitScore - a.fitScore) < 12) return aAbbr - bAbbr;
      if (b.fitScore !== a.fitScore) return b.fitScore - a.fitScore;
      return b.naturalness - a.naturalness;
    });

    // Pick up to 5 options with diverse Chaldean roots/compounds so user gets genuine choices to compare
    const picked = [];
    const seenCompound = new Set();
    const seenRootCount = {};

    for (const item of scored) {
      const comp = item.analysis.chaldean.compound;
      const root = item.analysis.chaldean.root;
      if (seenCompound.has(comp)) continue;
      if ((seenRootCount[root] || 0) >= 2 && picked.length < 4) continue;
      if (baseAnalysis && comp === baseAnalysis.chaldean.compound && item.analysis.pythagorean.expression === baseAnalysis.pythagorean.expression) {
        continue;
      }
      seenCompound.add(comp);
      seenRootCount[root] = (seenRootCount[root] || 0) + 1;
      picked.push(item);
      if (picked.length >= 5) break;
    }

    // Fallback if fewer than 3 distinct compounds matched
    if (picked.length < 3) {
      for (const item of scored) {
        if (!picked.some((p) => p.suggestedName.toLowerCase() === item.suggestedName.toLowerCase())) {
          picked.push(item);
          if (picked.length >= 4) break;
        }
      }
    }

    return picked;
  }

  function calculateNameNumerology(primaryName, variantName, mulank, bhagyank, goalKey) {
    const primary = analyzeSingleName(primaryName, mulank, bhagyank);
    const variant = variantName && variantName.trim() ? analyzeSingleName(variantName.trim(), mulank, bhagyank) : null;
    const suggestions = suggestNameSpellings(primaryName, mulank, bhagyank, goalKey || 'all');
    return {
      primary,
      variant,
      goalKey: goalKey || 'all',
      goalMeta: NAME_GOALS[goalKey || 'all'] || NAME_GOALS.all,
      suggestions
    };
  }

  /**
   * 3B. Interactive "What-If" Combination Sandbox (Non-destructive playground)
   */
  function analyzeCombinationSandbox(sandbox, baseNumerology) {
    const sb = sandbox || {};
    const y = Math.max(1900, Math.min(2150, Number(sb.year) || 1995));
    const m = Math.max(1, Math.min(12, Number(sb.month) || 5));
    const d = Math.max(1, Math.min(32, Number(sb.day) || 15));

    const dayCalc = reduceToDigit(d, true);
    const fullSum = sumDigitsOfString(`${y}${String(m).padStart(2, '0')}${String(d).padStart(2, '0')}`);
    const fullCalc = reduceToDigit(fullSum, true);

    const hasMulankOverride = Number(sb.mulankOverride) >= 1 && Number(sb.mulankOverride) <= 9;
    const hasBhagyankOverride = Number(sb.bhagyankOverride) >= 1 && Number(sb.bhagyankOverride) <= 9;

    const mulank = hasMulankOverride ? Number(sb.mulankOverride) : dayCalc.root;
    const mulankMaster = hasMulankOverride ? null : ((d === 11 || d === 22) ? d : dayCalc.master);
    const bhagyank = hasBhagyankOverride ? Number(sb.bhagyankOverride) : fullCalc.root;
    const bhagyankMaster = hasBhagyankOverride ? null : fullCalc.master;

    const mulankInfo = NUM_PLANET_MAP[mulank] || NUM_PLANET_MAP[1];
    const bhagyankInfo = NUM_PLANET_MAP[bhagyank] || NUM_PLANET_MAP[1];
    const mulankBhagyankRel = getNumberRelation(mulank, bhagyank);

    const nameAnalysis = sb.name && String(sb.name).trim()
      ? analyzeSingleName(sb.name, mulank, bhagyank)
      : null;

    // Build Lo Shu counts: DOB digits + optional drivers + optional extra/partner digits
    const dobDigitsStr = `${y}${String(m).padStart(2, '0')}${String(d).padStart(2, '0')}`;
    const dobCounts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 };
    dobDigitsStr.split('').map(Number).filter((x) => x >= 1 && x <= 9).forEach((x) => { dobCounts[x] += 1; });
    if (sb.includeDrivers) {
      dobCounts[mulank] += 1;
      dobCounts[bhagyank] += 1;
    }

    const extraDigitsArr = String(sb.extraDigits || '')
      .replace(/[^1-9]/g, '')
      .split('')
      .map(Number)
      .filter((x) => x >= 1 && x <= 9);

    const extraCounts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 };
    extraDigitsArr.forEach((x) => { extraCounts[x] += 1; });

    const totalCounts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 };
    for (let k = 1; k <= 9; k++) totalCounts[k] = dobCounts[k] + extraCounts[k];

    const cells = LOSHU_LAYOUT.flat().map((digit) => {
      const cnt = totalCounts[digit];
      const addedCnt = extraCounts[digit];
      const fromExtraOnly = dobCounts[digit] === 0 && addedCnt > 0;
      const meaning = LOSHU_DIGIT_MEANINGS[digit];
      return {
        digit,
        count: cnt,
        dobCount: dobCounts[digit],
        extraCount: addedCnt,
        fromExtraOnly,
        repeatedText: cnt > 0 ? String(digit).repeat(cnt) : '—',
        status: cnt === 0 ? 'missing' : (cnt === 1 ? 'present' : 'repeating'),
        meaning
      };
    });

    const baseCounts = (baseNumerology && baseNumerology.loShu && baseNumerology.loShu.counts) || dobCounts;
    const bonusDigitsFilled = [];
    for (let k = 1; k <= 9; k++) {
      if (dobCounts[k] === 0 && totalCounts[k] > 0) bonusDigitsFilled.push(k);
    }
    const missingAfter = [];
    for (let k = 1; k <= 9; k++) {
      if (totalCounts[k] === 0) missingAfter.push(k);
    }

    const planes = LOSHU_PLANES.map((pl) => {
      const basePresent = pl.digits.filter((x) => baseCounts[x] > 0).length;
      const dobPresent = pl.digits.filter((x) => dobCounts[x] > 0).length;
      const totalPresent = pl.digits.filter((x) => totalCounts[x] > 0).length;
      const status = totalPresent === 3 ? 'Complete (3/3)' : (totalPresent === 2 ? 'Partial (2/3)' : (totalPresent === 1 ? 'Developing (1/3)' : 'Unfilled (0/3)'));
      const newlyUnlocked = totalPresent === 3 && dobPresent < 3;
      const upgradedVsMine = totalPresent === 3 && basePresent < 3;
      return { ...pl, presentCount: totalPresent, status, newlyUnlocked, upgradedVsMine };
    });

    const completedPlanes = planes.filter((p) => p.presentCount === 3);
    const unlockedPlanes = planes.filter((p) => p.newlyUnlocked);

    // Synergy score combining Mulank×Bhagyank, Name fit, and Grid completeness
    let synergyScore = 52;
    if (mulankBhagyankRel === 'Harmonious') synergyScore += 14;
    else if (mulankBhagyankRel === 'Friction') synergyScore -= 8;
    else synergyScore += 4;

    if (nameAnalysis) {
      if (nameAnalysis.overallMatch === 'Harmonious') synergyScore += 16;
      else if (nameAnalysis.overallMatch === 'Friction') synergyScore -= 8;
      else synergyScore += 5;
      if (CHALDEAN_FAVORABLE.has(nameAnalysis.chaldean.compound)) synergyScore += 8;
      else if (CHALDEAN_CHALLENGING.has(nameAnalysis.chaldean.compound)) synergyScore -= 6;
    }
    synergyScore += Math.min(14, completedPlanes.length * 4 + (9 - missingAfter.length));
    synergyScore = Math.max(20, Math.min(99, synergyScore));

    const verdictLabel = synergyScore >= 80
      ? 'High Synergy Combination'
      : (synergyScore >= 64 ? 'Balanced & Workable' : 'Dynamic Contrast (Needs Balance)');

    const parts = [];
    parts.push(`This test combination pairs Mulank ${mulank} (${mulankInfo.planet}) with Bhagyank ${bhagyank} (${bhagyankInfo.planet}) — a ${mulankBhagyankRel.toLowerCase()} core rhythm.`);
    if (nameAnalysis) {
      parts.push(`"${nameAnalysis.rawName}" adds Chaldean ${nameAnalysis.chaldean.compound} → Root ${nameAnalysis.chaldean.root} (${nameAnalysis.chaldean.planet}) and Pythagorean Expression ${nameAnalysis.pythagorean.expression}, creating ${nameAnalysis.overallMatch.toLowerCase()} resonance with these birth numbers.`);
    }
    if (bonusDigitsFilled.length) {
      parts.push(`Your extra/partner digits fill missing Lo Shu spot(s) ${bonusDigitsFilled.join(', ')}${unlockedPlanes.length ? ` — unlocking ${unlockedPlanes.map((p) => p.name).join(' & ')}` : ''}.`);
    } else if (completedPlanes.length) {
      parts.push(`Together this Lo Shu grid completes ${completedPlanes.length} full plane(s): ${completedPlanes.map((p) => p.name).join(', ')}.`);
    }

    return {
      dateLabel: `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')} ${(sb.calMode || 'ad').toUpperCase()}`,
      mulank,
      mulankMaster,
      mulankInfo,
      bhagyank,
      bhagyankMaster,
      bhagyankInfo,
      mulankBhagyankRel,
      hasMulankOverride,
      hasBhagyankOverride,
      nameAnalysis,
      cells,
      extraDigitsArr,
      bonusDigitsFilled,
      missingAfter,
      planes,
      completedPlanes,
      unlockedPlanes,
      synergyScore,
      verdictLabel,
      comboNarrative: parts.join(' ')
    };
  }

  /**
   * 4. Lal Kitab Module (Detailed House-Centric Interpretations, Rin Breakdown & Upay)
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

  const LAL_KITAB_HOUSE_THEMES = {
    1: { domain: 'Self, Health & Reputation', vibe: 'personal presence, confidence, and life direction' },
    2: { domain: 'Wealth, Family & Speech', vibe: 'stored resources, ancestral lineage, and spoken honesty' },
    3: { domain: 'Courage, Siblings & Effort', vibe: 'daily initiative, siblings/peers, and communication' },
    4: { domain: 'Home, Mother & Peace', vibe: 'domestic sanctuary, maternal bond, property, and emotional rest' },
    5: { domain: 'Intellect, Creativity & Progeny', vibe: 'creative spark, learning, romance, and children' },
    6: { domain: 'Work, Rivals & Resilience', vibe: 'daily duty, service habits, health discipline, and problem-solving' },
    7: { domain: 'Marriage & Public Partnerships', vibe: 'spouse harmony, business contracts, and mutual trust' },
    8: { domain: 'Transformation & Hidden Reserves', vibe: 'longevity, research, crisis resilience, and shared finances' },
    9: { domain: 'Fortune, Elders & Dharma', vibe: 'mentors, higher philosophy, fatherly grace, and travel' },
    10: { domain: 'Career, Karma & Authority', vibe: 'profession, public standing, and long-term achievement' },
    11: { domain: 'Income, Allies & Fulfillment', vibe: 'financial gains, social circles, and realized ambitions' },
    12: { domain: 'Rest, Sleep & Foreign Horizons', vibe: 'quiet reflection, expenditure balance, dreams, and distant places' }
  };

  const LAL_KITAB_HOUSE_NOTES = {
    Sun: {
      good: [1, 4, 5, 8, 9, 11],
      core: 'vitality, dignity, fatherly grace, and honest leadership',
      benefic: 'Grants clear self-respect, straightforward integrity, leadership trust, and support from seniors or institutions.',
      shadow: 'If strained or unsupported, can bring impatience with authority, over-pride, or energy dips from irregular sleep.',
      upay: {
        default: 'Offer morning water (Arghya) to the rising Sun, maintain honest commitments, and avoid harsh arrogance.',
        kendra: 'Keep copper vessel water at night and drink or water plants at dawn; show gratitude toward father figures.',
        dusthana: 'Offer wheat or jaggery gently on Sundays and wear clean bright morning colors; never start major tasks in anger.'
      }
    },
    Moon: {
      good: [1, 2, 3, 4, 7, 9],
      core: 'mind, mother, emotional calm, and liquid cashflow',
      benefic: 'Supports intuition, warm maternal/family care, artistic sensitivity, and steady liquid cashflow.',
      shadow: 'Under stress or malefic company, can create over-thinking, restless sleep, or fluctuating savings.',
      upay: {
        default: 'Touch mother’s or elders’ feet respectfully, conserve clean drinking water, and keep silver near your workspace.',
        kendra: 'Sip water from a silver or spotless glass tumbler and nurture plants calmly in the evening.',
        dusthana: 'Donate milk, rice, or white sweets occasionally on Mondays and avoid wasting clean water at home.'
      }
    },
    Mars: {
      good: [1, 2, 3, 5, 6, 9, 10],
      core: 'courage, siblings, physical stamina, and protective drive',
      benefic: 'Energizes bold initiative, property instincts, athletic vigor, and loyal defense of family and peers.',
      shadow: 'When restless (Mars Bad), can show up as sharp impatience, sibling/partner arguments, or rushed financial risks.',
      upay: {
        default: 'Channel energy into daily movement, speak gently with younger siblings/peers, and share sweet treats (jaggery/boondi) kindly.',
        kendra: 'Keep kitchen spaces tidy, avoid eating rushed standing meals, and practice 5 calm breaths before heated replies.',
        dusthana: 'Donate red lentils or sweet food quietly on Tuesdays and keep sharp tools neatly stored away from sleeping spaces.'
      }
    },
    Mercury: {
      good: [1, 2, 4, 5, 6, 7],
      core: 'intellect, trade, clear speech, and sisters/daughters',
      benefic: 'Sharpens wit, persuasion, commercial skill, accurate paperwork, and harmonious ties with sisters or daughters.',
      shadow: 'When scattered or afflicted, can manifest as nervous over-analysis, messy finances, or promises made too quickly.',
      upay: {
        default: 'Keep oral hygiene crisp, honor promises made in conversation, and care for green leafy plants at home.',
        kendra: 'Support sisters, daughters, or students with thoughtful small gifts and keep financial ledgers organized.',
        dusthana: 'Feed green fodder to cows/birds on Wednesdays and keep broken or unused electronics out of your bedroom.'
      }
    },
    Jupiter: {
      good: [1, 2, 4, 5, 8, 9, 12],
      core: 'wisdom, ancestors, ethical wealth, and peaceful guidance',
      benefic: 'Attracts trustworthy mentors, steady prosperity, good character, and natural protection during tight corners.',
      shadow: 'When weighed down by crowding in 6/10, can lead to feeling under-appreciated or postponing wise advice for quick shortcuts.',
      upay: {
        default: 'Apply a pinch of turmeric/saffron water on forehead or respect teachers/elders; keep sacred books elevated and dust-free.',
        kendra: 'Donate yellow lentils (chana dal) or saffron/turmeric calmly on Thursdays and share honest wisdom freely.',
        dusthana: 'Offer gratitude at a clean sacred space/temple, plant or water a peepal/banana tree, and avoid boasting.'
      }
    },
    Venus: {
      good: [1, 2, 3, 4, 7, 12],
      core: 'spouse harmony, artistry, comfort, and steady prosperity',
      benefic: 'Cultivates charm, tasteful home surroundings, affectionate marriage warmth, and smooth commercial appeal.',
      shadow: 'When tested in 6/9-type seats, can lean toward comfort spending, neglecting self-care, or unspoken partnership friction.',
      upay: {
        default: 'Keep personal attire crisp, ironed, and clean; speak appreciatively with your spouse or loved ones daily.',
        kendra: 'Care for white flowers or feed birds/cows respectfully on Fridays; keep bedroom uncluttered and soothing.',
        dusthana: 'Donate fragrant white items (curd, rice, or clean cotton cloth) quietly and practice calm mutual respect at home.'
      }
    },
    Saturn: {
      good: [2, 3, 7, 8, 10, 11, 12],
      core: 'endurance, buildings/assets, fairness, and karmic reward',
      benefic: 'Builds lasting assets, real-estate instincts, deep craftsmanship, fairness toward workers, and major career longevity.',
      shadow: 'When hurried or neglected, can feel like slow recognition, shoulder/joint tension, or holding onto stubborn worry.',
      upay: {
        default: 'Treat helpers, drivers, and service workers with genuine respect; avoid cutting corners or misleading vulnerable people.',
        kendra: 'Light a small sesame/mustard oil lamp calmly on Saturday evenings and keep footwear neatly organized.',
        dusthana: 'Offer mustard oil, black sesame, or warm meals to people in need on Saturdays and keep living corners well-aired.'
      }
    },
    Rahu: {
      good: [3, 6, 11, 12],
      core: 'unconventional breakthroughs, foreign reach, and sharp foresight',
      benefic: 'Sparks inventive problem-solving, bold technology/foreign breakthroughs, and unexpected rise in competitive arenas.',
      shadow: 'If agitated, creates sudden mental overthinking, foggy illusions about quick money, or clutter at home.',
      upay: {
        default: 'Keep your bedsheet, workspace, and stairways completely clutter-free; feed stray dogs or birds periodically.',
        kendra: 'Keep a small clean solid silver piece or square near you and verify financial contracts calmly without rushing.',
        dusthana: 'Avoid hoarding broken metal/clutter under the bed; offer coconut or coarse grains quietly in charity and sleep on time.'
      }
    },
    Ketu: {
      good: [4, 6, 9, 12],
      core: 'intuition, spiritual depth, sons/mentees, and quiet clarity',
      benefic: 'Deepens razor-sharp intuition, research focus, spiritual calm, and detachment from petty distractions.',
      shadow: 'If unsettled, can show up as sudden restlessness, cold distance with peers, or unexplained foot/joint sensitivity.',
      upay: {
        default: 'Feed two-toned dogs or street animals kindly, keep a clean warm towel/blanket donated occasionally, and practice quiet breathwork.',
        kendra: 'Honor mentors and spiritual teachers with humility and avoid abrupt impulsive exits from solid commitments.',
        dusthana: 'Donate black-and-white sesame sweets or warm blankets simply, and step outside barefoot on clean morning grass.'
      }
    }
  };

  function getLalKitabHouseSlot(h) {
    if ([1, 4, 7, 10].includes(h)) return 'kendra';
    if ([6, 8, 12].includes(h)) return 'dusthana';
    return 'default';
  }

  function analyzeLalKitab(kundali) {
    const p = kundali.planets;
    const h = (id) => p[id].d1House;

    // Count occupancy & check Lal Kitab house connections (1-7 opposition + co-occupancy)
    const houseCount = {};
    for (let i = 1; i <= 12; i++) houseCount[i] = 0;
    Lore.PLANET_ORDER.forEach((pid) => { houseCount[h(pid)] += 1; });

    const placements = Lore.PLANET_ORDER.map((pid) => {
      const ep = p[pid];
      const lkHouse = ep.d1House;
      const isPakka = LAL_KITAB_PAKKA_GHAR[pid].includes(lkHouse);
      const lkRule = LAL_KITAB_HOUSE_NOTES[pid];
      const houseMeta = LAL_KITAB_HOUSE_THEMES[lkHouse];
      const isFavorableHouse = lkRule.good.includes(lkHouse);
      const slot = getLalKitabHouseSlot(lkHouse);
      const status = isPakka ? 'Pakka Ghar (Anchored)' : (isFavorableHouse ? 'Supportive House' : 'Requires Conscious Upay');

      // Lal Kitab "Awakened" vs "Quiet/Sleeping (Soya Hua)" indicator:
      // A planet awakens when sharing its house, opposing an occupied 7th-away house, or sitting in its Pakka Ghar.
      const oppHouse = ((lkHouse + 5) % 12) + 1;
      const isAwakened = isPakka || houseCount[lkHouse] >= 2 || houseCount[oppHouse] >= 1;
      const awakeningState = isAwakened ? 'Awakened (Active)' : 'Quiet (Waiting for Habit/Trigger)';
      const awakeningNote = isAwakened
        ? (isPakka
          ? `Sitting in its own Pakka Ghar (House ${lkHouse}), ${pid} is naturally awake and steady—its ${lkRule.core} themes activate cleanly on their own.`
          : `Awakened by co-occupancy or 7th-house link (H${oppHouse}), meaning ${pid} expresses its ${houseMeta.domain.toLowerCase()} lessons visibly in daily life.`)
        : `Sitting solo without direct house-aspect pressure, ${pid} behaves like a calm "quiet/sleeping" planet—its ${lkRule.core} gifts stay gentle until you consciously activate them through routine and the Upay below.`;

      const beneficExpression = `In House ${lkHouse} (${houseMeta.domain}), ${pid} brings ${lkRule.benefic.charAt(0).toLowerCase()}${lkRule.benefic.slice(1)} Especially highlights ${houseMeta.vibe}.`;
      const shadowCaution = `${lkRule.shadow} In House ${lkHouse}, watch how this touches ${houseMeta.domain.toLowerCase()}.`;
      const specificUpay = lkRule.upay[slot] || lkRule.upay.default;

      return {
        planet: pid,
        sanskrit: ep.info.sanskrit,
        house: lkHouse,
        houseDomain: houseMeta.domain,
        pakkaHouses: LAL_KITAB_PAKKA_GHAR[pid],
        parashariSign: ep.rashi.id,
        status,
        isPakka,
        isFavorableHouse,
        isAwakened,
        awakeningState,
        awakeningNote,
        beneficExpression,
        shadowCaution,
        specificUpay,
        note: `House ${lkHouse} (${houseMeta.domain}): ${lkRule.core.charAt(0).toUpperCase()}${lkRule.core.slice(1)}.`
      };
    });

    // Expanded Karmic Debts (Rin) Checks based on Lal Kitab principles
    const rinList = [
      {
        name: 'Pitri Rin (Ancestral / Wisdom Debt)',
        active: [2, 5, 9, 12].includes(h('Mercury')) || [2, 5, 9, 12].includes(h('Venus')) || [2, 5, 9, 12].includes(h('Rahu')) || h('Jupiter') === 6 || h('Jupiter') === 10,
        trigger: `Checked Jupiter (H${h('Jupiter')}) & ancestral houses 2/5/9/12 (Mercury H${h('Mercury')}, Venus H${h('Venus')}, Rahu H${h('Rahu')}).`,
        whyTriggered: `In Lal Kitab, Houses 2, 5, 9, and 12 belong naturally to Jupiter (lineage, elders, teachers, and ethical legacy). When Mercury, Venus, or Rahu occupies these seats—or Jupiter sits in House 6 or 10—the chart signals a Pitri Rin lesson to consciously honor ancestral wisdom.`,
        dailyLifeSigns: 'Can show up as delayed recognition from mentors/elders, unexpected gray/white maintenance expenses around old family property, or feeling disconnected from family traditions until consciously bridged.',
        meaning: 'Indicates lessons around honoring family heritage, elders, teachers, and ethical commitments across generations.',
        remedy: 'Offer gratitude and simple charity (yellow lentils, turmeric, or books) with family participation; keep sacred spaces clean and respect elders.',
        stepByStepUpay: [
          'Pool small voluntary contributions from family members occasionally to donate food, books, or support a local place of learning or temple.',
          'Keep elders’ blessings active—touch their feet or call regularly, and never let sacred texts gather dust in neglect.',
          'Light a clean ghee lamp calmly at dusk or offer yellow chana dal on Thursdays.'
        ]
      },
      {
        name: 'Matri Rin (Maternal & Emotional Debt)',
        active: h('Ketu') === 4 || h('Saturn') === 4 || (h('Moon') === 4 && (h('Rahu') === 4 || h('Ketu') === 4)) || h('Moon') === 8,
        trigger: `Checked 4th House (Home/Mother) & Moon (H${h('Moon')}, Ketu H${h('Ketu')}, Saturn H${h('Saturn')}).`,
        whyTriggered: `House 4 and the Moon govern maternal nourishment, domestic peace, and clean water. Ketu or Saturn in House 4, Moon in House 8, or Moon paired with Rahu/Ketu in House 4 highlights karmic care around emotional grounding and home sanctuary.`,
        dailyLifeSigns: 'May surface as domestic restlessness, worry over mother’s health/comfort, leaking home plumbing/water waste, or feeling emotionally unsettled even when career goes well.',
        meaning: 'Highlights sensitivity around maternal care, domestic peace, or clean water conservation.',
        remedy: 'Serve mother or maternal figures thoughtfully, avoid wasting clean water, and keep a quiet, clutter-free sanctuary at home.',
        stepByStepUpay: [
          'Fix dripping taps immediately and avoid wasting clean water anywhere at home.',
          'Serve your mother or maternal elders warmly, and keep clean milk or silver utensils calmly honored.',
          'Keep the northeast and center of your home airy, spotless, and free of stagnant clutter.'
        ]
      },
      {
        name: 'Stri Rin (Spouse & Partnership Debt)',
        active: h('Sun') === 2 || h('Sun') === 7 || h('Moon') === 2 || h('Rahu') === 2 || h('Rahu') === 7 || h('Venus') === 6,
        trigger: `Checked Venus (H${h('Venus')}) & partnership/family houses 2/7 (Sun H${h('Sun')}, Rahu H${h('Rahu')}).`,
        whyTriggered: `Venus and Houses 2 & 7 reflect family harmony and mutual dignity in marriage/partnerships. Placements such as Venus in House 6 or Sun/Rahu in House 2 or 7 trigger Stri Rin—teaching patient, respectful partnership habits.`,
        dailyLifeSigns: 'Can appear as sharp words during tired evenings, recurring misunderstandings about shared finances/household roles, or taking a partner’s quiet support for granted.',
        meaning: 'Points to karmic lessons in mutual respect, speaking gently in partnerships, and honoring commitments.',
        remedy: 'Practice calm, respectful speech at home; feed birds or cows white grains/fodder and keep personal attire neat and fresh.',
        stepByStepUpay: [
          'Speak appreciatively and calmly during disagreements—never mock or dismiss a spouse or partner.',
          'Keep personal clothes, shoes, and bedroom sheets freshly laundered and neat.',
          'Occasionally feed birds or cows white rice, millet, or green fodder on Fridays with family harmony in mind.'
        ]
      },
      {
        name: 'Kanya / Bua Rin (Sisters, Daughters & Intellect)',
        active: h('Moon') === 3 || h('Moon') === 6 || h('Mars') === 3 || h('Rahu') === 3 || h('Saturn') === 3 || h('Mercury') === 8 || h('Mercury') === 12,
        trigger: `Checked Mercury (H${h('Mercury')}) & 3rd/6th houses (Moon H${h('Moon')}, Mars H${h('Mars')}, Saturn H${h('Saturn')}).`,
        whyTriggered: `Mercury and Houses 3 & 6 represent sisters, daughters, nieces, speech, and contracts. Moon, Mars, Rahu, or Saturn in House 3/6 (or Mercury in House 8/12) prompts mindful kindness and honest communication.`,
        dailyLifeSigns: 'Often manifests as communication friction with siblings/extended relatives, nervous hesitation before speaking up, or missed opportunities from unclear verbal commitments.',
        meaning: 'Calls for warm support toward sisters, daughters, nieces, and honest communication.',
        remedy: 'Offer thoughtful small gifts or kindness to sisters/young girls, care for green plants, and keep promises made in conversation.',
        stepByStepUpay: [
          'Offer sincere support, small sweets, or educational gifts to sisters, daughters, nieces, or young girls periodically.',
          'Keep only realistic promises in conversation and verify written details calmly.',
          'Tend healthy green plants near your study/work desk and feed birds green moong/millet on Wednesdays.'
        ]
      },
      {
        name: 'Swa-Karma Rin (Self-Discipline & Action Debt)',
        active: h('Venus') === 5 || h('Saturn') === 5 || h('Rahu') === 1 || h('Saturn') === 1,
        trigger: `Checked 1st & 5th houses (Saturn H${h('Saturn')}, Rahu H${h('Rahu')}, Venus H${h('Venus')}).`,
        whyTriggered: `Houses 1 and 5 govern personal character, creative judgment, and integrity under pressure. Saturn or Rahu in House 1, or Saturn/Venus in House 5 checks whether patience and humility guide your self-expression.`,
        dailyLifeSigns: 'Can feel like impatience when progress is gradual, over-focus on image, or repeating the same tough lessons until consistent routines replace shortcuts.',
        meaning: 'Encourages humility, steady ethical labor, and releasing shortcuts or stubborn pride.',
        remedy: 'Practice consistent service to working people/elders, feed stray dogs or birds, and maintain steady daily routines.',
        stepByStepUpay: [
          'Respect honest working people, junior staff, and elders equally—tip fairly and keep arrogance out of leadership.',
          'Keep your promises to yourself: regular waking hours, honest work ethics, and calm self-accountability.',
          'Feed stray dogs or birds simple bread/grain kindly on Saturdays.'
        ]
      }
    ];

    const activeDebts = rinList.filter((r) => r.active);
    const remedies = activeDebts.length
      ? activeDebts.map((r) => ({ title: r.name, action: r.remedy, steps: r.stepByStepUpay }))
      : [{
          title: 'Balanced Baseline (No Major Rin Flagged)',
          action: 'Continue daily gratitude, feeding birds/animals occasionally, keeping home clean, and practicing honest speech.',
          steps: [
            'Keep living spaces airy and free of stagnant broken items.',
            'Practice respectful speech with family, partners, and service workers.',
            'Share simple voluntary charity (food, water, or books) during auspicious festivals.'
          ]
        }];

    const pakkaCount = placements.filter((x) => x.isPakka).length;
    const awakenedCount = placements.filter((x) => x.isAwakened).length;
    const quietPlanets = placements.filter((x) => !x.isAwakened).map((x) => `${x.planet} (H${x.house})`);
    const pakkaPlanets = placements.filter((x) => x.isPakka).map((x) => `${x.planet} (H${x.house})`);

    const pakkaAndSleepingOverview = {
      pakkaCount,
      pakkaPlanets,
      awakenedCount,
      quietCount: placements.length - awakenedCount,
      quietPlanets,
      pakkaExplanation: 'In Lal Kitab, every planet has one or more Pakka Ghar ("permanent home"). When a planet sits in its Pakka Ghar, it feels naturally settled and protective—like someone working from their own well-organized office.',
      sleepingExplanation: 'A planet sitting solo without house-sharing or direct 7th-house opposition pressure is described as "Quiet / Sleeping (Soya Hua)". This is NOT negative—it simply waits calmly to be awakened through everyday positive habits, Upay, or supportive age/transit cycles.'
    };

    return {
      placements,
      rinList,
      activeDebts,
      activeDebtNames: activeDebts.map((d) => d.name.split(' (')[0]),
      remedies,
      pakkaAndSleepingOverview,
      disclaimer: 'Lal Kitab Upay are traditional cultural and mindfulness practices designed for positive habit alignment—not medical, legal, or financial guarantees.'
    };
  }

  function buildBrowsedNumerology(browserState, birthInput, kundali, options) {
    const opts = options || {};
    const bs = browserState || {};
    const base = birthInput || {};
    const calMode = opts.calMode === 'bs' ? 'bs' : 'ad';
    const conv = opts.bsConverter || {};

    let adY = Number(base.year) || 1995;
    let adM = Number(base.month) || 5;
    let adD = Number(base.day) || 15;
    let bsDate = (kundali && kundali.bsDate) || (conv.adToBs ? conv.adToBs(adY, adM, adD) : null);

    const bY = Number(bs.year);
    const bM = Number(bs.month);
    const bD = Number(bs.day);
    if (bY && bM && bD) {
      if (calMode === 'bs' && conv.bsToAd) {
        bsDate = {
          ...(bsDate || {}),
          year: bY,
          month: bM,
          day: bD,
          monthName: (conv.BS_MONTHS && conv.BS_MONTHS[bM - 1]) || (bsDate && bsDate.monthName) || `Month ${bM}`
        };
        const adConv = conv.bsToAd(bY, bM, bD);
        if (adConv && adConv.year) {
          adY = adConv.year;
          adM = adConv.month;
          adD = adConv.day;
        }
        if (conv.adToBs) {
          const normBs = conv.adToBs(adY, adM, adD);
          if (normBs && normBs.monthName) bsDate.monthName = normBs.monthName;
        }
      } else {
        adY = bY;
        adM = bM;
        adD = bD;
        if (conv.adToBs) {
          bsDate = conv.adToBs(adY, adM, adD);
        }
      }
    }

    const now = new Date();
    const bsNow = conv.adToBs ? conv.adToBs(now.getFullYear(), now.getMonth() + 1, now.getDate()) : null;

    const birthNum = calculateBirthNumerology(adY, adM, adD, kundali, {
      calMode,
      bsDate,
      bsNow,
      mulankOverride: bs.mulankOverride,
      bhagyankOverride: bs.bhagyankOverride
    });

    const activeY = calMode === 'bs' && bsDate ? bsDate.year : adY;
    const activeM = calMode === 'bs' && bsDate ? bsDate.month : adM;
    const activeD = calMode === 'bs' && bsDate ? bsDate.day : adD;
    const loShu = calculateLoShuGrid(
      activeY,
      activeM,
      activeD,
      birthNum.mulank,
      birthNum.bhagyank,
      Boolean(opts.includeDrivers),
      {
        calMode,
        dateLabel: birthNum.activeDateLabel,
        extraDigits: bs.extraDigits || ''
      }
    );

    const activeName = bs.name !== undefined ? bs.name : (base.name || 'Sample Chart');
    const nameNum = calculateNameNumerology(
      activeName,
      opts.variantName || '',
      birthNum.mulank,
      birthNum.bhagyank,
      opts.goalKey || 'all'
    );

    const baseBs = (kundali && kundali.bsDate) || (conv.adToBs ? conv.adToBs(base.year, base.month, base.day) : null);
    const baseY = calMode === 'bs' && baseBs ? baseBs.year : Number(base.year);
    const baseM = calMode === 'bs' && baseBs ? baseBs.month : Number(base.month);
    const baseD = calMode === 'bs' && baseBs ? baseBs.day : Number(base.day);

    const isCustom = Boolean(
      (bY && bY !== baseY) ||
      (bM && bM !== baseM) ||
      (bD && bD !== baseD) ||
      (bs.name !== undefined && String(bs.name).trim() !== String(base.name || '').trim()) ||
      (bs.mulankOverride && bs.mulankOverride !== 'auto') ||
      (bs.bhagyankOverride && bs.bhagyankOverride !== 'auto') ||
      String(bs.extraDigits || '').replace(/[^1-9]/g, '').length > 0
    );

    return {
      birthNum,
      loShu,
      nameNum,
      isCustom,
      activeName,
      adDate: { year: adY, month: adM, day: adD },
      bsDate
    };
  }

  global.JyotishNumerologyLalKitab = {
    NUM_PLANET_MAP,
    LOSHU_LAYOUT,
    LOSHU_DIGIT_MEANINGS,
    NAME_GOALS,
    calculateBirthNumerology,
    calculateLoShuGrid,
    calculateNameNumerology,
    suggestNameSpellings,
    analyzeCombinationSandbox,
    buildBrowsedNumerology,
    analyzeLalKitab
  };
})(window);
