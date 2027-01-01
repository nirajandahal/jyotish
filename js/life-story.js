/**
 * Jyotish Vidya Peeth — Personalised Life Story & Vedic Astrology Journey Engine + Renderer
 * Synthesizes actual sidereal calculations into a continuous, transparent 8-chapter narrative
 * while cleanly separating Astronomical Facts, Traditional Interpretations, and Uncertainty.
 */
(function (global) {
  'use strict';

  const Eph = global.JyotishEphemeris;
  const Lore = global.JyotishLore;
  const Engine = global.JyotishEngine;

  const REFLECTION_STORAGE_KEY = 'jyotish_story_reflections_v1';

  const PLANET_STORY_VOICES = {
    Sun: {
      role: 'vitality, confidence, purpose, and visible leadership',
      pastTheme: 'clarifying who you stand for, taking ownership of your path, and testing personal pride versus quiet confidence',
      currentFocus: 'stepping into greater clarity, taking visible responsibility, and honoring integrity over external applause',
      futureInvite: 'invites stronger self-direction, dignified leadership, and aligning daily choices with core principles'
    },
    Moon: {
      role: 'emotional sensitivity, intuition, home roots, and mental rhythm',
      pastTheme: 'learning what brings real emotional safety, navigating changing moods or family chapters, and building inner steadiness',
      currentFocus: 'tending closely to emotional balance, close family bonds, and trusting calm intuition before major decisions',
      futureInvite: 'encourages nurturing supportive routines, emotional honesty, and creative or caregiving expression'
    },
    Mars: {
      role: 'courage, direct action, physical drive, and problem-solving grit',
      pastTheme: 'testing patience through fast action, independent efforts, and learning when to push boldly versus pause',
      currentFocus: 'channeling strong determination into constructive goals, physical vitality, and clear personal boundaries',
      futureInvite: 'brings decisive momentum around independent initiatives, craftsmanship, and courageous problem-solving'
    },
    Mercury: {
      role: 'analytical thought, speech, practical skill, commerce, and curiosity',
      pastTheme: 'gathering skills, adapting through conversation or education, and figuring out how to turn ideas into practical systems',
      currentFocus: 'sharpening communication, writing or commercial planning, learning agile skills, and sorting noisy details from signal',
      futureInvite: 'highlights learning, versatile problem-solving, negotiation, and building clear intellectual bridges'
    },
    Jupiter: {
      role: 'wisdom, mentorship, ethical growth, generosity, and long-horizon vision',
      pastTheme: 'seeking meaning beyond routine tasks, finding helpful mentors or teachers, and expanding through study or responsibility',
      currentFocus: 'broadening your long-term outlook through teaching, steady integrity, advisory roles, and thoughtful optimism',
      futureInvite: 'opens space for wiser perspective, principled expansion, mentorship, and deeper philosophical alignment'
    },
    Venus: {
      role: 'affection, artistic sensibility, harmony, comfort, and relational grace',
      pastTheme: 'exploring close partnerships, refining personal taste, and balancing pleasure with steady commitment',
      currentFocus: 'cultivating genuine warmth in relationships, creative refinement, and harmonious financial and lifestyle habits',
      futureInvite: 'emphasizes collaboration, relationship maturity, aesthetic appreciation, and balanced prosperity'
    },
    Saturn: {
      role: 'patience, structured discipline, endurance, duty, and earned mastery',
      pastTheme: 'carrying real responsibilities early or steadily, building resilience through delay, and learning what endures over shortcuts',
      currentFocus: 'rewarding patient consistency, realistic planning, humility under pressure, and methodical long-term craft',
      futureInvite: 'encourages steady institutional building, durable habits, and turning consistent effort into lasting authority'
    },
    Rahu: {
      role: 'unconventional ambition, curiosity across boundaries, and sudden turning points',
      pastTheme: 'stepping outside familiar patterns, navigating intense desires or unfamiliar environments, and discovering non-traditional strengths',
      currentFocus: 'bridging bold experimentation with grounded judgment—avoiding scattered urgency while pursuing modern or global avenues',
      futureInvite: 'may stir fresh ambition, cross-cultural exposure, technological innovation, or breaking out of predictable routines'
    },
    Ketu: {
      role: 'inward insight, quiet detachment, spiritual discernment, and specialized depth',
      pastTheme: 'shedding roles that no longer fit deeply, questioning surface success, and uncovering quiet inner intuition',
      currentFocus: 'favoring specialized mastery, honest self-reflection, simplicity, and letting go of unnecessary approval-seeking',
      futureInvite: 'points toward deeper inner clarity, contemplative wisdom, research depth, and uncluttered priorities'
    }
  };

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function ord(n) {
    const num = Number(n);
    if (num === 1) return '1st';
    if (num === 2) return '2nd';
    if (num === 3) return '3rd';
    return `${num}th`;
  }

  function loadReflections() {
    try {
      const raw = localStorage.getItem(REFLECTION_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return (parsed && typeof parsed === 'object') ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  function saveReflection(key, status, note) {
    const all = loadReflections();
    all[key] = {
      status,
      note: String(note || '').trim().slice(0, 320),
      updatedAt: new Date().toISOString()
    };
    try {
      localStorage.setItem(REFLECTION_STORAGE_KEY, JSON.stringify(all));
    } catch (_) { /* ignore storage quota */ }
    return all;
  }

  function houseDomainShort(hNum) {
    const full = Engine.HOUSE_PLAIN_DOMAINS[hNum] || 'everyday experience';
    return full.split(',').slice(0, 2).join(', ');
  }

  function describePlanetBasis(p, isUnk, kundali) {
    if (!p) return '';
    const ruled = (p.funcNature && p.funcNature.ruledHouses && p.funcNature.ruledHouses.length)
      ? `ruling the ${p.funcNature.ruledHouses.map(ord).join(' & ')} house${p.funcNature.ruledHouses.length > 1 ? 's' : ''}`
      : 'acting as a nodal amplifier';
    const placement = isUnk
      ? `in ${p.rashi.english} (${p.rashi.id}, ${p.dms})`
      : `in the ${ord(p.d1House)} house (${houseDomainShort(p.d1House)}) inside ${p.rashi.english} (${p.rashi.id}, ${p.dms})`;
    const dignityClean = p.dignity ? p.dignity.split('(')[0].trim() : 'Balanced';
    const conds = [dignityClean];
    if (p.retrograde && p.id !== 'Rahu' && p.id !== 'Ketu') conds.push('Retrograde');
    if (p.combust) conds.push('Combust');
    if (p.vargottama) conds.push('Vargottama');
    if (!isUnk && kundali && kundali.houses[p.d1House - 1]) {
      const mates = kundali.houses[p.d1House - 1].residents.filter((r) => r.id !== p.id).map((r) => r.id);
      if (mates.length) conds.push(`with ${mates.join(' & ')}`);
    }
    return `${p.id} sits ${placement}${isUnk ? '' : `, ${ruled}`} [${conds.join(' · ')}].`;
  }

  function formatPlanetConditionSimple(p, isUnk) {
    if (!p) return '';
    const domain = isUnk ? p.rashi.english : `${ord(p.d1House)} house themes (${houseDomainShort(p.d1House)})`;
    const voice = PLANET_STORY_VOICES[p.id] || PLANET_STORY_VOICES.Sun;
    return `${p.id} connects ${voice.role} directly to ${domain}, colored by ${p.rashi.english}'s ${p.rashi.traits.split(',').slice(0, 2).join(' and ').toLowerCase()} tone.`;
  }

  /**
   * Scan upcoming 10 years dynamically using actual Dasha/Antardasha transitions,
   * Varshaphal Muntha placement, and Gochar Jupiter/Saturn alignments.
   */
  function computeStandoutYear(kundali, gocharData, nowJD, currentYear) {
    const b = kundali.birthInput || {};
    const tz = Number.isFinite(b.tz) ? b.tz : 5.75;
    const isUnk = Boolean(b.unknownTime);
    const activeChain = Engine.findActiveDashaChain(kundali.dashaRoot, nowJD);
    const activeMD = activeChain[0] || kundali.dashaRoot.periods[0];
    const subPeriods = Engine.generateSubDashas(activeMD, tz);

    const candidates = [];
    for (let offset = 0; offset < 10; offset++) {
      const yr = currentYear + offset;
      const midJD = Eph.toJulianDayUTC(yr, 6, 15, 12, 0, 0, 0);
      const chainAtYr = Engine.findActiveDashaChain(kundali.dashaRoot, midJD);
      const mdAtYr = chainAtYr[0] || activeMD;
      const adAtYr = chainAtYr[1] || mdAtYr;

      // Count major MD or AD boundaries falling inside calendar year
      const jan1JD = Eph.toJulianDayUTC(yr, 1, 1, 0, 0, 0, 0);
      const dec31JD = Eph.toJulianDayUTC(yr, 12, 31, 23, 59, 0, 0);
      const mdStarts = kundali.dashaRoot.periods.filter((p) => p.startJD >= jan1JD && p.startJD <= dec31JD);
      const subsForYearMD = Engine.generateSubDashas(mdAtYr, tz);
      const adStarts = subsForYearMD.filter((p) => p.startJD >= jan1JD && p.startJD <= dec31JD && p.planet !== mdAtYr.planet);

      let score = 0;
      const reasons = [];
      const panditReasons = [];

      if (mdStarts.length) {
        score += 40;
        reasons.push(`A rare major chapter change begins (${mdStarts[0].planet} Mahadasha opens around ${mdStarts[0].startLabel}).`);
        panditReasons.push(`Mahadasha transition to ${mdStarts[0].planet} (${mdStarts[0].startLabel}).`);
      }
      if (adStarts.length) {
        score += 18;
        reasons.push(`Your sub-chapter shifts into ${mdAtYr.planet}–${adStarts[0].planet} (${adStarts[0].startLabel}), refreshing daily priorities.`);
        panditReasons.push(`Antardasha shift: ${mdAtYr.planet}–${adStarts[0].planet} begins ${adStarts[0].startLabel}.`);
      }

      const adPlanet = kundali.planets[adAtYr.planet];
      if (adPlanet && adPlanet.dignityScore >= 1) {
        score += 10;
        reasons.push(`${adAtYr.planet} carries solid dignity in ${adPlanet.rashi.english}, supporting steadier traction.`);
        panditReasons.push(`${adAtYr.planet} holds ${adPlanet.dignity} (score ${adPlanet.dignityScore}).`);
      }

      let varsha = null;
      if (!isUnk) {
        varsha = Engine.calculateVarshaphal(kundali, yr);
        if ([1, 5, 7, 9, 10, 11].includes(varsha.munthaHouse)) {
          score += 14;
          reasons.push(`Your annual solar cycle activates your ${ord(varsha.munthaHouse)} house (${houseDomainShort(varsha.munthaHouse)}).`);
          panditReasons.push(`Varshaphal Muntha occupies H${varsha.munthaHouse} (${varsha.munthaRashi.id}), Varshesh: ${varsha.varshesh}.`);
        }
      }

      // Evaluate mid-year Jupiter & Saturn transit against Natal Moon & Lagna
      const opts = { ayanamsaMode: b.ayanamsaMode || 'lahiri', trueNode: Boolean(b.trueNode) };
      const midPos = Eph.calculatePositions(midJD, b.lat, b.lon, opts);
      const trJupFromMoon = Engine.houseOf(midPos.planets.Jupiter.rashiIndex, kundali.planets.Moon.rashiIndex);
      const trSatFromMoon = Engine.houseOf(midPos.planets.Saturn.rashiIndex, kundali.planets.Moon.rashiIndex);
      if ([2, 5, 7, 9, 11].includes(trJupFromMoon)) {
        score += 10;
        reasons.push(`Transiting Jupiter travels favorably (${ord(trJupFromMoon)} from your Moon), widening opportunities.`);
        panditReasons.push(`Gochar Jupiter in ${Lore.RASHIS[midPos.planets.Jupiter.rashiIndex].id} (${ord(trJupFromMoon)} from Moon).`);
      }
      if ([1, 4, 8, 12].includes(trSatFromMoon)) {
        score += 5;
        reasons.push(`Saturn invites mature restructuring and patient grounding during this window.`);
        panditReasons.push(`Gochar Saturn ${ord(trSatFromMoon)} from Moon (${Lore.RASHIS[midPos.planets.Saturn.rashiIndex].id}).`);
      }

      candidates.push({
        year: yr,
        score,
        md: mdAtYr,
        ad: adAtYr,
        mdStarts,
        adStarts,
        varsha,
        reasons,
        panditReasons,
        hasTransition: Boolean(mdStarts.length || adStarts.length)
      });
    }

    candidates.sort((a, b2) => b2.score - a.score);
    const best = candidates[0];
    const nextFutureAd = subPeriods.find((p) => p.startJD > nowJD);
    const nextFutureMd = kundali.dashaRoot.periods.find((p) => p.startJD > nowJD);

    if (!best || best.score < 24) {
      const nextEv = nextFutureAd || nextFutureMd;
      return {
        mode: 'transition_fallback',
        yearLabel: nextEv ? nextEv.startLabel : String(currentYear + 1),
        headline: nextEv
          ? `Next Notable Shift: ${nextEv.planet} Period (${nextEv.startLabel})`
          : `Steady Consolidation Year (${currentYear})`,
        narrative: nextEv
          ? `Rather than one dramatic single-year spike, your chart points to a gradual, clear transition around ${nextEv.startLabel}, when ${nextEv.planet}'s period begins shifting focus toward ${(PLANET_STORY_VOICES[nextEv.planet] || PLANET_STORY_VOICES.Sun).role}.`
          : `No sudden planetary era break occurs immediately; current growth comes from compounding steady habits inside your ${activeMD.planet}–${(activeChain[1] || activeMD).planet} period.`,
        simpleWhy: nextEv
          ? `This date marks the next scheduled changeover in the traditional 120-year Vimshottari timing sequence calculated from your birth Moon's exact degree.`
          : `Both your main chapter and sub-chapter remain steady right now, keeping results tied to daily effort and follow-through.`,
        panditWhy: `Moon at ${kundali.planets.Moon.dms} in ${kundali.planets.Moon.nakshatra.id}; next timing boundary: ${nextEv ? `${nextEv.planet} (${nextEv.startLabel})` : 'None within horizon'}.`
      };
    }

    return {
      mode: 'standout',
      yearLabel: String(best.year),
      headline: best.mdStarts.length
        ? `${best.year}: A Major Turning Point (${best.mdStarts[0].planet} Era Begins)`
        : `${best.year}: A Meaningful Year to Circle`,
      narrative: best.reasons.slice(0, 3).join(' ') + ' As always in Vedic tradition, planetary windows highlight fertile timing rather than fixed outcomes—your preparation decides how well the year lands.',
      simpleWhy: best.reasons.join(' '),
      panditWhy: best.panditReasons.join(' · ')
    };
  }

  /**
   * Build the complete, deterministic, non-hardcoded Life Story dataset from live Kundali calculations
   */
  function buildLifeStoryData(state) {
    const kundali = state.kundali;
    const panchang = state.panchang;
    const gocharData = state.gocharData;
    const b = kundali.birthInput || {};
    const isUnk = Boolean(b.unknownTime);
    const name = (b.name && b.name.trim()) || 'Friend';
    const displayName = (name === 'Sample Chart' || name === 'Sample Scholar Chart') ? 'Friend' : name;

    const now = new Date();
    const nowJD = Eph.toJulianDayUTC(
      now.getUTCFullYear(), now.getUTCMonth() + 1, now.getUTCDate(),
      now.getUTCHours(), now.getUTCMinutes(), now.getUTCSeconds(), 0
    );

    const activeChain = Engine.findActiveDashaChain(kundali.dashaRoot, nowJD);
    const md = activeChain[0] || kundali.dashaRoot.periods[0];
    const ad = activeChain[1] || md;
    const pd = activeChain[2] || ad;
    const tz = Number.isFinite(b.tz) ? b.tz : 5.75;

    const lagna = kundali.lagna;
    const lagnaLord = kundali.planets[lagna.lordId];
    const sunP = kundali.planets.Sun;
    const moonP = kundali.planets.Moon;
    const marsP = kundali.planets.Mars;
    const mercP = kundali.planets.Mercury;
    const jupP = kundali.planets.Jupiter;
    const venP = kundali.planets.Venus;
    const satP = kundali.planets.Saturn;
    const rahP = kundali.planets.Rahu;
    const ketP = kundali.planets.Ketu;

    const h2 = kundali.houses[1];
    const h3 = kundali.houses[2];
    const h4 = kundali.houses[3];
    const h5 = kundali.houses[4];
    const h6 = kundali.houses[5];
    const h7 = kundali.houses[6];
    const h9 = kundali.houses[8];
    const h10 = kundali.houses[9];
    const h11 = kundali.houses[10];
    const h12 = kundali.houses[11];

    const h2Lord = kundali.planets[h2.lordId];
    const h4Lord = kundali.planets[h4.lordId];
    const h5Lord = kundali.planets[h5.lordId];
    const h6Lord = kundali.planets[h6.lordId];
    const h7Lord = kundali.planets[h7.lordId];
    const h9Lord = kundali.planets[h9.lordId];
    const h10Lord = kundali.planets[h10.lordId];
    const h11Lord = kundali.planets[h11.lordId];
    const h12Lord = kundali.planets[h12.lordId];

    const rankedPlanets = Lore.PLANET_ORDER.map((id) => kundali.planets[id]).sort((a, b2) => b2.dignityScore - a.dignityScore);
    const strongestP = rankedPlanets[0];
    const growthP = rankedPlanets[rankedPlanets.length - 1];
    const ak = kundali.jaimini && kundali.jaimini.atmakaraka;
    const dk = kundali.jaimini && kundali.jaimini.karakas && kundali.jaimini.karakas[kundali.jaimini.karakas.length - 1];

    // CHAPTER 1 — THIS IS YOU
    const ch1Subsections = [
      {
        title: 'First Impression & Life Orientation',
        text: isUnk
          ? `Because your exact birth time was not provided, your exact Rising Sign (Lagna) is omitted rather than guessed. Instead, your baseline orientation is read from your Sun in ${sunP.rashi.english} (${sunP.rashi.traits.split(',').slice(0, 2).join(' and ').toLowerCase()}) and your Moon in ${moonP.rashi.english} (${moonP.nakshatra.id} Nakshatra). Together they give you a grounded, unmistakable presence that becomes clearer once people get to know your quiet consistency.`
          : `With ${lagna.rashi.english} (${lagna.rashi.id}) rising, you greet life with a ${lagna.rashi.traits.toLowerCase()} quality. Your chart ruler, ${lagna.lordId}, settles into the ${ord(lagnaLord.d1House)} house (${houseDomainShort(lagnaLord.d1House)}), which means your natural vitality keeps pulling you back toward themes of ${houseDomainShort(lagnaLord.d1House)}. People notice both your outward composure and a steady sense of where you belong.`,
        simpleWhy: isUnk
          ? `Rising Sign shifts roughly every two hours, so without a known birth time your Reading focuses on Moon (${moonP.rashi.english}) and Sun (${sunP.rashi.english}), which do not jump dramatically within a day.`
          : `${lagna.rashi.english} is your Ascendant sign, and its ruler ${lagna.lordId} sits in House ${lagnaLord.d1House} (${houseDomainShort(lagnaLord.d1House)}), steering how you instinctively move through daily life.`,
        panditWhy: isUnk
          ? `Birth time marked unknown -> Lagna/Bhava cusps flagged approximate. Sun: ${sunP.rashi.id} ${sunP.dms}; Moon: ${moonP.rashi.id} ${moonP.dms} (${moonP.nakshatra.id} P${moonP.pada}).`
          : `Lagna: ${lagna.rashi.id} (${lagna.dms}) · Lagnesha ${lagna.lordId} in H${lagnaLord.d1House} (${lagnaLord.rashi.id} ${lagnaLord.dms}, ${lagnaLord.dignity}).`
      },
      {
        title: 'Your Inner Emotional World & Thinking Style',
        text: `Beneath what strangers see, your emotional compass runs on a ${moonP.rashi.english} Moon (${moonP.nakshatra.id} Nakshatra), making you ${moonP.rashi.traits.split(',').slice(0, 2).join(' and ').toLowerCase()} at heart—${moonP.nakshatra.phal.split('.')[0].toLowerCase()}. Paired with Mercury in ${mercP.rashi.english}${isUnk ? '' : ` (House ${mercP.d1House})`}, your mind prefers ${mercP.dignityScore >= 1 ? 'clear logic, structured patterns, and thoughtful articulation' : (mercP.combust ? 'quiet reflection before speaking aloud' : 'practical dialogue and connecting everyday dots cleanly')}.`,
        simpleWhy: `In Vedic astrology, the Moon reflects how you process feelings and feel safe, while Mercury reflects how you organize thoughts and talk things through.`,
        panditWhy: `Moon: ${moonP.rashi.id} ${moonP.dms}${isUnk ? '' : ` (H${moonP.d1House})`}, ${moonP.nakshatra.id} Pada ${moonP.pada} · Mercury: ${mercP.rashi.id} ${mercP.dms} (${mercP.dignity}${mercP.combust ? ', Combust' : ''}${mercP.retrograde ? ', Retrograde' : ''}).`
      },
      {
        title: 'How You Relate, Listen & Connect',
        text: `${isUnk ? `With Venus in ${venP.rashi.english} and Mercury in ${mercP.rashi.english}, you` : `Through your ${ord(3)} house of communication (${h3.rashi.english}) and ${ord(7)} house of partnership (${h7.rashi.english}), backed by Venus in ${venP.rashi.english}, you`} tend to value warmth paired with real sincerity. You rarely thrive on hollow small talk; lasting trust grows when words match follow-through and emotional space is respected.`,
        simpleWhy: `Venus and the partnership/communication houses show what feels warm, natural, and sustainable in daily conversations and close bonds.`,
        panditWhy: `Venus: ${venP.rashi.id} ${venP.dms}${isUnk ? '' : ` (H${venP.d1House}) · H3 ${h3.rashi.id} · H7 ${h7.rashi.id} (Lord ${h7.lordId} in H${h7Lord.d1House})`}.`
      },
      {
        title: 'Natural Strengths You Can Lean On',
        text: `One of the clearest anchors in your chart is ${strongestP.id} in ${strongestP.rashi.english}${isUnk ? '' : ` in House ${strongestP.d1House}`}, bringing natural poise around ${(PLANET_STORY_VOICES[strongestP.id] || PLANET_STORY_VOICES.Sun).role}. ${(kundali.yogas && kundali.yogas.length) ? `Your chart also activates traditional combinations like ${kundali.yogas.slice(0, 2).map((y) => y.name).join(' and ')}, adding depth when paired with steady action.` : `Meanwhile, ${jupP.id} in ${jupP.rashi.english} steadies your judgment when tough choices arise.`}`,
        simpleWhy: `Planets sitting in signs that suit their temperament operate smoothly with less friction, acting as lifelong allies you can rely on under pressure.`,
        panditWhy: `Highest dignity score: ${describePlanetBasis(strongestP, isUnk, kundali)}${kundali.yogas.length ? ` Active Yogas: ${kundali.yogas.slice(0, 3).map((y) => `${y.name} (${y.status})`).join('; ')}.` : ''}`
      },
      {
        title: 'Where Friction Teaches Awareness',
        text: `No balanced chart is effortless everywhere. ${growthP.id} in ${growthP.rashi.english}${isUnk ? '' : ` (House ${growthP.d1House})`} plus Rahu in ${rahP.rashi.english} can occasionally pull you toward overthinking, impatience, or trying to prove too much too fast around ${(PLANET_STORY_VOICES[growthP.id] || PLANET_STORY_VOICES.Saturn).role}. Seeing this early makes all the difference: these are growth muscles, not flaws—and pacing yourself calmly turns tension into wisdom.`,
        simpleWhy: `Challenging placements indicate where you spend extra energy before finding mastery, much like a weight you strengthen over time.`,
        panditWhy: `Sensitive / growth indicator: ${describePlanetBasis(growthP, isUnk, kundali)} Rahu: ${rahP.rashi.id} ${rahP.dms}${isUnk ? '' : ` (H${rahP.d1House})`}.`
      },
      {
        title: 'Sense of Responsibility & Deeper Motivation',
        text: `At your core, responsibility is shaped by Saturn in ${satP.rashi.english}${isUnk ? '' : ` (House ${satP.d1House})`}, teaching you that quiet staying power outlasts flashy sprints. Beneath external goals, your Sun in ${sunP.rashi.english}${ak ? ` and Atmakaraka ${ak.planetId}` : ''} continually ask for work and relationships that feel authentic rather than merely impressive on paper.`,
        simpleWhy: `Saturn reveals where life expects maturity and patience from you, while the Sun (and highest-degree planet, Atmakaraka) shows what deeply motivates your sense of purpose.`,
        panditWhy: `Saturn: ${describePlanetBasis(satP, isUnk, kundali)} Sun: ${sunP.rashi.id} ${sunP.dms}. Atmakaraka: ${ak ? `${ak.planetId} at ${ak.dms}` : 'N/A'}.`
      }
    ];

    // CHAPTER 2 — THE STORY SO FAR (Completed Mahadashas)
    const pastMDs = kundali.dashaRoot.periods.filter((p) => p.endJD <= nowJD);
    const pastChapters = pastMDs.map((p, idx) => {
      const voice = PLANET_STORY_VOICES[p.planet] || PLANET_STORY_VOICES.Sun;
      const natalP = kundali.planets[p.planet];
      const birthTag = idx === 0 ? 'Opening Chapter (Balance at Birth)' : `Earlier Era`;
      return {
        planet: p.planet,
        badge: birthTag,
        range: `${p.startLabel} — ${p.endLabel}`,
        narrative: `During your ${p.planet} chapter (${p.startLabel} to ${p.endLabel}), ${p.planet}'s natal placement in ${natalP.rashi.english}${isUnk ? '' : ` (House ${natalP.d1House}: ${houseDomainShort(natalP.d1House)})`} traditionally emphasized ${voice.pastTheme}. Even when external circumstances changed unexpectedly, this era quietly laid groundwork around ${(p.funcNature && p.funcNature.ruledHouses && !isUnk) ? houseDomainShort(p.funcNature.ruledHouses[0]) : voice.role}.`,
        simpleWhy: `Traditional Vedic timing assigns different multi-year chapters to each planet. Past chapters reflect the themes highlighted by ${p.planet} in your birth chart—shared as interpretive context rather than assumed historical facts.`,
        panditWhy: `${describePlanetBasis(natalP, isUnk, kundali)} Period span: ${p.balanceYears.toFixed(1)} years (${p.startLabel} to ${p.endLabel}).`
      };
    });

    // CHAPTER 3 — WHERE YOU ARE RIGHT NOW (Current MD + AD + Gochar)
    const mdNatal = kundali.planets[md.planet];
    const adNatal = kundali.planets[ad.planet];
    const mdVoice = PLANET_STORY_VOICES[md.planet] || PLANET_STORY_VOICES.Sun;
    const adVoice = PLANET_STORY_VOICES[ad.planet] || PLANET_STORY_VOICES.Moon;
    const activeBlend = Engine.buildActiveDashaBlend(activeChain, kundali);
    const transitHighlights = [];
    if (gocharData && gocharData.sadeSati) {
      transitHighlights.push(gocharData.sadeSati.active ? gocharData.sadeSati.phase : `Saturn transits the ${ord(gocharData.transitHouses.Saturn.fromMoon)} sign from your Moon`);
    }
    if (gocharData && gocharData.transitHouses && gocharData.transitHouses.Jupiter) {
      transitHighlights.push(`Jupiter transits ${gocharData.transitHouses.Jupiter.rashi.english} (${ord(gocharData.transitHouses.Jupiter.fromMoon)} from Moon)`);
    }
    if (!isUnk && gocharData && gocharData.doubleTransitHouses && gocharData.doubleTransitHouses.length) {
      transitHighlights.push(`Jupiter & Saturn co-activate House ${gocharData.doubleTransitHouses.join(' & House ')}`);
    }

    const currentChapter = {
      title: `${md.planet} Major Chapter · ${ad.planet} Sub-Chapter`,
      mdRange: `${md.startLabel} — ${md.endLabel}`,
      adRange: `${ad.startLabel} — ${ad.endLabel}`,
      pdRange: pd ? `${pd.planet} phase (${pd.startLabel} – ${pd.endLabel})` : '',
      summaryLead: `Right now, the main backdrop of your life is ruled by ${md.planet} (${md.startLabel}–${md.endLabel}), while the immediate season until ${ad.endLabel} is shaped by ${ad.planet}.`,
      paragraphs: [
        `Your broader ${md.planet} chapter centers on ${mdVoice.currentFocus}. Because ${md.planet} sits in ${mdNatal.rashi.english}${isUnk ? '' : ` in your ${ord(mdNatal.d1House)} house (${houseDomainShort(mdNatal.d1House)})`}, long-term growth right now asks you to mature around those exact areas of life.`,
        `Inside that backdrop, your active ${ad.planet} sub-period (until ${ad.endLabel}) brings everyday attention to ${adVoice.role}${isUnk ? '' : ` and your ${ord(adNatal.d1House)} house (${houseDomainShort(adNatal.d1House)})`}. ${activeBlend && activeBlend.seasonNarrative ? activeBlend.seasonNarrative : `${md.planet} sets the long-term direction while ${ad.planet} colors daily choices and priorities.`}`,
        `${transitHighlights.length ? `Current sky transits reinforce this moment: ${transitHighlights.join('; ')}. ` : ''}Rather than waiting passively for external shifts, this chapter rewards grounded action, realistic pacing, and honest alignment with what truly matters now.`
      ],
      simpleWhy: `Vedic timing layers two clocks together: the Mahadasha (${md.planet}) sets the multi-year theme, while the Antardasha (${ad.planet}) acts like the current season bringing specific decisions into the foreground.`,
      panditWhy: `Mahadasha: ${describePlanetBasis(mdNatal, isUnk, kundali)} Antardasha: ${describePlanetBasis(adNatal, isUnk, kundali)} ${gocharData ? `Gochar: ${transitHighlights.join(' | ')}.` : ''}`
    };

    // CHAPTER 4 — WHAT'S COMING UP (Upcoming Periods)
    const futureSubsSameMD = Engine.generateSubDashas(md, tz).filter((p) => p.startJD > nowJD).slice(0, 2);
    const futureMDs = kundali.dashaRoot.periods.filter((p) => p.startJD > nowJD).slice(0, 3);
    const upcomingChapters = [];

    futureSubsSameMD.forEach((sub) => {
      const sv = PLANET_STORY_VOICES[sub.planet] || PLANET_STORY_VOICES.Sun;
      const sn = kundali.planets[sub.planet];
      upcomingChapters.push({
        kind: 'Upcoming Sub-Chapter',
        planet: `${md.planet}–${sub.planet}`,
        range: `${sub.startLabel} — ${sub.endLabel}`,
        narrative: `After ${ad.endLabel}, your ${md.planet} chapter shifts into ${sub.planet} energy (${sub.startLabel} to ${sub.endLabel}). With ${sub.planet} placed in ${sn.rashi.english}${isUnk ? '' : ` (House ${sn.d1House}: ${houseDomainShort(sn.d1House)})`}, this upcoming season ${sv.futureInvite}—helping evolve your current efforts naturally.`,
        simpleWhy: `Sub-periods rotate within your main ${md.planet} chapter every several months to couple of years, shifting which life area asks for your attention next.`,
        panditWhy: `Upcoming Antardasha inside ${md.planet} MD: ${describePlanetBasis(sn, isUnk, kundali)}`
      });
    });

    futureMDs.forEach((fmd) => {
      const fv = PLANET_STORY_VOICES[fmd.planet] || PLANET_STORY_VOICES.Sun;
      const fn = kundali.planets[fmd.planet];
      upcomingChapters.push({
        kind: 'Next Major Chapter',
        planet: `${fmd.planet} Mahadasha`,
        range: `${fmd.startLabel} — ${fmd.endLabel}`,
        narrative: `Looking further ahead, your ${fmd.planet} major cycle (${fmd.startLabel} to ${fmd.endLabel}) signals a meaningful multi-year shift in life focus. Anchored by ${fmd.planet} in ${fn.rashi.english}${isUnk ? '' : ` (House ${fn.d1House}: ${houseDomainShort(fn.d1House)})`}, this coming era ${fv.futureInvite}. Rather than dictating fixed events, it highlights fresh themes you can prepare for thoughtfully.`,
        simpleWhy: `Major Mahadasha transitions mark broad shifts in life priority—like changing seasons—offering helpful perspective for long-term planning.`,
        panditWhy: `Future Mahadasha (${fmd.balanceYears.toFixed(0)} yr): ${describePlanetBasis(fn, isUnk, kundali)}`
      });
    });

    // CHAPTER 5 — YOUR LIFE IN DIFFERENT DIMENSIONS (A through F)
    const d10Asc = kundali.vargas && kundali.vargas.D10 ? Lore.RASHIS[kundali.vargas.D10.ascSign] : null;
    const d9Asc = kundali.vargas && kundali.vargas.D9 ? Lore.RASHIS[kundali.vargas.D9.ascSign] : null;
    const d4Asc = kundali.vargas && kundali.vargas.D4 ? Lore.RASHIS[kundali.vargas.D4.ascSign] : null;
    const d2SunCount = kundali.vargas && kundali.vargas.D2 ? Object.values(kundali.vargas.D2.planets).filter((x) => x.signIdx === 4).length : 0;
    const d2MoonCount = kundali.vargas && kundali.vargas.D2 ? Object.values(kundali.vargas.D2.planets).filter((x) => x.signIdx === 3).length : 0;

    const dimensions = [
      {
        id: 'career',
        label: 'A. Career & Work',
        headline: isUnk
          ? `Purpose-led craftsmanship anchored by ${satP.rashi.english} Saturn and ${moonP.nakshatra.id} instincts`
          : `Career built through ${houseDomainShort(h10Lord.d1House)} and ${h10.rashi.english} responsibility`,
        body: isUnk
          ? `Even without an exact birth time to fix the 10th house cusp, your planetary signatures point strongly toward ${moonP.nakshatra.careers}. Saturn in ${satP.rashi.english} values long-term credibility over shortcuts, while Jupiter in ${jupP.rashi.english} strengthens judgment, mentoring, and ethical leadership. Currently, your ${md.planet}–${ad.planet} cycle invites consistent skill-building and clearer professional priorities.`
          : `Your 10th house of career carries ${h10.rashi.english} energy (${h10.residents.length ? `occupied directly by ${h10.residents.map((r) => r.id).join(' & ')}` : `guided by ruler ${h10.lordId} in House ${h10Lord.d1House}`}), linking public reputation closely to ${houseDomainShort(h10Lord.d1House)}. Connected houses of daily work (6th in ${h6.rashi.english}) and income gains (11th in ${h11.rashi.english}) reinforce ${moonP.nakshatra.careers.split(',').slice(0, 3).join(', ')}. Under ${md.planet}–${ad.planet}, steady execution matters more than overnight pivots.`,
        simpleWhy: `Career analysis connects what you do day-to-day (6th), your public role (10th), resource flow (2nd & 11th), and your current planetary period (${md.planet}–${ad.planet}).`,
        panditWhy: isUnk
          ? `Moon-anchored careers (${moonP.nakshatra.id}); Saturn ${satP.rashi.id} ${satP.dms}; Jupiter ${jupP.rashi.id} ${jupP.dms}; Sun ${sunP.rashi.id}; Active ${md.planet}–${ad.planet}. [H10 cusp omitted due to unknown birth time.]`
          : `10th ${h10.rashi.id} (Lord ${h10.lordId} in H${h10Lord.d1House}); 6th ${h6.rashi.id} (Lord ${h6.lordId} in H${h6Lord.d1House}); 2nd ${h2.rashi.id} / 11th ${h11.rashi.id}; D10 Lagna: ${d10Asc ? d10Asc.id : 'N/A'}; Active ${md.planet}–${ad.planet}.`
      },
      {
        id: 'love',
        label: 'B. Love & Relationships',
        headline: isUnk
          ? `Genuine emotional trust shaped by ${venP.rashi.english} Venus and ${moonP.rashi.english} Moon`
          : `Partnership rooted in ${h7.rashi.english} values & ${venP.rashi.english} affection`,
        body: isUnk
          ? `In close relationships, your ${moonP.rashi.english} Moon looks for emotional steadiness and understanding, while Venus in ${venP.rashi.english} draws you toward ${venP.rashi.traits.split(',').slice(0, 2).join(' and ').toLowerCase()} connection. Jupiter in ${jupP.rashi.english} supports sincere goodwill when boundaries are communicated early. Note: house-based partnership timing and exact Navamsa Ascendant remain approximate without birth time.`
          : `Your 7th house of marriage and committed partnership sits in ${h7.rashi.english}${h7.residents.length ? ` with ${h7.residents.map((r) => r.id).join(' & ')} inside it` : ''}, while its ruler ${h7.lordId} travels to House ${h7Lord.d1House} (${houseDomainShort(h7Lord.d1House)}). Together with Venus in ${venP.rashi.english}, Jupiter in ${jupP.rashi.english}, and 5th-house romance in ${h5.rashi.english}, your happiest bonds blend emotional safety with shared long-term respect. Your current ${md.planet}–${ad.planet} chapter favors honest, unhurried dialogue.`,
        simpleWhy: `Relationships are never reduced to one planet—we combine how you love (Venus), your emotional needs (Moon), commitment patterns (7th house), and mutual growth (Jupiter & 5th house).`,
        panditWhy: isUnk
          ? `Venus ${venP.rashi.id} ${venP.dms}; Moon ${moonP.rashi.id} ${moonP.dms}; Jupiter ${jupP.rashi.id}; Darakaraka: ${dk ? dk.planetId : 'N/A'}. [H7/D9 Lagna approximate without birth time.]`
          : `H7 ${h7.rashi.id} (Lord ${h7.lordId} in H${h7Lord.d1House}); Venus H${venP.d1House} (${venP.rashi.id}); Jupiter H${jupP.d1House}; H5 ${h5.rashi.id}; D9 Lagna: ${d9Asc ? d9Asc.id : 'N/A'}; DK: ${dk ? dk.planetId : 'N/A'}.`
      },
      {
        id: 'money',
        label: 'C. Money & Wealth',
        headline: isUnk
          ? `Gradual resource stability guided by ${jupP.rashi.english} Jupiter and ${venP.rashi.english} Venus`
          : `Compounding value through ${houseDomainShort(h2Lord.d1House)} and ${houseDomainShort(h11Lord.d1House)}`,
        body: isUnk
          ? `With Jupiter in ${jupP.rashi.english} and Venus in ${venP.rashi.english}, financial resilience tends to build steadily when you align income with genuine expertise and avoid hurried speculation. Your active ${md.planet}–${ad.planet} timing favors disciplined savings and clean agreements.`
          : `Financial flow blends your 2nd house of accumulated savings (${h2.rashi.english}, lord ${h2.lordId} in H${h2Lord.d1House}), 11th house of gains (${h11.rashi.english}, lord ${h11.lordId} in H${h11Lord.d1House}), 5th creative intelligence, and 9th fortune (${h9.rashi.english}). Jupiter (${jupP.rashi.english}) and Venus (${venP.rashi.english}) shape both how value arrives and how comfortably you retain it. Under ${md.planet}–${ad.planet}, prioritize sustainable cashflow habits over impulsive bets.`,
        disclaimer: 'Traditional interpretive perspective on money habits and timing—not personalized financial, tax, or investment advice.',
        simpleWhy: `Vedic charts distinguish steady savings (2nd house), recurring income and networks (11th house), smart investments (5th), and overall luck/ethics (9th) alongside Jupiter and Venus.`,
        panditWhy: isUnk
          ? `Jupiter ${jupP.rashi.id} (${jupP.dignity}); Venus ${venP.rashi.id} (${venP.dignity}); D2 Hora balance ${d2SunCount} Sun / ${d2MoonCount} Moon.`
          : `H2 ${h2.rashi.id} (${h2.lordId}->H${h2Lord.d1House}); H11 ${h11.rashi.id} (${h11.lordId}->H${h11Lord.d1House}); H5 ${h5.rashi.id} (${h5.lordId}->H${h5Lord.d1House}); H9 ${h9.rashi.id}; D2 Hora: ${d2SunCount} Sun / ${d2MoonCount} Moon.`
      },
      {
        id: 'home',
        label: 'D. Home & Family',
        headline: isUnk
          ? `Emotional sanctuary centered on your ${moonP.rashi.english} Moon's need for peace`
          : `Roots anchored by ${h4.rashi.english} home life and ${moonP.rashi.english} warmth`,
        body: isUnk
          ? `Your Moon in ${moonP.rashi.english} (${moonP.nakshatra.id}) strongly shapes what feels like "home" to you: ${moonP.rashi.traits.split(',').slice(0, 2).join(' and ').toLowerCase()} surroundings where your nervous system can genuinely unwind. Family dynamics run smoother when quiet restorative time is protected.`
          : `Your 4th house of home, mother, property, and emotional roots falls in ${h4.rashi.english}${h4.residents.length ? ` with ${h4.residents.map((r) => r.id).join(' & ')} shaping domestic life directly` : ''}, while 4th lord ${h4.lordId} sits in House ${h4Lord.d1House}. Combined with your ${moonP.rashi.english} Moon, domestic peace deeply fuels your outer confidence—creating calm order at home directly lifts every other domain.`,
        simpleWhy: `In Jyotish, the 4th house and the Moon together describe emotional security, family roots, and the kind of living space where you recharge best.`,
        panditWhy: isUnk
          ? `Moon ${moonP.rashi.id} ${moonP.dms} (${moonP.dignity}). [H4 & D4 Chaturthamsa require exact birth time.]`
          : `H4 ${h4.rashi.id} (Lord ${h4.lordId} in H${h4Lord.d1House}); H4 occupants: ${h4.residents.map((r) => r.id).join(', ') || 'None'}; Moon H${moonP.d1House}; D4 Lagna: ${d4Asc ? d4Asc.id : 'N/A'}.`
      },
      {
        id: 'growth',
        label: 'E. Personal Growth & Spiritual Development',
        headline: `Inner maturation led by ${satP.rashi.english} Saturn, ${jupP.rashi.english} Jupiter & your Rahu–Ketu axis`,
        body: `${isUnk ? `Your spiritual compass blends Jupiter in ${jupP.rashi.english} and Ketu in ${ketP.rashi.english}` : `Through your ${ord(9)} house of meaning (${h9.rashi.english}) and ${ord(12)} house of quiet release (${h12.rashi.english}), paired with Jupiter in ${jupP.rashi.english} and Ketu in ${ketP.rashi.english}`}, you learn deeply through lived experience rather than secondhand slogans. Saturn in ${satP.rashi.english} matures humility and patience, while Rahu in ${rahP.rashi.english} stretches your worldview beyond comfort zones. Genuine peace grows whenever quiet reflection balances outward striving.`,
        simpleWhy: `Jupiter represents wisdom and philosophy, Saturn represents patient maturity, and Rahu–Ketu trace where life pulls you forward versus where deep quiet insight already lives.`,
        panditWhy: `Saturn ${satP.rashi.id}${isUnk ? '' : ` (H${satP.d1House})`}; Jupiter ${jupP.rashi.id}${isUnk ? '' : ` (H${jupP.d1House})`}; Rahu ${rahP.rashi.id}${isUnk ? '' : ` (H${rahP.d1House})`} / Ketu ${ketP.rashi.id}${isUnk ? '' : ` (H${ketP.d1House})`}${!isUnk ? `; H9 ${h9.rashi.id} & H12 ${h12.rashi.id}` : ''}; AK: ${ak ? ak.planetId : 'N/A'}.`
      },
      {
        id: 'travel',
        label: 'F. Travel & Opportunities Abroad',
        headline: isUnk
          ? `Broadening horizons marked by Rahu in ${rahP.rashi.english} and upcoming Dasha shifts`
          : `Distance & cross-cultural movement through ${h9.rashi.english} (9th) and ${h12.rashi.english} (12th)`,
        body: isUnk
          ? `Nodal energy (Rahu in ${rahP.rashi.english}) alongside Jupiter in ${jupP.rashi.english} often invites curiosity toward unfamiliar cultures, remote collaboration, or learning beyond one's immediate circle. Specific long-distance house triggers depend on an exact birth time to locate the 9th and 12th houses cleanly.`
          : `${([rahP.d1House, ketP.d1House, jupP.d1House, venP.d1House].some((h) => [3, 9, 12].includes(h)) || [9, 12].includes(lagnaLord.d1House) || [9, 12].includes(h10Lord.d1House))
            ? `Your chart carries notable links to distance, study, or cross-border exchange—through your ${ord(9)} house (${h9.rashi.english}, lord ${h9.lordId} in H${h9Lord.d1House}), ${ord(12)} house (${h12.rashi.english}, lord ${h12.lordId} in H${h12Lord.d1House}), and ${ord(3)} house of movement.`
            : `While domestic roots carry steady weight, your ${ord(9)} house (${h9.rashi.english}, lord ${h9.lordId} in H${h9Lord.d1House}) and ${ord(12)} house (${h12.rashi.english}, lord ${h12.lordId} in H${h12Lord.d1House}) alongside Rahu in ${rahP.rashi.english} still respond meaningfully when ${h9.lordId}, ${h12.lordId}, or Rahu Dashas activate—bringing purposeful study, travel, or international work.`}`,
        simpleWhy: `Vedic tradition looks at the 3rd house (short journeys), 9th house (long travel, higher learning, pilgrims), 12th house (distant lands), and Rahu (foreign or unfamiliar environments).`,
        panditWhy: isUnk
          ? `Rahu ${rahP.rashi.id} ${rahP.dms}; Jupiter ${jupP.rashi.id}. [H3/H9/H12 lords omitted without exact birth time.]`
          : `H9 ${h9.rashi.id} (${h9.lordId}->H${h9Lord.d1House}); H12 ${h12.rashi.id} (${h12.lordId}->H${h12Lord.d1House}); H3 ${h3.rashi.id}; H7 ${h7.rashi.id}; Rahu H${rahP.d1House}.`
      }
    ];

    // CHAPTER 6 — THE YEAR TO WATCH
    const standoutYear = computeStandoutYear(kundali, gocharData, nowJD, now.getFullYear());

    // CHAPTER 7 — YOUR LIFE TIMELINE
    const timelinePeriods = kundali.dashaRoot.periods.map((p, idx) => {
      const status = p.endJD <= nowJD ? 'past' : (p.startJD <= nowJD && p.endJD > nowJD ? 'current' : 'upcoming');
      const voice = PLANET_STORY_VOICES[p.planet] || PLANET_STORY_VOICES.Sun;
      const natalP = kundali.planets[p.planet];
      const subs = Engine.generateSubDashas(p, tz);
      const highlightSub = status === 'current'
        ? ad
        : (status === 'upcoming' ? subs[0] : subs[subs.length - 1]);
      return {
        key: `${p.planet}_${idx}`,
        planet: p.planet,
        status,
        startLabel: p.startLabel,
        endLabel: p.endLabel,
        years: p.balanceYears,
        highlightSubLabel: highlightSub ? `${highlightSub.planet} sub-phase (${highlightSub.startLabel} – ${highlightSub.endLabel})` : '',
        narrative: status === 'past'
          ? `This completed chapter highlighted ${voice.pastTheme}—channeled through ${p.planet} in ${natalP.rashi.english}${isUnk ? '' : ` (House ${natalP.d1House}: ${houseDomainShort(natalP.d1House)})`}.`
          : (status === 'current'
            ? `You are living through this chapter now (currently inside ${md.planet}–${ad.planet} until ${ad.endLabel}): ${voice.currentFocus}.`
            : `Opening ${p.startLabel}, this future cycle ${voice.futureInvite}, shaped by ${p.planet} in ${natalP.rashi.english}${isUnk ? '' : ` (House ${natalP.d1House})`}.`),
        simpleWhy: `${p.planet} acts as the guiding planet for this period, coloring everyday priorities through its sign (${natalP.rashi.english})${isUnk ? '' : ` and house (${ord(natalP.d1House)} house)`}.`,
        panditWhy: `${describePlanetBasis(natalP, isUnk, kundali)} Span: ${p.startLabel} to ${p.endLabel} (${p.balanceYears.toFixed(1)} yrs).`
      };
    });

    // CHART-GROUNDED ASK ABOUT THIS (Deterministic — No Fake AI)
    const qaItems = [
      {
        id: 'current-dasha',
        q: `Why does my current ${md.planet}–${ad.planet} chapter feel the way it does right now?`,
        a: `Right now two timing cycles overlap: ${md.planet} sets the long-term backdrop (${mdVoice.role}) while ${ad.planet} brings everyday focus to ${adVoice.role} until ${ad.endLabel}. ${isUnk ? `Because both sit in ${mdNatal.rashi.english} and ${adNatal.rashi.english} respectively, their tones blend quietly behind daily decisions.` : `In your birth chart, ${md.planet} sits in House ${mdNatal.d1House} (${houseDomainShort(mdNatal.d1House)}) and ${ad.planet} sits in House ${adNatal.d1House} (${houseDomainShort(adNatal.d1House)}), linking those exact areas of life together until ${ad.endLabel}.`}`,
        basis: `MD: ${md.planet} (${md.startLabel}–${md.endLabel}) · AD: ${ad.planet} (${ad.startLabel}–${ad.endLabel})`
      },
      {
        id: 'career-direction',
        q: 'Which placements in my chart most shape career momentum and work satisfaction?',
        a: isUnk
          ? `With an unknown birth time, your strongest verified career markers are your ${moonP.nakshatra.id} Moon (${moonP.nakshatra.careers.split(',').slice(0, 3).join(', ')}), Saturn in ${satP.rashi.english} (how you handle long-term effort), and Sun in ${sunP.rashi.english} (what motivates confidence).`
          : `Career momentum revolves around your ${ord(10)} house (${h10.rashi.english}, ruled by ${h10.lordId} sitting in House ${h10Lord.d1House}), supported by your ${ord(6)} house of daily work habits and ${ord(11)} house of income networks. Your ${moonP.nakshatra.id} Moon adds natural strength in ${moonP.nakshatra.careers.split(',').slice(0, 3).join(', ')}.`,
        basis: isUnk ? `Moon Nakshatra: ${moonP.nakshatra.id} · Saturn: ${satP.rashi.id}` : `H10 ${h10.rashi.id} (Lord ${h10.lordId} in H${h10Lord.d1House}) · D10 Asc: ${d10Asc ? d10Asc.id : 'Calculated'}`
      },
      {
        id: 'saturn-rahu',
        q: 'How are Saturn and Rahu influencing this chart—are they obstacles or strengths?',
        a: `Vedic astrology views Saturn and Rahu not as automatic misfortune, but as teachers of patience and unconventional growth. Your Saturn sits in ${satP.rashi.english}${isUnk ? '' : ` (House ${satP.d1House})`} (${satP.dignity.split('(')[0].trim()}), rewarding steady consistency, while Rahu in ${rahP.rashi.english}${isUnk ? '' : ` (House ${rahP.d1House})`} sparks bold curiosity where structured habits keep ambition grounded.`,
        basis: `Saturn: ${satP.rashi.id} ${satP.dms} · Rahu: ${rahP.rashi.id} ${rahP.dms}`
      },
      {
        id: 'unknown-time',
        q: isUnk ? 'What parts of my Life Story stay accurate without my exact birth time?' : 'How can I verify every part of this story inside the birth chart?',
        a: isUnk
          ? `Without an exact birth time, your Moon sign (${moonP.rashi.english}), Nakshatra (${moonP.nakshatra.id}), Sun sign (${sunP.rashi.english}), planetary signs/degrees, and Dasha chapter timeline remain dependable—only your exact Rising Sign (Lagna), house numbers (1–12), and exact Varshaphal Ascendant require a known birth time.`
          : `Every sentence in this story traces directly to your computed D1 chart, planetary dignities, aspects, and Dasha dates. Expand any "Why does my chart say this?" toggle in Pandit View, or click "Open Full Birth Chart" to inspect houses, bindus, and divisional charts directly.`,
        basis: isUnk ? 'Moon & Dasha Verified · Lagna & House Cusps Approximate' : `Lahiri Ayanamsa ${kundali.positions.ayanamsaDMS} · D1 & Varga Engine`
      }
    ];

    return {
      name,
      displayName,
      isUnk,
      lagna,
      sunP,
      moonP,
      md,
      ad,
      pd,
      ch1Subsections,
      pastChapters,
      currentChapter,
      upcomingChapters,
      dimensions,
      standoutYear,
      timelinePeriods,
      qaItems,
      generatedAt: Eph.formatDateParts(Eph.jdToDateParts(nowJD, tz))
    };
  }

  /**
   * Build privacy-safe shareable text summary (ZERO birth date, birth time, or coordinates exposed)
   */
  function buildPrivacySafeShareSummary(state) {
    const data = buildLifeStoryData(state);
    const triad = data.isUnk
      ? `${data.moonP.rashi.english} Moon · ${data.moonP.nakshatra.id} Nakshatra · ${data.sunP.rashi.english} Sun`
      : `${data.lagna.rashi.english} Rising · ${data.moonP.rashi.english} Moon · ${data.moonP.nakshatra.id} Nakshatra`;
    const baseUrl = `${window.location.origin}${window.location.pathname}`;
    return [
      `Jyotish Vidya Peeth — My Vedic Life Story Theme`,
      `Core Triad: ${triad}`,
      `Current Chapter: ${data.md.planet} Mahadasha · ${data.ad.planet} Antardasha (through ${data.ad.endLabel})`,
      `Year to Watch: ${data.standoutYear.headline}`,
      `Explore your own chart free at ${baseUrl}`
    ].join('\n');
  }

  function renderWhyToggleHtml(id, simpleWhy, panditWhy, state) {
    const isPandit = state.mode === 'study';
    const openMap = state.storyExplainOpen || {};
    const isOpen = Boolean(openMap[id]);
    return `
      <div class="ls-why-wrap">
        <button type="button" class="ls-why-btn" data-ls-why-toggle="${esc(id)}" aria-expanded="${isOpen ? 'true' : 'false'}">
          <span>Why does my chart say this?</span>
          <span class="ls-why-chevron">${isOpen ? '−' : '+'}</span>
        </button>
        ${isOpen ? `
          <div class="ls-why-drawer">
            <div class="ls-why-row">
              <span class="badge ${isPandit ? 'badge-neutral' : 'badge-saffron'}" style="font-size:0.68rem;">Simple View Basis</span>
              <p style="margin:4px 0 0; font-size:0.86rem; line-height:1.58;">${esc(simpleWhy)}</p>
            </div>
            <div class="ls-why-row" style="margin-top:8px; padding-top:8px; border-top:1px dashed var(--border-subtle);">
              <span class="badge ${isPandit ? 'badge-gold' : 'badge-neutral'}" style="font-size:0.68rem;">Pandit Technical Basis</span>
              <p class="font-mono" style="margin:4px 0 0; font-size:0.77rem; line-height:1.55; color:var(--text-secondary);">${esc(panditWhy)}</p>
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  function renderResonanceCardHtml(promptKey, title, subtitle, reflections) {
    const saved = reflections[promptKey];
    const choices = [
      { id: 'resonates', label: 'This resonates with me' },
      { id: 'partly', label: 'Partly resonates' },
      { id: 'not_resonating', label: 'Does not resonate' },
      { id: 'unsure', label: "I'm not sure" }
    ];
    return `
      <div class="ls-resonance-box" data-ls-reflect-box="${esc(promptKey)}">
        <div class="ls-res-head">
          <strong>${esc(title)}</strong>
          ${saved ? `<span class="badge badge-gold" style="font-size:0.68rem;">Saved locally</span>` : ''}
        </div>
        <p class="muted" style="margin:2px 0 10px; font-size:0.83rem;">${esc(subtitle)}</p>
        <div class="ls-res-pills" role="group" aria-label="${esc(title)}">
          ${choices.map((c) => `
            <button type="button" class="pill-btn ls-res-pill ${saved && saved.status === c.id ? 'active' : ''}" data-ls-reflect-key="${esc(promptKey)}" data-ls-reflect-status="${esc(c.id)}">${esc(c.label)}</button>
          `).join('')}
        </div>
        <div class="ls-res-note-row">
          <input type="text" class="ls-res-note-input" data-ls-reflect-note="${esc(promptKey)}" value="${esc(saved && saved.note ? saved.note : '')}" placeholder="Optional private reflection note (stored only in your browser)..." />
          <button type="button" class="btn-secondary btn-compact" data-ls-reflect-save="${esc(promptKey)}">Save Note</button>
        </div>
      </div>
    `;
  }

  /**
   * Render the continuous, integrated "Your Life Story" narrative block inside #panel-story
   */
  function renderLifeStorySection(state) {
    const data = buildLifeStoryData(state);
    const reflections = loadReflections();
    const timelinePeriods = data.timelinePeriods;
    const activeTlKey = state.storyTimelineKey || (timelinePeriods.find((p) => p.status === 'current') || timelinePeriods[0]).key;
    const selectedTl = timelinePeriods.find((p) => p.key === activeTlKey) || timelinePeriods[0];
    const openFaqId = state.storyFaqId || data.qaItems[0].id;
    const activePast = data.pastChapters.slice(-4); // up to 4 most relevant completed Mahadashas cleanly

    return `
      <article id="your-life-story-article" class="ls-document" aria-label="Your Personalised Life Story">
        <!-- STORY DOCUMENT HEADER -->
        <header class="ls-doc-header">
          <div>
            <div class="story-kicker">YOUR PERSONALISED VEDIC LIFE STORY</div>
            <h2 class="font-vedic ls-doc-title">${esc(data.displayName)}, this is the beginning of your story.</h2>
            <p class="ls-doc-lead">
              Every insight below is woven directly from your calculated planetary positions, houses, and Vimshottari life chapters—separating calculated astronomy from traditional interpretation.
            </p>
          </div>
          <div class="ls-doc-actions">
            <button type="button" class="btn-secondary btn-compact" data-switch-tab="kundali">← Return to My Chart</button>
            <button type="button" class="btn-secondary btn-compact" data-ls-action="share-safe">Share Summary</button>
            <button type="button" class="btn-primary btn-compact" data-ls-action="print-story">Download PDF Report</button>
          </div>
        </header>

        ${data.isUnk ? `
          <div class="unknown-time-notice">
            <strong>Birth Time Marked Unknown:</strong> Because an exact birth time is not available, Rising Sign (Lagna), exact house placements (Houses 1–12), and precise Varshaphal house timings are flagged as approximate rather than invented. Your Moon sign (<strong>${esc(data.moonP.rashi.english)}</strong>), Nakshatra (<strong>${esc(data.moonP.nakshatra.id)}</strong>), planetary positions, and Dasha chapter dates remain reliable.
          </div>
        ` : ''}

        <!-- CHAPTER ONE: THIS IS YOU -->
        <section class="ls-chapter" id="ls-chapter-1">
          <div class="ls-chapter-kicker">CHAPTER 01 · CHARACTER &amp; TEMPERAMENT</div>
          <h3 class="font-vedic ls-chapter-title">Chapter One — This Is You</h3>
          <div class="ls-prose-list">
            ${data.ch1Subsections.map((sub, i) => `
              <div class="ls-prose-block">
                <h4 class="ls-sub-heading">${esc(sub.title)}</h4>
                <p class="ls-narrative-p">${esc(sub.text)}</p>
                ${renderWhyToggleHtml(`ch1_${i}`, sub.simpleWhy, sub.panditWhy, state)}
              </div>
            `).join('')}
          </div>
        </section>

        <!-- CHAPTER TWO: THE STORY SO FAR -->
        <section class="ls-chapter" id="ls-chapter-2">
          <div class="ls-chapter-kicker">CHAPTER 02 · COMPLETED PLANETARY PERIODS</div>
          <h3 class="font-vedic ls-chapter-title">Chapter Two — The Story So Far</h3>
          <p class="ls-chapter-intro">
            In Vedic tradition, life unfolds through major planetary chapters (<em>Mahadashas</em>). Below are your completed chapters up to today. <em>This reflects traditional Vedic interpretation rather than claiming verified historical events.</em>
          </p>
          ${activePast.length ? `
            <div class="ls-past-stream">
              ${activePast.map((ch, idx) => `
                <div class="ls-past-entry">
                  <div class="ls-past-meta">
                    <strong>${esc(ch.planet)} Chapter</strong>
                    <span class="badge badge-neutral font-mono" style="font-size:0.72rem;">${esc(ch.range)}</span>
                    <span class="muted" style="font-size:0.76rem;">${esc(ch.badge)}</span>
                  </div>
                  <p class="ls-narrative-p">${esc(ch.narrative)}</p>
                  ${renderWhyToggleHtml(`past_${idx}`, ch.simpleWhy, ch.panditWhy, state)}
                </div>
              `).join('')}
            </div>
          ` : `
            <p class="ls-narrative-p">You are still within the opening Mahadasha chapter that began at birth (${esc(data.md.planet)} Period, ${esc(data.md.startLabel)}–${esc(data.md.endLabel)}), so your story is unfolding right inside Chapter Three below.</p>
          `}
        </section>

        <!-- CHAPTER THREE: WHERE YOU ARE RIGHT NOW (HIGHLIGHTED) -->
        <section class="ls-chapter ls-chapter-current" id="ls-chapter-3">
          <div class="ls-current-banner">
            <div>
              <div class="ls-chapter-kicker">CHAPTER 03 · PRESENT SEASON (${esc(data.md.planet)} – ${esc(data.ad.planet)})</div>
              <h3 class="font-vedic ls-chapter-title" style="margin-bottom:2px;">Chapter Three — Where You Are Right Now</h3>
            </div>
            <div class="ls-current-dates font-mono">
              <span>Main Chapter: ${esc(data.currentChapter.mdRange)}</span>
              <span>Sub-Chapter: ${esc(data.currentChapter.adRange)}</span>
            </div>
          </div>
          <p class="ls-current-lead">${esc(data.currentChapter.summaryLead)}</p>
          ${data.currentChapter.paragraphs.map((p) => `<p class="ls-narrative-p">${esc(p)}</p>`).join('')}
          ${renderWhyToggleHtml('current_ch3', data.currentChapter.simpleWhy, data.currentChapter.panditWhy, state)}
        </section>

        <!-- CHAPTER FOUR: WHAT'S COMING UP -->
        <section class="ls-chapter" id="ls-chapter-4">
          <div class="ls-chapter-kicker">CHAPTER 04 · EMERGING SEASONS AHEAD</div>
          <h3 class="font-vedic ls-chapter-title">Chapter Four — What’s Coming Up</h3>
          <p class="ls-chapter-intro">
            Upcoming planetary chapters do not lock you into a fixed script—they describe changing weather ahead so you can bring intention, preparation, and perspective to the seasons approaching next.
          </p>
          <div class="ls-past-stream">
            ${data.upcomingChapters.map((up, idx) => `
              <div class="ls-past-entry">
                <div class="ls-past-meta">
                  <strong>${esc(up.planet)}</strong>
                  <span class="badge badge-saffron font-mono" style="font-size:0.72rem;">${esc(up.range)}</span>
                  <span class="muted" style="font-size:0.76rem;">${esc(up.kind)}</span>
                </div>
                <p class="ls-narrative-p">${esc(up.narrative)}</p>
                ${renderWhyToggleHtml(`up_${idx}`, up.simpleWhy, up.panditWhy, state)}
              </div>
            `).join('')}
          </div>
        </section>

        <!-- CHAPTER FIVE: YOUR LIFE IN DIFFERENT DIMENSIONS -->
        <section class="ls-chapter" id="ls-chapter-5">
          <div class="ls-chapter-kicker">CHAPTER 05 · CONNECTED CHART READINGS</div>
          <h3 class="font-vedic ls-chapter-title">Chapter Five — Your Life in Different Dimensions</h3>
          <p class="ls-chapter-intro">
            Rather than reading single houses in isolation, each area below synthesizes your relevant houses, planetary rulers, key significators (<em>Karakas</em>), and active timing chapter.
          </p>
          <div class="ls-dimensions-grid">
            ${data.dimensions.map((dim) => `
              <div class="ls-dim-card">
                <div class="ls-dim-label">${esc(dim.label)}</div>
                <h4 class="ls-sub-heading" style="margin:2px 0 8px;">${esc(dim.headline)}</h4>
                <p class="ls-narrative-p">${esc(dim.body)}</p>
                ${dim.disclaimer ? `<p class="muted" style="font-size:0.77rem; margin:6px 0 0; font-style:italic;">${esc(dim.disclaimer)}</p>` : ''}
                ${renderWhyToggleHtml(`dim_${dim.id}`, dim.simpleWhy, dim.panditWhy, state)}
              </div>
            `).join('')}
          </div>
        </section>

        <!-- CHAPTER SIX: THE YEAR TO WATCH -->
        <section class="ls-chapter ls-year-circle-box" id="ls-chapter-6">
          <div class="ls-chapter-kicker">CHAPTER 06 · HORIZON SCANNER (10-YEAR TRANSITIONS &amp; VARSHAPHAL)</div>
          <h3 class="font-vedic ls-chapter-title">Chapter Six — The Year to Circle: ${esc(data.standoutYear.yearLabel)}</h3>
          <h4 class="ls-sub-heading" style="color:var(--saffron); margin-top:2px;">${esc(data.standoutYear.headline)}</h4>
          <p class="ls-narrative-p">${esc(data.standoutYear.narrative)}</p>
          ${renderWhyToggleHtml('standout_yr', data.standoutYear.simpleWhy, data.standoutYear.panditWhy, state)}
        </section>

        <!-- CHAPTER SEVEN: INTERACTIVE LIFE TIMELINE -->
        <section class="ls-chapter" id="ls-chapter-7">
          <div class="ls-chapter-kicker">CHAPTER 07 · COMPLETE 120-YEAR VIMSHOTTARI ARC</div>
          <h3 class="font-vedic ls-chapter-title">Chapter Seven — Your Life Timeline</h3>
          <p class="ls-chapter-intro">Tap any planetary chapter along your timeline to inspect its dates, themes, and active chart factors.</p>

          <div class="ls-timeline-track" role="tablist" aria-label="Life Story Planetary Timeline">
            ${timelinePeriods.map((tl) => `
              <button type="button"
                class="ls-tl-node ${tl.status} ${selectedTl.key === tl.key ? 'selected' : ''}"
                data-ls-tl-key="${esc(tl.key)}"
                aria-selected="${selectedTl.key === tl.key ? 'true' : 'false'}">
                <span class="ls-tl-badge">${tl.status === 'current' ? 'NOW' : (tl.status === 'past' ? 'PAST' : 'NEXT')}</span>
                <strong class="ls-tl-planet">${esc(tl.planet)}</strong>
                <span class="ls-tl-dates font-mono">${esc(tl.startLabel.split(' ').slice(-1)[0])}–${esc(tl.endLabel.split(' ').slice(-1)[0])}</span>
              </button>
            `).join('')}
          </div>

          <div class="ls-tl-detail-panel" aria-live="polite">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:6px;">
              <div>
                <span class="badge ${selectedTl.status === 'current' ? 'badge-saffron' : 'badge-neutral'}" style="font-size:0.7rem;">${esc(selectedTl.status.toUpperCase())} CHAPTER</span>
                <strong style="font-size:1.05rem; margin-left:6px;">${esc(selectedTl.planet)} Mahadasha</strong>
              </div>
              <span class="font-mono muted" style="font-size:0.8rem;">${esc(selectedTl.startLabel)} — ${esc(selectedTl.endLabel)} (${selectedTl.years.toFixed(1)} yrs)</span>
            </div>
            <p class="ls-narrative-p" style="margin:6px 0;">${esc(selectedTl.narrative)}</p>
            ${selectedTl.highlightSubLabel ? `<div class="muted" style="font-size:0.82rem; margin-bottom:6px;"><strong>Notable Sub-Phase:</strong> ${esc(selectedTl.highlightSubLabel)}</div>` : ''}
            ${renderWhyToggleHtml(`tl_${selectedTl.key}`, selectedTl.simpleWhy, selectedTl.panditWhy, state)}
          </div>
        </section>

        <!-- CHAPTER EIGHT: DOES THIS RESONATE WITH YOU? -->
        <section class="ls-chapter" id="ls-chapter-8">
          <div class="ls-chapter-kicker">CHAPTER 08 · PRIVATE PERSONAL REFLECTION</div>
          <h3 class="font-vedic ls-chapter-title">Does This Resonate With You?</h3>
          <p class="ls-chapter-intro">
            Self-reflection brings an astrology reading to life. Your responses stay <strong>strictly local inside your browser</strong>—they are never sent to external servers, do not alter chart calculations, and are offered purely as personal journaling rather than scientific validation.
          </p>
          <div class="ls-res-grid">
            ${renderResonanceCardHtml(
              `current_${data.md.planet}_${data.ad.planet}`,
              `Current Chapter (${data.md.planet}–${data.ad.planet})`,
              'How closely does Chapter Three match what you are experiencing right now?',
              reflections
            )}
            ${renderResonanceCardHtml(
              `personality_${data.moonP.rashi.id}`,
              `Overall Portrait & Past Chapters`,
              'How well does Chapter One & Chapter Two reflect your temperament and life journey so far?',
              reflections
            )}
          </div>
        </section>

        <!-- CHART-GROUNDED "ASK ABOUT THIS" INTERACTIVE Q&A -->
        <section class="ls-chapter" id="ls-ask-about">
          <div class="ls-chapter-kicker">ASK ABOUT THIS · CHART-GROUNDED QUESTIONS</div>
          <h3 class="font-vedic ls-chapter-title">Questions Connected Directly to Your Chart</h3>
          <p class="ls-chapter-intro">Every answer below references only your calculated sidereal placements and timing cycles.</p>
          <div class="ls-qa-list">
            ${data.qaItems.map((item) => `
              <div class="ls-qa-item ${openFaqId === item.id ? 'open' : ''}">
                <button type="button" class="ls-qa-trigger" data-ls-qa-id="${esc(item.id)}" aria-expanded="${openFaqId === item.id ? 'true' : 'false'}">
                  <span>${esc(item.q)}</span>
                  <span class="ls-why-chevron">${openFaqId === item.id ? '−' : '+'}</span>
                </button>
                ${openFaqId === item.id ? `
                  <div class="ls-qa-body">
                    <p class="ls-narrative-p" style="margin:0 0 8px;">${esc(item.a)}</p>
                    <div class="font-mono muted" style="font-size:0.75rem;">Calculated Basis: ${esc(item.basis)}</div>
                  </div>
                ` : ''}
              </div>
            `).join('')}
          </div>
        </section>

        <!-- METHODOLOGY & TRANSPARENCY + SUBTLE FUTURE PREMIUM DEPTH MARKER -->
        <footer class="ls-doc-footer">
          <div class="ls-truth-box">
            <strong>Four Levels of Clarity in Jyotish Vidya Peeth</strong>
            <div class="ls-truth-grid">
              <div><span class="badge badge-gold">1. Astronomical Facts</span> Sidereal longitudes, Ayanamsa, houses (with known birth time), and Dasha dates computed locally via ephemeris math.</div>
              <div><span class="badge badge-saffron">2. Traditional Meanings</span> Classical Parashari planetary, house, and Yoga interpretations adapted cleanly into everyday English.</div>
              <div><span class="badge badge-neutral">3. Interpretive Possibilities</span> Trends, temperament, and timing weather—never deterministic promises or guarantees.</div>
              <div><span class="badge badge-neutral">4. Uncertain Information</span> Any birth-time-dependent detail when time is unknown, clearly disclosed rather than guessed.</div>
            </div>
          </div>

          <div class="ls-coming-soon-strip">
            <div>
              <span class="badge badge-neutral" style="font-size:0.68rem;">ROADMAP · COMING SOON</span>
              <strong style="margin-left:6px; font-size:0.9rem;">Future Optional Deep-Dive Editions</strong>
              <p class="muted" style="margin:3px 0 0; font-size:0.82rem;">Multi-year transit forecasts, partner life-story overlays, and bespoke heirloom Patrika editions are planned as optional future expansions—your core reading, chart tools, and Dasha explorer remain freely accessible.</p>
            </div>
          </div>

          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; padding-top:6px;">
            <span class="muted font-mono" style="font-size:0.76rem;">Privacy: Narrative share links omit birth dates, birth times, and coordinates.</span>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="btn-secondary btn-compact" data-switch-tab="kundali">← Return to My Chart</button>
              <button type="button" class="btn-primary btn-compact" data-ls-action="print-story">Download / Print Full Story PDF</button>
            </div>
          </div>
        </footer>
      </article>
    `;
  }

  /**
   * Calm, "Stars Get Me"-Inspired Editorial First Reading ("Your Life So Far")
   * Sticky minimal left jump-nav (desktop) / compact pill bar (mobile) + 5 clean editorial sections.
   */
  function renderEditorialReadingHtml(state, extras = {}) {
    const data = buildLifeStoryData(state);
    const reflections = loadReflections();
    const timelinePeriods = data.timelinePeriods;
    const activeTlKey = state.storyTimelineKey || (timelinePeriods.find((p) => p.status === 'current') || timelinePeriods[0]).key;
    const selectedTl = timelinePeriods.find((p) => p.key === activeTlKey) || timelinePeriods[0];
    const openFaqId = state.storyFaqId || data.qaItems[0].id;
    const activePast = data.pastChapters.slice(-5);
    const yearOutlook = (state.timeframeOutlook && state.timeframeOutlook.year) || null;
    const activeJump = state.sgmActiveJump || 'sgm-overview';
    const kundali = state.kundali;
    const nowJD = Eph.toJulianDayUTC(
      new Date().getUTCFullYear(), new Date().getUTCMonth() + 1, new Date().getUTCDate(),
      new Date().getUTCHours(), new Date().getUTCMinutes(), new Date().getUTCSeconds(), 0
    );
    const tz = (state.birthInput && Number.isFinite(state.birthInput.tz)) ? state.birthInput.tz : 5.75;
    const dashaSystem = state.dashaSystem === 'yogini' ? 'yogini' : 'vimshottari';

    // Determine currently selected Dasha (Mahadasha + Antardasha) for switching inside 03 RIGHT NOW
    let storyDashaView = null;
    if (dashaSystem === 'yogini') {
      const yRoot = kundali.yoginiRoot || Engine.buildYoginiDashaRoot(kundali.planets.Moon.siderealLon, kundali.jd, tz);
      const yList = yRoot.periods.slice(0, 16);
      const curYIdx = Math.max(0, yList.findIndex((yp) => nowJD >= yp.startJD && nowJD < yp.endJD));
      let selYIdx = curYIdx;
      let selSubIdx = -1;
      if (state.storyDashaKey && state.storyDashaKey.startsWith('yogini:')) {
        const parts = state.storyDashaKey.split(':');
        const parsedY = Number(parts[1]);
        if (Number.isInteger(parsedY) && parsedY >= 0 && parsedY < yList.length) selYIdx = parsedY;
        if (parts[2] !== undefined && parts[2] !== '') {
          const parsedS = Number(parts[2]);
          if (Number.isInteger(parsedS)) selSubIdx = parsedS;
        }
      }
      const chosenY = yList[selYIdx] || yList[0];
      const subsY = Engine.generateYoginiSubDashas(chosenY, yRoot.tzOffset);
      const activeSubYIdx = subsY.findIndex((s) => nowJD >= s.startJD && nowJD < s.endJD);
      const resolvedSubIdx = (selSubIdx >= 0 && selSubIdx < subsY.length)
        ? selSubIdx
        : (activeSubYIdx >= 0 ? activeSubYIdx : 0);
      const chosenSubY = subsY[resolvedSubIdx] || chosenY;
      const yArch = Engine.YOGINI_ARCHETYPES || {};
      const mainArch = yArch[chosenY.yogini] || {};
      const subArch = yArch[chosenSubY.yogini] || mainArch;
      const isLiveNow = nowJD >= chosenY.startJD && nowJD < chosenY.endJD && nowJD >= chosenSubY.startJD && nowJD < chosenSubY.endJD;
      const natalP = kundali.planets[chosenSubY.planet] || kundali.planets[chosenY.planet];

      storyDashaView = {
        system: 'yogini',
        idx: selYIdx,
        total: yList.length,
        curIdx: curYIdx,
        isLiveNow,
        kickerLabel: isLiveNow ? '03 · RIGHT NOW & THIS YEAR (YOGINI)' : '03 · SWITCHED YOGINI CHAPTER PREVIEW',
        headline: `${chosenY.yogini} (${chosenY.planet}) · ${chosenSubY.yogini} (${chosenSubY.planet})`,
        mainRange: `${chosenY.startLabel} – ${chosenY.endLabel}`,
        subRange: `${chosenSubY.startLabel} – ${chosenSubY.endLabel}`,
        lead: `${mainArch.vibe || `${chosenY.yogini} cycle shaped by ${chosenY.planet}.`}`,
        paragraphs: [
          `In the 36-year Yogini Dasha clock, ${chosenY.yogini} (${chosenY.planet}) sets the overarching season (${chosenY.startLabel}–${chosenY.endLabel}), while ${chosenSubY.yogini} (${chosenSubY.planet}) refines day-to-day focus through ${chosenSubY.endLabel}.`,
          `In your chart, ${natalP.id} sits in ${data.isUnk ? natalP.rashi.english : `House ${natalP.d1House} (${natalP.rashi.english})`}, steering energy toward ${data.isUnk ? natalP.rashi.traits.split(',').slice(0, 2).join(' and ').toLowerCase() : houseDomainShort(natalP.d1House)}. Practical focus: ${subArch.focus || mainArch.focus || 'Stay steady and consistent.'}`
        ],
        simpleWhy: `Yogini Dasha divides life into rapid 36-year cycles across 8 archetypes (Mangala through Sankata), helping spotlight shorter turning points alongside Vimshottari.`,
        panditWhy: `Yogini MD: ${chosenY.yogini} (${chosenY.planet}, ${chosenY.startLabel}–${chosenY.endLabel}); Sub: ${chosenSubY.yogini} (${chosenSubY.planet}, ${chosenSubY.startLabel}–${chosenSubY.endLabel}); Natal ${natalP.id} in ${natalP.rashi.id}${data.isUnk ? '' : ` H${natalP.d1House}`}.`,
        options: yList.map((yp, i) => {
          const stLbl = yp.endJD <= nowJD ? 'PAST' : (yp.startJD <= nowJD && yp.endJD > nowJD ? 'NOW' : 'NEXT');
          return { value: `yogini:${i}`, label: `[${stLbl}] ${yp.yogini} (${yp.planet}) · ${yp.startLabel.split(' ').slice(-1)[0]}–${yp.endLabel.split(' ').slice(-1)[0]}` };
        }),
        selectedOptionVal: `yogini:${selYIdx}`,
        subPills: subsY.map((s, si) => ({
          key: `yogini:${selYIdx}:${si}`,
          label: `${s.yogini} (${s.planet.slice(0, 2)})`,
          active: si === resolvedSubIdx,
          isNow: nowJD >= s.startJD && nowJD < s.endJD,
          title: `${s.yogini} (${s.planet}) · ${s.startLabel} → ${s.endLabel}`
        }))
      };
    } else {
      const mList = kundali.dashaRoot.periods || [];
      const curMIdx = Math.max(0, mList.findIndex((mp) => nowJD >= mp.startJD && nowJD < mp.endJD));
      let selMIdx = curMIdx;
      let selSubIdx = -1;
      if (state.storyDashaKey && state.storyDashaKey.startsWith('vim:')) {
        const parts = state.storyDashaKey.split(':');
        const parsedM = Number(parts[1]);
        if (Number.isInteger(parsedM) && parsedM >= 0 && parsedM < mList.length) selMIdx = parsedM;
        if (parts[2] !== undefined && parts[2] !== '') {
          const parsedS = Number(parts[2]);
          if (Number.isInteger(parsedS)) selSubIdx = parsedS;
        }
      }
      const chosenM = mList[selMIdx] || mList[0];
      const subsM = Engine.generateSubDashas(chosenM, tz);
      const activeSubMIdx = subsM.findIndex((s) => nowJD >= s.startJD && nowJD < s.endJD);
      const resolvedSubIdx = (selSubIdx >= 0 && selSubIdx < subsM.length)
        ? selSubIdx
        : (activeSubMIdx >= 0 ? activeSubMIdx : 0);
      const chosenSubM = subsM[resolvedSubIdx] || chosenM;
      const isLiveNow = nowJD >= chosenM.startJD && nowJD < chosenM.endJD && nowJD >= chosenSubM.startJD && nowJD < chosenSubM.endJD;
      const interp = Engine.interpretDashaPeriod(chosenSubM, kundali);
      const mdNatal = kundali.planets[chosenM.planet];
      const adNatal = kundali.planets[chosenSubM.planet];

      storyDashaView = {
        system: 'vimshottari',
        idx: selMIdx,
        total: mList.length,
        curIdx: curMIdx,
        isLiveNow,
        kickerLabel: isLiveNow ? '03 · RIGHT NOW & THIS YEAR' : '03 · SWITCHED DASHA CHAPTER PREVIEW',
        headline: `${chosenM.planet} Chapter · ${chosenSubM.planet} Season`,
        mainRange: `${chosenM.startLabel} – ${chosenM.endLabel}`,
        subRange: `${chosenSubM.startLabel} – ${chosenSubM.endLabel}`,
        lead: isLiveNow ? data.currentChapter.summaryLead : interp.plainMeaning,
        paragraphs: isLiveNow
          ? data.currentChapter.paragraphs
          : [
              `During ${chosenM.planet} Mahadasha (${chosenM.startLabel}–${chosenM.endLabel}) with ${chosenSubM.planet} Antardasha (${chosenSubM.startLabel}–${chosenSubM.endLabel}), themes around ${mdNatal.id} (${data.isUnk ? mdNatal.rashi.english : `House ${mdNatal.d1House}: ${houseDomainShort(mdNatal.d1House)}`}) blend with ${adNatal.id} (${data.isUnk ? adNatal.rashi.english : `House ${adNatal.d1House}: ${houseDomainShort(adNatal.d1House)}`}).`,
              `${interp.growthHabit} Watchout: ${interp.watchoutTip}`
            ],
        simpleWhy: isLiveNow ? data.currentChapter.simpleWhy : `${chosenM.planet} sets the multi-year climate while ${chosenSubM.planet} acts as the daily focus window through ${chosenSubM.endLabel}.`,
        panditWhy: `MD: ${chosenM.planet} (${mdNatal.rashi.id}${data.isUnk ? '' : ` H${mdNatal.d1House}`}, ${chosenM.startLabel}–${chosenM.endLabel}) · AD: ${chosenSubM.planet} (${adNatal.rashi.id}${data.isUnk ? '' : ` H${adNatal.d1House}`}, ${chosenSubM.startLabel}–${chosenSubM.endLabel}).`,
        options: mList.map((mp, i) => {
          const stLbl = mp.endJD <= nowJD ? 'PAST' : (mp.startJD <= nowJD && mp.endJD > nowJD ? 'NOW' : 'NEXT');
          return { value: `vim:${i}`, label: `[${stLbl}] ${mp.planet} Mahadasha · ${mp.startLabel.split(' ').slice(-1)[0]}–${mp.endLabel.split(' ').slice(-1)[0]}` };
        }),
        selectedOptionVal: `vim:${selMIdx}`,
        subPills: subsM.map((s, si) => ({
          key: `vim:${selMIdx}:${si}`,
          label: `${s.planet} (${s.startLabel.split(' ').slice(-1)[0]})`,
          active: si === resolvedSubIdx,
          isNow: nowJD >= s.startJD && nowJD < s.endJD,
          title: `${chosenM.planet}–${s.planet} · ${s.startLabel} → ${s.endLabel}`
        }))
      };
    }

    const deity = kundali.deityAffinity || (typeof Engine.calculateDeityAffinity === 'function' ? Engine.calculateDeityAffinity(kundali.planets, kundali.vargas.D9, kundali.houses, kundali.jaimini, kundali.birthInput) : null);

    const triadHeadline = data.isUnk
      ? `${data.moonP.rashi.english} Moon & ${data.moonP.nakshatra.id} Nakshatra, paired with a ${data.sunP.rashi.english} core.`
      : `${data.lagna.rashi.english} Rising with a ${data.moonP.rashi.english} Moon in ${data.moonP.nakshatra.id} Nakshatra.`;

    const triadSubNote = data.isUnk
      ? `In plain terms: your instincts feel deeply ${data.moonP.rashi.traits.split(',').slice(0, 2).join(' and ').toLowerCase()}, while your ${data.sunP.rashi.english} Sun brings ${data.sunP.rashi.traits.split(',')[0].toLowerCase()} purpose.`
      : `In plain terms: you meet the world with ${data.lagna.rashi.traits.split(',').slice(0, 2).join(' and ').toLowerCase()} composure, process life emotionally like a ${data.moonP.rashi.english} Moon, and carry the natural rhythm of ${data.moonP.nakshatra.id}.`;

    const varshaHtml = yearOutlook ? `
      <div class="sgm-varshaphal-box">
        <div class="sgm-varsha-head">
          <div>
            <div class="ls-chapter-kicker">THIS YEAR (${esc(String(yearOutlook.targetYear))}) · VARSHAPHAL ANNUAL FOCUS</div>
            <h4 class="font-vedic" style="margin:2px 0 4px; font-size:1.18rem;">${esc(yearOutlook.moodLabel || `Solar Return Year ${yearOutlook.targetYear}`)}</h4>
          </div>
          <span class="badge badge-gold font-mono" style="font-size:0.72rem;">${data.isUnk ? 'Moon-Referenced Year' : `${esc(yearOutlook.varshaLagna.english)} Annual Ascendant`}</span>
        </div>
        <p class="ls-narrative-p" style="margin:6px 0;">
          ${data.isUnk
            ? `Even with an approximate birth time, your active ${esc(data.md.planet)}–${esc(data.ad.planet)} timing this year emphasizes steady grounding and realistic milestones.`
            : `Your ${esc(String(yearOutlook.targetYear))} solar-return chart activates House ${yearOutlook.munthaHouse} (${esc(yearOutlook.powerFocus || houseDomainShort(yearOutlook.munthaHouse))}), led by Year Lord <strong>${esc(yearOutlook.varshesh)}</strong>. ${esc(yearOutlook.munthaMeaning)}`}
        </p>
        ${yearOutlook.cautionNote ? `<p class="muted" style="margin:6px 0 0; font-size:0.84rem; line-height:1.55;"><strong>Practical Watchout:</strong> ${esc(yearOutlook.cautionNote)}</p>` : ''}
      </div>
    ` : '';

    return `
      <div class="sgm-editorial-shell" id="your-life-story-article">
        <!-- STICKY MINIMAL LEFT JUMP-NAV (DESKTOP) / COMPACT PILL BAR (MOBILE) -->
        <aside class="sgm-nav-col" aria-label="Reading Sections">
          <nav class="sgm-jump-nav">
            <div class="sgm-nav-eyebrow">Your Reading</div>
            <a href="#sgm-overview" class="sgm-jump-link ${activeJump === 'sgm-overview' ? 'active' : ''}" data-sgm-jump="sgm-overview">Overview</a>
            <a href="#sgm-past-years" class="sgm-jump-link ${activeJump === 'sgm-past-years' ? 'active' : ''}" data-sgm-jump="sgm-past-years">Past Years</a>
            <a href="#sgm-right-now" class="sgm-jump-link ${activeJump === 'sgm-right-now' ? 'active' : ''}" data-sgm-jump="sgm-right-now">Right Now</a>
            <a href="#sgm-whats-ahead" class="sgm-jump-link ${activeJump === 'sgm-whats-ahead' ? 'active' : ''}" data-sgm-jump="sgm-whats-ahead">What’s Ahead</a>
            <a href="#sgm-full-chart-tools" class="sgm-jump-link ${activeJump === 'sgm-full-chart-tools' ? 'active' : ''}" data-sgm-jump="sgm-full-chart-tools">Full Chart &amp; Tools</a>
          </nav>
        </aside>

        <!-- CALM, SPACIOUS EDITORIAL ARTICLE -->
        <article class="sgm-article-col ls-document" aria-label="Your Life So Far Editorial Reading">
          <!-- 1. OVERVIEW / OPENING HEADLINE -->
          <section class="sgm-section ls-chapter" id="sgm-overview">
            <div class="ls-chapter-kicker">01 · OVERVIEW</div>
            <h2 class="font-vedic sgm-opening-headline">${esc(data.displayName)}: ${esc(triadHeadline)}</h2>
            <p class="sgm-opening-sub">${esc(triadSubNote)}</p>

            <div class="sgm-triad-bar">
              <div class="sgm-triad-cell">
                <span>${data.isUnk ? 'Sun Sign (Surya)' : 'Ascendant (Lagna)'}</span>
                <strong>${data.isUnk ? `${data.sunP.rashi.symbol} ${esc(data.sunP.rashi.english)}` : `${data.lagna.rashi.symbol} ${esc(data.lagna.rashi.english)}`}</strong>
              </div>
              <div class="sgm-triad-cell">
                <span>Moon Sign (Rashi)</span>
                <strong>${data.moonP.rashi.symbol} ${esc(data.moonP.rashi.english)}</strong>
              </div>
              <div class="sgm-triad-cell">
                <span>Janma Nakshatra</span>
                <strong>${esc(data.moonP.nakshatra.id)} · Pada ${data.moonP.pada}</strong>
              </div>
            </div>

            ${deity ? `
              <div class="deity-overview-strip">
                <div style="font-size:0.86rem;">
                  <span class="muted">🙏 Guiding Deity Affinity (<em>Ishta Devata</em>):</span>
                  <strong style="margin-left:4px;">${esc(deity.deityName)}</strong>
                  <span class="badge badge-gold" style="margin-left:6px; font-size:0.7rem;">via ${esc(deity.planetId)}</span>
                </div>
                <button type="button" class="btn-secondary btn-compact" id="btn-jump-deity-story">See Affinity &amp; Reason ↓</button>
              </div>
            ` : ''}

            ${data.isUnk ? `
              <div class="unknown-time-notice">
                <strong>Birth Time Unknown — Transparent Mode:</strong> Your Moon sign (<strong>${esc(data.moonP.rashi.english)}</strong>), Nakshatra (<strong>${esc(data.moonP.nakshatra.id)}</strong>), planetary positions, and Dasha chapter timeline remain dependable. House cusps and Rising Sign (Ascendant) are treated as approximate rather than guessed.
              </div>
            ` : ''}

            <div class="ls-prose-list" style="margin-top:8px;">
              ${data.ch1Subsections.map((sub, i) => `
                <div class="ls-prose-block">
                  <h4 class="ls-sub-heading">${esc(sub.title)}</h4>
                  <p class="ls-narrative-p">${esc(sub.text)}</p>
                  ${renderWhyToggleHtml(`ch1_${i}`, sub.simpleWhy, sub.panditWhy, state)}
                </div>
              `).join('')}
            </div>
          </section>

          <!-- 2. PAST YEARS TIMELINE (DASHA VERIFICATION) -->
          <section class="sgm-section ls-chapter" id="sgm-past-years">
            <div class="ls-chapter-kicker">02 · PAST YEARS · DASHA VERIFICATION</div>
            <h3 class="font-vedic ls-chapter-title">Your past years — does this sound like your life?</h3>
            <p class="ls-chapter-intro">
              Before looking ahead, check your completed planetary chapters (<em>Mahadashas</em>) against your lived experience. Each span marks a distinct multi-year season rooted in your Moon’s birth Nakshatra. <em>Shared as traditional interpretation rather than claimed biography.</em>
            </p>
            ${activePast.length ? `
              <div class="ls-past-stream">
                ${activePast.map((ch, idx) => `
                  <div class="ls-past-entry">
                    <div class="ls-past-meta">
                      <span class="badge badge-neutral font-mono" style="font-size:0.74rem;">${esc(ch.range)}</span>
                      <strong>${esc(ch.planet)} Era</strong>
                      <span class="muted" style="font-size:0.76rem;">${esc(ch.badge)}</span>
                    </div>
                    <p class="ls-narrative-p">${esc(ch.narrative)}</p>
                    ${renderWhyToggleHtml(`past_${idx}`, ch.simpleWhy, ch.panditWhy, state)}
                  </div>
                `).join('')}
              </div>
            ` : `
              <p class="ls-narrative-p">You are still within your opening birth chapter (${esc(data.md.planet)} Era, ${esc(data.md.startLabel)}–${esc(data.md.endLabel)}), so the clearest verification sits directly in your present chapter below.</p>
            `}

            <div style="margin-top:8px;">
              ${renderResonanceCardHtml(
                `personality_${data.moonP.rashi.id}`,
                'Verification Check: Does this past timeline sound like you?',
                'Optional — saved strictly on your device to help track which themes resonated.',
                reflections
              )}
            </div>
          </section>

          <!-- 3. RIGHT NOW & THIS YEAR (INTERACTIVE DASHA SYSTEM + CHAPTER SWITCHER) -->
          <section class="sgm-section ls-chapter ls-chapter-current" id="sgm-right-now">
            <div class="ls-current-banner">
              <div>
                <div class="ls-chapter-kicker">${esc(storyDashaView.kickerLabel)}</div>
                <h3 class="font-vedic ls-chapter-title" style="margin-bottom:2px;">${esc(storyDashaView.headline)}</h3>
              </div>
              <div class="ls-current-dates font-mono">
                <span>Main Chapter: ${esc(storyDashaView.mainRange)}</span>
                <span>Sub-Period: ${esc(storyDashaView.subRange)}</span>
              </div>
            </div>

            <div class="dasha-switcher-strip" aria-label="Switch Dasha System and Chapter">
              <div class="dasha-switcher-top">
                <div class="cal-toggle" role="tablist" aria-label="Dasha Clock System">
                  <button type="button" class="cal-btn ${dashaSystem === 'vimshottari' ? 'active' : ''}" data-dasha-system="vimshottari">Vimshottari (120 Yr)</button>
                  <button type="button" class="cal-btn ${dashaSystem === 'yogini' ? 'active' : ''}" data-dasha-system="yogini">Yogini (36 Yr)</button>
                </div>
                <div class="dasha-nav-controls">
                  <button type="button" class="btn-secondary btn-compact" data-story-dasha-nav="prev" ${storyDashaView.idx <= 0 ? 'disabled' : ''}>‹ Prev</button>
                  <select class="dasha-switcher-select" data-story-dasha-select aria-label="Switch Dasha Chapter">
                    ${storyDashaView.options.map((opt) => `<option value="${esc(opt.value)}" ${opt.value === storyDashaView.selectedOptionVal ? 'selected' : ''}>${esc(opt.label)}</option>`).join('')}
                  </select>
                  <button type="button" class="btn-secondary btn-compact" data-story-dasha-nav="next" ${storyDashaView.idx >= storyDashaView.total - 1 ? 'disabled' : ''}>Next ›</button>
                  ${!storyDashaView.isLiveNow ? `<button type="button" class="btn-primary btn-compact" data-story-dasha-nav="current">🎯 Active Now</button>` : ''}
                </div>
              </div>
              <div class="dasha-subpill-row" role="tablist" aria-label="Switch Sub-Period (Antardasha)">
                ${storyDashaView.subPills.map((sp) => `
                  <button type="button"
                    class="dasha-subpill ${sp.active ? 'active' : ''} ${sp.isNow ? 'is-now' : ''}"
                    data-story-subdasha="${esc(sp.key)}"
                    title="${esc(sp.title)}">${esc(sp.label)}${sp.isNow ? ' · Now' : ''}</button>
                `).join('')}
              </div>
            </div>

            <p class="ls-current-lead">${esc(storyDashaView.lead)}</p>
            ${storyDashaView.paragraphs.map((p) => `<p class="ls-narrative-p">${esc(p)}</p>`).join('')}
            ${renderWhyToggleHtml('current_ch3', storyDashaView.simpleWhy, storyDashaView.panditWhy, state)}

            <div style="display:flex; justify-content:flex-end; margin-top:4px;">
              <button type="button" class="btn-secondary btn-compact" data-switch-tab="dasha">Open Full 5-Level Dasha Explorer →</button>
            </div>

            ${varshaHtml}

            <div style="margin-top:6px;">
              ${renderResonanceCardHtml(
                `current_${data.md.planet}_${data.ad.planet}`,
                `Present Chapter Check (${data.md.planet}–${data.ad.planet})`,
                'How closely does Right Now mirror what is unfolding in your life?',
                reflections
              )}
            </div>
          </section>

          <!-- 4. WHAT'S AHEAD -->
          <section class="sgm-section ls-chapter" id="sgm-whats-ahead">
            <div class="ls-chapter-kicker">04 · WHAT’S AHEAD</div>
            <h3 class="font-vedic ls-chapter-title">Upcoming seasons &amp; transitions ahead</h3>
            <p class="ls-chapter-intro">
              Planetary periods act like shifting weather—showing what themes come into focus next so you can prepare rather than guess.
            </p>
            <div class="ls-past-stream">
              ${data.upcomingChapters.map((up, idx) => `
                <div class="ls-past-entry">
                  <div class="ls-past-meta">
                    <span class="badge badge-saffron font-mono" style="font-size:0.74rem;">${esc(up.range)}</span>
                    <strong>${esc(up.planet)}</strong>
                    <span class="muted" style="font-size:0.76rem;">${esc(up.kind)}</span>
                  </div>
                  <p class="ls-narrative-p">${esc(up.narrative)}</p>
                  ${renderWhyToggleHtml(`up_${idx}`, up.simpleWhy, up.panditWhy, state)}
                </div>
              `).join('')}
            </div>

            <div class="ls-year-circle-box" style="margin-top:8px;">
              <div class="ls-chapter-kicker">HORIZON SCAN · YEAR TO WATCH: ${esc(data.standoutYear.yearLabel)}</div>
              <h4 class="ls-sub-heading" style="color:var(--saffron); margin:2px 0 6px;">${esc(data.standoutYear.headline)}</h4>
              <p class="ls-narrative-p">${esc(data.standoutYear.narrative)}</p>
              ${renderWhyToggleHtml('standout_yr', data.standoutYear.simpleWhy, data.standoutYear.panditWhy, state)}
            </div>

            <!-- Interactive 120-Year Timeline -->
            <div style="margin-top:12px;">
              <h4 class="ls-sub-heading">Interactive Life Timeline (Tap any chapter)</h4>
              <div class="ls-timeline-track" role="tablist" aria-label="Life Story Planetary Timeline">
                ${timelinePeriods.map((tl) => `
                  <button type="button"
                    class="ls-tl-node ${tl.status} ${selectedTl.key === tl.key ? 'selected' : ''}"
                    data-ls-tl-key="${esc(tl.key)}"
                    aria-selected="${selectedTl.key === tl.key ? 'true' : 'false'}">
                    <span class="ls-tl-badge">${tl.status === 'current' ? 'NOW' : (tl.status === 'past' ? 'PAST' : 'NEXT')}</span>
                    <strong class="ls-tl-planet">${esc(tl.planet)}</strong>
                    <span class="ls-tl-dates font-mono">${esc(tl.startLabel.split(' ').slice(-1)[0])}–${esc(tl.endLabel.split(' ').slice(-1)[0])}</span>
                  </button>
                `).join('')}
              </div>
              <div class="ls-tl-detail-panel" aria-live="polite">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:6px;">
                  <div>
                    <span class="badge ${selectedTl.status === 'current' ? 'badge-saffron' : 'badge-neutral'}" style="font-size:0.7rem;">${esc(selectedTl.status.toUpperCase())} CHAPTER</span>
                    <strong style="font-size:1.05rem; margin-left:6px;">${esc(selectedTl.planet)} Mahadasha</strong>
                  </div>
                  <span class="font-mono muted" style="font-size:0.8rem;">${esc(selectedTl.startLabel)} — ${esc(selectedTl.endLabel)} (${selectedTl.years.toFixed(1)} yrs)</span>
                </div>
                <p class="ls-narrative-p" style="margin:6px 0;">${esc(selectedTl.narrative)}</p>
                ${selectedTl.highlightSubLabel ? `<div class="muted" style="font-size:0.82rem; margin-bottom:6px;"><strong>Notable Sub-Phase:</strong> ${esc(selectedTl.highlightSubLabel)}</div>` : ''}
                ${renderWhyToggleHtml(`tl_${selectedTl.key}`, selectedTl.simpleWhy, selectedTl.panditWhy, state)}
              </div>
            </div>

            <!-- Chart-Grounded Ask About This -->
            <div style="margin-top:12px;">
              <h4 class="ls-sub-heading">Questions Connected Directly to Your Chart</h4>
              <div class="ls-qa-list">
                ${data.qaItems.map((item) => `
                  <div class="ls-qa-item ${openFaqId === item.id ? 'open' : ''}">
                    <button type="button" class="ls-qa-trigger" data-ls-qa-id="${esc(item.id)}" aria-expanded="${openFaqId === item.id ? 'true' : 'false'}">
                      <span>${esc(item.q)}</span>
                      <span class="ls-why-chevron">${openFaqId === item.id ? '−' : '+'}</span>
                    </button>
                    ${openFaqId === item.id ? `
                      <div class="ls-qa-body">
                        <p class="ls-narrative-p" style="margin:0 0 8px;">${esc(item.a)}</p>
                        <div class="font-mono muted" style="font-size:0.75rem;">Calculated Basis: ${esc(item.basis)}</div>
                      </div>
                    ` : ''}
                  </div>
                `).join('')}
              </div>
            </div>
          </section>

          <!-- 5. FULL CHART, LIFE DIMENSIONS & BRIDGE TO DEEP TOOLS -->
          <section class="sgm-section ls-chapter" id="sgm-full-chart-tools">
            <div class="ls-chapter-kicker">05 · FULL CHART &amp; TOOLS</div>
            <h3 class="font-vedic ls-chapter-title">Your Birth Chart, Life Areas &amp; Deep Workbench</h3>

            ${extras.chartCardHtml || ''}

            <div style="margin-top:10px;">
              <h4 class="ls-sub-heading">Six Dimensions of Your Chart</h4>
              <div class="ls-dimensions-grid">
                ${data.dimensions.map((dim) => `
                  <div class="ls-dim-card">
                    <div class="ls-dim-label">${esc(dim.label)}</div>
                    <h4 class="ls-sub-heading" style="margin:2px 0 8px;">${esc(dim.headline)}</h4>
                    <p class="ls-narrative-p">${esc(dim.body)}</p>
                    ${dim.disclaimer ? `<p class="muted" style="font-size:0.77rem; margin:6px 0 0; font-style:italic;">${esc(dim.disclaimer)}</p>` : ''}
                    ${renderWhyToggleHtml(`dim_${dim.id}`, dim.simpleWhy, dim.panditWhy, state)}
                  </div>
                `).join('')}
              </div>
            </div>

            ${extras.numerologyCardHtml || ''}
            ${extras.deityHtml || ''}
            ${extras.ratnaHtml || ''}

            <!-- BRIDGE CTA TO DEEP WORKSPACE -->
            <div class="sgm-bridge-card">
              <div>
                <div class="ls-chapter-kicker">CONTINUE EXPLORING</div>
                <h4 class="font-vedic" style="margin:2px 0 4px; font-size:1.3rem;">Ready for the complete Vedic chart &amp; technical workbench?</h4>
                <p class="muted" style="margin:0; font-size:0.86rem; max-width:60ch;">Inspect all 16 divisional charts (Vargas), planetary degrees (Graha Sphuta), Kundali Lab tester, 5-level Vimshottari &amp; Yogini clocks, Numerology &amp; Lo Shu Grid, or switch to Pandit View.</p>
              </div>
              <div class="sgm-bridge-actions">
                <button type="button" class="btn-primary" data-open-pandit-chart="1">Open Full Chart, Sandbox &amp; Pandit View →</button>
                <div style="display:flex; flex-wrap:wrap; gap:8px;">
                  <button type="button" class="btn-secondary btn-compact" data-switch-tab="kundali">Full Birth Chart (D1)</button>
                  <button type="button" class="btn-secondary btn-compact" data-open-kundali-lab="1">🧪 Kundali Lab (Tester)</button>
                  <button type="button" class="btn-secondary btn-compact" data-switch-tab="daily">Daily–Yearly &amp; Varshaphal</button>
                  <button type="button" class="btn-secondary btn-compact" data-switch-tab="numerology">Numerology &amp; Lo Shu</button>
                  <button type="button" class="btn-secondary btn-compact" data-ls-action="print-story">Download PDF Report</button>
                </div>
              </div>
            </div>
          </section>

          <footer class="ls-doc-footer">
            <div class="ls-truth-box">
              <strong>Four Levels of Clarity in Jyotish Vidya Peeth</strong>
              <div class="ls-truth-grid">
                <div><span class="badge badge-gold">1. Astronomical Facts</span> Sidereal longitudes, Ayanamsa, houses (with known birth time), and Dasha dates computed locally via ephemeris math.</div>
                <div><span class="badge badge-saffron">2. Traditional Meanings</span> Classical Parashari planetary, house, and Yoga interpretations adapted cleanly into everyday English.</div>
                <div><span class="badge badge-neutral">3. Interpretive Possibilities</span> Trends, temperament, and timing weather—never deterministic promises or guarantees.</div>
                <div><span class="badge badge-neutral">4. Uncertain Information</span> Birth-time-dependent details disclosed cleanly rather than guessed when time is unknown.</div>
              </div>
            </div>
          </footer>
        </article>
      </div>
    `;
  }

  /**
   * Generate Extended 13-Section Life Story Printable Report HTML appended cleanly inside A4 Print Sheet
   */
  function buildExtendedPrintStoryHtml(state) {
    if (!state || !state.kundali) return '';
    const data = buildLifeStoryData(state);
    const topYogas = (state.kundali.yogas || []).slice(0, 6);
    const bn = state.numerology && state.numerology.birthNum;

    return `
      <div class="patrika-frame patrika-story-extension">
        <div class="patrika-header">
          <div class="font-devanagari" style="font-size:11pt; color:#C2410C;">व्यक्तिगत जीवन कथा · PERSONALISED VEDIC LIFE STORY REPORT</div>
          <h2 class="font-vedic" style="margin:2px 0; font-size:14pt;">${esc(data.displayName)} — Complete 13-Part Narrative &amp; Astrological Summary</h2>
          <div style="font-size:8.2pt; color:#57534E;">Generated ${esc(data.generatedAt)} · Chitrapaksha (Lahiri) Sidereal Framework · Traditional &amp; Reflective Reading</div>
        </div>

        ${data.isUnk ? `
          <div style="border:1px solid #C58B36; background:#F8F7F4; padding:6px 8px; font-size:8pt; margin-bottom:8px;">
            <strong>Birth Time Unknown Disclosure:</strong> Ascendant (Lagna), exact house boundaries, and time-sensitive divisional charts are marked approximate. Moon sign, Nakshatra, planetary longitudes, and Dashas remain dependable.
          </div>
        ` : ''}

        <div class="patrika-story-sec"><strong>1–3. Core Identity (Lagna, Moon, Nakshatra &amp; Chapter One):</strong><br/>
          ${data.ch1Subsections.map((s) => `<em>${esc(s.title)}:</em> ${esc(s.text)}`).join('<br/><br/>')}
        </div>

        <div class="patrika-story-sec"><strong>4–5. Key Yogas &amp; Planetary Highlights:</strong><br/>
          ${topYogas.length ? topYogas.map((y) => `• <strong>${esc(y.name)}</strong> (${esc(y.status)}): ${esc(y.meaning)}`).join('<br/>') : 'Chart operates primarily through individual house rulers and planetary placements.'}
        </div>

        <div class="patrika-story-sec"><strong>6. Chapter Two — The Story So Far (Completed Periods):</strong><br/>
          ${data.pastChapters.length ? data.pastChapters.map((p) => `• <strong>${esc(p.planet)} (${esc(p.range)}):</strong> ${esc(p.narrative)}`).join('<br/>') : 'Still in the opening birth Mahadasha era.'}
        </div>

        <div class="patrika-story-sec"><strong>7. Chapter Three — Current Planetary Chapter (${esc(data.md.planet)}–${esc(data.ad.planet)}):</strong><br/>
          ${data.currentChapter.paragraphs.map((p) => esc(p)).join('<br/><br/>')}
        </div>

        <div class="patrika-story-sec"><strong>8. Chapter Four — Upcoming Chapters:</strong><br/>
          ${data.upcomingChapters.map((u) => `• <strong>${esc(u.planet)} (${esc(u.range)}):</strong> ${esc(u.narrative)}`).join('<br/>')}
        </div>

        <div class="patrika-story-sec"><strong>9–11. Life Dimensions (Career, Love, Money, Home, Spiritual Growth &amp; Travel):</strong><br/>
          ${data.dimensions.map((d) => `• <strong>${esc(d.label)} — ${esc(d.headline)}:</strong> ${esc(d.body)}`).join('<br/><br/>')}
        </div>

        <div class="patrika-story-sec"><strong>12. The Year to Circle (${esc(data.standoutYear.yearLabel)}):</strong><br/>
          <strong>${esc(data.standoutYear.headline)}</strong> — ${esc(data.standoutYear.narrative)}
          ${bn ? `<br/><em>Numerology Summary:</em> Mulank #${bn.mulank} · Bhagyank #${bn.bhagyank} · Personal Year ${bn.personalYear}.` : ''}
        </div>

        <div class="patrika-story-sec" style="font-size:7.6pt; color:#57534E; border-top:1px solid #E7E5E4; padding-top:6px;">
          <strong>13. Methodology &amp; Reflective Disclaimer:</strong> Sidereal calculations are computed locally in-browser using Lahiri Ayanamsa. Interpretations follow classical Parashari Jyotish traditions and are offered strictly for personal reflection—not medical, legal, or financial advice.
        </div>
      </div>
    `;
  }

  global.JyotishLifeStory = {
    buildLifeStoryData,
    renderLifeStorySection,
    renderEditorialReadingHtml,
    buildExtendedPrintStoryHtml,
    buildPrivacySafeShareSummary,
    loadReflections,
    saveReflection
  };
})(window);
