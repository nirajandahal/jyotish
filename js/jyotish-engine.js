/**
 * Jyotish Vidya Peeth — Core Vedic Deduction & Analysis Engine
 * - 8 Shodashvarga Charts (D1, Chandra, D9, D10, D2, D7, D4, D12)
 * - Dignity, Panchadha Maitri, Digbala, Functional Nature & Vargottama/Neecha Bhanga
 * - Parashari Drishti (Aspects) & Visual Vectors
 * - 4-Step Parashari Deduction Chain & Automated Chart Modifier/Cancellation Checks
 * - Conjunction (Yuti) Synthesis Engine (Orb, Shadow, Mastery, Planetary Chemistry)
 * - 5-Level Vimshottari Dasha Explorer (MD -> AD -> PD -> Sookshma -> Prana)
 * - Automated Yoga, Dosha, Sade Sati, Sarvashtakavarga (337 Bindus) & Jaimini Karakas
 * - Daily Horoscope & Personalized Tarabala Calculator
 */
(function (global) {
  'use strict';

  const Eph = global.JyotishEphemeris;
  const Lore = global.JyotishLore;
  const Matrix = global.JyotishMatrix;

  const MS_PER_DAY = 86400000;
  const DAYS_PER_YEAR = 365.2425;

  function houseOf(signIdx, lagnaSignIdx) {
    return ((signIdx - lagnaSignIdx + 12) % 12) + 1;
  }

  function signOfHouse(houseNum, lagnaSignIdx) {
    return (lagnaSignIdx + houseNum - 1) % 12;
  }

  function getVargaSign(lon, vargaKey) {
    const d = Eph.norm360(lon);
    const signIdx = Math.floor(d / 30);
    const degInSign = d % 30;
    const isOdd = (signIdx % 2) === 0; // Mesha(0), Mithuna(2), Simha(4)... are Odd

    switch (vargaKey) {
      case 'D1':
        return signIdx;
      case 'D9': {
        const navIdx = Math.floor(d / (30 / 9));
        return navIdx % 12;
      }
      case 'D10': {
        const part = Math.floor(degInSign / 3); // 0..9
        return isOdd ? (signIdx + part) % 12 : (signIdx + 8 + part) % 12;
      }
      case 'D2': {
        if (degInSign < 15) return isOdd ? 4 : 3; // Leo : Cancer
        return isOdd ? 3 : 4;
      }
      case 'D7': {
        const part = Math.floor(degInSign / (30 / 7)); // 0..6
        return isOdd ? (signIdx + part) % 12 : (signIdx + 6 + part) % 12;
      }
      case 'D4': {
        const part = Math.floor(degInSign / 7.5); // 0..3
        return (signIdx + part * 3) % 12;
      }
      case 'D12': {
        const part = Math.floor(degInSign / 2.5); // 0..11
        return (signIdx + part) % 12;
      }
      default:
        return signIdx;
    }
  }

  /**
   * 5-fold Compound Friendship (Panchadha Maitri) between planet A and planet B (sign lord)
   */
  function getPanchadhaFriendship(planetId, targetSignLord, allPlanets) {
    if (planetId === targetSignLord) return 'Own Sign';
    const pInfo = Lore.PLANETS[planetId];
    let natural = 'Neutral';
    if (pInfo.friends.includes(targetSignLord)) natural = 'Friend';
    else if (pInfo.enemies.includes(targetSignLord)) natural = 'Enemy';

    const pSign = allPlanets[planetId].rashiIndex;
    const lSign = allPlanets[targetSignLord].rashiIndex;
    const dist = ((lSign - pSign + 12) % 12) + 1; // 1..12
    const temporalFriend = [2, 3, 4, 10, 11, 12].includes(dist);

    if (natural === 'Friend' && temporalFriend) return 'Adhi Mitra (Great Friend)';
    if (natural === 'Friend' && !temporalFriend) return 'Sama (Neutral)';
    if (natural === 'Neutral' && temporalFriend) return 'Mitra (Friend)';
    if (natural === 'Neutral' && !temporalFriend) return 'Shatru (Enemy)';
    if (natural === 'Enemy' && temporalFriend) return 'Sama (Neutral)';
    return 'Adhi Shatru (Great Enemy)';
  }

  /**
   * Functional Nature for a given Lagna (Parashari Principles)
   */
  function getFunctionalNature(planetId, lagnaSignIdx) {
    if (planetId === 'Rahu' || planetId === 'Ketu') {
      return {
        label: 'Shadow Graha (Node)',
        tag: 'shadow',
        ruledHouses: [],
        explanation: 'Nodes carry the results of the house they occupy and their sign dispositor.'
      };
    }

    const ruledHouses = [];
    for (let h = 1; h <= 12; h++) {
      const s = signOfHouse(h, lagnaSignIdx);
      if (Lore.RASHIS[s].ruler === planetId) ruledHouses.push(h);
    }

    const hasTrikona = ruledHouses.some((h) => [1, 5, 9].includes(h));
    const hasKendra = ruledHouses.some((h) => [4, 7, 10].includes(h));
    const hasLagna = ruledHouses.includes(1);
    const hasDusthana = ruledHouses.some((h) => [6, 8, 12].includes(h));
    const hasTrishadaya = ruledHouses.some((h) => [3, 6, 11].includes(h));
    const isMaraka = ruledHouses.some((h) => [2, 7].includes(h));

    let label = 'Neutral / Mixed';
    let tag = 'neutral';
    let explanation = `Rules house(s) ${ruledHouses.join(' & ')} for ${Lore.RASHIS[lagnaSignIdx].id} Lagna.`;

    if (hasTrikona && hasKendra && !hasLagna && ruledHouses.length === 2) {
      label = 'Yogakaraka (Kendra + Trikona Lord)';
      tag = 'yogakaraka';
      explanation = `Rules both a Kendra and a Trikona (Houses ${ruledHouses.join(' & ')}) for ${Lore.RASHIS[lagnaSignIdx].id} Lagna, traditionally associating ${planetId} with constructive chart potential when supported by dignity and aspects.`;
    } else if (hasLagna || (hasTrikona && !hasDusthana)) {
      label = 'Functional Benefic (Trikona/Lagna Lord)';
      tag = 'benefic';
      explanation = `Rules Trikona/Lagna house(s) (${ruledHouses.join(' & ')}); traditionally considered supportive for Dharma and vitality, though actual expression depends on sign dignity, house placement, aspects, and Dasha timing.`;
    } else if (hasDusthana && !hasTrikona) {
      label = isMaraka ? 'Dusthana Lord · Maraka Nuance' : 'Dusthana Lord (6/8/12)';
      tag = 'malefic';
      explanation = `Governs demanding house(s) ${ruledHouses.join(' & ')} (service, resilience, or loss); traditionally tested and can yield growth when well-dignified or disciplined.`;
    } else if (hasTrishadaya && !hasTrikona && !hasLagna) {
      label = isMaraka ? 'Trishadaya Lord · Maraka Nuance' : 'Trishadaya Lord (3/6/11)';
      tag = 'malefic';
      explanation = `Rules effort/desire house(s) ${ruledHouses.join(' & ')}; traditionally associated with competitive drive whose results depend on placement and planetary condition.`;
    } else if (hasKendra) {
      const natBenefic = ['Jupiter', 'Venus', 'Mercury', 'Moon'].includes(planetId);
      label = natBenefic ? 'Kendra Lord (Kendradhipati Nuance)' : 'Kendra Lord (Action Pillar)';
      tag = isMaraka ? 'mixed' : 'benefic';
      explanation = `Rules Kendra house(s) ${ruledHouses.join(' & ')}${isMaraka ? ' (with 2nd/7th Maraka nuance)' : ''}; outcome depends on dignity and house association.`;
    }

    if (isMaraka && !label.includes('Maraka')) {
      label += ' · Maraka';
    }

    return { label, tag, ruledHouses, explanation };
  }

  /**
   * Houses aspected by a planet from its occupied house (Parashari Drishti)
   */
  function getAspectedHouses(planetId, occupiedHouse) {
    const spec = Lore.PLANETS[planetId].specialAspects || [7];
    return spec.map((offset) => ((occupiedHouse - 1 + offset - 1) % 12) + 1);
  }

  const HOUSE_PLAIN_DOMAINS = {
    1: 'personality, vitality, and life direction',
    2: 'savings, family warmth, and speech',
    3: 'courage, communication, siblings, and daily effort',
    4: 'home peace, mother, property, and emotional comfort',
    5: 'creativity, intellect, romance, and children',
    6: 'daily routines, health resilience, debts, and overcoming rivals',
    7: 'marriage, close partnerships, and public agreements',
    8: 'deep transformation, research, longevity, and shared finances',
    9: 'good fortune, higher learning, mentors, and long journeys',
    10: 'career, reputation, authority, and public achievements',
    11: 'income growth, friendships, networks, and fulfilled goals',
    12: 'rest, intuition, foreign horizons, and quiet spiritual reflection'
  };

  const DRISHTI_PLANET_TONE = {
    Jupiter: {
      verb: 'protects, expands, and blesses',
      caution: 'encourages optimism and ethical clarity',
      style: 'Wise & Protective Gaze (Amrita Drishti)'
    },
    Venus: {
      verb: 'softens, beautifies, and harmonizes',
      caution: 'brings grace, diplomacy, and comfort',
      style: 'Harmonizing Gaze (Shubha Drishti)'
    },
    Moon: {
      verb: 'nurtures, sensitizes, and connects',
      caution: 'heightens emotional responsiveness and care',
      style: 'Nurturing Gaze'
    },
    Mercury: {
      verb: 'sharpens, clarifies, and stimulates dialogue around',
      caution: 'adds analytical curiosity and adaptability',
      style: 'Analytical Gaze'
    },
    Sun: {
      verb: 'illuminates, highlights, and brings visibility to',
      caution: 'demands integrity and clear leadership without ego friction',
      style: 'Illuminating Solar Gaze'
    },
    Mars: {
      verb: 'energizes, pushes, and activates bold action in',
      caution: 'can spark impatience or heat unless channeled constructively',
      style: 'Dynamic Action Gaze'
    },
    Saturn: {
      verb: 'disciplines, slows down, and tests the foundations of',
      caution: 'rewards patience with lasting, durable structure over time',
      style: 'Disciplining Karmic Gaze'
    },
    Rahu: {
      verb: 'amplifies ambition, curiosity, and unconventional breakthroughs in',
      caution: 'stirs strong hunger for rapid or foreign/modern change',
      style: 'Amplifying Nodal Gaze'
    },
    Ketu: {
      verb: 'spiritualizes, sharpens intuition, and detaches ego from',
      caution: 'shifts focus from surface validation toward deeper mastery',
      style: 'Detaching Insight Gaze'
    }
  };

  const ASPECT_CATEGORIES = {
    supportive: { id: 'supportive', label: 'Supportive / Growth', color: '#10B981', dashed: false },
    karmic:     { id: 'karmic',     label: 'Karmic / Structure',  color: '#7C3AED', dashed: false },
    friction:   { id: 'friction',   label: 'High-Energy / Friction', color: '#DC2626', dashed: false },
    shadow:     { id: 'shadow',     label: 'Shadow / Unconventional', color: '#0891B2', dashed: true }
  };

  function getAspectCategory(pid, isWaxing, mercuryAfflicted) {
    if (pid === 'Rahu' || pid === 'Ketu') return 'shadow';
    if (pid === 'Mars' || pid === 'Sun') return 'friction';
    if (pid === 'Saturn') return 'karmic';
    if (pid === 'Jupiter' || pid === 'Venus') return 'supportive';
    if (pid === 'Mercury') return mercuryAfflicted ? 'friction' : 'supportive';
    if (pid === 'Moon') return isWaxing ? 'supportive' : 'karmic';
    return 'supportive';
  }

  function getDrishtiOffsetLabel(planetId, offset) {
    if (offset === 7) return '7th Full Drishti (Direct Gaze)';
    const ord = getDrishtiOffsetShort(offset);
    if (planetId === 'Jupiter') return `${ord} Special Drishti (Trinal Grace)`;
    if (planetId === 'Saturn') return `${ord} Special Drishti (Karmic Focus)`;
    if (planetId === 'Mars') return `${ord} Special Drishti (Martial Drive)`;
    return `${ord} Special Drishti (Nodal Influence)`;
  }

  function getDrishtiOffsetShort(offset) {
    if (offset === 1) return '1st';
    if (offset === 2) return '2nd';
    if (offset === 3) return '3rd';
    return `${offset}th`;
  }

  function buildDrishtiReading(fromPlanetObj, targetHouse, targetResidents) {
    const pid = fromPlanetObj.id;
    const fromH = fromPlanetObj.d1House;
    const offset = ((targetHouse - fromH + 12) % 12) + 1;
    const tone = DRISHTI_PLANET_TONE[pid];
    const domain = HOUSE_PLAIN_DOMAINS[targetHouse];
    const offsetLabel = getDrishtiOffsetLabel(pid, offset);
    const offsetShort = getDrishtiOffsetShort(offset);
    const targetBhava = Lore.BHAVAS[targetHouse - 1];
    const cat = ASPECT_CATEGORIES[fromPlanetObj.aspectCategory] || ASPECT_CATEGORIES.supportive;

    // Chemistry Label against residents in targetHouse
    let chemistryBadge = 'Steady Focus';
    if (pid === 'Rahu' || pid === 'Ketu') {
      chemistryBadge = 'Amplifier Effect';
    } else if (targetResidents && targetResidents.length) {
      const hasEnemy = targetResidents.some((r) => fromPlanetObj.info.enemies.includes(r.id));
      const hasFriend = targetResidents.some((r) => fromPlanetObj.info.friends.includes(r.id) || r.id === pid);
      if (hasFriend && !hasEnemy) chemistryBadge = 'Natural Allies Working Together';
      else if (hasEnemy || cat.id === 'friction' || cat.id === 'karmic') chemistryBadge = 'Push-Pull Tension';
      else chemistryBadge = 'Supportive Blend';
    } else {
      chemistryBadge = cat.id === 'supportive' ? 'Gentle Encouragement' : (cat.id === 'karmic' ? 'Structured Discipline' : 'Energizing Catalyst');
    }

    const plainReading = `${pid} (${fromPlanetObj.info.sanskrit}) casts its ${offsetLabel} from House ${fromH}, which ${tone.verb} your ${domain}. It ${tone.caution}.`;
    const studyReading = `${pid} (${fromPlanetObj.dignity}, ${fromPlanetObj.funcNature.label}) aspects ${targetBhava.name} (House ${targetHouse}) via ${offsetLabel}. ${fromPlanetObj.isNaturalBenefic ? 'As a natural benefic gaze, it cushions challenges and elevates Bhava results.' : 'As a natural malefic/karmic gaze, it brings intensity and demands disciplined effort before yielding durable growth.'}`;

    return {
      fromPlanet: pid,
      fromHouse: fromH,
      toHouse: targetHouse,
      offset,
      offsetShort,
      offsetLabel,
      type: fromPlanetObj.aspectType,
      aspectCategory: cat.id,
      aspectCategoryLabel: cat.label,
      aspectColor: cat.color,
      aspectDashed: cat.dashed,
      chemistryBadge,
      style: tone.style,
      isSpecial: offset !== 7,
      plainReading,
      studyReading
    };
  }

  /**
   * Build complete Kundali analysis object from birth inputs
   */
  function analyzeKundali(birthInput) {
    const jd = Eph.toJulianDayUTC(
      birthInput.year,
      birthInput.month,
      birthInput.day,
      birthInput.hour,
      birthInput.minute,
      birthInput.second || 0,
      birthInput.tz
    );

    const pos = Eph.calculatePositions(jd, birthInput.lat, birthInput.lon, {
      ayanamsaMode: birthInput.ayanamsaMode || 'lahiri',
      trueNode: Boolean(birthInput.trueNode)
    });

    const lagnaSign = pos.ascRashiIndex;
    const moonSign = pos.planets.Moon.rashiIndex;

    // Build all 8 Varga maps
    const vargas = {};
    ['D1', 'D9', 'D10', 'D2', 'D7', 'D4', 'D12'].forEach((vk) => {
      const ascVSign = getVargaSign(pos.ascendant, vk);
      const pMap = {};
      Lore.PLANET_ORDER.forEach((pid) => {
        const s = getVargaSign(pos.planets[pid].siderealLon, vk);
        pMap[pid] = {
          signIdx: s,
          house: houseOf(s, ascVSign)
        };
      });
      vargas[vk] = { ascSign: ascVSign, planets: pMap };
    });
    // Chandra (Moon) Lagna Chart
    const chandraMap = {};
    Lore.PLANET_ORDER.forEach((pid) => {
      const s = pos.planets[pid].rashiIndex;
      chandraMap[pid] = { signIdx: s, house: houseOf(s, moonSign) };
    });
    vargas.Chandra = { ascSign: moonSign, planets: chandraMap };

    // Enrich planets with D1 house, dignity, functional nature, aspects, D9 Vargottama
    const enrichedPlanets = {};
    const houseResidents = {};
    for (let h = 1; h <= 12; h++) houseResidents[h] = [];

    Lore.PLANET_ORDER.forEach((pid) => {
      const p = pos.planets[pid];
      const info = Lore.PLANETS[pid];
      const d1House = houseOf(p.rashiIndex, lagnaSign);
      houseResidents[d1House].push(pid);

      const signRuler = Lore.RASHIS[p.rashiIndex].ruler;
      const d9Sign = vargas.D9.planets[pid].signIdx;
      const isVargottama = d9Sign === p.rashiIndex;
      const isDigbala = info.digbalaHouse === d1House;
      const funcNature = getFunctionalNature(pid, lagnaSign);
      const compoundFriend = getPanchadhaFriendship(pid, signRuler, pos.planets);

      // Dignity Tier + Transparent Methodology Attribution
      const isNode = pid === 'Rahu' || pid === 'Ketu';
      let dignity = isNode ? `${compoundFriend} (Node Dispositor Scheme)` : compoundFriend;
      let dignitySystem = isNode
        ? 'Parashari 5-fold Panchadha Maitri applied to the sign ruler (traditions vary on Rahu/Ketu own & exaltation signs)'
        : 'Parashari 5-fold Panchadha Maitri (natural + temporal sign-distance friendship)';
      let dignityScore = 0;
      if (info.exaltation && info.exaltation.sign === p.rashiIndex) {
        dignity = isNode ? 'Exalted (Uchcha — Traditional Node Scheme)' : 'Exalted (Uchcha)';
        dignitySystem = isNode ? 'Traditional Parashari node exaltation scheme (varies across lineages)' : 'Classical Parashari Exaltation sign';
        dignityScore = 3;
      } else if (info.debilitation && info.debilitation.sign === p.rashiIndex) {
        dignity = isNode ? 'Debilitated (Neecha — Traditional Node Scheme)' : 'Debilitated (Neecha)';
        dignitySystem = isNode ? 'Traditional Parashari node debilitation scheme (varies across lineages)' : 'Classical Parashari Debilitation sign';
        dignityScore = -3;
      } else if (info.moolatrikona && info.moolatrikona.sign === p.rashiIndex &&
                 p.degInSign >= info.moolatrikona.start && p.degInSign <= info.moolatrikona.end) {
        dignity = isNode ? 'Moolatrikona (Traditional Node Scheme)' : 'Moolatrikona';
        dignitySystem = isNode ? 'Traditional Parashari node Moolatrikona assignment (tradition-dependent)' : 'Classical Moolatrikona degree arc';
        dignityScore = 2.5;
      } else if (info.ownSigns.includes(p.rashiIndex)) {
        dignity = isNode ? 'Own Sign (Traditional Node Co-Rulership)' : 'Own Sign (Swakshetra)';
        dignitySystem = isNode ? 'Classical co-rulership (Kumbha for Rahu / Vrishchika for Ketu; varies by school)' : 'Own Sign (Swakshetra)';
        dignityScore = 2;
      } else if (compoundFriend.startsWith('Adhi Mitra')) {
        dignityScore = 1.5;
      } else if (compoundFriend.startsWith('Mitra')) {
        dignityScore = 1;
      } else if (compoundFriend.startsWith('Shatru')) {
        dignityScore = -1;
      } else if (compoundFriend.startsWith('Adhi Shatru')) {
        dignityScore = -2;
      }

      const aspectedHouses = getAspectedHouses(pid, d1House);
      const coResidents = houseResidents[d1House] || [];
      const mercuryAfflicted = pid === 'Mercury' &&
        coResidents.some((cid) => ['Mars', 'Saturn', 'Rahu', 'Ketu'].includes(cid)) &&
        !coResidents.includes('Jupiter');
      const aspectCategory = getAspectCategory(pid, pos.isWaxing, mercuryAfflicted);
      const aspectMeta = ASPECT_CATEGORIES[aspectCategory];
      const isNaturalBenefic = (pid === 'Jupiter' || pid === 'Venus' ||
        (pid === 'Moon' && pos.isWaxing) || (pid === 'Mercury' && !mercuryAfflicted));

      enrichedPlanets[pid] = {
        ...p,
        info,
        rashi: Lore.RASHIS[p.rashiIndex],
        nakshatra: Lore.NAKSHATRAS[p.nakshatraIndex],
        d1House,
        signRuler,
        dignity,
        dignitySystem,
        dignityScore,
        compoundFriend,
        funcNature,
        isDigbala,
        isVargottama,
        d9SignIdx: d9Sign,
        d9Rashi: Lore.RASHIS[d9Sign],
        aspectedHouses,
        isNaturalBenefic,
        aspectType: isNaturalBenefic ? 'benefic' : 'malefic',
        aspectCategory,
        aspectColor: aspectMeta.color,
        aspectDashed: aspectMeta.dashed
      };
    });

    // Compute incoming & outgoing aspects with full readings + target chemistry
    const houseAspects = {};
    const houseOutgoingAspects = {};
    for (let h = 1; h <= 12; h++) {
      houseAspects[h] = [];
      houseOutgoingAspects[h] = [];
    }
    Lore.PLANET_ORDER.forEach((pid) => {
      const ep = enrichedPlanets[pid];
      ep.aspectedHouses.forEach((targetH) => {
        const targetRes = (houseResidents[targetH] || []).map((id) => enrichedPlanets[id]);
        const reading = buildDrishtiReading(ep, targetH, targetRes);
        houseAspects[targetH].push(reading);
        houseOutgoingAspects[ep.d1House].push(reading);
      });
    });

    // Neecha Bhanga check per debilitated planet
    Lore.PLANET_ORDER.forEach((pid) => {
      const ep = enrichedPlanets[pid];
      ep.neechaBhanga = false;
      ep.neechaBhangaReasons = [];
      if (ep.dignity === 'Debilitated (Neecha)') {
        const debSignLord = Lore.RASHIS[ep.rashiIndex].ruler;
        const exSign = ep.info.exaltation.sign;
        const exSignLord = Lore.RASHIS[exSign].ruler;
        const lordFromLagna = enrichedPlanets[debSignLord].d1House;
        const lordFromMoon = houseOf(enrichedPlanets[debSignLord].rashiIndex, moonSign);
        const exLordFromLagna = enrichedPlanets[exSignLord].d1House;
        const exLordFromMoon = houseOf(enrichedPlanets[exSignLord].rashiIndex, moonSign);

        if ([1, 4, 7, 10].includes(lordFromLagna) || [1, 4, 7, 10].includes(lordFromMoon)) {
          ep.neechaBhanga = true;
          ep.neechaBhangaReasons.push(`Debilitation lord ${debSignLord} occupies a Kendra from Lagna or Moon.`);
        }
        if ([1, 4, 7, 10].includes(exLordFromLagna) || [1, 4, 7, 10].includes(exLordFromMoon)) {
          ep.neechaBhanga = true;
          ep.neechaBhangaReasons.push(`Exaltation lord ${exSignLord} sits in a Kendra.`);
        }
        if (ep.aspectedHouses.length && houseAspects[ep.d1House].some((a) => a.fromPlanet === debSignLord)) {
          ep.neechaBhanga = true;
          ep.neechaBhangaReasons.push(`Aspected by its sign dispositor ${debSignLord}.`);
        }
        if (ep.isVargottama || ep.d9SignIdx === exSign || Lore.PLANETS[pid].ownSigns.includes(ep.d9SignIdx)) {
          ep.neechaBhanga = true;
          ep.neechaBhangaReasons.push(`Strengthened in D9 Navamsa (${ep.d9Rashi.id}).`);
        }
      }
    });

    // House Summaries (Lords, Bhavat Bhavam, Residents, Aspects)
    const houses = [];
    for (let h = 1; h <= 12; h++) {
      const sIdx = signOfHouse(h, lagnaSign);
      const rashi = Lore.RASHIS[sIdx];
      const lordId = rashi.ruler;
      const lordPlanet = enrichedPlanets[lordId];
      const bhavaInfo = Lore.BHAVAS[h - 1];
      const lordPlacedHouse = lordPlanet.d1House;
      const bhavatBhavamDist = ((lordPlacedHouse - h + 12) % 12) + 1;
      houses.push({
        house: h,
        bhava: bhavaInfo,
        plainDomain: HOUSE_PLAIN_DOMAINS[h],
        rashi,
        lordId,
        lordPlanet,
        lordPlacedHouse,
        bhavatBhavamDist,
        residents: houseResidents[h].map((id) => enrichedPlanets[id]),
        incomingAspects: houseAspects[h],
        outgoingAspects: houseOutgoingAspects[h],
        conjunction: null
      });
    }

    // Build 4-Step Parashari Deduction & Automated Cancellation Checks for every planet
    const deductions = {};
    Lore.PLANET_ORDER.forEach((pid) => {
      deductions[pid] = buildPlanetDeduction(enrichedPlanets[pid], houses, enrichedPlanets, pos);
    });

    // Build Conjunction (Yuti) Synthesis Cards for every house with >= 2 planets
    const conjunctions = [];
    for (let h = 1; h <= 12; h++) {
      if (houseResidents[h].length >= 2) {
        const yutiObj = buildConjunctionSynthesis(h, houseResidents[h], enrichedPlanets, houses[h - 1], pos);
        conjunctions.push(yutiObj);
        houses[h - 1].conjunction = yutiObj;
      }
    }

    // Vimshottari & Yogini Dashas
    const dashaRoot = buildVimshottariRoot(pos.planets.Moon.siderealLon, jd, birthInput.tz);
    const yoginiRoot = buildYoginiDashaRoot(pos.planets.Moon.siderealLon, jd, birthInput.tz);

    // Automated Yogas, Doshas, SAV, Jaimini
    const yogas = scanYogasAndDoshas(enrichedPlanets, houses, pos, lagnaSign, moonSign);
    const sav = calculateAshtakavarga(enrichedPlanets, lagnaSign);
    const jaimini = calculateJaiminiKarakas(enrichedPlanets, vargas.D9);
    const panchadhaMatrix = calculatePanchadhaMatrix(enrichedPlanets);

    // Bikram Sambat Date, Birth Panchang, Namakshar & Avakahada Chakra
    const bsDate = Eph.adToBs(birthInput.year, birthInput.month, birthInput.day);
    const birthPanchang = Eph.calculatePanchang(
      jd,
      birthInput.lat,
      birthInput.lon,
      birthInput.tz,
      birthInput.ayanamsaMode || 'lahiri'
    );
    const moonEp = enrichedPlanets.Moon;
    const namakshar = Lore.getNamakshar(moonEp.nakshatraIndex, moonEp.pada);
    const payaIdx = [1, 6, 11].includes(moonEp.d1House) ? 'Swarna (Gold)'
      : ([2, 5, 9].includes(moonEp.d1House) ? 'Rajata (Silver)'
      : ([3, 7, 10].includes(moonEp.d1House) ? 'Tamra (Copper)' : 'Loha (Iron)'));
    const avakahada = {
      namakshar,
      varna: Lore.VARNA_NAMES[Lore.RASHI_VARNA[moonSign]],
      vashya: Lore.VASHYA_NAMES[Lore.getVashyaGroup(moonEp.siderealLon)],
      yoni: moonEp.nakshatra.yoni,
      gana: moonEp.nakshatra.gana,
      nadi: moonEp.nakshatra.nadi,
      tatva: moonEp.rashi.element,
      paya: payaIdx,
      rashiLord: moonEp.rashi.ruler,
      nakshatraLord: moonEp.nakshatra.dashaLord
    };

    return {
      birthInput,
      jd,
      bsDate,
      birthPanchang,
      avakahada,
      positions: pos,
      lagna: {
        signIdx: lagnaSign,
        rashi: Lore.RASHIS[lagnaSign],
        degInSign: pos.ascDegInSign,
        dms: pos.ascDMS,
        nakshatra: Lore.NAKSHATRAS[pos.ascNakshatraIndex],
        pada: pos.ascPada,
        lordId: Lore.RASHIS[lagnaSign].ruler
      },
      vargas,
      planets: enrichedPlanets,
      houses,
      deductions,
      conjunctions,
      dashaRoot,
      yoginiRoot,
      yogas,
      sav,
      jaimini,
      deityAffinity: calculateDeityAffinity(enrichedPlanets, vargas.D9, houses, jaimini, birthInput),
      panchadhaMatrix
    };
  }

  /**
   * 4-Step Parashari Deduction + Automated Chart Modifier & Cancellation Check
   */
  function buildPlanetDeduction(ep, houses, allPlanets, pos) {
    const h = ep.d1House;
    const matrixEntry = Matrix.HOUSE_PLANET_MATRIX[ep.id][h];
    const houseObj = houses[h - 1];
    const incoming = houseObj.incomingAspects;
    const conjuncts = houseObj.residents.filter((r) => r.id !== ep.id);

    const hasJupiterAspect = incoming.some((a) => a.fromPlanet === 'Jupiter') || conjuncts.some((c) => c.id === 'Jupiter');
    const hasVenusAspect = incoming.some((a) => a.fromPlanet === 'Venus') || conjuncts.some((c) => c.id === 'Venus');
    const hasBeneficSupport = hasJupiterAspect || hasVenusAspect ||
      incoming.some((a) => a.type === 'benefic');
    const hasMaleficPressure = incoming.some((a) => a.type === 'malefic') ||
      conjuncts.some((c) => !c.isNaturalBenefic);

    const isStrongDignity = ep.dignityScore >= 1 || ep.isVargottama || ep.neechaBhanga;
    const isUpachaya = [3, 6, 10, 11].includes(h);
    const isMaleficPlanet = ['Mars', 'Saturn', 'Rahu', 'Ketu', 'Sun'].includes(ep.id);

    // Automated Chart Modifier & Cancellation Status
    let status = 'Active (Standard Classical Expression)';
    let statusTone = 'neutral';
    const modifierReasons = [];

    if (ep.id === 'Moon' && h === 4) {
      if (pos.isWaxing && (hasJupiterAspect || ep.dignityScore >= 1)) {
        status = 'Cancelled — Transformed into Benefic Protection';
        statusTone = 'cancelled';
        modifierReasons.push(`Waxing Moon (${pos.pakshaStrengthPct}% Shukla Bala) in ${ep.dignity}${hasJupiterAspect ? " + Guru's protective aspect" : ''} cancels classical Jalaghat/respiratory vulnerability, manifesting strongly as Matru Sukha, home, and vehicles.`);
      } else if (!pos.isWaxing && hasMaleficPressure && !hasBeneficSupport) {
        status = 'Active Caution — Monitor Fluid & Emotional Peace';
        statusTone = 'active';
        modifierReasons.push(`Waning Moon (${pos.paksha}) receives malefic pressure without Jupiter/Venus rescue—classical fluid/respiratory sensitivity and water caution remain relevant.`);
      } else {
        status = 'Partially Modified';
        statusTone = 'partial';
        modifierReasons.push(`Mixed Lunar modifiers (${pos.paksha}${hasBeneficSupport ? ', benefic aspect present' : ''}${hasMaleficPressure ? ', malefic influence noted' : ''}); practice balanced emotional and respiratory care.`);
      }
    } else if (ep.dignity === 'Debilitated (Neecha)') {
      if (ep.neechaBhanga) {
        status = 'Cancelled (Neecha Bhanga Raja Yoga Active)';
        statusTone = 'cancelled';
        modifierReasons.push(...ep.neechaBhangaReasons);
      } else {
        status = 'Active Debilitation Caution';
        statusTone = 'active';
        modifierReasons.push(`${ep.id} is debilitated in ${ep.rashi.id} without full cancellation; results require conscious effort and maturation.`);
      }
    } else if (isMaleficPlanet && isUpachaya) {
      status = 'Constructive Override (Malefic in Upachaya Bhava)';
      statusTone = 'cancelled';
      modifierReasons.push(`Natural malefics gain constructive growth in Upachaya House ${h} (${houseObj.bhava.name}), converting classical friction into resilience and victory over time.`);
    } else if (hasBeneficSupport && isStrongDignity) {
      status = 'Fortified / Classical Caution Cancelled';
      statusTone = 'cancelled';
      if (hasJupiterAspect) modifierReasons.push("Jupiter's protective Drishti/association purifies and elevates this placement.");
      if (isStrongDignity) modifierReasons.push(`Strong dignity (${ep.dignity}${ep.isVargottama ? ' + Vargottama' : ''}) stabilizes classical cautions.`);
    } else if (hasMaleficPressure && !hasBeneficSupport && ep.dignityScore < 0) {
      status = 'Active Classical Caution';
      statusTone = 'active';
      modifierReasons.push(`Unfriendly/weak dignity (${ep.dignity}) combined with malefic aspect/conjunction amplifies the classical caution.`);
    } else {
      status = 'Partially Modified';
      statusTone = 'partial';
      modifierReasons.push(`Dignity (${ep.dignity}) and mixed aspects moderate both the gifts and cautions of this placement.`);
    }

    if (ep.combust) {
      modifierReasons.push(`Combust (Asta) at ${ep.sunOrb.toFixed(1)}° from Sun—internalizes outward expression and requires conscious clarity.`);
    }
    if (ep.retrograde && ep.id !== 'Rahu' && ep.id !== 'Ketu') {
      modifierReasons.push(`Retrograde (Vakri) motion indicates high Chesta Bala (motional strength); Vedic traditions interpret retrogression variously—often as internalized, intensified, or revisited results rather than one uniform rule.`);
    }

    const step1 = `House ${h} (${houseObj.bhava.name}) governs ${houseObj.bhava.significations}. ${ep.id} (${ep.info.sanskrit}) brings natural Karakatvas: ${ep.info.karakatvas}.`;

    const ruledText = ep.funcNature.ruledHouses.length
      ? `Rules House(s) ${ep.funcNature.ruledHouses.join(' & ')} (${ep.funcNature.label}) and sits ${houseObj.bhavatBhavamDist} houses from its own house ${ep.funcNature.ruledHouses[0]}.`
      : `Shadow node (${ep.funcNature.label}) acting as agent of sign lord ${ep.signRuler} (placed in House ${allPlanets[ep.signRuler].d1House}).`;
    const step2 = `${ruledText} House ${h}'s own lord ${houseObj.lordId} sits in House ${houseObj.lordPlacedHouse} (${getDrishtiOffsetShort(houseObj.bhavatBhavamDist)} from House ${h} by Bhavat Bhavam).`;

    const step3 = `${ep.dms} in ${ep.rashi.id} (${ep.nakshatra.id} Pada ${ep.pada}, ruled by ${ep.nakshatra.dashaLord}). Dignity: ${ep.dignity}. ${ep.isDigbala ? 'Attains Digbala (Directional Strength)! ' : ''}${ep.id === 'Moon' ? `Paksha: ${pos.paksha} (${pos.pakshaStrengthPct}%). ` : ''}${ep.retrograde && ep.id !== 'Rahu' && ep.id !== 'Ketu' ? 'Retrograde (R). ' : ''}${ep.combust ? 'Combust (C). ' : ''}Navamsa (D9): ${ep.d9Rashi.id}${ep.isVargottama ? ' — VARGOTTAMA!' : ''}.`;

    const incomingDesc = incoming.length
      ? incoming.map((a) => `${a.fromPlanet} (${a.type} aspect from H${a.fromHouse})`).join(', ')
      : 'No external planetary aspects on this house';
    const conjDesc = conjuncts.length
      ? conjuncts.map((c) => `${c.id} (${Eph.angDiff(ep.siderealLon, c.siderealLon).toFixed(1)}° orb)`).join(', ')
      : 'None (solitary occupant)';
    const step4 = `${ep.id} aspects House(s) ${ep.aspectedHouses.join(', ')}. Incoming Drishti: ${incomingDesc}. Conjunctions (Yuti): ${conjDesc}.`;

    return {
      matrixEntry,
      status,
      statusTone,
      modifierReasons,
      steps: { step1, step2, step3, step4 }
    };
  }

  /**
   * Conjunction (Yuti) Synthesis Card for Houses with >= 2 Planets
   */
  function buildConjunctionSynthesis(houseNum, planetIds, allPlanets, houseObj, pos) {
    const residents = planetIds.map((id) => allPlanets[id]);
    const pairs = [];
    for (let i = 0; i < residents.length; i++) {
      for (let j = i + 1; j < residents.length; j++) {
        const a = residents[i];
        const b = residents[j];
        const key = [a.id, b.id].sort().join('+');
        const orb = Eph.angDiff(a.siderealLon, b.siderealLon);
        const orbTier = orb < 8 ? 'Tight / Intense (< 8°)' : (orb <= 16 ? 'Moderate (8°–16°)' : 'Wide / Diluted (> 16°)');
        const pairData = Matrix.YUTI_PAIR_DATA[key] || {
          name: `${a.id}–${b.id} Yuti`,
          classicalRef: 'Parashari Planetary Synthesis',
          shadow: `Combines ${a.id}'s and ${b.id}'s natural drives in House ${houseNum}, creating internal tension if either planet is weak or combust.`,
          mastery: `Unites ${a.info.sanskrit} and ${b.info.sanskrit} in ${houseObj.bhava.name}, creating multi-dimensional skill in ${houseObj.bhava.significations.split(',')[0]}.`,
          chemistry: `${a.id} (${a.info.element}) interacts with ${b.id} (${b.info.element}) inside ${houseObj.rashi.id} (${houseObj.rashi.element}).`
        };
        pairs.push({ a, b, orb, orbTier, pairData });
      }
    }

    // Primary pair (tightest orb or most prominent classical yoga)
    pairs.sort((x, y) => x.orb - y.orb);
    const primary = pairs[0];

    // Automated Cancellation & Dignity Checks for the Conjunction
    const checks = [];
    const isUpachaya = [3, 6, 10, 11].includes(houseNum);
    if (isUpachaya) {
      checks.push(`Upachaya Amplification: House ${houseNum} (${houseObj.bhava.name}) rewards intense or malefic conjunctions with compounding resilience over time.`);
    }
    const jupPresent = residents.some((r) => r.id === 'Jupiter') ||
      houseObj.incomingAspects.some((a) => a.fromPlanet === 'Jupiter');
    if (jupPresent) {
      checks.push(`Jupiterian Grace: Guru's presence or Drishti elevates and stabilizes the conjunction's shadow expression.`);
    }
    residents.forEach((r) => {
      if (r.dignityScore >= 2 || r.isVargottama) {
        checks.push(`${r.id} holds strong dignity (${r.dignity}${r.isVargottama ? ', Vargottama in D9' : ''}), anchoring the Yuti constructively.`);
      }
      if (r.combust) {
        checks.push(`${r.id} is combust (${r.sunOrb.toFixed(1)}° from Sun), internalizing its outward results.`);
      }
    });
    const dispositor = allPlanets[houseObj.lordId];
    checks.push(`Dispositor Audit: House lord ${houseObj.lordId} sits in House ${dispositor.d1House} (${dispositor.dignity}), governing ultimate delivery.`);

    return {
      house: houseNum,
      bhava: houseObj.bhava,
      rashi: houseObj.rashi,
      planetIds,
      residents,
      pairs,
      primary,
      checks,
      simpleSummary: `${primary.pairData.name} in your ${houseNum}th house (${houseObj.bhava.name.split(' ')[0]}): ${primary.pairData.mastery}`
    };
  }

  /**
   * 5-Level Vimshottari Dasha Tree Generator
   * Level 0: Mahadasha -> 1: Antardasha -> 2: Pratyantardasha -> 3: Sookshma -> 4: Prana
   */
  const DASHA_LEVEL_NAMES = ['Mahadasha', 'Antardasha', 'Pratyantardasha', 'Sookshma', 'Prana'];

  function buildVimshottariRoot(moonLon, birthJD, tzOffset) {
    const nakSize = 360 / 27;
    const nakIdx = Math.floor(moonLon / nakSize) % 27;
    const fracTraversed = (moonLon % nakSize) / nakSize;
    const fracRemaining = 1 - fracTraversed;

    const firstLord = Lore.NAKSHATRAS[nakIdx].dashaLord;
    const startIdx = Lore.DASHA_SEQUENCE.findIndex((d) => d.planet === firstLord);

    const periods = [];
    let cursorJD = birthJD;

    // Generate full 120-year cycle (9 Mahadashas starting from birth Nakshatra lord)
    for (let i = 0; i < 9; i++) {
      const seq = Lore.DASHA_SEQUENCE[(startIdx + i) % 9];
      const durYears = (i === 0) ? (seq.years * fracRemaining) : seq.years;
      const durDays = durYears * DAYS_PER_YEAR;
      const endJD = cursorJD + durDays;

      // Exact theoretical start of the first Mahadasha (before birth) so sub-periods match classical balance!
      const theoreticalStartJD = (i === 0) ? (endJD - seq.years * DAYS_PER_YEAR) : cursorJD;

      periods.push({
        level: 0,
        levelName: DASHA_LEVEL_NAMES[0],
        planet: seq.planet,
        lineage: [seq.planet],
        startJD: cursorJD,
        theoreticalStartJD,
        endJD,
        fullSpanYears: seq.years,
        durationDays: durDays,
        startLabel: Eph.formatDateParts(Eph.jdToDateParts(cursorJD, tzOffset)),
        endLabel: Eph.formatDateParts(Eph.jdToDateParts(endJD, tzOffset)),
        balanceYears: i === 0 ? durYears : seq.years
      });

      cursorJD = endJD;
    }

    return {
      birthJD,
      tzOffset,
      nakshatra: Lore.NAKSHATRAS[nakIdx],
      fracRemainingPct: Math.round(fracRemaining * 1000) / 10,
      periods
    };
  }

  function generateSubDashas(parentPeriod, tzOffset) {
    const nextLevel = parentPeriod.level + 1;
    if (nextLevel > 4) return [];

    const startIdx = Lore.DASHA_SEQUENCE.findIndex((d) => d.planet === parentPeriod.planet);
    const parentTheoreticalStart = parentPeriod.theoreticalStartJD !== undefined
      ? parentPeriod.theoreticalStartJD
      : parentPeriod.startJD;
    const parentFullDays = (parentPeriod.endJD - parentTheoreticalStart);

    const children = [];
    let cursor = parentTheoreticalStart;

    for (let i = 0; i < 9; i++) {
      const seq = Lore.DASHA_SEQUENCE[(startIdx + i) % 9];
      const subDays = parentFullDays * (seq.years / 120.0);
      const endJD = cursor + subDays;

      // Only include sub-periods that end after birthJD (skip pre-birth portion of birth MD)
      if (endJD > parentPeriod.startJD + 0.0001) {
        const clippedStart = Math.max(cursor, parentPeriod.startJD);
        children.push({
          level: nextLevel,
          levelName: DASHA_LEVEL_NAMES[nextLevel],
          planet: seq.planet,
          lineage: [...parentPeriod.lineage, seq.planet],
          startJD: clippedStart,
          theoreticalStartJD: cursor,
          endJD,
          durationDays: endJD - clippedStart,
          startLabel: nextLevel >= 3
            ? Eph.formatDateTimeParts(Eph.jdToDateParts(clippedStart, tzOffset))
            : Eph.formatDateParts(Eph.jdToDateParts(clippedStart, tzOffset)),
          endLabel: nextLevel >= 3
            ? Eph.formatDateTimeParts(Eph.jdToDateParts(endJD, tzOffset))
            : Eph.formatDateParts(Eph.jdToDateParts(endJD, tzOffset))
        });
      }
      cursor = endJD;
    }
    return children;
  }

  function findActiveDashaChain(dashaRoot, nowJD) {
    const chain = [];
    let list = dashaRoot.periods;
    for (let lvl = 0; lvl <= 4; lvl++) {
      const active = list.find((p) => nowJD >= p.startJD && nowJD < p.endJD) || list[0];
      if (!active) break;
      chain.push(active);
      if (lvl < 4) list = generateSubDashas(active, dashaRoot.tzOffset);
    }
    return chain;
  }

  /**
   * Automated Yoga, Dosha & Sade Sati Scanner
   */
  function scanYogasAndDoshas(planets, houses, pos, lagnaSign, moonSign) {
    const items = [];
    const moonH = planets.Moon.d1House;
    const jupP = planets.Jupiter;
    const sunP = planets.Sun;
    const mercP = planets.Mercury;
    const jupFromMoon = houseOf(jupP.rashiIndex, moonSign);

    // 1. Gajakesari Yoga (Jupiter in 1, 4, 7, 10 from Moon — requires condition qualifiers)
    if ([1, 4, 7, 10].includes(jupFromMoon)) {
      const jupDebilNoCancel = jupP.dignityScore <= -2 && !jupP.neechaBhanga;
      const jupCombust = Boolean(jupP.combust);
      const isConjunct = jupFromMoon === 1;
      const inDusthanaFromLagna = [6, 8, 12].includes(jupP.d1House);
      let status = 'Active & Strong';
      let condNote = '';
      if (jupDebilNoCancel || jupCombust) {
        status = 'Conditional (Strength Tempered)';
        condNote = jupCombust
          ? ' Because Jupiter is combust close to the Sun, expression matures more quietly over time.'
          : ' Because Jupiter sits in debilitation without cancellation, results depend on supportive Dasha and Jupiter remedies.';
      } else if (isConjunct || inDusthanaFromLagna || jupP.dignityScore < 0) {
        status = isConjunct ? 'Active (Guru-Chandra Conjunction)' : 'Active (Moderate Strength)';
        condNote = isConjunct
          ? ' Jupiter and Moon share the same sign (conjunction rather than 4th/7th/10th angle), blending intuition and counsel closely.'
          : (inDusthanaFromLagna ? ` Note that House ${jupP.d1House} from Lagna channels wisdom through work challenges or inner reflection.` : '');
      }
      items.push({
        name: 'Gajakesari Yoga',
        category: 'Auspicious Raja / Wisdom Yoga',
        status,
        tone: (jupDebilNoCancel || jupCombust) ? 'neutral' : 'benefic',
        rule: `Jupiter (${jupP.rashi.id}, ${jupP.dignity}) is in House ${jupFromMoon} from Natal Moon (${planets.Moon.rashi.id}) and House ${jupP.d1House} from Lagna.${jupCombust ? ' [Combust]' : ''}`,
        meaning: `Classical texts associate well-placed Jupiter angular to Moon with persuasive goodwill, ethical judgment, and resilience.${condNote}`
      });
    }

    // 2. Budhaditya Yoga (Sun + Mercury conjunction with degree & combustion qualification)
    if (sunP.d1House === mercP.d1House) {
      const orb = Eph.angDiff(sunP.siderealLon, mercP.siderealLon);
      const deepCombust = orb < 4;
      const combust = Boolean(mercP.combust);
      const inGoodHouse = [1, 2, 4, 5, 7, 9, 10, 11].includes(sunP.d1House);
      const budhaStatus = deepCombust
        ? 'Present (Close Combustion — Internalized)'
        : (combust ? 'Active (Combust Separation)' : (inGoodHouse ? 'Active & Clear' : 'Active (Dusthana Context)'));
      const orbDesc = deepCombust
        ? `Mercury sits tightly within ${orb.toFixed(1)}° of Sun (deeply combust), turning analytical sharpness inward or toward specialist mastery.`
        : (combust
          ? `Mercury is ${orb.toFixed(1)}° from Sun (combust orb), favoring thoughtful preparation before speaking.`
          : `Healthy ${orb.toFixed(1)}° separation allows articulate expression and clear mental command.`);
      items.push({
        name: 'Budhaditya Yoga',
        category: 'Intellect & Leadership Yoga',
        status: budhaStatus,
        tone: deepCombust ? 'neutral' : 'benefic',
        rule: `Sun and Mercury share House ${sunP.d1House} (${sunP.rashi.id}) at ${orb.toFixed(1)}° separation.`,
        meaning: `Combines solar focus with mercurial analysis for communication, commerce, or administration. ${orbDesc}`
      });
    }

    // 3. Pancha Mahapurusha Yogas
    const mahapurushaMap = [
      { id: 'Mars', name: 'Ruchaka Mahapurusha Yoga', desc: 'Courageous commander, real-estate/engineering mastery, physical vigor.' },
      { id: 'Mercury', name: 'Bhadra Mahapurusha Yoga', desc: 'Scholarly eloquence, commercial acumen, sharp witty leadership.' },
      { id: 'Jupiter', name: 'Hamsa Mahapurusha Yoga', desc: 'Dharmic wisdom, spiritual grace, noble character, respected teacher.' },
      { id: 'Venus', name: 'Malavya Mahapurusha Yoga', desc: 'Artistic refinement, luxury, harmonious relationships, magnetic charm.' },
      { id: 'Saturn', name: 'Shasha Mahapurusha Yoga', desc: 'Disciplined executive authority, institutional longevity, strategic command.' }
    ];
    mahapurushaMap.forEach((m) => {
      const p = planets[m.id];
      const inKendra = [1, 4, 7, 10].includes(p.d1House);
      const isOwnOrExalt = p.info.ownSigns.includes(p.rashiIndex) || (p.info.exaltation && p.info.exaltation.sign === p.rashiIndex);
      if (inKendra && isOwnOrExalt) {
        items.push({
          name: m.name,
          category: 'Pancha Mahapurusha Raja Yoga',
          status: 'Active',
          tone: 'benefic',
          rule: `${m.id} occupies Kendra House ${p.d1House} in ${p.dignity} (${p.rashi.id}).`,
          meaning: m.desc
        });
      }
    });

    // 4. Vipareeta Raja Yoga (6th, 8th, 12th lords in 6th, 8th, or 12th)
    [6, 8, 12].forEach((h) => {
      const lordId = houses[h - 1].lordId;
      const lordPlaced = planets[lordId].d1House;
      if ([6, 8, 12].includes(lordPlaced) && lordId !== houses[0].lordId) {
        const vryNames = { 6: 'Harsha', 8: 'Sarala', 12: 'Vimala' };
        items.push({
          name: `${vryNames[h]} Vipareeta Raja Yoga`,
          category: 'Adversity-to-Triumph Yoga',
          status: 'Active',
          tone: 'benefic',
          rule: `${h}th lord ${lordId} sits in Dusthana House ${lordPlaced}.`,
          meaning: 'Turns unexpected crises, competition, or setbacks into sudden breakthroughs and resilient victory.'
        });
      }
    });

    // 5. Neecha Bhanga Raja Yoga
    Lore.PLANET_ORDER.forEach((pid) => {
      if (planets[pid].neechaBhanga) {
        items.push({
          name: `Neecha Bhanga Raja Yoga (${pid})`,
          category: 'Cancellation-to-Rise Yoga',
          status: 'Active',
          tone: 'benefic',
          rule: planets[pid].neechaBhangaReasons.join(' '),
          meaning: `Converts initial vulnerability in ${pid}'s domain into extraordinary earned mastery after early tests.`
        });
      }
    });

    // 6. Dhana Yoga (Lords of 2, 5, 9, 11 connecting with 1, 2, 5, 9, 11)
    const dhanaLords = new Set([houses[1].lordId, houses[4].lordId, houses[8].lordId, houses[10].lordId]);
    houses.forEach((hObj) => {
      if ([1, 2, 5, 9, 11].includes(hObj.house) && hObj.residents.length >= 2) {
        const matching = hObj.residents.filter((r) => dhanaLords.has(r.id));
        if (matching.length >= 2) {
          items.push({
            name: 'Dhana Yoga (Wealth Conjunction)',
            category: 'Prosperity Yoga',
            status: 'Active',
            tone: 'benefic',
            rule: `Wealth/Trikona lords (${matching.map((m) => m.id).join(' + ')}) unite in House ${hObj.house}.`,
            meaning: 'Indicates strong capacity for wealth generation and resource accumulation through combined house lords.'
          });
        }
      }
    });

    // 7. Kemadruma Yoga Check (Moon isolated: no planets except Sun/Rahu/Ketu in 2nd or 12th from Moon)
    const sign2FromMoon = (moonSign + 1) % 12;
    const sign12FromMoon = (moonSign + 11) % 12;
    const physPlanets = ['Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
    const moonNeighbors = physPlanets.filter((id) =>
      planets[id].rashiIndex === sign2FromMoon || planets[id].rashiIndex === sign12FromMoon
    );
    if (moonNeighbors.length === 0) {
      const moonConj = physPlanets.some((id) => planets[id].rashiIndex === moonSign);
      const kendraFromMoon = physPlanets.some((id) => [1, 4, 7, 10].includes(houseOf(planets[id].rashiIndex, moonSign)));
      const isCancelled = moonConj || kendraFromMoon || [1, 4, 7, 10].includes(moonH);
      items.push({
        name: 'Kemadruma Yoga',
        category: 'Lunar Isolation Check',
        status: isCancelled ? 'Cancelled (Kemadruma Bhanga)' : 'Active',
        tone: isCancelled ? 'cancelled' : 'caution',
        rule: 'No physical planets occupy the 2nd or 12th houses from Moon.',
        meaning: isCancelled
          ? 'Cancelled because Moon receives Kendra/conjunction support—transforming solitude into self-reliant emotional independence.'
          : 'Classical isolation pattern: cultivates deep self-reliance, though periodic feelings of unsupported loneliness benefit from mindful community.'
      });
    }

    // 8. Mangal / Kuja Dosha Check (Mars in 1, 2, 4, 7, 8, 12 from Lagna or Moon)
    const marsH = planets.Mars.d1House;
    const marsFromMoon = houseOf(planets.Mars.rashiIndex, moonSign);
    const kujaHouses = [1, 4, 7, 8, 12];
    if (kujaHouses.includes(marsH) || kujaHouses.includes(marsFromMoon)) {
      const cancelReasons = [];
      if ([0, 7, 9].includes(planets.Mars.rashiIndex)) cancelReasons.push(`Mars is in own/exalted sign (${planets.Mars.rashi.id}).`);
      if (planets.Jupiter.d1House === marsH || houses[marsH - 1].incomingAspects.some((a) => a.fromPlanet === 'Jupiter')) {
        cancelReasons.push("Jupiter conjoins or aspects Mars.");
      }
      if (planets.Mars.funcNature.tag === 'yogakaraka') cancelReasons.push(`Mars is Yogakaraka for ${Lore.RASHIS[lagnaSign].id} Lagna.`);
      const cancelled = cancelReasons.length > 0;
      items.push({
        name: 'Kuja (Mangal) Dosha Check',
        category: 'Relational Vitality & Mars Audit',
        status: cancelled ? 'Cancelled / Mitigated' : 'Active (Mindful Pairing Recommended)',
        tone: cancelled ? 'cancelled' : 'caution',
        rule: `Mars sits in House ${marsH} from Lagna and House ${marsFromMoon} from Moon.`,
        meaning: cancelled
          ? `Mitigated: ${cancelReasons.join(' ')} High drive channels constructively into shared ambition.`
          : 'Indicates strong passionate energy and independence in partnerships; thrives with open patience and balanced chart compatibility.'
      });
    }

    // 9. Kaal Sarp Yoga Check (All 7 physical planets hemmed on one side of Rahu-Ketu axis)
    const rLon = planets.Rahu.siderealLon;
    const kLon = planets.Ketu.siderealLon;
    const seven = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
    const allBetweenRK = seven.every((id) => Eph.norm360(planets[id].siderealLon - rLon) < Eph.norm360(kLon - rLon));
    const allBetweenKR = seven.every((id) => Eph.norm360(planets[id].siderealLon - kLon) < Eph.norm360(rLon - kLon));
    if (allBetweenRK || allBetweenKR) {
      items.push({
        name: 'Kaal Sarp Yoga',
        category: 'Nodal Axis Alignment',
        status: 'Active',
        tone: 'caution',
        rule: `All 7 physical Grahas lie between Rahu (H${planets.Rahu.d1House}) and Ketu (H${planets.Ketu.d1House}).`,
        meaning: 'Creates intense karmic focus and unconventional ambition; early fluctuations often mature into breakthrough leadership after age 36–42.'
      });
    }

    return items;
  }

  /**
   * Live Transit Sade Sati & Dhaiya Check (Gochar Saturn relative to Natal Moon)
   */
  function evaluateGocharStatus(natalKundali, transitPos) {
    const natalMoonSign = natalKundali.planets.Moon.rashiIndex;
    const natalLagnaSign = natalKundali.lagna.signIdx;
    const trSatSign = transitPos.planets.Saturn.rashiIndex;
    const trJupSign = transitPos.planets.Jupiter.rashiIndex;
    const trSatFromMoon = houseOf(trSatSign, natalMoonSign);

    let sadeSati = { active: false, phase: 'Inactive', desc: `Transit Saturn is in the ${trSatFromMoon}th sign from Natal Moon (${Lore.RASHIS[trSatSign].id}).` };
    if (trSatFromMoon === 12) {
      sadeSati = { active: true, phase: 'Sade Sati — Rising Phase (1st 2.5 Years)', desc: 'Saturn transits 12th from Natal Moon: invites restructuring expenses, inner discipline, and letting go of outdated patterns.' };
    } else if (trSatFromMoon === 1) {
      sadeSati = { active: true, phase: 'Sade Sati — Peak Phase (Janma Shani)', desc: 'Saturn transits directly over Natal Moon: intense emotional maturity, identity responsibility, and lasting endurance.' };
    } else if (trSatFromMoon === 2) {
      sadeSati = { active: true, phase: 'Sade Sati — Setting Phase (Final 2.5 Years)', desc: 'Saturn transits 2nd from Natal Moon: tests finances and family values while consolidating the lessons of the cycle.' };
    } else if (trSatFromMoon === 4 || trSatFromMoon === 8) {
      sadeSati = { active: true, phase: `Shani Dhaiya (Ashtama / Ardha-Ashtama — ${trSatFromMoon}th from Moon)`, desc: '2.5-year Saturn transit testing inner resilience, health discipline, and steady patience.' };
    }

    // Jupiter Double-Transit Activation (houses receiving aspect or occupation from BOTH Gochar Jupiter & Gochar Saturn)
    const trJupH = houseOf(trJupSign, natalLagnaSign);
    const trSatH = houseOf(trSatSign, natalLagnaSign);
    const jupTargets = new Set([trJupH, ...getAspectedHouses('Jupiter', trJupH)]);
    const satTargets = new Set([trSatH, ...getAspectedHouses('Saturn', trSatH)]);
    const doubleTransitHouses = [];
    for (let h = 1; h <= 12; h++) {
      if (jupTargets.has(h) && satTargets.has(h)) doubleTransitHouses.push(h);
    }

    return {
      sadeSati,
      doubleTransitHouses,
      trJupH,
      trSatH,
      transitHouses: Lore.PLANET_ORDER.reduce((acc, pid) => {
        acc[pid] = {
          ...transitPos.planets[pid],
          rashi: Lore.RASHIS[transitPos.planets[pid].rashiIndex],
          fromLagna: houseOf(transitPos.planets[pid].rashiIndex, natalLagnaSign),
          fromMoon: houseOf(transitPos.planets[pid].rashiIndex, natalMoonSign)
        };
        return acc;
      }, {})
    };
  }

  /**
   * Sarvashtakavarga (Exact 337-Bindu BPHS Calculator)
   */
  const ASHTAKAVARGA_RULES = {
    Sun: {
      Sun: [1,2,4,7,8,9,10,11], Moon: [3,6,10,11], Mars: [1,2,4,7,8,9,10,11],
      Mercury: [3,5,6,9,10,11,12], Jupiter: [5,6,9,11], Venus: [6,7,12],
      Saturn: [1,2,4,7,8,9,10,11], Lagna: [3,4,6,10,11,12]
    },
    Moon: {
      Sun: [3,6,7,8,10,11], Moon: [1,3,6,7,10,11], Mars: [2,3,5,6,9,10,11],
      Mercury: [1,3,4,5,7,8,10,11], Jupiter: [1,4,7,8,10,11,12], Venus: [3,4,5,7,9,10,11],
      Saturn: [3,5,6,11], Lagna: [3,6,10,11]
    },
    Mars: {
      Sun: [3,5,6,10,11], Moon: [3,6,11], Mars: [1,2,4,7,8,10,11],
      Mercury: [3,5,6,11], Jupiter: [6,10,11,12], Venus: [6,8,11,12],
      Saturn: [1,4,7,8,9,10,11], Lagna: [1,3,6,10,11]
    },
    Mercury: {
      Sun: [5,6,9,11,12], Moon: [2,4,6,8,10,11], Mars: [1,2,4,7,8,9,10,11],
      Mercury: [1,3,5,6,9,10,11,12], Jupiter: [6,8,11,12], Venus: [1,2,3,4,5,8,9,11],
      Saturn: [1,2,4,7,8,9,10,11], Lagna: [1,2,4,6,8,10,11]
    },
    Jupiter: {
      Sun: [1,2,3,4,7,8,9,10,11], Moon: [2,5,7,9,11], Mars: [1,2,4,7,8,10,11],
      Mercury: [1,2,4,5,6,9,10,11], Jupiter: [1,2,3,4,7,8,10,11], Venus: [2,5,6,9,10,11],
      Saturn: [3,5,6,12], Lagna: [1,2,4,5,6,7,9,10,11]
    },
    Venus: {
      Sun: [8,11,12], Moon: [1,2,3,4,5,8,9,11,12], Mars: [3,5,6,9,11,12],
      Mercury: [3,5,6,9,11], Jupiter: [5,8,9,10,11], Venus: [1,2,3,4,5,8,9,10,11],
      Saturn: [3,4,5,8,9,10,11], Lagna: [1,2,3,4,5,8,9,11]
    },
    Saturn: {
      Sun: [1,2,4,7,8,10,11], Moon: [3,6,11], Mars: [3,5,6,10,11,12],
      Mercury: [6,8,9,10,11,12], Jupiter: [5,6,11,12], Venus: [6,11,12],
      Saturn: [3,5,6,11], Lagna: [1,3,4,6,10,11]
    }
  };

  function calculateAshtakavarga(planets, lagnaSign) {
    const seven = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
    const refSigns = { Lagna: lagnaSign };
    seven.forEach((p) => { refSigns[p] = planets[p].rashiIndex; });

    const bav = {};
    const savBySign = new Array(12).fill(0);

    seven.forEach((targetP) => {
      const signPoints = new Array(12).fill(0);
      const rules = ASHTAKAVARGA_RULES[targetP];
      Object.keys(rules).forEach((refKey) => {
        const baseSign = refSigns[refKey];
        rules[refKey].forEach((hOffset) => {
          const s = (baseSign + hOffset - 1) % 12;
          signPoints[s] += 1;
          savBySign[s] += 1;
        });
      });
      bav[targetP] = signPoints;
    });

    const savByHouse = [];
    for (let h = 1; h <= 12; h++) {
      const s = signOfHouse(h, lagnaSign);
      savByHouse.push({
        house: h,
        signIdx: s,
        rashi: Lore.RASHIS[s],
        bindus: savBySign[s],
        strength: savBySign[s] >= 30 ? 'Strong (30+)' : (savBySign[s] >= 25 ? 'Balanced (25–29)' : 'Needs Support (<25)')
      });
    }

    return {
      bav,
      savBySign,
      savByHouse,
      totalBindus: savBySign.reduce((a, b) => a + b, 0)
    };
  }

  /**
   * Jaimini 7-Chara Karakas & Karakamsa
   */
  const KARAKA_TITLES = [
    { code: 'AK', name: 'Atmakaraka (AK)', role: 'Soul Purpose & Primary Life Lesson' },
    { code: 'AmK', name: 'Amatyakaraka (AmK)', role: 'Career, Advisory & Livelihood' },
    { code: 'BK', name: 'Bhratrukaraka (BK)', role: 'Courage, Mentors & Siblings' },
    { code: 'MK', name: 'Matrukaraka (MK)', role: 'Mother, Home & Emotional Roots' },
    { code: 'PK', name: 'Putrakaraka (PK)', role: 'Creativity, Intellect & Progeny' },
    { code: 'GK', name: 'Gnatikaraka (GK)', role: 'Competition, Obstacles & Healing' },
    { code: 'DK', name: 'Darakaraka (DK)', role: 'Spouse & Deepest Partnership Mirror' }
  ];

  function calculateJaiminiKarakas(planets, d9Varga) {
    const seven = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
    const sorted = seven.map((id) => ({
      planetId: id,
      degInSign: planets[id].degInSign,
      dms: planets[id].dms,
      rashi: planets[id].rashi,
      d1House: planets[id].d1House
    })).sort((a, b) => b.degInSign - a.degInSign);

    const karakas = sorted.map((item, idx) => ({
      ...KARAKA_TITLES[idx],
      ...item
    }));

    const ak = karakas[0];
    const karakamsaSignIdx = d9Varga.planets[ak.planetId].signIdx;

    return {
      karakas,
      atmakaraka: ak,
      karakamsa: {
        signIdx: karakamsaSignIdx,
        rashi: Lore.RASHIS[karakamsaSignIdx]
      }
    };
  }

  /**
   * Ishta Devata & Personal Prayer Affinity (12th from D9 Karakamsa + 5th House Bhakti Seat)
   */
  const DEITY_PROFILES = {
    Sun: {
      deityName: 'Lord Rama / Surya Narayana',
      devanagari: 'श्री राम · सूर्य नारायण',
      coreVirtues: 'Dharma (integrity), luminous clarity, righteous courage & steady inner vitality',
      affinityQualities: 'You connect naturally with leadership rooted in truth, morning discipline, and living with a clear conscience rather than chasing approval.',
      mantraDevanagari: 'ॐ नमो भगवते रामाय',
      mantraTranslit: 'Om Namo Bhagavate Ramaya (or Surya Arghya at sunrise)',
      bestDay: 'Sunday morning',
      simplePractice: 'Offer fresh water toward the morning sun or sit quietly for 3 minutes setting one honest intention for the day.'
    },
    Moon: {
      deityName: 'Goddess Gauri (Parvati) / Lord Krishna',
      devanagari: 'माँ गौरी · श्री कृष्ण',
      coreVirtues: 'Emotional peace, gentle devotion, compassion, nurturing grace & intuition',
      affinityQualities: 'Your heart responds best to loving, heartfelt prayer over rigid ritual—devotion softens anxiety and turns sensitivity into quiet warmth.',
      mantraDevanagari: 'ॐ नमः शिवाय · ॐ क्लीं कृष्णाय नमः',
      mantraTranslit: 'Om Namah Shivaya (or Om Namo Bhagavate Vasudevaya)',
      bestDay: 'Monday morning or evening',
      simplePractice: 'Pause for slow breathing near water or moonlight, practice gratitude toward mothers/elders, or offer clean water/milk.'
    },
    Mars: {
      deityName: 'Lord Hanuman / Kartikeya (Skanda)',
      devanagari: 'श्री हनुमान · कार्तिकेय',
      coreVirtues: 'Fearless protection, selfless strength, mental focus & overcoming inner doubt',
      affinityQualities: 'High drive lives in your chart—praying to Hanuman channels restlessness, frustration, or protective energy into calm, courageous service.',
      mantraDevanagari: 'ॐ हनुमते नमः',
      mantraTranslit: 'Om Hanumate Namah (or reading Hanuman Chalisa)',
      bestDay: 'Tuesday or Saturday morning',
      simplePractice: 'Channel physical stamina into purposeful action, keep your word carefully, and help someone who feels vulnerable or stuck.'
    },
    Mercury: {
      deityName: 'Lord Vishnu (Narayana)',
      devanagari: 'श्री महाविष्णु · नारायण',
      coreVirtues: 'Discerning wisdom, balanced speech, adaptability & harmonious stewardship',
      affinityQualities: 'Your mind seeks understanding and coherence—Vishnu devotion calms overthinking, sharpens practical judgment, and brings steadiness through change.',
      mantraDevanagari: 'ॐ नमो भगवते वासुदेवाय',
      mantraTranslit: 'Om Namo Bhagavate Vasudevaya',
      bestDay: 'Wednesday morning',
      simplePractice: 'Practice truthful, gentle speech, study a meaningful verse, or care for plants and students.'
    },
    Jupiter: {
      deityName: 'Lord Shiva (Dakshinamurthy) / Guru Dattatreya',
      devanagari: 'श्री दक्षिणामूर्ति शिव · दत्तात्रेय',
      coreVirtues: 'Supreme wisdom, stillness, ethical guidance, blessing & expansive grace',
      affinityQualities: 'You naturally seek meaning, mentors, and higher truth—worshiping Guru-forms like Shiva Dakshinamurthy deepens insight and protects sound decisions.',
      mantraDevanagari: 'ॐ नमः शिवाय · ॐ गुरुवे नमः',
      mantraTranslit: 'Om Namah Shivaya (or Om Brihaspataye Namah)',
      bestDay: 'Thursday morning',
      simplePractice: 'Honor teachers and elders, read wisdom texts quietly, or share knowledge freely without expecting praise.'
    },
    Venus: {
      deityName: 'Goddess Mahalakshmi (Devi Annapurna)',
      devanagari: 'माँ महालक्ष्मी',
      coreVirtues: 'Grace, harmony, joyful abundance, artistic beauty & loving gratitude',
      affinityQualities: 'You thrive when devotion feels warm, aesthetic, and life-affirming—honoring Lakshmi aligns inner peace, relationships, and respectful prosperity.',
      mantraDevanagari: 'ॐ श्रीं महालक्ष्म्यै नमः',
      mantraTranslit: 'Om Shrim Mahalakshmyai Namah',
      bestDay: 'Friday morning or evening',
      simplePractice: 'Keep your living space clean and welcoming, light an evening lamp with gratitude, and treat close relationships gently.'
    },
    Saturn: {
      deityName: 'Lord Shiva (Mahakala / Shankara) & Shani Dev',
      devanagari: 'श्री महादेव · शनिदेव',
      coreVirtues: 'Endurance, humility, karmic patience, detachment & compassionate service',
      affinityQualities: 'Because you carry deep responsibility and lessons earned over time, surrendering perfectionism to Shiva brings profound relief, strength, and quiet dignity.',
      mantraDevanagari: 'ॐ नमः शिवाय',
      mantraTranslit: 'Om Namah Shivaya (or Maha Mrityunjaya Mantra)',
      bestDay: 'Saturday evening or Monday morning',
      simplePractice: 'Serve working people, elders, or anyone carrying heavy burdens respectfully; light a sesame-oil diya with patience.'
    },
    Rahu: {
      deityName: 'Goddess Durga (Maa Chandi)',
      devanagari: 'माँ दुर्गा',
      coreVirtues: 'Fierce clarity, protection from illusion, breaking mental fog & bold renewal',
      affinityQualities: 'When unconventional ambitions or anxious overthinking run high, Maa Durga acts as an unshakeable shield—cutting confusion cleanly into focused courage.',
      mantraDevanagari: 'ॐ दुं दुर्गायै नमः',
      mantraTranslit: 'Om Dum Durgayei Namah',
      bestDay: 'Tuesday, Friday, or Saturday evening',
      simplePractice: 'Notice where fear or comparison clouds judgment, simplify one overwhelming habit, and donate cleanly in silence.'
    },
    Ketu: {
      deityName: 'Lord Ganesha (Vighnaharta)',
      devanagari: 'श्री विघ्नहर्ता गणेश',
      coreVirtues: 'Quiet intuition, removing hidden obstacles, wisdom & grounded new beginnings',
      affinityQualities: 'Your soul carries deep intuitive or past-life depth—beginning steps with Ganesha clears subtle blocks and keeps spiritual insight practical and joyful.',
      mantraDevanagari: 'ॐ गं गणपतये नमः',
      mantraTranslit: 'Om Gam Ganapataye Namah',
      bestDay: 'Wednesday or Tuesday morning',
      simplePractice: 'Before starting important tasks, take three slow breaths with gratitude and let go of worrying about what cannot be controlled.'
    }
  };

  function calculateDeityAffinity(planets, d9Varga, houses, jaimini, birthInput) {
    if (!planets || !d9Varga || !jaimini || !jaimini.atmakaraka) return null;
    const ak = jaimini.atmakaraka;
    const karakamsaIdx = jaimini.karakamsa.signIdx;
    const ishtaSignIdx = (karakamsaIdx + 11) % 12; // 12th house from Karakamsa in D9 Navamsa
    const ishtaSign = Lore.RASHIS[ishtaSignIdx];

    const occupants = Lore.PLANET_ORDER.filter((pid) => d9Varga.planets[pid] && d9Varga.planets[pid].signIdx === ishtaSignIdx);
    let primaryPlanetId = ishtaSign.ruler;
    let determinationMethod = 'Sign Ruler';
    let coInfluences = [];

    if (occupants.length > 0) {
      const rank = [...occupants].sort((a, b) => {
        const scA = (planets[a] && planets[a].dignityScore) || 0;
        const scB = (planets[b] && planets[b].dignityScore) || 0;
        if (scB !== scA) return scB - scA;
        return Lore.PLANET_ORDER.indexOf(a) - Lore.PLANET_ORDER.indexOf(b);
      });
      primaryPlanetId = rank[0];
      coInfluences = rank.slice(1);
      determinationMethod = 'Direct Planet in 12th from Karakamsa';
    }

    const profile = DEITY_PROFILES[primaryPlanetId] || DEITY_PROFILES.Jupiter;
    const ishtaPlanetObj = planets[primaryPlanetId];
    const h5 = houses && houses[4] ? houses[4] : null;
    const h5Lord = h5 ? h5.lordId : primaryPlanetId;
    const h5Profile = DEITY_PROFILES[h5Lord] || DEITY_PROFILES.Jupiter;
    const moonP = planets.Moon;
    const isUnk = Boolean(birthInput && birthInput.unknownTime);

    const chartTrace = occupants.length
      ? `Atmakaraka (highest-degree soul planet) is ${ak.planetId} (${ak.dms}), forming Karakamsa in ${jaimini.karakamsa.rashi.english} (${jaimini.karakamsa.rashi.id}) inside your D9 soul chart. Its 12th house (${ishtaSign.english}) is directly occupied by ${occupants.join(' & ')} in D9—pointing directly to ${profile.deityName}.`
      : `Atmakaraka (highest-degree soul planet) is ${ak.planetId} (${ak.dms}), forming Karakamsa in ${jaimini.karakamsa.rashi.english} (${jaimini.karakamsa.rashi.id}) inside your D9 soul chart. Its 12th house (${ishtaSign.english}) is unoccupied in D9, so its sign ruler ${ishtaSign.ruler} determines your Ishta Devata (${profile.deityName}).`;

    const personalWhy = `${profile.affinityQualities} In your main chart, ${primaryPlanetId} sits in ${isUnk ? ishtaPlanetObj.rashi.english : `House ${ishtaPlanetObj.d1House} (${ishtaPlanetObj.rashi.english})`} (${ishtaPlanetObj.dignity.split('(')[0].trim()}), meaning connecting with ${profile.deityName} directly strengthens your ${primaryPlanetId}-aligned clarity and calm.`;

    const dailySupport = {
      bhava5Sign: h5 ? h5.rashi : ishtaSign,
      bhava5Lord: h5Lord,
      bhava5DeityName: h5Profile.deityName,
      nakshatraId: moonP && moonP.nakshatra ? moonP.nakshatra.id : '',
      nakshatraDeity: moonP && moonP.nakshatra ? moonP.nakshatra.deity : '',
      dailyWhy: h5
        ? `Your 5th house of daily prayer & mantra (Purva Punya) falls in ${h5.rashi.english}, guided by ${h5Lord} (${h5Profile.deityName}), while your birth Nakshatra ${moonP.nakshatra.id} carries the quiet backing of ${moonP.nakshatra.deity}.`
        : ''
    };

    return {
      deityName: profile.deityName,
      devanagari: profile.devanagari,
      planetId: primaryPlanetId,
      coInfluences,
      determinationMethod,
      karakamsaSign: jaimini.karakamsa.rashi,
      ishtaSign,
      akPlanetId: ak.planetId,
      akDms: ak.dms,
      akHouse: ak.d1House,
      coreVirtues: profile.coreVirtues,
      affinityReason: personalWhy,
      chartTrace,
      mantraDevanagari: profile.mantraDevanagari,
      mantraTranslit: profile.mantraTranslit,
      bestDay: profile.bestDay,
      simplePractice: profile.simplePractice,
      dailySupport,
      unknownTimeNote: isUnk
        ? 'Note: Because exact birth time is unknown, D9 Navamsa subdivisions (which shift every ~2 hours) are approximate. Your 5th-to-Moon emotional devotion and Moon Nakshatra guardian remain dependable.'
        : ''
    };
  }

  /**
   * Daily Horoscope & Tarabala Engine
   */
  function getDailyHoroscopeForRashi(rashiIndex, panchang, natalKundali) {
    const rashi = Lore.RASHIS[rashiIndex];
    const moonSign = panchang.positions.planets.Moon.rashiIndex;
    const sunSign = panchang.positions.planets.Sun.rashiIndex;
    const chandraDist = ((moonSign - rashiIndex + 12) % 12) + 1;
    const sunDist = ((sunSign - rashiIndex + 12) % 12) + 1;
    const favorableHouses = [1, 3, 6, 7, 10, 11];
    const chandraFavorable = favorableHouses.includes(chandraDist);

    const rulerPlanet = panchang.positions.planets[rashi.ruler];
    const rulerRashi = Lore.RASHIS[rulerPlanet.rashiIndex];
    const transitNak = Lore.NAKSHATRAS[panchang.nakshatraIndex];

    // Tarabala if user has a birth Moon Nakshatra
    let tarabala = null;
    if (natalKundali) {
      const birthNakIdx = natalKundali.planets.Moon.nakshatraIndex;
      const dist = ((panchang.nakshatraIndex - birthNakIdx + 27) % 27) + 1;
      const taraIdx = ((dist - 1) % 9);
      tarabala = {
        ...Lore.TARABALA_TABLE[taraIdx],
        birthNak: natalKundali.planets.Moon.nakshatra.id,
        transitNak: transitNak.id,
        count: dist
      };
    }

    const energyScore = chandraFavorable ? (chandraDist === 11 || chandraDist === 10 ? 92 : 84) : (chandraDist === 8 ? 58 : 68);

    const careerText = [1, 6, 10, 11].includes(chandraDist)
      ? `Transit Moon in your ${chandraDist}th house sharpens momentum—ideal for visible decisions, pitches, and closing open loops while ${rashi.ruler} transits ${rulerRashi.id}.`
      : `Moon in your ${chandraDist}th house favors behind-the-scenes refinement, research, and steady preparation over rushed announcements.`;

    const loveText = [1, 5, 7, 11].includes(chandraDist)
      ? `Warm emotional resonance flows easily today; share appreciation openly and make space for heartfelt conversation.`
      : `Emotions run thoughtful and sensitive today; listen patiently and avoid reading too much into brief silences.`;

    const financeText = [2, 5, 9, 11].includes(chandraDist)
      ? `Favorable Chandra Bala supports practical financial planning, client follow-ups, and value-driven investments.`
      : `Keep discretionary spending measured today; focus on reviewing subscriptions, contracts, and long-term reserves.`;

    const healthText = chandraDist === 8 || chandraDist === 12
      ? `Prioritize hydration, early rest, and gentle nervous-system grounding; avoid over-caffeination during ${panchang.rahuKaalWindow}.`
      : `Vitality stays steady—match ${rashi.element.split(' ')[0]} energy with balanced movement and mindful breathing.`;

    return {
      rashi,
      chandraDist,
      sunDist,
      chandraFavorable,
      energyScore,
      moodLabel: chandraFavorable ? 'Flowing & Supportive' : (chandraDist === 8 ? 'Reflective & Careful' : 'Steady & Grounded'),
      careerText,
      loveText,
      financeText,
      healthText,
      luckyColor: rashi.color,
      luckyNumber: rashi.luckyNumbers.join(' & '),
      muhurat: panchang.abhijitWindow,
      rahuKaal: panchang.rahuKaalWindow,
      tarabala,
      transitReason: `Gochar Moon sits in ${Lore.RASHIS[moonSign].id} (${transitNak.id} Nakshatra, Pada ${panchang.pada}) — ${chandraDist}th house from ${rashi.id}. Lagna/Sign lord ${rashi.ruler} transits ${rulerRashi.id} (${Eph.formatDMS(rulerPlanet.degInSign, false)})${rulerPlanet.retrograde ? ' (R)' : ''}.`
    };
  }

  const DASHA_LIFE_ARCHETYPES = {
    Sun: {
      years: 6,
      shortChapterBlurb: 'A focused 6-year visibility chapter centered on personal authority, career clarity, self-respect, and stepping up as a decision-maker. Fatherly ties, institutions, and leadership roles become clearer.',
      archetype: 'leadership, clarity, self-respect, and stepping into visible authority',
      career: 'Encourages taking ownership, leading projects visibly, gaining support from senior mentors or institutions, and clarifying your long-term vocation.',
      relationships: 'Brings pride and protectiveness into family life; warmth grows fastest when you listen patiently and share credit generously with partners.',
      money: 'Rewarding for steady career progression, government/institutional ties, and building reputation-backed earning power rather than quick speculation.',
      health: 'Highlights heart vitality, eyesight, posture, and sleep regularity—morning sunlight and steady daily rhythm keep stress low.',
      watchout: 'Watch out for ego clashes with authority figures or pushing yourself to burnout out of pride.'
    },
    Moon: {
      years: 10,
      shortChapterBlurb: 'A nourishing 10-year emotional and intuitive chapter where home, family closeness, public sensitivity, and creative flow take center stage. Inner peace shapes outward success.',
      archetype: 'emotional intelligence, home roots, intuition, and public connection',
      career: 'Favors people-facing roles, nurturing/advisory services, hospitality, design, creative communication, and careers responding to public rhythms.',
      relationships: 'Deepens emotional bonding, family closeness, and maternal or home milestones; honest, calm dialogue prevents silent mood swings.',
      money: 'Brings fluctuating or cyclical cashflow that rewards liquid savings, home/property prudence, and trust-based collaborations.',
      health: 'Sensitizes sleep quality, hydration, digestion, and emotional calm—quiet evening routines and time near nature restore you quickly.',
      watchout: 'Guard against over-thinking small shifts in tone or making big decisions solely from temporary emotional lows.'
    },
    Mars: {
      years: 7,
      shortChapterBlurb: 'An energetic 7-year chapter of courage, decisive action, property/asset drives, and cutting through delays. Great for bold starts when channeled with calm patience.',
      archetype: 'decisive courage, physical drive, initiative, and cutting through hesitation',
      career: 'Energizes engineering, strategy, competitive execution, property/operations, athletics, and launching independent bold initiatives.',
      relationships: 'Brings passion, loyalty, and protective action; pause briefly during heated debates so direct honesty stays constructive rather than sharp.',
      money: 'Strong chapter for acquiring assets/real estate, tackling debt decisively, and bold effort—avoid impulsive high-leverage bets.',
      health: 'Boosts stamina and physical vigor when channeled into regular exercise; watch inflammation, rushed meals, and driving impatience.',
      watchout: 'Avoid rushing into conflicts, breaking alliances impulsively, or neglecting rest when adrenaline runs high.'
    },
    Mercury: {
      years: 17,
      shortChapterBlurb: 'A nimble 17-year chapter of learning, communication, technology, business trade, and strategic networking. Growth comes rapidly through sharp ideas, writing, and adaptability.',
      archetype: 'intellect, communication, commercial agility, and smart adaptability',
      career: 'Ideal for technology, writing, teaching, sales/marketing, analytics, trade, negotiations, and mastering high-leverage new skills.',
      relationships: 'Makes social life lively and curious; relationships feel lighter when witty dialogue is matched with genuine emotional presence.',
      money: 'Activates trade, consulting, commissions, diversified income streams, and smart budgeting—keep contracts clear and double-check details.',
      health: 'Stimulates the nervous system and mental pace; guard against screen fatigue, restless late nights, and over-analyzing choices.',
      watchout: 'Watch out for scattering your attention across too many side ideas at once instead of finishing flagship commitments.'
    },
    Jupiter: {
      years: 16,
      shortChapterBlurb: 'An uplifting 16-year wisdom and expansion chapter—bringing mentors, teaching/learning growth, ethical prosperity, family milestones, and protective long-term fortune.',
      archetype: 'wisdom, optimism, ethical growth, mentorship, and lasting expansion',
      career: 'Supports teaching, advisory, law, finance, leadership, international expansion, and earning respect through competence and fairness.',
      relationships: 'Brings warmth, shared values, marriage/family milestones, and supportive mentors or elders who genuinely open doors for you.',
      money: 'Traditionally the most protective Dasha for steady wealth compounding, long-term investments, education ROI, and generous prosperity.',
      health: 'Generally uplifting and restorative; stay mindful of rich food, sugar/liver balance, and keeping an active daily walking habit.',
      watchout: 'Avoid over-optimism that skips practical budgets or saying yes to more obligations than your calendar holds.'
    },
    Venus: {
      years: 20,
      shortChapterBlurb: 'A rich 20-year chapter of relationships, creativity, lifestyle comfort, artistic refinement, and financial magnetism. Love, collaborations, and beauty flourish.',
      archetype: 'harmony, artistry, relationships, comfort, and magnetic goodwill',
      career: 'Lifts design, media, hospitality, client relationships, luxury/lifestyle businesses, consulting, and creative collaborations.',
      relationships: 'Major chapter for romance, partnership depth, marriage harmony, social charm, and creating beauty and warmth at home.',
      money: 'Favors commercial appeal, steady lifestyle upgrades, creative income, and helpful allies—balance comfort spending with automated saving.',
      health: 'Supports pleasant recovery and emotional ease; balance indulgent meals/late evenings with mindful hydration and steady movement.',
      watchout: 'Guard against people-pleasing to avoid necessary boundaries or overspending for short-term comfort.'
    },
    Saturn: {
      years: 19,
      shortChapterBlurb: 'A grounding 19-year mastery chapter built on patience, structural discipline, steady responsibility, and durable real-world rewards. Hard work compounds deeply with time.',
      archetype: 'discipline, patience, structural mastery, and durable real-world results',
      career: 'Rewards patient craftsmanship, long-term leadership, operations, law/engineering, and building systems that endure far beyond hype.',
      relationships: 'Tests superficial bonds while strengthening loyal, mature commitments built on accountability, shared work, and quiet respect.',
      money: 'Delivers slow, rock-solid compounding through real estate, disciplined saving, debt reduction, and earned seniority—patience wins.',
      health: 'Points toward bones, joints, teeth, posture, and pacing stress; consistent routines, stretching, and steady rest make you resilient.',
      watchout: 'Do not mistake early delays for failure—avoid gloomy self-criticism or carrying every burden alone without delegating.'
    },
    Rahu: {
      years: 18,
      shortChapterBlurb: 'A dynamic 18-year breakthrough chapter filled with big ambitions, unconventional pivots, modern tech/foreign horizons, and sudden leaps out of familiar routines.',
      archetype: 'ambition, breakthroughs, unconventional paths, and crossing new horizons',
      career: 'Accelerates modern tech, foreign/remote opportunities, media/scale, entrepreneurial pivots, and breaking out of narrow comfort zones.',
      relationships: 'Attracts fascinating, unconventional people and cross-cultural ties; clear honesty keeps excitement grounded in real trust.',
      money: 'Creates sharp upward leaps and unexpected opportunities—pair bold ambition with strict written rules so speculation never traps you.',
      health: 'Heightens mental speed and curiosity; protect steady sleep, clean food routines, and calm breathwork to prevent anxious overwhelm.',
      watchout: 'Watch out for chasing shiny shortcuts, over-promising, or letting restlessness make you abandon solid progress too early.'
    },
    Ketu: {
      years: 7,
      shortChapterBlurb: 'An introspective 7-year clarifying chapter focused on deep specialization, intuition, releasing outdated attachments, and uncovering quiet inner confidence.',
      archetype: 'insight, specialization, inner clarity, and shedding unaligned baggage',
      career: 'Excellent for deep research, technical mastery, spiritual/healing arts, auditing, writing, and quiet behind-the-scenes excellence.',
      relationships: 'Shifts focus from noisy crowds toward fewer, deeply authentic bonds; communicate openly so private quietness is not misread.',
      money: 'Encourages simplifying clutter, trimming leaky expenses, and earning from specialized expertise rather than loud self-promotion.',
      health: 'Draws attention to subtle immunity, gut sensitivity, and mental stillness—meditation, nature walks, and clean nutrition work wonders.',
      watchout: 'Guard against sudden detachment from practical responsibilities or self-doubt when external applause feels quieter.'
    }
  };

  /**
   * Personalized Dasha Interpretation for any clicked Dasha Period
   */
  function interpretDashaPeriod(period, kundali) {
    const pId = period.planet;
    const ep = kundali.planets[pId];
    const ded = kundali.deductions[pId];
    const arch = DASHA_LIFE_ARCHETYPES[pId] || DASHA_LIFE_ARCHETYPES.Sun;
    const ruled = ep.funcNature.ruledHouses || [];
    const houseDomain = HOUSE_PLAIN_DOMAINS[ep.d1House] || 'key personal growth';
    const ruledText = ruled.length
      ? `In your chart it also rules ${ruled.map((rh) => `${ord(rh)} House (${HOUSE_PLAIN_DOMAINS[rh].split(',')[0]})`).join(' & ')}, directly activating those life areas.`
      : `As a Lunar Node, it amplifies the themes of its ${ord(ep.d1House)} House seat and its sign lord (${ep.rashi.ruler}).`;

    const partnersInHouse = kundali.houses[ep.d1House - 1].residents
      .filter((r) => r.id !== pId)
      .map((r) => r.id);
    const yutiContext = partnersInHouse.length
      ? ` Sharing House ${ep.d1House} with ${partnersInHouse.join(' & ')} blends their energy directly into this period.`
      : '';

    let subPeriodBridge = '';
    if (period.lineage && period.lineage.length > 1) {
      const mdLord = period.lineage[0];
      const mdInfo = Lore.PLANETS[mdLord];
      if (mdLord === pId) {
        subPeriodBridge = ` Within your ${mdLord} Mahadasha, this ${pId} sub-period intensifies your core ${mdLord} themes directly.`;
      } else if (mdInfo && mdInfo.friends.includes(pId)) {
        subPeriodBridge = ` Inside your ${mdLord} Mahadasha, ${pId} works as a natural ally—helping opportunities land smoothly with less resistance.`;
      } else if (mdInfo && mdInfo.enemies.includes(pId)) {
        subPeriodBridge = ` Inside your ${mdLord} Mahadasha, ${pId} introduces a brisk shift in pace—balancing two different styles brings breakthroughs.`;
      } else {
        subPeriodBridge = ` Inside your ${mdLord} Mahadasha, ${pId} adds a practical, balanced sub-theme focused on ${houseDomain}.`;
      }
    }

    const strengthLabel = ded && ded.statusTone === 'supportive'
      ? 'Strong, supportive chart dignity helps this period open helpful doors.'
      : (ded && ded.statusTone === 'sensitive'
        ? 'Needs mindful pacing because this placement carries extra sensitivity in your birth chart.'
        : 'Rewards steady, consistent effort—turning lessons into tangible long-term maturity.');

    const plainMeaning = `${period.levelName || 'This chapter'} of ${pId} (${ep.info.sanskrit}) emphasizes ${arch.archetype}. Placed in your ${ord(ep.d1House)} House (${houseDomain}) in ${ep.rashi.english} (${ep.dignity}), it channels energy right into ${houseDomain}. ${ruledText}${yutiContext}${subPeriodBridge} ${strengthLabel}`;

    const lifeHighlights = [
      {
        area: 'Career & Purpose',
        icon: '💼',
        text: `${arch.career} Chart focus: ${ord(ep.d1House)} House (${houseDomain.split(',')[0]}) activation${ruled.length ? ` alongside ${ruled.map((rh) => `${ord(rh)} house`).join(' & ')} goals` : ''}.`
      },
      {
        area: 'Relationships & Family',
        icon: '🤝',
        text: `${arch.relationships}${ep.d1House === 7 || ep.d1House === 2 || ep.d1House === 4 || ruled.includes(7) || ruled.includes(4) ? ' Expect extra focus on home, close family, or committed partnerships during this chapter.' : ''}`
      },
      {
        area: 'Money & Growth',
        icon: '💰',
        text: `${arch.money}${ep.d1House === 2 || ep.d1House === 11 || ruled.includes(2) || ruled.includes(11) ? ' Financial houses are directly lit up—track cashflow and long-term assets closely.' : ''}`
      },
      {
        area: 'Mindset & Health Focus',
        icon: '🧘',
        text: `${arch.health}`
      }
    ];

    const watchoutTip = `${arch.watchout} (${ded.matrixEntry.warning})`;
    const growthHabit = `${ep.info.upaya}`;

    return {
      planet: pId,
      sanskrit: ep.info.sanskrit,
      d1House: ep.d1House,
      rashi: ep.rashi.id,
      dignity: ep.dignity,
      funcNature: ep.funcNature,
      nakshatra: ep.nakshatra.id,
      nakLord: ep.nakshatra.dashaLord,
      themes: ded.matrixEntry.simpleSummary,
      plainMeaning,
      lifeHighlights,
      watchoutTip,
      growthHabit,
      classicalSpectrum: ded.matrixEntry.spectrum,
      caution: ded.matrixEntry.warning,
      upaya: ep.info.upaya,
      mantra: ep.info.mantra,
      lineageStr: period.lineage.join(' → ')
    };
  }

  function buildActiveDashaBlend(chain, kundali) {
    if (!chain || !chain.length) return null;
    const md = chain[0];
    const ad = chain[1] || chain[0];
    const pd = chain[2] || ad;
    const mdArch = DASHA_LIFE_ARCHETYPES[md.planet] || DASHA_LIFE_ARCHETYPES.Sun;
    const adArch = DASHA_LIFE_ARCHETYPES[ad.planet] || DASHA_LIFE_ARCHETYPES.Sun;
    const mdHouse = kundali.planets[md.planet].d1House;
    const adHouse = kundali.planets[ad.planet].d1House;
    const pdHouse = kundali.planets[pd.planet].d1House;

    const sameMDAD = md.planet === ad.planet;
    const seasonNarrative = sameMDAD
      ? `You are in a pure ${md.planet}–${md.planet} chapter (${md.startLabel} to ${ad.endLabel}). ${mdArch.shortChapterBlurb} In your chart, this spotlights House ${mdHouse} (${HOUSE_PLAIN_DOMAINS[mdHouse]}) intensely—setting the foundational tone for the years ahead.`
      : `Your main multi-year era is ${md.planet} Mahadasha (through ${md.endLabel}), which centers your growth on ${mdArch.archetype} via House ${mdHouse} (${HOUSE_PLAIN_DOMAINS[mdHouse].split(',')[0]}). Within this bigger backdrop, your active ${ad.planet} Antardasha (through ${ad.endLabel}) brings a focused season of ${adArch.archetype}, activating House ${adHouse} (${HOUSE_PLAIN_DOMAINS[adHouse]}).`;

    const shortTermPulse = `Your fast-moving Pratyantardasha (${pd.planet}, through ${pd.endLabel}) colors day-to-day focus around House ${pdHouse} (${HOUSE_PLAIN_DOMAINS[pdHouse].split(',')[0]})—making this a practical window for ${DASHA_LIFE_ARCHETYPES[pd.planet].archetype}.`;

    return {
      md,
      ad,
      pd,
      headline: sameMDAD
        ? `${md.planet} Mahadasha · Opening ${ad.planet} Phase`
        : `${md.planet} Mahadasha → ${ad.planet} Antardasha`,
      subline: `Pratyantardasha: ${pd.planet} (until ${pd.endLabel})`,
      seasonNarrative,
      shortTermPulse
    };
  }

  /**
   * Beginner-Friendly Simple Mode: "About You" Personality Narrative,
   * Topic Tab Readings (Career, Love, Health, Upaya), and Shareable Vibe Card Data.
   */
  function ord(n) {
    const mod100 = n % 100;
    if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
    const mod10 = n % 10;
    if (mod10 === 1) return `${n}st`;
    if (mod10 === 2) return `${n}nd`;
    if (mod10 === 3) return `${n}rd`;
    return `${n}th`;
  }

  function buildSimpleProfileContent(kundali, activeMD, activeAD) {
    const lagnaR = kundali.lagna.rashi;
    const lagnaLord = kundali.planets[kundali.lagna.lordId];
    const moonP = kundali.planets.Moon;
    const sunP = kundali.planets.Sun;
    const venP = kundali.planets.Venus;
    const jupP = kundali.planets.Jupiter;
    const satP = kundali.planets.Saturn;
    const marsP = kundali.planets.Mars;
    const isUnknownTime = Boolean(kundali.birthInput && kundali.birthInput.unknownTime);

    const h10 = kundali.houses[9];
    const h10Lord = kundali.planets[h10.lordId];
    const h7 = kundali.houses[6];
    const h7Lord = kundali.planets[h7.lordId];
    const h6 = kundali.houses[5];

    const aboutParagraph1 = isUnknownTime
      ? `Because your exact birth time is unknown, your reading centers on your emotional Moon Sign (${moonP.rashi.english}) and Sun Sign (${sunP.rashi.english}). Your inner nature is grounded and intuitive, with a core focus on emotional authenticity and steady personal growth.`
      : `First impressions & daily vibe: With ${lagnaR.english} rising, you naturally come across as ${lagnaR.traits.toLowerCase()}. Your main life momentum leans heavily toward ${HOUSE_PLAIN_DOMAINS[lagnaLord.d1House]}, shaping what fulfills you most over time.`;

    const aboutParagraph2 = `Emotional world & core drive: Inside, your feelings and instincts are guided by a ${moonP.rashi.english} Moon (${moonP.nakshatra.phal.split('.')[0].toLowerCase()}). Meanwhile, your ${sunP.rashi.english} Sun fuels quiet determination and what makes you feel proud of your work.`;

    const careerText = isUnknownTime
      ? [
          `Natural Work Strengths: With Saturn in ${satP.rashi.english} and Jupiter in ${jupP.rashi.english}, you thrive in roles combining structured long-term planning with real mentoring or advisory impact.`,
          `Aligned Career Fields: ${moonP.nakshatra.careers}.`,
          `Money & Growth Tip: Your chart favors steady, trust-based wealth building over impulsive shortcuts—consistency rewards you richly.`
        ]
      : [
          `Career Style (${ord(10)} House — ${h10.rashi.english}): ${h10.residents.length ? h10.residents.map((r) => kundali.deductions[r.id].matrixEntry.simpleSummary).join(' ') : `Your career grows steadily through ${HOUSE_PLAIN_DOMAINS[h10Lord.d1House].split(',')[0]} and thoughtful skill-building rather than rushed leaps.`}`,
          `Best-Fit Paths: ${moonP.nakshatra.careers}.`,
          `Wealth & Practical Next Step: Focus on compounding skills and reliable partnerships; steady discipline beats overnight risk.`
        ];

    const loveText = isUnknownTime
      ? [
          `Love & Relationships (Moon & Venus): Your ${moonP.rashi.english} Moon seeks deep loyalty and emotional safety, while Venus in ${venP.rashi.english} brings warmth, curiosity, and meaningful shared values.`,
          `Practical Next Step: Speak openly about boundaries and feelings instead of expecting partners to guess.`
        ]
      : [
          `Partnership Vibe: ${h7.residents.length ? h7.residents.map((r) => kundali.deductions[r.id].matrixEntry.simpleSummary).join(' ') : `You look for genuine loyalty and shared life direction, often meeting key partners around themes of ${HOUSE_PLAIN_DOMAINS[h7Lord.d1House].split(',')[0]}.`}`,
          `Romance & Harmony: With Venus in ${venP.rashi.english}, ${kundali.deductions.Venus.matrixEntry.simpleSummary}`,
          `Practical Next Step: Honest, calm conversation bridges emotional sensitivity (${moonP.rashi.english}) with passionate drive (${marsP.rashi.english}).`
        ];

    const healthText = [
      isUnknownTime
        ? `Energy & Mind Balance: A ${moonP.rashi.english} Moon means your physical energy responds quickly to sleep quality and stress levels.`
        : `Mind-Body Connection: Your ${lagnaR.english} vitality points to caring for your ${lagnaR.bodyParts.toLowerCase()}, especially when schedules get intense.`,
      `Emotional Reset: Your calmest focus comes when you protect quiet downtime away from noise and overwork.`,
      `Daily Routine Tip: ${(!isUnknownTime && h6.residents.length) ? h6.residents.map((r) => kundali.deductions[r.id].matrixEntry.simpleSummary).join(' ') : 'Keep a regular sleep schedule, steady hydration, and gentle daily movement to prevent stress build-up.'}`
    ];

    const auraKeywords = [
      lagnaR.traits.split(',')[0].trim(),
      moonP.nakshatra.gana === 'Deva' ? 'Intuitive' : (moonP.nakshatra.gana === 'Manushya' ? 'Grounded' : 'Fearless'),
      lagnaR.element.split(' ')[0] + ' Spirit'
    ];

    return {
      aboutParagraph1,
      aboutParagraph2,
      careerText,
      loveText,
      healthText,
      vibe: {
        name: kundali.birthInput.name,
        rising: `${lagnaR.id} (${lagnaR.english})`,
        moon: `${moonP.rashi.id} (${moonP.rashi.english})`,
        star: `${moonP.nakshatra.id} · Pada ${moonP.pada}`,
        namakshar: kundali.avakahada.namakshar.label,
        element: lagnaR.element,
        luckyColor: moonP.rashi.color,
        luckyNumbers: moonP.rashi.luckyNumbers.join(', '),
        chapter: `${activeMD.planet} – ${activeAD.planet}`,
        tagline: auraKeywords.join(' · '),
        quote: `${moonP.nakshatra.phal.split('.')[0]}.`
      }
    };
  }

  /**
   * Two-Person 36-Point Kundali Milan (Ashta Koota Gun Milan + Manglik Audit)
   * Person 1 = Boy / Var (or Partner A), Person 2 = Girl / Vadhu (or Partner B)
   */
  function calculateKundaliMilan(person1Input, person2Input) {
    const k1 = analyzeKundali(person1Input);
    const k2 = analyzeKundali(person2Input);

    const m1 = k1.planets.Moon;
    const m2 = k2.planets.Moon;
    const s1 = m1.rashiIndex;
    const s2 = m2.rashiIndex;
    const n1 = m1.nakshatraIndex;
    const n2 = m2.nakshatraIndex;

    // 1. Varna (1 pt): Partner A Varna <= Partner B Varna (0=Brahmin..3=Shudra) -> 1 else 0
    const v1 = Lore.RASHI_VARNA[s1];
    const v2 = Lore.RASHI_VARNA[s2];
    const varnaPts = v1 <= v2 ? 1 : 0;

    // 2. Vashya (2 pts)
    const vg1 = Lore.getVashyaGroup(m1.siderealLon);
    const vg2 = Lore.getVashyaGroup(m2.siderealLon);
    // Matrix rows=Partner1, cols=Partner2: 0=Chat, 1=Manava, 2=Jala, 3=Vana, 4=Keeta
    const VASHYA_MATRIX = [
      [2, 1, 1, 0.5, 1],
      [1, 2, 1, 0, 1],
      [1, 1, 2, 1, 1],
      [0.5, 0, 1, 2, 0],
      [1, 1, 1, 0, 2]
    ];
    const vashyaPts = VASHYA_MATRIX[vg1][vg2];

    // 3. Tara (3 pts): check both directions
    const tDist1 = (((n2 - n1 + 27) % 27) + 1) % 9 || 9;
    const tDist2 = (((n1 - n2 + 27) % 27) + 1) % 9 || 9;
    const badTaras = [3, 5, 7];
    const good1 = !badTaras.includes(tDist1);
    const good2 = !badTaras.includes(tDist2);
    const taraPts = (good1 && good2) ? 3 : ((good1 || good2) ? 1.5 : 0);

    // 4. Yoni (4 pts)
    const y1 = Lore.NAK_YONI_IDX[n1];
    const y2 = Lore.NAK_YONI_IDX[n2];
    let yoniPts = 2;
    if (y1 === y2) {
      yoniPts = 4;
    } else if (Lore.YONI_ENEMIES.some(([a, b]) => (a === y1 && b === y2) || (a === y2 && b === y1))) {
      yoniPts = 0;
    } else if (Math.abs(y1 - y2) <= 2) {
      yoniPts = 3;
    }

    // 5. Graha Maitri (5 pts): relationship between Moon sign lords
    const l1 = Lore.RASHIS[s1].ruler;
    const l2 = Lore.RASHIS[s2].ruler;
    function natRel(a, b) {
      if (a === b) return 'F';
      const p = Lore.PLANETS[a];
      if (p.friends.includes(b)) return 'F';
      if (p.enemies.includes(b)) return 'E';
      return 'N';
    }
    const r12 = natRel(l1, l2);
    const r21 = natRel(l2, l1);
    let maitriPts = 0;
    if (l1 === l2 || (r12 === 'F' && r21 === 'F')) maitriPts = 5;
    else if ((r12 === 'F' && r21 === 'N') || (r12 === 'N' && r21 === 'F')) maitriPts = 4;
    else if (r12 === 'N' && r21 === 'N') maitriPts = 3;
    else if ((r12 === 'F' && r21 === 'E') || (r12 === 'E' && r21 === 'F')) maitriPts = 1;
    else if ((r12 === 'N' && r21 === 'E') || (r12 === 'E' && r21 === 'N')) maitriPts = 0.5;
    else maitriPts = 0;

    // 6. Gana (6 pts)
    const g1 = Lore.GANA_IDX[m1.nakshatra.gana];
    const g2 = Lore.GANA_IDX[m2.nakshatra.gana];
    const GANA_MATRIX = [
      [6, 5, 1],
      [6, 6, 0],
      [0, 0, 6]
    ];
    const ganaPts = GANA_MATRIX[g1][g2];
    const ganaNote = (ganaPts <= 1 && maitriPts >= 4)
      ? 'Gana friction mitigated by strong Graha Maitri (Moon Lord friendship).'
      : (ganaPts >= 5 ? 'Harmonious temperament match.' : 'Different emotional temperaments—mutual patience helps.');

    // 7. Bhakoot (7 pts): distance from Person 1 Moon sign to Person 2 Moon sign
    const bhakootDist = ((s2 - s1 + 12) % 12) + 1;
    const badBhakoot = [2, 5, 6, 8, 9, 12];
    let bhakootPts = badBhakoot.includes(bhakootDist) ? 0 : 7;
    let bhakootNote = bhakootPts === 7
      ? `Favorable ${bhakootDist}/${((14 - bhakootDist) % 12) || 12} Moon-sign axis.`
      : `${bhakootDist}/${((14 - bhakootDist) % 12) || 12} Bhakoot pattern detected.`;
    if (bhakootPts === 0 && maitriPts >= 4) {
      bhakootNote += ' Mitigated by friendly Moon-sign rulers (Bhakoot Bhanga).';
    }

    // 8. Nadi (8 pts)
    const nd1 = Lore.NADI_IDX[m1.nakshatra.nadi];
    const nd2 = Lore.NADI_IDX[m2.nakshatra.nadi];
    const nadiPts = nd1 !== nd2 ? 8 : 0;
    let nadiNote = nadiPts === 8
      ? 'Different Nadis—strong physiological & vitality complementarity.'
      : 'Same Nadi (Nadi Dosha).';
    if (nadiPts === 0 && (s1 === s2 && n1 !== n2)) {
      nadiNote += ' Classical exception applies (same Rashi, different Nakshatra).';
    } else if (nadiPts === 0 && (n1 === n2 && m1.pada !== m2.pada)) {
      nadiNote += ' Partial exception applies (same Nakshatra, different Pada).';
    }

    const kootas = [
      { name: 'Varna (Temperament & Work Ethic)', max: 1, score: varnaPts, detail: `${k1.avakahada.varna} × ${k2.avakahada.varna}` },
      { name: 'Vashya (Mutual Magnetism)', max: 2, score: vashyaPts, detail: `${k1.avakahada.vashya} × ${k2.avakahada.vashya}` },
      { name: 'Tara (Destiny & Health Resonance)', max: 3, score: taraPts, detail: `${m1.nakshatra.id} × ${m2.nakshatra.id}` },
      { name: 'Yoni (Intimacy & Instinctive Harmony)', max: 4, score: yoniPts, detail: `${m1.nakshatra.yoni} × ${m2.nakshatra.yoni}` },
      { name: 'Graha Maitri (Mental Friendship)', max: 5, score: maitriPts, detail: `${l1} (${m1.rashi.id}) × ${l2} (${m2.rashi.id})` },
      { name: 'Gana (Core Nature & Lifestyle)', max: 6, score: ganaPts, detail: `${m1.nakshatra.gana} × ${m2.nakshatra.gana} — ${ganaNote}` },
      { name: 'Bhakoot (Emotional & Financial Flow)', max: 7, score: bhakootPts, detail: bhakootNote },
      { name: 'Nadi (Vitality & Lineage Harmony)', max: 8, score: nadiPts, detail: nadiNote }
    ];

    const totalPoints = kootas.reduce((sum, item) => sum + item.score, 0);

    // Manglik / Kuja Dosha comparison
    const checkManglik = (k) => {
      const mH = k.planets.Mars.d1House;
      const mFromMoon = houseOf(k.planets.Mars.rashiIndex, k.planets.Moon.rashiIndex);
      const kuja = [1, 4, 7, 8, 12];
      const active = kuja.includes(mH) || kuja.includes(mFromMoon);
      const cancelled = active && (
        [0, 7, 9].includes(k.planets.Mars.rashiIndex) ||
        k.planets.Mars.funcNature.tag === 'yogakaraka' ||
        k.houses[mH - 1].incomingAspects.some((a) => a.fromPlanet === 'Jupiter')
      );
      return {
        houseFromLagna: mH,
        houseFromMoon: mFromMoon,
        active,
        cancelled,
        label: !active ? 'Non-Manglik' : (cancelled ? 'Manglik (Mitigated)' : 'Active Manglik')
      };
    };

    const manglik1 = checkManglik(k1);
    const manglik2 = checkManglik(k2);
    const manglikBalance = (manglik1.active && !manglik1.cancelled) === (manglik2.active && !manglik2.cancelled)
      ? 'Balanced Mars Energy (Both charts match in Kuja intensity)'
      : 'Asymmetric Mars Intensity — review Jupiter aspects and maturity age (28+)';

    let verdict = 'Madhyam (Good Match · 18–24.5)';
    let tone = 'partial';
    if (totalPoints >= 25) {
      verdict = 'Uttam (Highly Auspicious · 25+ / 36)';
      tone = 'cancelled';
    } else if (totalPoints < 18) {
      verdict = 'Adham (Below 18 — Detailed Chart Review Needed)';
      tone = 'active';
    }

    return {
      k1,
      k2,
      kootas,
      totalPoints,
      maxPoints: 36,
      verdict,
      tone,
      manglik1,
      manglik2,
      manglikBalance
    };
  }

  /**
   * 36-Year Yogini Dasha Cycle (8 Yoginis: Mangala 1 .. Sankata 8)
   * Classical rule: startNum = ((nakshatraIndex + 1) + 3) % 8 (1=Mangala ... 0/8=Sankata)
   */
  const YOGINI_SEQUENCE = [
    { name: 'Mangala', planet: 'Moon', years: 1 },
    { name: 'Pingala', planet: 'Sun', years: 2 },
    { name: 'Dhanya', planet: 'Jupiter', years: 3 },
    { name: 'Bhramari', planet: 'Mars', years: 4 },
    { name: 'Bhadrika', planet: 'Mercury', years: 5 },
    { name: 'Ulka', planet: 'Saturn', years: 6 },
    { name: 'Siddha', planet: 'Venus', years: 7 },
    { name: 'Sankata', planet: 'Rahu', years: 8 }
  ];

  const YOGINI_ARCHETYPES = {
    Mangala: { years: 1, planet: 'Moon', vibe: 'Gentle warmth, family peace, emotional clarity & auspicious fresh starts.', focus: 'Nurture relationships, health routines, and quiet inner balance.' },
    Pingala: { years: 2, planet: 'Sun', vibe: 'Bold drive, frank speech, visibility & pushing past hesitation.', focus: 'Channel fiery ambition into structured leadership rather than impatience.' },
    Dhanya: { years: 3, planet: 'Jupiter', vibe: 'Abundance, supportive mentors, steady income & fortunate timing.', focus: 'Invest in learning, advisory growth, and long-term commitments.' },
    Bhramari: { years: 4, planet: 'Mars', vibe: 'Restless momentum, travel, relocation & bold pivots.', focus: 'Double-check contracts before rushing and channel energy into action.' },
    Bhadrika: { years: 5, planet: 'Mercury', vibe: 'Smart communication, helpful friendships, skill-building & career progress.', focus: 'Network actively, write, teach, and upgrade practical skills.' },
    Ulka: { years: 6, planet: 'Saturn', vibe: 'Serious responsibility, endurance tests, trimming clutter & steady maturity.', focus: 'Stay patient with slow timelines—consistent discipline builds lasting ground.' },
    Siddha: { years: 7, planet: 'Venus', vibe: 'Breakthrough success, recognition, comforts, creativity & rewarding partnerships.', focus: 'Launch creative or collaborative ventures with grace and confidence.' },
    Sankata: { years: 8, planet: 'Rahu', vibe: 'Unconventional turns, deep transformation, sudden shifts & fresh horizons.', focus: 'Stay adaptable, protect routines, and avoid impulsive shortcuts.' }
  };

  function buildYoginiDashaRoot(moonLon, birthJD, tzOffset) {
    const nakSize = 360 / 27;
    const nakIdx = Math.floor(moonLon / nakSize) % 27;
    const fracTraversed = (moonLon % nakSize) / nakSize;
    const fracRemaining = 1 - fracTraversed;

    const startNum = ((nakIdx + 1) + 3) % 8; // 1=Mangala .. 7=Siddha, 0=Sankata(8)
    const startIdx = startNum === 0 ? 7 : startNum - 1;

    const periods = [];
    let cursorJD = birthJD;
    // Generate 3 full 36-year cycles (24 eras = ~108 years)
    for (let i = 0; i < 24; i++) {
      const seq = YOGINI_SEQUENCE[(startIdx + i) % 8];
      const durYears = (i === 0) ? (seq.years * fracRemaining) : seq.years;
      const durDays = durYears * DAYS_PER_YEAR;
      const endJD = cursorJD + durDays;
      const theoreticalStartJD = (i === 0) ? (endJD - seq.years * DAYS_PER_YEAR) : cursorJD;

      periods.push({
        level: 0,
        levelName: 'Yogini Mahadasha',
        yogini: seq.name,
        planet: seq.planet,
        lineage: [seq.name],
        startJD: cursorJD,
        theoreticalStartJD,
        endJD,
        fullSpanYears: seq.years,
        durationDays: durDays,
        startLabel: Eph.formatDateParts(Eph.jdToDateParts(cursorJD, tzOffset)),
        endLabel: Eph.formatDateParts(Eph.jdToDateParts(endJD, tzOffset))
      });
      cursorJD = endJD;
    }

    return {
      birthJD,
      tzOffset,
      nakshatra: Lore.NAKSHATRAS[nakIdx],
      fracRemainingPct: Math.round(fracRemaining * 1000) / 10,
      periods
    };
  }

  function generateYoginiSubDashas(parentPeriod, tzOffset) {
    const startIdx = YOGINI_SEQUENCE.findIndex((y) => y.name === parentPeriod.yogini);
    const parentTheoreticalStart = parentPeriod.theoreticalStartJD !== undefined
      ? parentPeriod.theoreticalStartJD
      : parentPeriod.startJD;
    const parentFullDays = parentPeriod.endJD - parentTheoreticalStart;
    const children = [];
    let cursor = parentTheoreticalStart;

    for (let i = 0; i < 8; i++) {
      const seq = YOGINI_SEQUENCE[(startIdx + i) % 8];
      const subDays = parentFullDays * (seq.years / 36.0);
      const endJD = cursor + subDays;
      if (endJD > parentPeriod.startJD + 0.0001) {
        const clippedStart = Math.max(cursor, parentPeriod.startJD);
        children.push({
          level: 1,
          levelName: 'Yogini Antardasha',
          yogini: seq.name,
          planet: seq.planet,
          lineage: [...parentPeriod.lineage, seq.name],
          startJD: clippedStart,
          theoreticalStartJD: cursor,
          endJD,
          durationDays: endJD - clippedStart,
          startLabel: Eph.formatDateParts(Eph.jdToDateParts(clippedStart, tzOffset)),
          endLabel: Eph.formatDateParts(Eph.jdToDateParts(endJD, tzOffset))
        });
      }
      cursor = endJD;
    }
    return children;
  }

  function findActiveYoginiChain(yoginiRoot, nowJD) {
    if (!yoginiRoot || !yoginiRoot.periods) return [];
    const md = yoginiRoot.periods.find((p) => nowJD >= p.startJD && nowJD < p.endJD) || yoginiRoot.periods[0];
    if (!md) return [];
    const subs = generateYoginiSubDashas(md, yoginiRoot.tzOffset);
    const ad = subs.find((p) => nowJD >= p.startJD && nowJD < p.endJD) || subs[0];
    return ad ? [md, ad] : [md];
  }

  /**
   * Gemstones, Lucky Color, Metal, Day & Rudraksha (Ratna Suggestions)
   */
  function calculateRatnaSuggestions(kundali) {
    const h1Lord = kundali.houses[0].lordId;
    const h5Lord = kundali.houses[4].lordId;
    const h9Lord = kundali.houses[8].lordId;
    const h10Lord = kundali.houses[9].lordId;
    const yogakaraka = Lore.PLANET_ORDER.find((pid) => kundali.planets[pid].funcNature.tag === 'yogakaraka');

    const pickSlot = (role, pid, why) => {
      const p = Lore.PLANETS[pid];
      return {
        role,
        planet: pid,
        gem: p.gemShort || p.gemstone.split('—')[0].trim(),
        metal: p.metal || 'Gold or Silver',
        wearDay: p.wearDay || 'Morning',
        rudraksha: p.rudraksha || '5-Mukhi Rudraksha',
        why
      };
    };

    const recommended = [];
    const usedPlanets = new Set();
    recommended.push(pickSlot('Primary Life Gem (Lagna Lord)', h1Lord, `Supports your core vitality and Ascendant (${kundali.lagna.rashi.id}).`));
    usedPlanets.add(h1Lord);

    const luckPid = !usedPlanets.has(h9Lord) ? h9Lord : (!usedPlanets.has(h5Lord) ? h5Lord : null);
    if (luckPid) {
      recommended.push(pickSlot(luckPid === h9Lord ? 'Fortune & Luck Gem (9th Lord)' : 'Creativity & Wisdom Gem (5th Lord)', luckPid, `Strengthens ${luckPid === h9Lord ? 'long-term fortune, Dharma & mentors' : 'intellect, creativity & inner clarity'}.`));
      usedPlanets.add(luckPid);
    }

    const strengthPid = yogakaraka && !usedPlanets.has(yogakaraka)
      ? yogakaraka
      : (!usedPlanets.has(h10Lord) && kundali.planets[h10Lord].funcNature.tag !== 'malefic' ? h10Lord : null);
    if (strengthPid) {
      recommended.push(pickSlot(strengthPid === yogakaraka ? 'Power Yogakaraka Gem' : 'Career & Standing Gem (10th Lord)', strengthPid, `Fuels steady career growth and balanced authority.`));
      usedPlanets.add(strengthPid);
    }

    // Gems to Avoid (functional malefics / 6-8-12 lords not already chosen as Lagna/Trikona protectors)
    const avoid = [];
    ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'].forEach((pid) => {
      if (usedPlanets.has(pid)) return;
      const ep = kundali.planets[pid];
      const rulesDusthana = ep.funcNature.ruledHouses.some((h) => [6, 8, 12].includes(h));
      if (ep.funcNature.tag === 'malefic' || rulesDusthana) {
        avoid.push({
          planet: pid,
          gem: ep.info.gemShort || pid,
          reason: `Rules challenging house(s) ${ep.funcNature.ruledHouses.join(' & ')} for ${kundali.lagna.rashi.id} Lagna.`
        });
      }
    });

    const primaryPlanet = Lore.PLANETS[h1Lord];
    return {
      recommended,
      avoid: avoid.slice(0, 3),
      luckyColor: kundali.lagna.rashi.color,
      moonColor: kundali.planets.Moon.rashi.color,
      metal: primaryPlanet.metal,
      wearDay: primaryPlanet.wearDay,
      rudraksha: primaryPlanet.rudraksha,
      disclaimer: 'Traditional astrological suggestions for reflection—consult a trusted Pandit/gemologist before wearing.'
    };
  }

  /**
   * 5-Fold Planetary Friendship Matrix (Panchadha Maitri)
   */
  function calculatePanchadhaMatrix(planets) {
    const seven = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
    const posMap = {};
    seven.forEach((p) => { posMap[p] = { rashiIndex: planets[p].rashiIndex }; });
    return seven.map((rowPid) => ({
      planet: rowPid,
      cells: seven.map((colPid) => ({
        target: colPid,
        relation: getPanchadhaFriendship(rowPid, colPid, posMap)
      }))
    }));
  }

  /**
   * Varshaphal (Annual Solar Return / Tajika Chart) for Target Year
   */
  function calculateVarshaphal(kundali, targetYear) {
    const b = kundali.birthInput;
    const yr = Number(targetYear) || new Date().getFullYear();
    const age = Math.max(0, yr - b.year);
    const targetSunLon = kundali.positions.planets.Sun.siderealLon;
    const opts = { ayanamsaMode: b.ayanamsaMode || 'lahiri', trueNode: Boolean(b.trueNode) };

    // Start near target year birthday at 12:00 UTC and converge via Sun daily motion
    let srJD = Eph.toJulianDayUTC(yr, b.month, b.day, 12, 0, 0, 0);
    for (let iter = 0; iter < 10; iter++) {
      const curPos = Eph.calculatePositions(srJD, b.lat, b.lon, opts);
      const diff = Eph.norm180(targetSunLon - curPos.planets.Sun.siderealLon);
      if (Math.abs(diff) < 0.0001) break;
      srJD += diff / 0.985647;
    }

    const vPos = Eph.calculatePositions(srJD, b.lat, b.lon, opts);
    const varshaAscSign = vPos.ascRashiIndex;
    const varshaAscLord = Lore.RASHIS[varshaAscSign].ruler;
    const munthaSign = (kundali.lagna.signIdx + age) % 12;
    const munthaRashi = Lore.RASHIS[munthaSign];
    const munthaHouse = houseOf(munthaSign, varshaAscSign);
    const munthaLord = munthaRashi.ruler;

    // Score Tajika Year Lord (Varshesh) candidates cleanly
    const candidates = Array.from(new Set([munthaLord, varshaAscLord, kundali.lagna.lordId]));
    const scoreCand = (pid) => {
      const s = vPos.planets[pid].rashiIndex;
      const h = houseOf(s, varshaAscSign);
      let sc = [1, 4, 7, 10, 5, 9, 11].includes(h) ? 3 : 1;
      const pInfo = Lore.PLANETS[pid];
      if (pInfo.ownSigns.includes(s) || (pInfo.exaltation && pInfo.exaltation.sign === s)) sc += 3;
      return sc;
    };
    const varshesh = candidates.sort((a, b2) => scoreCand(b2) - scoreCand(a))[0];

    const vPlanetsMap = {};
    const varshaPlanets = {};
    Lore.PLANET_ORDER.forEach((pid) => {
      const vp = vPos.planets[pid];
      const h = houseOf(vp.rashiIndex, varshaAscSign);
      vPlanetsMap[pid] = { signIdx: vp.rashiIndex, house: h };
      varshaPlanets[pid] = {
        ...vp,
        id: pid,
        info: Lore.PLANETS[pid],
        rashi: Lore.RASHIS[vp.rashiIndex],
        d1House: h,
        aspectColor: ['Jupiter', 'Venus', 'Mercury', 'Moon'].includes(pid) ? '#10B981' : (pid === 'Saturn' ? '#7C3AED' : ((pid === 'Rahu' || pid === 'Ketu') ? '#0891B2' : '#DC2626'))
      };
    });

    const munthaHouseNotes = {
      1: 'High visibility, personal renewal, and stepping directly into leadership.',
      2: 'Focus on savings, family milestones, and clear financial priorities.',
      3: 'Momentum through initiative, short travel, writing, and courageous starts.',
      4: 'Home comfort, family peace, property/vehicle planning, and inner stability.',
      5: 'Creativity, learning breakthroughs, romance joy, and smart strategic bets.',
      6: 'Victory over daily hurdles through disciplined routines, health focus & service.',
      7: 'Major partnership, marriage/collaborative ventures, and public rapport.',
      8: 'Quiet transformation, research, inheritance/shared assets, and pacing energy carefully.',
      9: 'Good fortune, long travel, mentors, higher studies, and aligned Dharma.',
      10: 'Peak career advancement, authority, tangible recognition, and major goals.',
      11: 'Social gains, income expansion, supportive networks, and fulfilling ambitions.',
      12: 'Rest, international connections, spiritual clarity, and intentional budgeting.'
    };

    const returnParts = Eph.jdToDateParts(srJD, b.tz);
    const varshaKundali = {
      birthInput: b,
      lagna: { signIdx: varshaAscSign, rashi: Lore.RASHIS[varshaAscSign], lordId: varshaAscLord },
      vargas: { D1: { ascSign: varshaAscSign, planets: vPlanetsMap } },
      planets: varshaPlanets,
      houses: Array.from({ length: 12 }, (_, idx) => ({
        house: idx + 1,
        rashi: Lore.RASHIS[signOfHouse(idx + 1, varshaAscSign)],
        incomingAspects: [],
        outgoingAspects: []
      }))
    };

    return {
      targetYear: yr,
      age,
      srJD,
      returnDateLabel: Eph.formatDateTimeParts(returnParts),
      returnDateShort: Eph.formatDateParts(returnParts),
      varshaAscSign,
      varshaLagna: Lore.RASHIS[varshaAscSign],
      varshaAscLord,
      munthaSign,
      munthaRashi,
      munthaHouse,
      munthaLord,
      munthaMeaning: munthaHouseNotes[munthaHouse] || 'Balanced annual focus.',
      varshesh,
      varshaPlanets,
      varshaKundali
    };
  }

  /**
   * Week (7-Day) & Month (30-Day) + Year (Varshaphal) Outlook Engine
   */
  function buildTimeframeOutlook(kundali, panchang, targetYear) {
    const b = kundali.birthInput;
    const now = new Date();
    const nowJD = Eph.toJulianDayUTC(
      now.getUTCFullYear(), now.getUTCMonth() + 1, now.getUTCDate(),
      now.getUTCHours(), now.getUTCMinutes(), now.getUTCSeconds(), 0
    );
    const opts = { ayanamsaMode: b.ayanamsaMode || 'lahiri', trueNode: Boolean(b.trueNode) };
    const natalMoonIdx = kundali.planets.Moon.rashiIndex;

    // 7-day daily Moon transit scan
    const weekDays = [];
    for (let d = 0; d < 7; d++) {
      const dJD = nowJD + d;
      const dPos = Eph.calculatePositions(dJD, b.lat, b.lon, opts);
      const parts = Eph.jdToDateParts(dJD, b.tz);
      const mSign = dPos.planets.Moon.rashiIndex;
      const hFromMoon = ((mSign - natalMoonIdx + 12) % 12) + 1;
      const favorable = [1, 3, 6, 7, 10, 11].includes(hFromMoon);
      const weekdayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      weekDays.push({
        dayOffset: d,
        dayName: d === 0 ? 'Today' : weekdayNames[parts.weekday],
        dateLabel: Eph.formatDateParts(parts),
        moonRashi: Lore.RASHIS[mSign],
        hFromMoon,
        favorable,
        note: favorable ? 'Flowing & supportive for action/meetings' : (hFromMoon === 8 ? 'Quiet / double-check details' : 'Steady pace & focus')
      });
    }
    const favorableDays = weekDays.filter((x) => x.favorable).map((x) => x.dayName);

    // 30-day scan for Sun/Mars/Venus/Mercury shifts + Purnima / Amavasya
    const monthShifts = [];
    let prevPos = Eph.calculatePositions(nowJD, b.lat, b.lon, opts);
    let nextPurnima = null;
    let nextAmavasya = null;
    for (let d = 1; d <= 30; d++) {
      const dJD = nowJD + d;
      const curPos = Eph.calculatePositions(dJD, b.lat, b.lon, opts);
      const dLabel = Eph.formatDateParts(Eph.jdToDateParts(dJD, b.tz));
      ['Sun', 'Mars', 'Mercury', 'Venus'].forEach((pid) => {
        if (curPos.planets[pid].rashiIndex !== prevPos.planets[pid].rashiIndex) {
          const newSign = Lore.RASHIS[curPos.planets[pid].rashiIndex];
          monthShifts.push(`${pid} enters ${newSign.id} (${newSign.english}) on ${dLabel}`);
        }
      });
      const prevDiff = Eph.norm360(prevPos.planets.Moon.siderealLon - prevPos.planets.Sun.siderealLon);
      const curDiff = Eph.norm360(curPos.planets.Moon.siderealLon - curPos.planets.Sun.siderealLon);
      if (!nextPurnima && prevDiff < 180 && curDiff >= 180) nextPurnima = dLabel;
      if (!nextAmavasya && prevDiff > 300 && curDiff < 60) nextAmavasya = dLabel;
      prevPos = curPos;
    }

    const activeChain = findActiveDashaChain(kundali.dashaRoot, nowJD);
    const activeYogini = findActiveYoginiChain(kundali.yoginiRoot, nowJD);
    const yr = targetYear || now.getFullYear();
    const varshaphal = calculateVarshaphal(kundali, yr);

    const mdLord = activeChain[0] ? activeChain[0].planet : kundali.lagna.lordId;
    const adLord = activeChain[1] ? activeChain[1].planet : mdLord;
    const adHouse = kundali.planets[adLord] ? kundali.planets[adLord].d1House : 1;
    const adDomain = (HOUSE_PLAIN_DOMAINS[adHouse] || 'personal growth').split(',').slice(0, 2).join(', ');
    const moonSignObj = kundali.planets.Moon.rashi;
    const h10Lord = kundali.houses[9] ? kundali.houses[9].rashi.ruler : kundali.lagna.lordId;
    const h7Lord = kundali.houses[6] ? kundali.houses[6].rashi.ruler : 'Venus';

    const weekScore = Math.min(96, Math.max(46, 48 + Math.round((favorableDays.length / 7) * 44)));
    const weekMood = weekScore >= 76 ? 'High-Momentum Week' : (weekScore >= 60 ? 'Balanced Build-and-Refine Week' : 'Steady & Grounded Week');
    const bestDaysStr = favorableDays.slice(0, 3).join(', ') || weekDays[1].dayName;
    const quietDays = weekDays.filter((x) => !x.favorable).map((x) => x.dayName);
    const quietDayTip = quietDays.length ? `${quietDays[0]} (${weekDays.find((x) => x.dayName === quietDays[0]).moonRashi.english})` : 'Late evening hours';
    const weekColor = (Lore.PLANETS[mdLord] && Lore.PLANETS[mdLord].luckyColor) || 'Saffron Gold & Warm Cream';

    const monthPositive = monthShifts.filter((s) => !s.includes('Mars')).length + (kundali.deductions[adLord] && kundali.deductions[adLord].statusTone === 'supportive' ? 2 : 1);
    const monthScore = Math.min(95, Math.max(52, 58 + monthPositive * 6));
    const monthMood = monthScore >= 78 ? 'Clear Breakthrough Window' : (monthScore >= 64 ? 'Steady Compounding Month' : 'Deep Refinement & Prep Month');
    const monthColor = (Lore.PLANETS[adLord] && Lore.PLANETS[adLord].luckyColor) || 'Warm Amber & Soft White';

    const varsheshStrong = !['Rahu', 'Ketu', 'Saturn'].includes(varshaphal.varshesh);
    const yearPositiveHouses = [1, 2, 3, 4, 5, 7, 9, 10, 11].includes(varshaphal.munthaHouse);
    const yearScore = yearPositiveHouses ? (varsheshStrong ? 86 : 78) : 64;
    const yearMood = yearScore >= 82 ? 'Expansive Turning-Point Year' : (yearScore >= 72 ? 'Productive Growth Year' : 'Reflective Rebuilding Year');
    varshaphal.energyScore = yearScore;
    varshaphal.moodLabel = yearMood;
    varshaphal.luckyColor = (Lore.PLANETS[varshaphal.varshesh] && Lore.PLANETS[varshaphal.varshesh].luckyColor) || 'Saffron & Gold';
    varshaphal.powerFocus = `House ${varshaphal.munthaHouse} (${(HOUSE_PLAIN_DOMAINS[varshaphal.munthaHouse] || 'growth').split(',')[0]})`;
    varshaphal.cautionNote = yearPositiveHouses
      ? `Avoid spreading ${varshaphal.varshesh}'s energy across too many half-finished plans; finish 1–2 flagship goals.`
      : `Pace heavy commitments gently around Muntha H${varshaphal.munthaHouse} and prioritize steady recovery + clean systems.`;

    return {
      week: {
        days: weekDays,
        favorableDays,
        energyScore: weekScore,
        moodLabel: weekMood,
        headline: weekMood,
        summary: `Strongest days this week: ${bestDaysStr}. Moon travels from ${weekDays[0].moonRashi.english} into ${weekDays[weekDays.length - 1].moonRashi.english}, shaping emotional flow.`,
        careerText: `With ${h10Lord} guiding your 10th career house and ${adLord} active in House ${adHouse}, pitch bold ideas or schedule key meetings on ${bestDaysStr} when Moon alignments back clear communication.`,
        loveText: `Your ${moonSignObj.english} Moon thrives on genuine warmth this week—use ${favorableDays.length >= 3 ? 'mid-week openings' : 'calm unhurried evenings'} for open conversations rather than multitasking.`,
        financeText: `Stick to high-conviction essentials and review recurring subscriptions on quieter days; save bigger negotiations or purchases for ${bestDaysStr}.`,
        healthText: `Energy dips naturally on ${quietDayTip}—honor sleep rhythms, stay hydrated, and avoid overbooking back-to-back commitments.`,
        luckyColor: weekColor,
        powerDays: bestDaysStr,
        cautionWindow: `${quietDayTip} · Keep routine light`,
        transitReason: `7-day Chandra Gochar scans how daily Moon transits interact with your natal ${moonSignObj.id} (${moonSignObj.english}) Moon while your ${mdLord}–${adLord} Dasha steers underlying priorities.`
      },
      month: {
        shifts: monthShifts.slice(0, 5),
        nextPurnima: nextPurnima || 'Within ~15–29 days',
        nextAmavasya: nextAmavasya || 'Within ~15–29 days',
        activeDashaLabel: activeChain.slice(0, 3).map((c) => c.planet).join(' → '),
        activeYoginiLabel: activeYogini.map((y) => `${y.yogini} (${y.planet})`).join(' → '),
        energyScore: monthScore,
        moodLabel: monthMood,
        headline: `${adLord} Chapter · ${monthMood}`,
        careerText: `Over the next 30 days, your active ${mdLord}–${adLord} period puts the spotlight on ${adDomain}${monthShifts.length ? `, while sky shifts (${monthShifts[0]}) refresh external momentum.` : '—rewarding focused execution on core goals.'}`,
        loveText: `${h7Lord} and ${activeYogini[0] ? activeYogini[0].planet : 'Moon'} set the relationship tone this month: honest listening around New Moon (${nextAmavasya || 'mid-cycle'}) clears subtle misunderstandings cleanly.`,
        financeText: `Build steady momentum between today and Purnima (${nextPurnima || 'upcoming Full Moon'}); use the days near Amavasya for budgeting, invoicing, and closing loose ends rather than impulse spending.`,
        healthText: `Match your workload to the lunar rhythm—push outward projects during waxing days and protect rest, digestion, and mental quiet in the waning half.`,
        luckyColor: monthColor,
        keyWindow: `Purnima Peak: ${nextPurnima || 'Next Full Moon'}`,
        bestHabit: `Review ${adLord} (H${adHouse}) goals weekly before making new promises`,
        transitReason: `Combines 30-day fast planetary sign changes with your active ${mdLord}–${adLord} Vimshottari sub-period and ${activeYogini[0] ? activeYogini[0].yogini : 'current'} Yogini cycle.`
      },
      year: varshaphal
    };
  }

  /**
   * Non-destructive Practice Kundali Sandbox Analyzer (for Learn -> Kundali Lab)
   * Evaluates custom house/sign placements & Yoga rules without mutating birth data.
   */
  function analyzeSandboxChart(sandboxCfg) {
    const cfg = sandboxCfg || {};
    const lagnaSign = ((Number(cfg.lagnaSign) || 0) % 12 + 12) % 12;
    const placements = cfg.placements || {};
    const lagnaRashi = Lore.RASHIS[lagnaSign];
    const houseResidents = {};
    const houseAspects = {};
    const houseOutgoing = {};
    for (let h = 1; h <= 12; h++) {
      houseResidents[h] = [];
      houseAspects[h] = [];
      houseOutgoing[h] = [];
    }

    const planets = {};
    const activeIds = [];
    const degBySign = {};

    Lore.PLANET_ORDER.forEach((pid, idx) => {
      const slot = placements[pid];
      if (!slot || !slot.house || slot.house < 1 || slot.house > 12) return;
      const hNum = Number(slot.house);
      const rIdx = signOfHouse(hNum, lagnaSign);
      const info = Lore.PLANETS[pid];
      const rashi = Lore.RASHIS[rIdx];
      const signKey = `${rIdx}`;
      degBySign[signKey] = (degBySign[signKey] || 0);
      const degInSign = Math.min(27, 8 + degBySign[signKey] * 4);
      degBySign[signKey] += 1;

      const isEx = info.exaltation && info.exaltation.sign === rIdx;
      const isDeb = info.debilitation && info.debilitation.sign === rIdx;
      const isOwn = info.ownSigns.includes(rIdx);
      let dignity = 'Neutral (Sama)';
      let dignityScore = 0;
      if (isEx) { dignity = 'Exalted (Uchcha)'; dignityScore = 3; }
      else if (isOwn) { dignity = 'Own Sign (Swakshetra)'; dignityScore = 2; }
      else if (isDeb) { dignity = 'Debilitated (Neecha)'; dignityScore = -2; }
      else if (info.friends && info.friends.includes(rashi.ruler)) { dignity = 'Friendly (Mitra)'; dignityScore = 1; }
      else if (info.enemies && info.enemies.includes(rashi.ruler)) { dignity = 'Unfriendly (Shatru)'; dignityScore = -1; }

      const isNode = pid === 'Rahu' || pid === 'Ketu';
      const retro = Boolean(slot.retro) && !isNode;
      const funcNature = getFunctionalNature(pid, lagnaSign);
      const aspectedHouses = getAspectedHouses(pid, hNum);
      const aspectCat = getAspectCategory(pid, true, false);
      const siderealLon = rIdx * 30 + degInSign;

      const ep = {
        id: pid,
        info,
        rashiIndex: rIdx,
        rashi,
        signRuler: rashi.ruler,
        degInSign,
        dms: `${Math.floor(degInSign)}° 00'`,
        siderealLon,
        d1House: hNum,
        retrograde: retro,
        combust: Boolean(slot.combust) && pid !== 'Sun' && !isNode,
        dignity,
        dignityScore,
        funcNature,
        aspectedHouses,
        aspectCategory: aspectCat.category,
        aspectColor: aspectCat.color,
        nakshatraIndex: Math.floor(siderealLon / (360 / 27)) % 27,
        nakshatra: Lore.NAKSHATRAS[Math.floor(siderealLon / (360 / 27)) % 27],
        pada: (Math.floor((siderealLon % (360 / 27)) / (360 / 108)) % 4) + 1,
        isVargottama: false,
        isDigbala: (pid === 'Sun' || pid === 'Mars') ? hNum === 10 : ((pid === 'Jupiter' || pid === 'Mercury') ? hNum === 1 : ((pid === 'Moon' || pid === 'Venus') ? hNum === 4 : hNum === 7)),
        neechaBhanga: false,
        neechaBhangaReasons: []
      };
      planets[pid] = ep;
      activeIds.push(pid);
      houseResidents[hNum].push(ep);
    });

    // Outgoing & incoming Drishti for placed planets
    activeIds.forEach((pid) => {
      const ep = planets[pid];
      ep.aspectedHouses.forEach((targetH) => {
        const offset = ((targetH - ep.d1House + 12) % 12) + 1;
        const dr = buildDrishtiReading(ep, targetH, houseResidents[targetH]);
        const aspObj = {
          fromPlanet: pid,
          fromHouse: ep.d1House,
          toHouse: targetH,
          offset,
          offsetLabel: getDrishtiOffsetLabel(pid, offset),
          offsetShort: getDrishtiOffsetShort(offset),
          category: ep.aspectCategory,
          aspectCategory: ep.aspectCategory,
          color: ep.aspectColor,
          aspectColor: ep.aspectColor,
          chemistryBadge: dr.chemistryBadge,
          meaning: dr.plainReading,
          studyMeaning: dr.studyReading
        };
        houseAspects[targetH].push(aspObj);
        houseOutgoing[ep.d1House].push(aspObj);
      });
    });

    const houses = [];
    for (let h = 1; h <= 12; h++) {
      const sIdx = signOfHouse(h, lagnaSign);
      const rashi = Lore.RASHIS[sIdx];
      const lordId = rashi.ruler;
      const lordEp = planets[lordId] || null;
      houses.push({
        house: h,
        bhava: Lore.BHAVAS[h - 1],
        plainDomain: HOUSE_PLAIN_DOMAINS[h],
        rashi,
        lordId,
        lordPlanet: lordEp,
        lordPlacedHouse: lordEp ? lordEp.d1House : null,
        residents: houseResidents[h],
        incomingAspects: houseAspects[h],
        outgoingAspects: houseOutgoing[h]
      });
    }

    // Lab Yoga Scanner (handles partial/selective planet placements safely)
    const yogas = [];
    if (planets.Moon && planets.Jupiter) {
      const jFromM = houseOf(planets.Jupiter.rashiIndex, planets.Moon.rashiIndex);
      if ([1, 4, 7, 10].includes(jFromM)) {
        yogas.push({
          name: 'Gajakesari Yoga',
          tone: planets.Jupiter.dignityScore < -1 ? 'neutral' : 'benefic',
          rule: `Jupiter in H${planets.Jupiter.d1House} (${planets.Jupiter.dignity}) is in House ${jFromM} from Moon in H${planets.Moon.d1House}.`
        });
      }
    }
    if (planets.Sun && planets.Mercury && planets.Sun.d1House === planets.Mercury.d1House) {
      yogas.push({
        name: 'Budhaditya Yoga',
        tone: planets.Mercury.combust ? 'neutral' : 'benefic',
        rule: `Sun and Mercury share House ${planets.Sun.d1House} (${planets.Sun.rashi.id})${planets.Mercury.combust ? ' — Mercury marked Combust' : ''}.`
      });
    }
    ['Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'].forEach((pid) => {
      const p = planets[pid];
      if (!p) return;
      const names = { Mars: 'Ruchaka', Mercury: 'Bhadra', Jupiter: 'Hamsa', Venus: 'Malavya', Saturn: 'Shasha' };
      if ([1, 4, 7, 10].includes(p.d1House) && p.dignityScore >= 2) {
        yogas.push({
          name: `${names[pid]} Mahapurusha Yoga`,
          tone: 'benefic',
          rule: `${pid} occupies Kendra House ${p.d1House} in ${p.dignity} (${p.rashi.id}).`
        });
      }
    });
    const marsP = planets.Mars;
    if (marsP && [1, 4, 7, 8, 12].includes(marsP.d1House)) {
      const mit = marsP.dignityScore >= 2 || (planets.Jupiter && (planets.Jupiter.d1House === marsP.d1House || houseAspects[marsP.d1House].some((a) => a.fromPlanet === 'Jupiter')));
      yogas.push({
        name: 'Kuja (Mangal) Dosha Check',
        tone: mit ? 'cancelled' : 'caution',
        rule: mit ? `Mars in H${marsP.d1House} mitigated by strong dignity or Jupiter support.` : `Mars in House ${marsP.d1House} activates high drive in relationship/energy axis.`
      });
    }

    const vPlanets = {};
    activeIds.forEach((pid) => {
      vPlanets[pid] = { signIdx: planets[pid].rashiIndex, house: planets[pid].d1House };
    });

    return {
      isSandbox: true,
      lagna: { signIdx: lagnaSign, rashi: lagnaRashi, lordId: lagnaRashi.ruler, dms: '15° 00\'' },
      planets,
      houses,
      yogas,
      vargas: { D1: { ascSign: lagnaSign, planets: vPlanets } }
    };
  }

  global.JyotishEngine = {
    houseOf,
    signOfHouse,
    getVargaSign,
    analyzeKundali,
    analyzeSandboxChart,
    generateSubDashas,
    findActiveDashaChain,
    buildYoginiDashaRoot,
    generateYoginiSubDashas,
    findActiveYoginiChain,
    YOGINI_SEQUENCE,
    YOGINI_ARCHETYPES,
    calculateRatnaSuggestions,
    calculatePanchadhaMatrix,
    calculateVarshaphal,
    buildTimeframeOutlook,
    evaluateGocharStatus,
    getDailyHoroscopeForRashi,
    interpretDashaPeriod,
    buildActiveDashaBlend,
    DASHA_LIFE_ARCHETYPES,
    DEITY_PROFILES,
    calculateDeityAffinity,
    buildSimpleProfileContent,
    calculateKundaliMilan,
    getAspectedHouses,
    HOUSE_PLAIN_DOMAINS,
    DASHA_LEVEL_NAMES,
    ASPECT_CATEGORIES
  };
})(window);
