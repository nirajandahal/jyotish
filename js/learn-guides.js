/**
 * Jyotish Vidya Peeth — Interactive Learning Guides & "In Your Chart, This Signifies..." Engine
 * Powers both the in-context "Read in Detail ->" Study Drawer and the unified "Learn & Guides" tab.
 */
(function (global) {
  'use strict';

  const Lore = global.JyotishLore;
  const NumLK = global.JyotishNumerologyLalKitab;
  const Engine = global.JyotishEngine;

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  const GUIDE_TOPICS = [
    { id: 'kundali', label: '☸ Kundali 101' },
    { id: 'yuti-drishti', label: '🔗 Yuti & Drishti' },
    { id: 'dasha', label: '⏳ Dasha Cycles' },
    { id: 'panchang', label: '🌅 Panchang' },
    { id: 'birth-numerology', label: '🔢 Birth Numerology' },
    { id: 'loshu', label: '⊞ Lo Shu Grid' },
    { id: 'name-numerology', label: '✍️ Name Numerology' },
    { id: 'lalkitab', label: '📕 Lal Kitab & Rin' },
    { id: 'dream', label: '🌙 Swapna Shastra' },
    { id: 'milan', label: '💞 Kundali Milan' }
  ];

  function getGuideContent(topicId, state) {
    const k = state.kundali;
    const num = state.numerology;
    const lk = state.lalKitab;
    const pan = state.panchang;
    const milan = state.milanResult;
    const dream = state.dreamResult;

    switch (topicId) {
      case 'kundali': {
        const houseBoxes = k.houses.map((h) => `
          <div class="step-box" style="padding:8px 10px;">
            <div style="display:flex; justify-content:space-between; font-size:0.78rem;">
              <strong>H${h.house} · ${esc(h.bhava.name.split(' ')[0])}</strong>
              <span class="badge badge-gold">${esc(h.rashi.id)} (#${h.rashi.index + 1})</span>
            </div>
            <div class="muted" style="font-size:0.74rem; margin-top:2px;">${esc(h.plainDomain.split(',')[0])} · ${h.residents.length ? h.residents.map((r) => r.id).join(', ') : 'Empty'}</div>
          </div>
        `).join('');

        return {
          kicker: 'Vedic Birth Chart Guide · Kundali 101',
          title: 'How to Read a Janma Kundali (North Indian Chart)',
          inYourChart: `In your chart, <strong>House 1 (Top Center Diamond)</strong> holds <strong>${esc(k.lagna.rashi.id)} (${esc(k.lagna.rashi.english)}, #${k.lagna.signIdx + 1})</strong>. That makes ${esc(k.lagna.rashi.id)} your <em>Lagna (Rising Sign)</em>, shaping your outer personality and vitality, while your Moon sits in <strong>House ${k.planets.Moon.d1House} (${esc(k.planets.Moon.rashi.id)})</strong>—meaning your emotional mind expresses through ${esc(k.houses[k.planets.Moon.d1House - 1].plainDomain)}.`,
          html: `
            <div class="step-box" style="margin-bottom:12px;">
              <div class="step-box-label">1. House Number vs. Rashi Number (The #1 Beginner Confusion)</div>
              <p style="margin:4px 0;">In a <strong>North Indian diamond chart</strong>, the <strong>house positions never move</strong>: the top-center diamond is always House 1 (Self), moving counter-clockwise to House 12. What changes from person to person is the <strong>Rashi (Zodiac Sign number 1–12)</strong> written inside each box!</p>
              <ul style="margin:6px 0 0; padding-left:18px; font-size:0.84rem;">
                <li><strong>1 = Mesha (Aries)</strong> · 2 = Vrishabha · 3 = Mithuna · 4 = Karka · 5 = Simha · 6 = Kanya</li>
                <li><strong>7 = Tula (Libra)</strong> · 8 = Vrishchika · 9 = Dhanu · 10 = Makara · 11 = Kumbha · 12 = Meena</li>
              </ul>
            </div>
            <div class="step-box" style="margin-bottom:12px;">
              <div class="step-box-label">2. The Big Three Pillars</div>
              <div>• <strong>Lagna (Ascendant / House 1):</strong> Your physical constitution, instincts, and how the world sees you.</div>
              <div>• <strong>Chandra Rashi (Moon Sign):</strong> Your emotional mind, inner peace, habits, and daily Panchang sensitivity.</div>
              <div>• <strong>Nakshatra (Birth Star) &amp; Namakshar:</strong> The 27 lunar constellations dividing the sky into 13°20' segments, giving your soul tone and traditional birth-name syllable.</div>
            </div>
            <div class="step-box">
              <div class="step-box-label">3. Your Live 12-House Map</div>
              <div class="house-map-grid">${houseBoxes}</div>
            </div>
            <div class="step-box" style="margin-top:12px;">
              <div class="step-box-label">Myth vs. Fact</div>
              <div><strong>Myth:</strong> "An empty house means nothing happens in that area of life."<br/><strong>Fact:</strong> Empty houses are actively governed by their <em>House Lord</em> (the planet ruling that sign) and any <em>Drishti</em> (aspects) shining into them.</div>
            </div>
          `
        };
      }

      case 'yuti-drishti': {
        const yutiText = k.conjunctions.length
          ? `Your chart has <strong>${k.conjunctions.length} Yuti (Conjunction${k.conjunctions.length > 1 ? 's' : ''})</strong>: ${k.conjunctions.map((y) => `House ${y.house} (${y.planetIds.join(' + ')}, ${y.primary.orb.toFixed(1)}° orb)`).join('; ')}.`
          : 'Your chart has no multi-planet conjunctions—each planet operates independently in its own house.';
        const jupH = k.planets.Jupiter.d1House;
        const satH = k.planets.Saturn.d1House;
        return {
          kicker: 'Planetary Interactions · Yuti & Drishti',
          title: 'Understanding Yuti (Conjunctions) & Drishti (Aspects)',
          inYourChart: `${yutiText} In addition, your <strong>Jupiter</strong> in House ${jupH} casts protective 5th/7th/9th Drishti onto Houses <strong>${k.planets.Jupiter.aspectedHouses.join(', ')}</strong>, while <strong>Saturn</strong> in House ${satH} casts disciplining 3rd/7th/10th Drishti onto Houses <strong>${k.planets.Saturn.aspectedHouses.join(', ')}</strong>.`,
          html: `
            <div class="grid-2" style="margin-bottom:12px;">
              <div class="step-box">
                <div class="step-box-label">What Is Yuti (Conjunction)?</div>
                <p style="margin:4px 0;">When 2 or more planets occupy the same house, their energies blend like roommates sharing one room. How tightly they interact depends on their <strong>Degree Separation (Orb)</strong>:</p>
                <div class="font-mono" style="font-size:0.78rem;">• &lt; 8° = Tight / Intense<br/>• 8°–16° = Moderate Blend<br/>• &gt; 16° = Wide / Independent</div>
              </div>
              <div class="step-box">
                <div class="step-box-label">What Is Drishti (Planetary Gaze)?</div>
                <p style="margin:4px 0;">Every planet casts a full <strong>7th Drishti</strong> directly across the chart. Three outer planets cast special extra gazes:</p>
                <div style="font-size:0.82rem;">• <strong>Jupiter:</strong> 5th &amp; 9th (protective wisdom)<br/>• <strong>Saturn:</strong> 3rd &amp; 10th (effort, delay, structure)<br/>• <strong>Mars:</strong> 4th &amp; 8th (energy, drive, friction)<br/>• <strong>Rahu/Ketu:</strong> 5th &amp; 9th (karmic focus)</div>
              </div>
            </div>
            <div class="step-box">
              <div class="step-box-label">How to Read Arrows on the Chart</div>
              <div>When you tap any house on the D1 diamond chart, <strong style="color:var(--marigold-bright);">Gold arrows</strong> show supportive benefic aspects and <strong style="color:var(--malefic);">Crimson dashed arrows</strong> show intense/testing aspects—always read together with the gazing planet's dignity!</div>
            </div>
          `
        };
      }

      case 'dasha': {
        const md = k.dashaRoot.periods[0];
        const nowJD = global.JyotishEphemeris.toJulianDayUTC(
          new Date().getUTCFullYear(), new Date().getUTCMonth() + 1, new Date().getUTCDate(),
          new Date().getUTCHours(), new Date().getUTCMinutes(), new Date().getUTCSeconds(), 0
        );
        const chain = Engine.findActiveDashaChain(k.dashaRoot, nowJD);
        return {
          kicker: 'Vedic Timing System · Vimshottari Dasha',
          title: 'How Dasha (Life Chapters) Work',
          inYourChart: `Because your natal Moon sits in <strong>${esc(k.planets.Moon.nakshatra.id)}</strong> with <strong>${k.dashaRoot.fracRemainingPct}%</strong> remaining at birth, your life clock began in <strong>${esc(md.planet)} Mahadasha</strong>. Right now, your active chapter is <strong>${chain.slice(0, 3).map((c) => c.planet).join(' → ')}</strong>, spotlighting Houses ${k.planets[chain[0].planet].d1House} &amp; ${k.planets[(chain[1] || chain[0]).planet].d1House}.`,
          html: `
            <div class="step-box" style="margin-bottom:12px;">
              <div class="step-box-label">Why Two People With Similar Charts Have Different Timing</div>
              <p style="margin:4px 0;">A birth chart shows your <em>lifetime potential</em>; <strong>Vimshottari Dasha</strong> shows <em>when</em> each planet steps onto center stage across a 120-year cycle.</p>
            </div>
            <div class="step-box">
              <div class="step-box-label">The 5 Nested Zoom Levels</div>
              <div>1. <strong>Mahadasha</strong> (6–20 years): Major life era &amp; overarching theme.</div>
              <div>2. <strong>Antardasha</strong> (months–3 years): Co-director coloring the major era.</div>
              <div>3. <strong>Pratyantardasha</strong> (weeks–months): Turning points &amp; project cycles.</div>
              <div>4. <strong>Sookshma</strong> &amp; 5. <strong>Prana</strong> (days &amp; hours): Fine-grained daily momentum.</div>
            </div>
          `
        };
      }

      case 'panchang': {
        return {
          kicker: 'Daily Vedic Almanac · Panchang & Horoscope',
          title: 'How Panchang, Muhurta & Daily Horoscope Work',
          inYourChart: `Today is <strong>${esc(pan.vara.name)}</strong> (${esc(pan.tithi.paksha)} ${esc(pan.tithi.name)}) with transit Moon in <strong>${esc(Lore.NAKSHATRAS[pan.nakshatraIndex].id)}</strong>. Compared to your natal Moon in <strong>${esc(k.planets.Moon.rashi.id)} (${esc(k.planets.Moon.nakshatra.id)})</strong>, today's Abhijit Muhurat (${esc(pan.abhijitWindow)}) is your cleanest daily window for key decisions.`,
          html: `
            <div class="grid-2">
              <div class="step-box">
                <div class="step-box-label">The 5 Limbs (Pancha-Anga)</div>
                <div>• <strong>Vara:</strong> Weekday &amp; its planetary ruler.</div>
                <div>• <strong>Tithi:</strong> Lunar phase day (1–15 Shukla waxing, 16–30 Krishna waning).</div>
                <div>• <strong>Nakshatra:</strong> Star the Moon occupies today.</div>
                <div>• <strong>Yoga &amp; Karana:</strong> Combined Sun–Moon geometric harmony &amp; half-Tithi.</div>
              </div>
              <div class="step-box">
                <div class="step-box-label">Auspicious vs. Caution Windows</div>
                <div>• <strong>Abhijit Muhurat (~48 min at midday):</strong> Universally supportive for starting focused work.</div>
                <div>• <strong>Brahma Muhurat (before sunrise):</strong> Best for meditation &amp; study.</div>
                <div>• <strong>Rahu Kaal (~90 min daily):</strong> Routine tasks are fine; avoid rushing major new contracts.</div>
              </div>
            </div>
          `
        };
      }

      case 'birth-numerology': {
        const rows = Object.keys(NumLK.NUM_PLANET_MAP).map((d) => {
          const item = NumLK.NUM_PLANET_MAP[d];
          return `<tr><td class="font-mono"><strong>${d}</strong></td><td>${esc(item.planet)} (${esc(item.sanskrit)})</td><td>${esc(item.strengths)}<div class="muted" style="font-size:0.75rem; margin-top:2px;">${esc(item.careerWealth)}</div></td></tr>`;
        }).join('');
        const activeCalLabel = (num.birthNum.activeCal || 'ad').toUpperCase();
        const calComp = num.birthNum.calCompareNote ? `<div style="margin-top:6px;">${esc(num.birthNum.calCompareNote)}</div>` : '';
        return {
          kicker: `Vedic & Applied Numerology · ${activeCalLabel} Calendar 1–9 System`,
          title: 'Birth Numerology: Mulank, Bhagyank, Personal Year & A.D./B.S. Dates',
          inYourChart: `Using your <strong>${activeCalLabel} (${esc(num.birthNum.activeDateLabel)})</strong> date, your <strong>Mulank (Driver)</strong> is <strong>${num.birthNum.mulank} (${esc(num.birthNum.mulankInfo.planet)})</strong>, your <strong>Bhagyank (Life Path)</strong> is <strong>${num.birthNum.bhagyank} (${esc(num.birthNum.bhagyankInfo.planet)})</strong>, and their relationship is <strong>${esc(num.birthNum.mulankBhagyankRelation)}</strong>. Your <strong>Personal Year ${num.birthNum.personalYear}</strong> invites you to: ${esc(num.birthNum.pyInfo.yearFocus)}${calComp}`,
          html: `
            <div class="grid-3" style="margin-bottom:12px;">
              <div class="step-box"><div class="step-box-label">Mulank (Day Number)</div>From your birth day alone (1–31 → 1–9). Shows your natural instinct, personality, and first half of life. Note: B.S. birth days differ from A.D. days!</div>
              <div class="step-box"><div class="step-box-label">Bhagyank (Life Path)</div>Sum of all digits in your full birth date (A.D. or B.S.). Shows long-term destiny, career pull, and life lessons.</div>
              <div class="step-box"><div class="step-box-label">Personal Year (1–9)</div>Birth day + birth month + current year. Cycles 1→9 every 9 years so you align with the season.</div>
            </div>
            <div class="data-table-wrap">
              <table class="data-table">
                <thead><tr><th>#</th><th>Ruling Graha</th><th>Core Strengths &amp; Career Fit</th></tr></thead>
                <tbody>${rows}</tbody>
              </table>
            </div>
          `
        };
      }

      case 'loshu': {
        const ls = num.loShu;
        const allDigitsHtml = ls.cells.map((c) => `
          <div class="step-box">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
              <strong>Pos ${c.digit} · ${esc(c.meaning.name)}</strong>
              <span class="badge ${c.status === 'missing' ? 'badge-caution' : (c.status === 'repeating' ? 'badge-saffron' : 'badge-benefic')}">${c.count === 0 ? 'Missing' : `${c.count}× Present`}</span>
            </div>
            <div style="font-size:0.8rem; margin-top:5px; line-height:1.5;">${esc(c.detailText)}</div>
          </div>
        `).join('');

        return {
          kicker: `Lo Shu Magic Square (${(ls.calMode || 'ad').toUpperCase()}) · Complete 1–9 & 8-Plane Guide`,
          title: 'Lo Shu Grid: Every Number (1–9), Plane & Remedy Explained',
          inYourChart: `In your <strong>${(ls.calMode || 'ad').toUpperCase()}</strong> chart (${ls.includeDrivers ? 'Date + Mulank/Bhagyank' : `Digits ${esc(ls.rawDigitsSource)}`}), your <strong>Repeating numbers</strong> are <strong>${ls.repeating.length ? ls.repeating.map((r) => `${r.digit} (${r.count}×)`).join(', ') : 'None'}</strong> and your <strong>Missing numbers</strong> are <strong>${ls.missing.length ? ls.missingDigitsList.join(', ') : 'None (Full Grid)'}</strong>. Missing digits are NOT bad luck—they simply point to habits you build consciously.`,
          html: `
            <div class="step-box" style="margin-bottom:12px;">
              <div class="step-box-label">Why 4-9-2 / 3-5-7 / 8-1-6?</div>
              <p style="margin:4px 0; line-height:1.55;">Every row, column, and diagonal in the ancient <strong>Lo Shu 3×3 Magic Square</strong> adds up to <strong>15</strong>. Each position anchors a life skill: Top Row = Mind (4-9-2), Middle Row = Heart/Soul (3-5-7), Bottom Row = Practical Action (8-1-6). Switching between A.D. and B.S. shows both your global and traditional digit maps.</p>
            </div>
            <div class="step-box-label">All 9 Lo Shu Positions (Live Detailed Status in Your Grid)</div>
            <div class="grid-2" style="margin-top:6px; margin-bottom:12px;">${allDigitsHtml}</div>
            <div class="step-box">
              <div class="step-box-label">The 6 Planes &amp; 2 Golden/Silver Diagonals</div>
              ${ls.planes.map((pl) => `<div style="margin-top:4px; line-height:1.5;">• <strong>${esc(pl.name)} (${pl.digits.join('-')}):</strong> ${esc(pl.status)} — ${esc(pl.desc)}</div>`).join('')}
            </div>
          `
        };
      }

      case 'name-numerology': {
        const p = num.nameNum.primary;
        return {
          kicker: 'Applied Sound Vibration · Chaldean & Pythagorean',
          title: 'Name Numerology: Why Chaldean & Pythagorean Differ (Plus Spelling Tweaks)',
          inYourChart: p
            ? `For <strong>"${esc(p.rawName)}"</strong>, your <strong>Chaldean Compound is ${p.chaldean.compound} → Root ${p.chaldean.root} (${esc(p.chaldean.planet)})</strong> and your <strong>Pythagorean Expression is ${p.pythagorean.expression}</strong>. Compared to your ${(num.birthNum.activeCal || 'ad').toUpperCase()} Mulank (${num.birthNum.mulank}) and Bhagyank (${num.birthNum.bhagyank}), the overall alignment is <strong>${esc(p.overallMatch)}</strong>.`
            : 'Enter a name in the Name Numerology section to see its personal alignment.',
          html: `
            <div class="grid-2" style="margin-bottom:12px;">
              <div class="step-box">
                <div class="step-box-label">Chaldean System (1–8)</div>
                <p style="margin:4px 0; line-height:1.55;">Derived from ancient Babylonian sound vibration rather than alphabetical order. Letters only receive values <strong>1 through 8</strong> (9 is considered sacred/unassigned to letters). The <strong>two-digit compound number</strong> reveals subtle nuances in career, reputation, and wealth magnetism.</p>
                <div class="font-mono" style="font-size:0.74rem; margin-top:6px;">1: A,I,J,Q,Y | 2: B,K,R | 3: C,G,L,S | 4: D,M,T<br/>5: E,H,N,X | 6: U,V,W | 7: O,Z | 8: F,P</div>
              </div>
              <div class="step-box">
                <div class="step-box-label">Pythagorean System (1–9) &amp; Spelling Tweaks</div>
                <p style="margin:4px 0; line-height:1.55;">Assigns A=1 through I=9 cyclically and breaks your name into three lenses:</p>
                <div>• <strong>Expression (All Letters):</strong> Outer talents &amp; career expression.</div>
                <div>• <strong>Soul Urge (Vowels):</strong> Inner emotional motivation.</div>
                <div>• <strong>Personality (Consonants):</strong> First impression you project.</div>
                <p style="margin:6px 0 0; font-size:0.82rem;">Use the built-in <strong>Spelling Optimizer</strong> on the Numerology page to compare subtle vowel/consonant variations tuned for Career, Wealth, or Relationships.</p>
              </div>
            </div>
          `
        };
      }

      case 'lalkitab': {
        return {
          kicker: 'House-Centric Remedies · Lal Kitab Tradition',
          title: 'Lal Kitab: Pakka Ghar, Karmic Debts (Rin) & Upay',
          inYourChart: `In your chart, Lal Kitab detects <strong>${lk.activeDebts.length} active Rin indicator(s)</strong>${lk.activeDebts.length ? `: <strong>${esc(lk.activeDebtNames.join(', '))}</strong>` : ' (all 5 indicators clear)'}. Your Pakka-Ghar (anchored) planets are: <strong>${lk.placements.filter((x) => x.isPakka).map((x) => `${x.planet} (H${x.house})`).join(', ') || 'balanced across houses'}</strong>.`,
          html: `
            <div class="step-box" style="margin-bottom:12px;">
              <div class="step-box-label">How Lal Kitab Differs From Parashari Kundali</div>
              <p style="margin:4px 0;">Traditional Parashari astrology emphasizes movable zodiac sign rulers and planetary degrees. <strong>Lal Kitab</strong> overlays a fixed natural template (House 1 = Aries through House 12 = Pisces) and reads each planet primarily by the <strong>house number it occupies</strong> and its <em>Pakka Ghar</em> (permanent home).</p>
            </div>
            <div class="step-box" style="margin-bottom:12px;">
              <div class="step-box-label">Understanding Karmic Debts (Rin) Without Fear</div>
              <p style="margin:4px 0;"><em>Rin</em> simply highlights inherited relationship or habit responsibilities—respecting ancestors/teachers (<em>Pitri Rin</em>), caring for mother/home (<em>Matri Rin</em>), partnership fairness (<em>Stri Rin</em>), or supporting sisters/daughters (<em>Kanya Rin</em>). Remedies are gentle everyday acts of service, cleanliness, and charity.</p>
            </div>
          `
        };
      }

      case 'dream': {
        const dreamSummary = dream
          ? `Your latest analyzed dream highlighted <strong>${esc(dream.rulingGrahas.join(', '))}</strong> (${esc(dream.praharTiming)}). ${esc(dream.chartContextNote)}`
          : `In your active Kundali, your Moon sits in <strong>${esc(k.planets.Moon.rashi.id)} (${esc(k.planets.Moon.nakshatra.id)})</strong>—meaning dream imagery tied to ${esc(k.planets.Moon.rashi.element)} and House ${k.planets.Moon.d1House} themes resonates most strongly with your subconscious.`;
        return {
          kicker: 'Vedic Dream Science · Swapna Shastra',
          title: 'How Swapna Shastra Reads Dreams & Night Prahars',
          inYourChart: dreamSummary,
          html: `
            <div class="grid-2">
              <div class="step-box">
                <div class="step-box-label">Why the Time of Night (Prahar) Matters</div>
                <div>• <strong>First Prahar (6–9 PM):</strong> Often waking-day residue.</div>
                <div>• <strong>Second &amp; Third Prahar (9 PM–3 AM):</strong> Deeper emotional processing (1–8 month horizon).</div>
                <div>• <strong>Brahma Muhurta (3 AM–Sunrise):</strong> Clearest intuitive signal.</div>
              </div>
              <div class="step-box">
                <div class="step-box-label">Emotional Tone Changes Meaning</div>
                <p style="margin:4px 0;">Even "scary" symbols like snakes, falling, or death rarely mean literal harm in Swapna Shastra—classical texts view peaceful serpents or death as transformation, longevity, and shedding old stress.</p>
              </div>
            </div>
          `
        };
      }

      case 'milan': {
        const milanText = milan
          ? `Your current Kundali Milan comparison (${esc(milan.k1.birthInput.name)} × ${esc(milan.k2.birthInput.name)}) scores <strong>${milan.totalPoints} / 36</strong> (${esc(milan.verdict)}), with Manglik check: <strong>${esc(milan.manglikBalance)}</strong>.`
          : 'Open the Kundali Milan tab in Pandit / Study Mode to run a live 36-point match for any two birth charts.';
        return {
          kicker: 'Partnership Compatibility · Ashta Koota',
          title: 'Understanding 36-Point Kundali Milan (Ashta Koota)',
          inYourChart: milanText,
          html: `
            <div class="step-box">
              <div class="step-box-label">The 8 Kootas (1 + 2 + 3 + 4 + 5 + 6 + 7 + 8 = 36 Points)</div>
              <div><strong>Varna (1)</strong> Work &amp; values · <strong>Vashya (2)</strong> Mutual attraction · <strong>Tara (3)</strong> Luck/health rhythm · <strong>Yoni (4)</strong> Instinctive intimacy · <strong>Graha Maitri (5)</strong> Mental friendship · <strong>Gana (6)</strong> Lifestyle temperament · <strong>Bhakoot (7)</strong> Emotional/financial flow · <strong>Nadi (8)</strong> Vitality &amp; genetics.</div>
              <div class="muted" style="margin-top:6px; font-size:0.8rem;">Note: A low Bhakoot or Nadi score often has classical cancellations (such as friendly Moon-sign lords or different Nakshatras/Padas), so Pandits always inspect both full charts too.</div>
            </div>
          `
        };
      }

      default:
        return getGuideContent('kundali', state);
    }
  }

  function renderGuideHtml(topicId, state, insideDrawer) {
    const content = getGuideContent(topicId, state);
    const pills = GUIDE_TOPICS.map((t) => `
      <button type="button" class="pill-btn ${t.id === topicId ? 'active' : ''}" data-guide-topic="${esc(t.id)}" data-in-drawer="${insideDrawer ? '1' : '0'}">${esc(t.label)}</button>
    `).join('');

    return `
      <div class="pill-row" style="margin-bottom:14px;">${pills}</div>
      <div class="personal-signifies-box">
        <div class="step-box-label">✨ In Your Chart, This Signifies...</div>
        <div>${content.inYourChart}</div>
      </div>
      ${content.html}
    `;
  }

  global.JyotishLearnGuides = {
    GUIDE_TOPICS,
    getGuideContent,
    renderGuideHtml
  };
})(window);
