/**
 * Jyotish Vidya Peeth — Comprehensive Learning Guides & "In Your Chart, This Signifies..." Engine
 * Powers both the wide "Read in Detail ->" Study Sidebar and the unified "Learn & Guides" tab.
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
    { id: 'kundali', label: '☸ Kundali 101', shortDesc: 'Learn how the 12 fixed diamond houses (North) vs. 12 fixed signs (South), Ascendant, Moon Sign, and Janma Nakshatra work together in your chart.' },
    { id: 'yuti-drishti', label: '🔗 Yuti & Drishti', shortDesc: 'Understand why planets sharing a house blend agendas (Yuti), how the 4 arrow colors map planetary gazes (Drishti), and how degree orbs decide intensity.' },
    { id: 'dasha', label: '⏳ Vimshottari Dasha', shortDesc: 'Explore the gold-standard 120-year 9-planet life clock (Mahadasha → Prana) showing which houses and promises switch on right now.' },
    { id: 'yogini', label: '🪷 Yogini Dasha', shortDesc: 'Master the fast 36-year 8-Yogini cycle widely trusted in Nepal & North India—how Mangala through Sankata map sharp real-life chapters.' },
    { id: 'panchang', label: '🌅 Panchang & Outlooks', shortDesc: 'See how Tithi, Vara, Nakshatra, Abhijit Muhurat, Rahu Kaal, and Today/Week/Month Moon transits shape your daily and weekly momentum.' },
    { id: 'varshaphal', label: '☀️ Varshaphal (Year)', shortDesc: 'Discover how your Annual Solar Return chart, Muntha house spotlight, and Year Lord (Varshesh) forecast the 12 months from birthday to birthday.' },
    { id: 'varga', label: '◈ Varga & Gochar', shortDesc: 'Zoom past the main D1 chart into D9 (Marriage), D10 (Career), D2 (Wealth), D4 (Home), D7 (Creativity), D12 (Lineage) plus live Sade Sati & Double Transits.' },
    { id: 'yogas', label: '✦ Yogas & Strength', shortDesc: 'Demystify Yogas (planetary team-ups), Dosha cancellations, 337-point Sarvashtakavarga scores, and Jaimini soul roles in plain English.' },
    { id: 'ratna', label: '💎 Gemstones & Maitri', shortDesc: 'Learn how Vedic Ratna (gemstones, colors, metals, Rudrakshas) and 5-fold Panchadha Planetary Friendships are chosen safely from your Ascendant.' },
    { id: 'birth-numerology', label: '🔢 Birth Numerology', shortDesc: 'Compare Mulank (Driver), Bhagyank (Life Path), Personal Year cycles, Master Numbers, and why A.D. vs. B.S. dates highlight complementary patterns.' },
    { id: 'loshu', label: '⊞ Lo Shu Grid', shortDesc: 'Decode the 3×3 4-9-2 / 3-5-7 / 8-1-6 magic square, repeating numbers, and practical daily habits for missing planes.' },
    { id: 'name-numerology', label: '✍️ Name Numerology', shortDesc: 'Compare Chaldean (1–8 sound compound numbers) vs. Pythagorean (Expression, Soul Urge, Personality) and how spelling tweaks align career.' },
    { id: 'lalkitab', label: '📕 Lal Kitab & Rin', shortDesc: 'Understand Lal Kitab’s fixed 12-house template, Pakka Ghar seats, quiet ("sleeping") planets, Karmic Debts (Rin), and gentle Upay.' },
    { id: 'dream', label: '🌙 Swapna Shastra', shortDesc: 'Explore the 4 night Prahars, emotional vs. reverse dream symbolism, planetary symbol links, and calming Swapna Shanti morning steps.' },
    { id: 'milan', label: '💞 Kundali Milan', shortDesc: 'Breakdown of the 36-point Ashta Koota compatibility score, Manglik (Kuja) Dosha balance, and classical cancellation rules.' }
  ];

  const DASHA_ERA_GUIDE = [
    { planet: 'Ketu', years: 7, theme: 'Spiritual clarity, research, quiet detachment & inner stripping away of what no longer fits.' },
    { planet: 'Venus', years: 20, theme: 'Comforts, love, marriage, artistic creativity, wealth enjoyment & social grace.' },
    { planet: 'Sun', years: 6, theme: 'Confidence, leadership, father/authority themes, reputation & clear personal identity.' },
    { planet: 'Moon', years: 10, theme: 'Emotional depth, home, travel, public connection, caregiving & shifting moods.' },
    { planet: 'Mars', years: 7, theme: 'Bold action, drive, property, engineering/athletics & learning constructive patience.' },
    { planet: 'Rahu', years: 18, theme: 'Sudden breakthroughs, foreign/tech expansion, unconventional ambition & intense learning curves.' },
    { planet: 'Jupiter', years: 16, theme: 'Wisdom, mentors, teaching, ethics, children, fortune & steady expansion.' },
    { planet: 'Saturn', years: 19, theme: 'Discipline, long-term career architecture, karmic accountability & durable mastery after effort.' },
    { planet: 'Mercury', years: 17, theme: 'Skill building, business, writing, communication, finance & analytical agility.' }
  ];

  const CHALDEAN_REF_MAP = [
    { num: 1, letters: 'A, I, J, Q, Y', tone: 'Sun · Leadership, originality & independent drive' },
    { num: 2, letters: 'B, K, R', tone: 'Moon · Diplomacy, partnerships & emotional rapport' },
    { num: 3, letters: 'C, G, L, S', tone: 'Jupiter · Expression, teaching, optimism & visibility' },
    { num: 4, letters: 'D, M, T', tone: 'Rahu · Systems, discipline & building unconventional foundations' },
    { num: 5, letters: 'E, H, N, X', tone: 'Mercury · Versatility, commerce, media & magnetic speech' },
    { num: 6, letters: 'U, V, W', tone: 'Venus · Harmony, luxury, hospitality & loyal attraction' },
    { num: 7, letters: 'O, Z', tone: 'Ketu · Research, intuition, spiritual depth & specialization' },
    { num: 8, letters: 'F, P', tone: 'Saturn · Executive responsibility, finance & long-term endurance' }
  ];

  const PAKKA_GHAR_GUIDE = [
    { planet: 'Sun', houses: 'H1 & H5', meaning: 'Radiates natural confidence, good health vitality, and bright intellect when dignified.' },
    { planet: 'Moon', houses: 'H4', meaning: 'Feels deeply settled in domestic peace, motherly support, intuition, and emotional security.' },
    { planet: 'Mars', houses: 'H3 & H8', meaning: 'Channels courageous stamina, sibling bonds, protective boundaries, and resilience in crises.' },
    { planet: 'Mercury', houses: 'H7', meaning: 'Sharpens business diplomacy, communication charm, and practical intelligence in partnerships.' },
    { planet: 'Jupiter', houses: 'H2, H5, H9, H12', meaning: 'Supports family wealth, moral wisdom, higher learning, spiritual grace, and sound judgment.' },
    { planet: 'Venus', houses: 'H7', meaning: 'Enhances marital warmth, artistic taste, mutual respect, and comfort in shared ventures.' },
    { planet: 'Saturn', houses: 'H8 & H10', meaning: 'Grants quiet persistence, structured career authority, and steady protection over the long haul.' },
    { planet: 'Rahu', houses: 'H12', meaning: 'Channels foreign connections, deep intuition, and restful release when kept ethical.' },
    { planet: 'Ketu', houses: 'H6', meaning: 'Helps overcome opposition quietly, sharpen practical problem-solving, and ground intuition.' }
  ];

  function getGuideContent(topicId, state) {
    const k = state.kundali;
    const num = state.browsedNumerology || state.numerology;
    const lk = state.lalKitab;
    const pan = state.panchang;
    const milan = state.milanResult;
    const dream = state.dreamResult;

    switch (topicId) {
      case 'kundali': {
        const houseBoxes = k.houses.map((h) => `
          <div class="step-box" style="padding:10px 12px;">
            <div style="display:flex; justify-content:space-between; gap:6px; font-size:0.8rem; flex-wrap:wrap;">
              <strong>H${h.house} · ${esc(h.bhava.name)}</strong>
              <span class="badge badge-gold">${esc(h.rashi.id)} (#${h.rashi.index + 1})</span>
            </div>
            <div style="font-size:0.78rem; margin-top:4px; line-height:1.45;">${esc(h.plainDomain)}</div>
            <div class="muted" style="font-size:0.75rem; margin-top:4px;">
              Lord: <strong>${esc(h.rashi.ruler)}</strong> (sits in H${h.lordPlacedHouse}) · Planets: <strong>${h.residents.length ? h.residents.map((r) => r.id).join(', ') : 'Empty'}</strong>
            </div>
          </div>
        `).join('');

        const rashiRows = Lore.RASHIS.map((r, idx) => `
          <tr>
            <td class="font-mono"><strong>${idx + 1}</strong></td>
            <td><strong>${esc(r.id)}</strong> (${esc(r.english)})</td>
            <td>${esc(r.element)}</td>
            <td>${esc(r.ruler)}</td>
          </tr>
        `).join('');

        return {
          kicker: 'Complete Beginner & Study Guide · Kundali 101',
          title: 'How to Read a Janma Kundali (North Indian Birth Chart)',
          inYourChart: `In your chart, <strong>House 1 (Top Center Diamond)</strong> holds <strong>${esc(k.lagna.rashi.id)} (${esc(k.lagna.english || k.lagna.rashi.english)}, Sign #${k.lagna.signIdx + 1})</strong>, making <strong>${esc(k.lagna.lordId)}</strong> your Chart Ruler (Lagna Lord). Meanwhile, your emotional Moon sits in <strong>House ${k.planets.Moon.d1House} (${esc(k.planets.Moon.rashi.id)}, ${esc(k.planets.Moon.nakshatra.id)})</strong>, filtering your daily feelings through ${esc(k.houses[k.planets.Moon.d1House - 1].plainDomain)}.`,
          html: `
            <div class="step-box guide-section-block">
              <div class="step-box-label">1. North vs. South Indian Chart &amp; House vs. Sign Number — Clearing the #1 Confusion</div>
              <p>In a <strong>North Indian diamond chart</strong>, the <strong>12 house boxes never move</strong>: the top-center diamond is always <strong>House 1 (Self)</strong>, moving counter-clockwise to House 12, while corner numbers (<strong>1–12</strong>) mark Zodiac Signs (Rashis). In a <strong>South Indian square chart</strong>, the <strong>12 Signs never move</strong> (Pisces top-left, Aries top-second, moving clockwise) and your Ascendant (<strong>Asc</strong>) marks where House 1 begins!</p>
            </div>

            <div class="grid-2 guide-section-block">
              <div class="step-box">
                <div class="step-box-label">2. The 3 Core Pillars of Any Kundali</div>
                <ul class="guide-list">
                  <li><strong>Lagna (Ascendant / House 1):</strong> Your physical energy, instincts, personality lens, and overall life theme. Changes roughly every 2 hours—this is why birth time matters!</li>
                  <li><strong>Chandra Rashi (Moon Sign):</strong> Your emotional nature, inner thoughts, relationship needs, and daily horoscope reference.</li>
                  <li><strong>Janma Nakshatra (Birth Lunar Mansion) &amp; Pada:</strong> The sky has 27 Nakshatras (13°20' each), divided into 4 quarters (Padas). Your Moon's Nakshatra sets your Dasha life clock and traditional <em>Namakshar</em> (starting name sound).</li>
                </ul>
              </div>
              <div class="step-box">
                <div class="step-box-label">3. How Houses Are Grouped (Kendra, Trikona, Upachaya, Dusthana)</div>
                <ul class="guide-list">
                  <li><strong>Kendra (1, 4, 7, 10) — Action Pillars:</strong> Self, Home, Partnerships, Career. Planets here carry visible real-world drive.</li>
                  <li><strong>Trikona (1, 5, 9) — Fortune &amp; Grace:</strong> Identity, Creativity/Children, Higher Wisdom &amp; Luck. Always constructive life currents.</li>
                  <li><strong>Upachaya (3, 6, 10, 11) — Growth Over Time:</strong> Effort, competition, work, and gains. Challenges here turn into major strengths with age.</li>
                  <li><strong>Dusthana (6, 8, 12) — Deep Work &amp; Transition:</strong> Service/health routines (6), transformation/research (8), rest/foreign lands/letting go (12). Not "bad"—simply areas asking for conscious skill.</li>
                </ul>
              </div>
            </div>

            <div class="step-box guide-section-block">
              <div class="step-box-label">4. Quick 4-Step Reading Order (How Pandits Actually Read a Chart)</div>
              <ol class="guide-list">
                <li><strong>Start with House 1 &amp; its Ruler:</strong> Check which sign rises and where its ruling planet sits—that shows where your life focus naturally gravitates.</li>
                <li><strong>Check Moon &amp; Sun Strength:</strong> Moon shows emotional resilience; Sun shows confidence, purpose, and vitality.</li>
                <li><strong>Spot Conjunctions (Yuti) &amp; Aspects (Drishti):</strong> Empty houses are NEVER empty—always check the House Lord and incoming planetary gazes.</li>
                <li><strong>Overlay Active Dasha (Timing):</strong> Even a strong yoga waits until its planet's Mahadasha or Antardasha turns on!</li>
              </ol>
              <div class="guide-callout">
                <strong>Myth vs. Fact on Empty Houses &amp; Retrograde Planets:</strong> An empty house simply runs smoothly through its ruling planet without extra noise. Similarly, a <strong>Retrograde (R)</strong> planet is not "broken"—it simply means intense, inward, or unconventional mastery in that domain.
              </div>
            </div>

            <div class="step-box guide-section-block">
              <div class="step-box-label">5. Your Complete 12-House Map (Where Every Domain &amp; Lord Sits)</div>
              <div class="house-map-grid" style="margin-top:8px;">${houseBoxes}</div>
            </div>

            <div class="step-box">
              <div class="step-box-label">6. Reference Table: The 12 Rashis (Signs 1–12)</div>
              <div class="data-table-wrap" style="margin-top:8px;">
                <table class="data-table">
                  <thead><tr><th>#</th><th>Sanskrit (English)</th><th>Element</th><th>Ruler</th></tr></thead>
                  <tbody>${rashiRows}</tbody>
                </table>
              </div>
            </div>
          `
        };
      }

      case 'yuti-drishti': {
        const yutiCards = k.conjunctions.length
          ? k.conjunctions.map((y) => {
              const pd = y.primary && y.primary.pairData;
              const summaryText = pd
                ? `<strong>${esc(pd.name)}:</strong> ${esc(pd.chemistry || pd.mastery || '')}`
                : 'Blended planetary focus in this house.';
              return `
              <div class="step-box" style="margin-bottom:8px;">
                <strong>House ${y.house} (${esc(k.houses[y.house - 1].rashi.id)}): ${y.planetIds.join(' + ')}</strong>
                <span class="badge badge-gold font-mono" style="margin-left:6px;">Orb ${y.primary.orb.toFixed(1)}°</span>
                <div style="font-size:0.82rem; margin-top:4px; line-height:1.5;">${summaryText}</div>
              </div>
            `;
            }).join('')
          : '<div class="muted" style="font-size:0.84rem;">Your chart has zero multi-planet conjunctions—every planet expresses its themes cleanly in its own house.</div>';

        const aspectRows = Lore.PLANET_ORDER.map((pid) => {
          const ep = k.planets[pid];
          return `
            <tr>
              <td><strong>${esc(pid)}</strong></td>
              <td>H${ep.d1House} (${esc(ep.rashi.id)})</td>
              <td class="font-mono">${ep.aspectedHouses.map((h) => `H${h}`).join(', ')}</td>
              <td style="font-size:0.78rem;">${esc(ep.dignity || 'Neutral')}</td>
            </tr>
          `;
        }).join('');

        return {
          kicker: 'Planetary Chemistry & Aspects · Yuti & Drishti',
          title: 'Understanding Yuti (Conjunctions) & Drishti (Planetary Gazes)',
          inYourChart: `${k.conjunctions.length ? `Your chart has <strong>${k.conjunctions.length} active Yuti</strong> (${k.conjunctions.map((y) => `H${y.house}: ${y.planetIds.join(' + ')}`).join('; ')}).` : 'Your chart has no crowded multi-planet Yutis.'} Meanwhile, protective <strong>Jupiter</strong> in House ${k.planets.Jupiter.d1House} casts supportive 5th/7th/9th Drishti onto Houses <strong>${k.planets.Jupiter.aspectedHouses.join(', ')}</strong>, while disciplining <strong>Saturn</strong> in House ${k.planets.Saturn.d1House} aspects Houses <strong>${k.planets.Saturn.aspectedHouses.join(', ')}</strong>.`,
          html: `
            <div class="grid-2 guide-section-block">
              <div class="step-box">
                <div class="step-box-label">1. What Is Yuti (Conjunction) &amp; Degree Orb?</div>
                <p>When 2 or more planets occupy the same house, they act like roommates sharing one desk—their agendas blend into a single life theme. How strongly they merge depends on their <strong>Degree Separation (Orb)</strong>:</p>
                <ul class="guide-list">
                  <li><strong>0°–8° (Tight Orb):</strong> Intense fusion; both planets color every decision in that house.</li>
                  <li><strong>8°–16° (Moderate Orb):</strong> Clear teamwork or push-pull, yet each keeps room to breathe.</li>
                  <li><strong>16°+ (Wide Orb):</strong> Co-residents in the same domain operating mostly on separate tracks.</li>
                  <li><strong>&lt; 1° (Graha Yuddha / Planetary War):</strong> Among the 5 star-planets (Mars–Saturn), the higher-degree or brighter planet dominates.</li>
                </ul>
              </div>
              <div class="step-box">
                <div class="step-box-label">2. What Is Drishti (Planetary Aspect / Gaze)?</div>
                <p>Every planet looks directly across the wheel at the <strong>7th house from itself</strong>. Three planets + Rahu/Ketu also cast special extra gazes:</p>
                <ul class="guide-list">
                  <li><strong>Jupiter (Guru) — 5th, 7th, 9th:</strong> Like a mentor offering wisdom, ethics, protection, and growth to those houses.</li>
                  <li><strong>Saturn (Shani) — 3rd, 7th, 10th:</strong> Brings realism, extra effort, patience, and durable long-term structure.</li>
                  <li><strong>Mars (Mangala) — 4th, 7th, 8th:</strong> Injects drive, heat, courage, urgency, or sharp protectiveness.</li>
                  <li><strong>Rahu &amp; Ketu — 5th, 7th, 9th:</strong> Focus unusual curiosity, ambition, or deep karmic lessons onto target houses.</li>
                </ul>
              </div>
            </div>

            <div class="step-box guide-section-block">
              <div class="step-box-label">3. How to Read the 4 Aspect Arrow Colors on Our Chart</div>
              <div class="grid-2" style="margin-top:6px;">
                <div>• <strong style="color:#10B981;">Emerald Green (Supportive):</strong> Jupiter, Venus, Waxing Moon, and un-afflicted Mercury — blesses &amp; expands growth.</div>
                <div>• <strong style="color:#7C3AED;">Royal Violet (Karmic Structure):</strong> Saturn — tests commitment first, then locks in lasting stability.</div>
                <div>• <strong style="color:#DC2626;">Crimson Coral (High-Energy / Friction):</strong> Mars &amp; Sun — adds urgency, heat, or competitive push.</div>
                <div>• <strong style="color:#0891B2;">Teal Cyan Dashed (Unconventional):</strong> Rahu &amp; Ketu — sparks curiosity, breakthroughs, or spiritual detachment.</div>
              </div>
              <div class="guide-callout">
                <strong>Important Nuance:</strong> Classical texts often name intense combinations dramatically (like <em>Shrapit</em> for Saturn+Rahu or <em>Vish Yoga</em> for Saturn+Moon). Always check <strong>sign dignity, Upachaya houses (3/6/10/11), and Jupiter's aspect</strong>—they frequently turn raw friction into extraordinary grit and achievement!
              </div>
            </div>

            <div class="step-box guide-section-block">
              <div class="step-box-label">4. Active Conjunctions (Yutis) in Your Chart</div>
              <div style="margin-top:6px;">${yutiCards}</div>
            </div>

            <div class="step-box">
              <div class="step-box-label">5. Complete Aspect Map of All 9 Planets in Your Chart</div>
              <div class="data-table-wrap" style="margin-top:8px;">
                <table class="data-table">
                  <thead><tr><th>Planet</th><th>Sits In</th><th>Casts Drishti On</th><th>Dignity Status</th></tr></thead>
                  <tbody>${aspectRows}</tbody>
                </table>
              </div>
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
        const activeMdPlanet = chain[0] ? chain[0].planet : md.planet;
        const dashaRows = DASHA_ERA_GUIDE.map((d) => `
          <tr ${d.planet === activeMdPlanet ? 'style="background:var(--saffron-soft);"' : ''}>
            <td><strong>${esc(d.planet)}</strong>${d.planet === activeMdPlanet ? ' <span class="badge badge-saffron">ACTIVE</span>' : ''}</td>
            <td class="font-mono">${d.years} yrs</td>
            <td style="font-size:0.8rem;">${esc(d.theme)}</td>
          </tr>
        `).join('');

        return {
          kicker: 'Vedic Timing System · 120-Year Vimshottari Dasha',
          title: 'How Dasha (Life Chapters) Time Your Destiny',
          inYourChart: `Because your natal Moon sits in <strong>${esc(k.planets.Moon.nakshatra.id)}</strong> with <strong>${k.dashaRoot.fracRemainingPct}%</strong> balance at birth, your life clock started in <strong>${esc(md.planet)} Mahadasha</strong>. Right now your active sequence is <strong>${chain.slice(0, 3).map((c) => c.planet).join(' → ')}</strong>, activating Houses <strong>${k.planets[chain[0].planet].d1House} &amp; ${k.planets[(chain[1] || chain[0]).planet].d1House}</strong>.`,
          html: `
            <div class="step-box guide-section-block">
              <div class="step-box-label">1. Why Timing Matters More Than Static Chart Predictions</div>
              <p>Think of your Janma Kundali as a <strong>seed bank of possibilities</strong>, and <strong>Vimshottari Dasha</strong> as the <strong>seasonal calendar</strong> deciding which seeds sprout right now. Two people born with similar placements can have completely different life stories simply because they experience those planetary eras in a different order or at different ages.</p>
            </div>

            <div class="grid-2 guide-section-block">
              <div class="step-box">
                <div class="step-box-label">2. The 5 Nested Zoom Levels</div>
                <ul class="guide-list">
                  <li><strong>Mahadasha (6–20 years):</strong> The macro life era—sets the big stage (career building, family focus, spiritual turning point).</li>
                  <li><strong>Antardasha (Months–3 years):</strong> The sub-chapter director blending its own houses with the Mahadasha lord.</li>
                  <li><strong>Pratyantardasha (Weeks–Months):</strong> Pinpoints when promotions, relocations, or key milestones actually manifest.</li>
                  <li><strong>Sookshma &amp; Prana (Days &amp; Hours):</strong> Fine-grained daily momentum windows used for precise Muhurta timing.</li>
                </ul>
              </div>
              <div class="step-box">
                <div class="step-box-label">3. How to Judge Whether a Dasha Will Feel Smooth or Testing</div>
                <ul class="guide-list">
                  <li><strong>Which houses does the planet rule</strong> for your Rising Sign (Lagna)? Ruling 1, 5, 9, or 10 tends to elevate life cleanly.</li>
                  <li><strong>Where does the planet sit</strong> &amp; in what dignity (Own, Exalted, Friendly, or Debilitated)?</li>
                  <li><strong>Dasha Sandhi (Transitions):</strong> The last 6–12 months of a long Mahadasha and first few months of the next often bring big life pivots as the baton passes!</li>
                </ul>
              </div>
            </div>

            <div class="step-box guide-section-block">
              <div class="step-box-label">4. Complete 9-Planet Vimshottari Cycle (Always Fixed Order · 120 Years Total)</div>
              <div class="data-table-wrap" style="margin-top:8px;">
                <table class="data-table">
                  <thead><tr><th>Mahadasha Lord</th><th>Duration</th><th>Core Life Era Focus</th></tr></thead>
                  <tbody>${dashaRows}</tbody>
                </table>
              </div>
            </div>

            <div class="step-box" style="border-left:3.5px solid var(--saffron);">
              <div class="step-box-label">5. How Vimshottari Differs From Yogini Dasha (36-Year Cycle)</div>
              <p style="margin:4px 0 8px;">Jyotish uses <strong>Vimshottari (120 years)</strong> for the big macro life chapters and <strong>Yogini (36 years)</strong> as a faster secondary clock—especially popular in Nepal and Northern India to confirm medium-term turning points.</p>
              <button type="button" class="btn-secondary btn-compact" data-guide-topic="yogini" data-in-drawer="0">🪷 Open Full Yogini Dasha Guide →</button>
            </div>
          `
        };
      }

      case 'yogini': {
        const nowJD = global.JyotishEphemeris.toJulianDayUTC(
          new Date().getUTCFullYear(), new Date().getUTCMonth() + 1, new Date().getUTCDate(),
          new Date().getUTCHours(), new Date().getUTCMinutes(), new Date().getUTCSeconds(), 0
        );
        const yRoot = k.yoginiRoot || Engine.buildYoginiDashaRoot(k.planets.Moon.siderealLon, k.jd, k.birthInput.tz);
        const yChain = Engine.findActiveYoginiChain(yRoot, nowJD);
        const activeY = yChain[0] || yRoot.periods[0];
        const yArch = Engine.YOGINI_ARCHETYPES || {};
        const yOrder = [
          { name: 'Mangala', years: 1, planet: 'Moon' },
          { name: 'Pingala', years: 2, planet: 'Sun' },
          { name: 'Dhanya', years: 3, planet: 'Jupiter' },
          { name: 'Bhramari', years: 4, planet: 'Mars' },
          { name: 'Bhadrika', years: 5, planet: 'Mercury' },
          { name: 'Ulka', years: 6, planet: 'Saturn' },
          { name: 'Siddha', years: 7, planet: 'Venus' },
          { name: 'Sankata', years: 8, planet: 'Rahu' }
        ];
        const yRows = yOrder.map((yo) => {
          const info = yArch[yo.name] || {};
          const isCur = activeY && activeY.yogini === yo.name;
          return `
            <tr ${isCur ? 'style="background:var(--saffron-soft);"' : ''}>
              <td><strong>${esc(yo.name)}</strong>${isCur ? ' <span class="badge badge-saffron">ACTIVE</span>' : ''}</td>
              <td>${esc(yo.planet)}</td>
              <td class="font-mono">${yo.years} yr${yo.years > 1 ? 's' : ''}</td>
              <td style="font-size:0.79rem;"><strong>${esc(info.vibe || '')}</strong><div class="muted">${esc(info.focus || '')}</div></td>
            </tr>
          `;
        }).join('');

        return {
          kicker: 'Nepali & Classical Timing · 36-Year Yogini Dasha',
          title: 'Yogini Dasha Explained: All 8 Cycles, Calculation & Practical Meaning',
          inYourChart: `From your birth Moon in <strong>${esc(k.planets.Moon.nakshatra.id)}</strong> (Star #${k.planets.Moon.nakshatraIndex + 1}), your active Yogini sequence right now is <strong>${esc(yChain.map((c) => `${c.yogini} (${c.planet})`).join(' → '))}</strong>, running through <strong>${esc((yChain[1] || activeY).endLabel)}</strong>.`,
          html: `
            <div class="grid-2 guide-section-block">
              <div class="step-box">
                <div class="step-box-label">1. What Is Yogini Dasha?</div>
                <p><strong>Yogini Dasha</strong> is a crisp <strong>36-year timing wheel</strong> attributed to Lord Shiva’s Shaiva-Agama tradition and widely relied upon by Jyotishis in Nepal, Kashi, and Northern India. Because the full cycle completes in 36 years (instead of 120), almost everyone experiences every Yogini twice or three times in one lifetime—making shifts very easy to feel and verify.</p>
              </div>
              <div class="step-box">
                <div class="step-box-label">2. How Your Starting Yogini Is Computed</div>
                <p>Take your birth <strong>Nakshatra number (1–27)</strong>, add <strong>3</strong>, and divide by <strong>8</strong> (using the remainder 1 = Mangala through 8/0 = Sankata). Your starting balance uses the exact remaining degree percentage of your birth Nakshatra—matching astronomical precision without guesswork.</p>
              </div>
            </div>

            <div class="step-box">
              <div class="step-box-label">3. Complete 8-Yogini Cycle Table (36 Years Total)</div>
              <div class="data-table-wrap" style="margin-top:8px;">
                <table class="data-table">
                  <thead><tr><th>Yogini</th><th>Planet Ruler</th><th>Length</th><th>Meaning &amp; Practical Focus</th></tr></thead>
                  <tbody>${yRows}</tbody>
                </table>
              </div>
            </div>
          `
        };
      }

      case 'panchang': {
        const transitMoonSign = pan.positions.planets.Moon.rashiIndex;
        const natalMoonSign = k.planets.Moon.rashiIndex;
        const transitHouseFromMoon = ((transitMoonSign - natalMoonSign + 12) % 12) + 1;
        return {
          kicker: 'Daily Vedic Almanac · Panchang, Muhurta & Gochar',
          title: 'How Panchang, Muhurta Windows & Daily Horoscopes Work',
          inYourChart: `Today is <strong>${esc(pan.vara.name)}</strong> (${esc(pan.tithi.paksha)} ${esc(pan.tithi.name)}) with the sky Moon in <strong>${esc(Lore.NAKSHATRAS[pan.nakshatraIndex].id)}</strong> (${esc(Lore.RASHIS[transitMoonSign].id)}). That places today's Moon in the <strong>${transitHouseFromMoon}th house from your natal Moon</strong> (${esc(k.planets.Moon.rashi.id)}), making <strong>${esc(pan.abhijitWindow)}</strong> your cleanest midday action window.`,
          html: `
            <div class="grid-2 guide-section-block">
              <div class="step-box">
                <div class="step-box-label">1. What "Pancha-Anga" (5 Limbs) Means</div>
                <ul class="guide-list">
                  <li><strong>Vara (Weekday):</strong> Ruled by the planet of the day (e.g., Sunday = Sun, Thursday = Jupiter)—sets the day's overall vibe.</li>
                  <li><strong>Tithi (Lunar Day 1–30):</strong> Angular distance between Sun &amp; Moon (12° each). <em>Shukla Paksha</em> (waxing) supports building &amp; growth; <em>Krishna Paksha</em> (waning) supports finishing, editing, and inner clarity.</li>
                  <li><strong>Janma Nakshatra (Lunar Mansion):</strong> Which of the 27 Nakshatras the Moon moves through today (changes roughly every 24 hours).</li>
                  <li><strong>Yoga (27 Sun–Moon Combinations):</strong> Measures background harmony vs friction of combined Sun+Moon longitudes.</li>
                  <li><strong>Karana (Half-Tithi):</strong> Fine-grained action energy (7 movable + 4 fixed Karanas) favoring launch vs routine tasks.</li>
                </ul>
              </div>
              <div class="step-box">
                <div class="step-box-label">2. Auspicious &amp; Caution Windows Today</div>
                <ul class="guide-list">
                  <li><strong>Brahma Muhurta (${esc(pan.brahmaWindow)}):</strong> ~96 to 48 min before sunrise—ideal for quiet planning, prayer, meditation, and study.</li>
                  <li><strong>Abhijit Muhurat (${esc(pan.abhijitWindow)}):</strong> ~48 minutes centered on solar noon—universally constructive for starting meaningful work.</li>
                  <li><strong>Rahu Kaal (${esc(pan.rahuKaalWindow)}):</strong> ~90 minutes ruled by Rahu's restless energy—great for routine errands, research, or cleaning up old work; avoid rushing big new agreements.</li>
                  <li><strong>Yamaganda &amp; Gulika (${esc(pan.yamagandaWindow)} / ${esc(pan.gulikaWindow)}):</strong> Traditional caution intervals mainly observed for major ceremonial launches.</li>
                </ul>
              </div>
            </div>

            <div class="step-box">
              <div class="step-box-label">3. How Daily Horoscopes Work (Chandra Gochar)</div>
              <p>Vedic daily horoscopes are anchored to your <strong>Moon Sign (Chandra Rashi)</strong>, not your Western Sun sign, because the Moon moves quickly through all 12 signs every ~27.3 days (spending ~2.25 days per sign). Whenever the transit Moon crosses Houses 1, 3, 6, 7, 10, or 11 from your birth Moon, emotional flow and practical luck feel naturally smoother; when crossing 4, 8, or 12, taking extra rest and double-checking details pays off.</p>
            </div>
          `
        };
      }

      case 'birth-numerology': {
        const bn = num.birthNum;
        const rows = Object.keys(NumLK.NUM_PLANET_MAP).map((d) => {
          const item = NumLK.NUM_PLANET_MAP[d];
          const isActive = Number(d) === bn.mulank || Number(d) === bn.bhagyank;
          return `
            <tr ${isActive ? 'style="background:var(--saffron-soft);"' : ''}>
              <td class="font-mono"><strong>${d}</strong>${Number(d) === bn.mulank ? ' <span class="badge badge-saffron">M</span>' : ''}${Number(d) === bn.bhagyank ? ' <span class="badge badge-gold">B</span>' : ''}</td>
              <td><strong>${esc(item.planet)}</strong><div class="muted" style="font-size:0.74rem;">${esc(item.sanskrit)}</div></td>
              <td style="font-size:0.79rem;"><strong>Traits:</strong> ${esc(item.traits)}<div class="muted" style="margin-top:2px;">${esc(item.careerWealth)}</div></td>
              <td style="font-size:0.76rem;">Friends: ${item.friends.join(', ')}<br/>Days: ${esc(item.luckyGuidance.days)}</td>
            </tr>
          `;
        }).join('');
        const activeCalLabel = (bn.activeCal || 'ad').toUpperCase();
        const calComp = bn.calCompareNote ? `<div style="margin-top:6px;">${esc(bn.calCompareNote)}</div>` : '';
        return {
          kicker: `Vedic & Applied Numerology · ${activeCalLabel} 1–9 System`,
          title: 'Birth Numerology: Complete Guide to Mulank, Bhagyank & Personal Year',
          inYourChart: `Using your <strong>${activeCalLabel} (${esc(bn.activeDateLabel)})</strong> date, your <strong>Mulank (Driver)</strong> is <strong>${bn.mulank} (${esc(bn.mulankInfo.planet)})</strong>, your <strong>Bhagyank (Life Path)</strong> is <strong>${bn.bhagyank} (${esc(bn.bhagyankInfo.planet)})</strong>, and their relationship is <strong>${esc(bn.mulankBhagyankRelation)}</strong>. Your <strong>Personal Year ${bn.personalYear}</strong> highlights: ${esc(bn.pyInfo.yearFocus)}${calComp}`,
          html: `
            <div class="grid-3 guide-section-block">
              <div class="step-box">
                <div class="step-box-label">1. Mulank (Driver / Psychic Number)</div>
                <p>Calculated solely from your <strong>birth day (1–31 → reduced to 1–9)</strong>. Think of it as your <em>everyday operating system</em>—how you make choices, express yourself socially, and handle daily stress. Especially noticeable from youth through your early 30s.</p>
              </div>
              <div class="step-box">
                <div class="step-box-label">2. Bhagyank (Life Path / Conductor)</div>
                <p>Calculated by summing <strong>every digit of your full birth date (YYYY-MM-DD)</strong>. Think of it as your <em>long-term destiny highway</em>—the career arenas, mentors, and turning points life puts in front of you across decades.</p>
              </div>
              <div class="step-box">
                <div class="step-box-label">3. Personal Year, Month &amp; Master Numbers</div>
                <p><strong>Personal Year (1–9)</strong> adds your birth day + birth month + current year to reveal this year's seasonal focus (e.g., Year 1 = fresh starts; Year 9 = completion). Double digits <strong>11, 22, 33</strong> act as high-voltage Master overlays on roots 2, 4, and 6.</p>
              </div>
            </div>

            <div class="step-box guide-section-block">
              <div class="step-box-label">4. Why A.D. (Gregorian) and B.S. (Bikram Sambat) Give Different Numbers</div>
              <p>In Nepal and North India, many people celebrate birthdays by <strong>Bikram Sambat (B.S.)</strong> while passports and resumes use <strong>A.D.</strong> Because B.S. tracks solar Sankrantis (~56.7 years ahead of A.D.), your day number and full sum often shift! Neither is "wrong"—many practitioners read <strong>A.D.</strong> for career, global work, and official paperwork, and <strong>B.S.</strong> for family culture and traditional milestones.</p>
            </div>

            <div class="step-box">
              <div class="step-box-label">5. Complete 1–9 Numerology Encyclopedia (Mulank &amp; Bhagyank Reference)</div>
              <div class="data-table-wrap" style="margin-top:8px;">
                <table class="data-table">
                  <thead><tr><th>#</th><th>Graha</th><th>Personality &amp; Career Profile</th><th>Harmony &amp; Days</th></tr></thead>
                  <tbody>${rows}</tbody>
                </table>
              </div>
            </div>
          `
        };
      }

      case 'loshu': {
        const ls = num.loShu;
        const allDigitsHtml = ls.cells.map((c) => `
          <div class="step-box">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
              <strong>Box ${c.digit} · ${esc(c.meaning.name)}</strong>
              <span class="badge ${c.status === 'missing' ? 'badge-caution' : (c.fromExtraOnly ? 'badge-benefic' : (c.status === 'repeating' ? 'badge-saffron' : 'badge-benefic'))}">
                ${c.count === 0 ? 'Missing (0×)' : `${c.count}× Present${c.extraCount ? ` (+${c.extraCount})` : ''}`}
              </span>
            </div>
            <div class="muted" style="font-size:0.75rem; margin-top:2px;">${esc(c.meaning.element)}</div>
            <div style="font-size:0.8rem; margin-top:5px; line-height:1.52;">${esc(c.detailText)}</div>
          </div>
        `).join('');

        return {
          kicker: `Lo Shu Magic Square (${(ls.calMode || 'ad').toUpperCase()}) · Full 1–9 & 8-Plane Guide`,
          title: 'Lo Shu Grid: Every Position (1–9), Plane & Practical Balance Explained',
          inYourChart: `In your <strong>${(ls.calMode || 'ad').toUpperCase()}</strong> grid (${ls.includeDrivers ? 'Birth Date + Mulank & Bhagyank' : `Digits ${esc(ls.rawDigitsSource)}`}), your <strong>Repeating numbers</strong> are <strong>${ls.repeating.length ? ls.repeating.map((r) => `${r.digit} (${r.count}×)`).join(', ') : 'None'}</strong> and your <strong>Missing numbers</strong> are <strong>${ls.missing.length ? ls.missingDigitsList.join(', ') : 'None (Full 1–9 Grid)'}</strong>. Remember: missing numbers are NOT bad luck—they simply mark skills you develop intentionally through habits.`,
          html: `
            <div class="grid-2 guide-section-block">
              <div class="step-box">
                <div class="step-box-label">1. Why the Fixed 4-9-2 / 3-5-7 / 8-1-6 Layout?</div>
                <p>Dating back to ancient Chinese Feng Shui &amp; applied numerology, the 3×3 Lo Shu square has a unique mathematical property: <strong>every horizontal row, vertical column, and diagonal adds up to 15</strong>.</p>
                <ul class="guide-list">
                  <li><strong>Top Row (4–9–2) · Mental Plane:</strong> Discipline, vision/ambition, and intuition.</li>
                  <li><strong>Middle Row (3–5–7) · Emotional/Soul Plane:</strong> Creativity, inner balance, and deep wisdom.</li>
                  <li><strong>Bottom Row (8–1–6) · Practical Plane:</strong> Endurance/wealth, communication, and social harmony.</li>
                </ul>
              </div>
              <div class="step-box">
                <div class="step-box-label">2. How Count Strength Works (0× vs 1× vs 2×/3×+)</div>
                <ul class="guide-list">
                  <li><strong>1× (Balanced):</strong> Healthy, natural flow—you use that trait when needed without overdoing it.</li>
                  <li><strong>2× or 3×+ (Repeating / Amplified):</strong> A major superpower! At 3× or 4×, that trait runs fast—conscious grounding turns excess energy into mastery.</li>
                  <li><strong>0× (Missing):</strong> Doesn't block success; it simply isn't on autopilot, so small daily habits (or supportive partner/team digits) fill the gap wonderfully.</li>
                </ul>
              </div>
            </div>

            <div class="step-box-label">3. All 9 Lo Shu Positions (Live Detailed Status in Your Grid)</div>
            <div class="grid-2 guide-section-block" style="margin-top:6px;">${allDigitsHtml}</div>

            <div class="step-box">
              <div class="step-box-label">4. All 6 Horizontal/Vertical Planes &amp; 2 Prosperity/Stability Diagonals</div>
              <div class="grid-2" style="margin-top:8px;">
                ${ls.planes.map((pl) => `
                  <div class="step-box" style="padding:10px;">
                    <strong>${esc(pl.name)} (${pl.digits.join('–')})</strong>
                    <span class="badge ${pl.presentCount === 3 ? 'badge-benefic' : (pl.presentCount >= 2 ? 'badge-gold' : 'badge-caution')}" style="margin-left:6px;">${esc(pl.status)}</span>
                    <div style="font-size:0.79rem; margin-top:4px; line-height:1.48;">${esc(pl.desc)}</div>
                  </div>
                `).join('')}
              </div>
            </div>
          `
        };
      }

      case 'name-numerology': {
        const p = num.nameNum.primary;
        const chalRows = CHALDEAN_REF_MAP.map((c) => `
          <tr>
            <td class="font-mono"><strong>${c.num}</strong></td>
            <td class="font-mono"><strong>${esc(c.letters)}</strong></td>
            <td style="font-size:0.8rem;">${esc(c.tone)}</td>
          </tr>
        `).join('');
        return {
          kicker: 'Applied Sound Vibration · Chaldean & Pythagorean',
          title: 'Name Numerology: Chaldean vs. Pythagorean & Choosing Growth Spellings',
          inYourChart: p
            ? `For <strong>"${esc(p.rawName)}"</strong>, your <strong>Chaldean Compound is ${p.chaldean.compound} → Root ${p.chaldean.root} (${esc(p.chaldean.planet)})</strong> and your <strong>Pythagorean Expression is ${p.pythagorean.expression}</strong> (Soul Urge ${p.pythagorean.soulUrge}, Personality ${p.pythagorean.personality}). Against your ${(num.birthNum.activeCal || 'ad').toUpperCase()} Mulank (${num.birthNum.mulank}) and Bhagyank (${num.birthNum.bhagyank}), the overall alignment is <strong>${esc(p.overallMatch)}</strong>.`
            : 'Enter a name in the Name Numerology section to see its personal alignment.',
          html: `
            <div class="grid-2 guide-section-block">
              <div class="step-box">
                <div class="step-box-label">1. Chaldean System (1–8) — Sound &amp; Public Magnetism</div>
                <p>Born in ancient Babylon, Chaldean numerology assigns values <strong>1 through 8</strong> based on sound/frequency rather than A–Z order (<strong>9 is left sacred</strong> and unassigned to letters).</p>
                <ul class="guide-list">
                  <li><strong>Two-Digit Compound Number:</strong> Every compound (e.g., 14, 15, 19, 24, 32, 41) carries its own historical reputation for wealth, charisma, or hurdles.</li>
                  <li><strong>Single-Digit Root (1–8):</strong> Shows the ruling planet your name broadcasts into the world—especially important for brand names, stage names, and email signatures.</li>
                </ul>
              </div>
              <div class="step-box">
                <div class="step-box-label">2. Pythagorean System (1–9) — The 3 Inner Lenses</div>
                <p>Uses the A=1 to I=9 cycle (wrapping 1–9 through Z) and splits your name into three distinct layers:</p>
                <ul class="guide-list">
                  <li><strong>Expression / Destiny (All Letters):</strong> Your natural talent, communication style, and career toolkit.</li>
                  <li><strong>Soul Urge (Vowels A, E, I, O, U):</strong> Your private emotional longing and what truly motivates you.</li>
                  <li><strong>Personality (Consonants):</strong> The first impression people feel within 30 seconds of meeting you.</li>
                </ul>
              </div>
            </div>

            <div class="step-box guide-section-block">
              <div class="step-box-label">3. Practical Guide to Spelling Tweaks (Without Changing Legal IDs)</div>
              <p>You do NOT need stressful court paperwork to benefit from a harmonious spelling! In modern numerology, people start by testing subtle adjustments (such as an added vowel, initial, or brand spelling) on social profiles, email signatures, business cards, and creative pen names while keeping government IDs unchanged. Look for a <strong>favorable Chaldean compound</strong> whose single-digit root is a friend of your <strong>Mulank &amp; Bhagyank</strong>.</p>
            </div>

            <div class="step-box">
              <div class="step-box-label">4. Complete Chaldean Letter-Value Reference Chart (1–8)</div>
              <div class="data-table-wrap" style="margin-top:8px;">
                <table class="data-table">
                  <thead><tr><th>Value</th><th>Letters</th><th>Planetary Vibration</th></tr></thead>
                  <tbody>${chalRows}</tbody>
                </table>
              </div>
            </div>
          `
        };
      }

      case 'lalkitab': {
        const pakkaRows = PAKKA_GHAR_GUIDE.map((pg) => {
          const found = lk.placements.find((x) => x.planet === pg.planet);
          return `
            <tr>
              <td><strong>${esc(pg.planet)}</strong></td>
              <td class="font-mono">${esc(pg.houses)}</td>
              <td style="font-size:0.79rem;">${esc(pg.meaning)}</td>
              <td style="font-size:0.77rem;">${found ? `H${found.house} ${found.isPakka ? '<span class="badge badge-benefic">Pakka</span>' : (found.isAwakened ? '<span class="badge badge-gold">Awake</span>' : '<span class="badge badge-neutral">Quiet</span>')}` : '—'}</td>
            </tr>
          `;
        }).join('');

        return {
          kicker: 'House-Centric Practical Remedies · Lal Kitab Tradition',
          title: 'Lal Kitab: Pakka Ghar, Sleeping Planets, Karmic Debts (Rin) & Upay',
          inYourChart: `In your chart, Lal Kitab detects <strong>${lk.activeDebts.length} active Rin indicator(s)</strong>${lk.activeDebts.length ? `: <strong>${esc(lk.activeDebtNames.join(', '))}</strong>` : ' (all 5 indicators clear)'}. Your Pakka-Ghar (anchored) planets are: <strong>${lk.placements.filter((x) => x.isPakka).map((x) => `${x.planet} (H${x.house})`).join(', ') || 'distributed across supportive houses'}</strong>.`,
          html: `
            <div class="grid-2 guide-section-block">
              <div class="step-box">
                <div class="step-box-label">1. How Lal Kitab Differs From Parashari Kundali</div>
                <p>Parashari astrology shifts signs around the 12 houses based on birth time. <strong>Lal Kitab</strong> places a fixed natural template underneath (House 1 = Aries through House 12 = Pisces) and evaluates planets primarily by the <strong>house number they occupy</strong>, who sits across from them (7th opposition), and whether they occupy their <em>Pakka Ghar</em> (permanent home).</p>
              </div>
              <div class="step-box">
                <div class="step-box-label">2. Pakka Ghar &amp; "Sleeping" (Soya Hua) Planets</div>
                <ul class="guide-list">
                  <li><strong>Pakka Ghar (Permanent Home):</strong> A planet sitting in its permanent home feels settled and protective, even under pressure.</li>
                  <li><strong>Sleeping / Quiet Planet:</strong> A solo planet without house-mates or direct 7th-house stimulation sits peacefully idle until "awakened" through ethical habits, transit cycles, or simple Upay.</li>
                </ul>
              </div>
            </div>

            <div class="step-box guide-section-block">
              <div class="step-box-label">3. Understanding Karmic Debts (Rin) Without Fear</div>
              <p>In Lal Kitab, <strong>Rin (Debts)</strong> are NOT punishments—they are reminders of relational reciprocity and ancestral harmony:</p>
              <ul class="guide-list">
                <li><strong>Pitri Rin (Ancestors / Elders):</strong> Honoring parents, mentors, honesty, and temple/community service.</li>
                <li><strong>Matri Rin (Mother / Home):</strong> Caring kindly for mother figures, keeping home water/kitchen pure, and emotional gentleness.</li>
                <li><strong>Stri Rin (Spouse / Partnership):</strong> Mutual respect, fairness, and keeping agreements in close bonds.</li>
                <li><strong>Kanya / Bua Rin (Sisters / Daughters):</strong> Kindness and practical support toward sisters, aunts, and young learners.</li>
                <li><strong>Swa-Karma Rin (Self-Discipline):</strong> Steadiness in promises, humility, and clean daily routines.</li>
              </ul>
              <div class="guide-callout">
                <strong>Golden Rules of Lal Kitab Upay:</strong> Simple daytime remedies (e.g., feeding birds, offering clean water, respectful speech, donating stationery or warm food) are meant to cultivate mindfulness and generosity over 40–43 consistent days—never fear or expensive rituals.
              </div>
            </div>

            <div class="step-box">
              <div class="step-box-label">4. All 9 Planets' Pakka Ghar Reference &amp; Your Status</div>
              <div class="data-table-wrap" style="margin-top:8px;">
                <table class="data-table">
                  <thead><tr><th>Planet</th><th>Pakka Ghar</th><th>What It Stabilizes</th><th>In Your Chart</th></tr></thead>
                  <tbody>${pakkaRows}</tbody>
                </table>
              </div>
            </div>
          `
        };
      }

      case 'dream': {
        const dreamSummary = dream
          ? `Your latest analyzed dream highlighted <strong>${esc(dream.rulingGrahas.join(', '))}</strong> (${esc(dream.praharTiming)}). ${esc(dream.chartContextNote)}`
          : `In your active Kundali, your Moon sits in <strong>${esc(k.planets.Moon.rashi.id)} (${esc(k.planets.Moon.nakshatra.id)}, House ${k.planets.Moon.d1House})</strong>—showing how your subconscious processes intuition through ${esc(k.planets.Moon.rashi.element)} and ${esc(k.houses[k.planets.Moon.d1House - 1].plainDomain)}.`;
        return {
          kicker: 'Vedic Dream Science · Swapna Shastra Encyclopedia',
          title: 'How Swapna Shastra Reads Dreams, Prahars & Reverse Symbolism',
          inYourChart: dreamSummary,
          html: `
            <div class="grid-2 guide-section-block">
              <div class="step-box">
                <div class="step-box-label">1. The 4 Night Prahars (Why Dream Timing Matters)</div>
                <ul class="guide-list">
                  <li><strong>First Prahar (6 PM–9 PM):</strong> Mostly waking-day echoes, digestion, or fresh worries; slow/long-horizon signal (~1 year).</li>
                  <li><strong>Second Prahar (9 PM–12 AM):</strong> Active emotional processing around ongoing relationships and goals (~6–8 months).</li>
                  <li><strong>Third Prahar (12 AM–3 AM):</strong> Deeper subconscious pattern clearing; medium-term insight (~1–3 months).</li>
                  <li><strong>Brahma Muhurta (3 AM–Sunrise):</strong> Deepest REM intuition when sensory noise drops—traditionally given highest clarity for near-term guidance.</li>
                </ul>
              </div>
              <div class="step-box">
                <div class="step-box-label">2. Three Vedic Dream Layers + Reverse Symbolism</div>
                <p>Classical Swapna Shastra distinguishes <strong>day-residue dreams</strong> (stress/food), <strong>emotional release dreams</strong>, and <strong>symbolic/karmic dreams</strong>.</p>
                <p>Crucially, many "intense" motifs operate in <strong>reverse or metaphorical symbolism</strong>: seeing old teeth fall often points to outgrowing anxiety or shedding outdated burdens; peaceful snakes symbolize hidden wisdom, Kundalini awakening, or financial guarding (Naga Devata); flying marks mental freedom and rising perspective.</p>
              </div>
            </div>

            <div class="step-box guide-section-block">
              <div class="step-box-label">3. Quick Planetary Guide to Common Dream Symbols</div>
              <div class="grid-2" style="margin-top:6px;">
                <div>• <strong>Snake / Smoke / Stranger (Rahu):</strong> Hidden intuition, sudden transformation, or boundaries needing clarity.</div>
                <div>• <strong>River / Rain / Ocean (Moon):</strong> Emotional flow—clear calm water signals peace; choppy waves mirror passing stress.</div>
                <div>• <strong>Temple / Guru / Elephant (Jupiter):</strong> Inner wisdom, protective grace, auspicious momentum, and learning.</div>
                <div>• <strong>Fire / Sun / Exam / Being Late (Mars/Sun/Saturn):</strong> Ambition, accountability pressure, or readiness to act decisively.</div>
              </div>
            </div>

            <div class="step-box">
              <div class="step-box-label">4. Grounding Morning Routine After an Intense Dream (Swapna Shanti)</div>
              <p>If a dream leaves you anxious, classical tradition recommends simple calming hygiene rather than worry: wash face/hands with cool water upon waking, step into natural morning sunlight (Surya Darshan), take 5 slow breaths, share gratitude or a small act of kindness (feeding birds or helping someone), and note the practical emotion the dream asked you to heal.</p>
            </div>
          `
        };
      }

      case 'milan': {
        const milanText = milan
          ? `Your active Kundali Milan comparison (${esc(milan.k1.birthInput.name)} × ${esc(milan.k2.birthInput.name)}) scores <strong>${milan.totalPoints} / 36</strong> (${esc(milan.verdict)}), with Manglik assessment: <strong>${esc(milan.manglikBalance)}</strong>.`
          : 'Open the Kundali Milan tab in Pandit / Study Mode to run a live 36-point compatibility match between any two birth charts.';
        return {
          kicker: 'Partnership & Marriage Compatibility · 36-Point Ashta Koota',
          title: 'Complete Guide to Kundali Milan, Ashta Koota & Dosha Cancellations',
          inYourChart: milanText,
          html: `
            <div class="step-box guide-section-block">
              <div class="step-box-label">1. What the 8 Kootas Measure (1+2+3+4+5+6+7+8 = 36 Points)</div>
              <div class="grid-2" style="margin-top:6px;">
                <ul class="guide-list" style="margin:0;">
                  <li><strong>Varna (1 pt):</strong> Shared work ethic &amp; personal values alignment.</li>
                  <li><strong>Vashya (2 pts):</strong> Natural magnetic warmth &amp; mutual adaptability.</li>
                  <li><strong>Tara (3 pts):</strong> Shared luck cycles, health rhythm, and smooth timing.</li>
                  <li><strong>Yoni (4 pts):</strong> Instinctive chemistry, affection, and physical compatibility.</li>
                </ul>
                <ul class="guide-list" style="margin:0;">
                  <li><strong>Graha Maitri (5 pts):</strong> Mental friendship between both Moon-sign rulers (crucial for daily communication!).</li>
                  <li><strong>Gana (6 pts):</strong> Temperament match (<em>Deva</em> gentle, <em>Manushya</em> balanced, <em>Rakshasa</em> independent/intense).</li>
                  <li><strong>Bhakoot (7 pts):</strong> Emotional &amp; financial household flow across life phases.</li>
                  <li><strong>Nadi (8 pts):</strong> Vitality, energy polarity, and constitutional balance.</li>
                </ul>
              </div>
            </div>

            <div class="grid-2 guide-section-block">
              <div class="step-box">
                <div class="step-box-label">2. Score Tiers Explained Honestly</div>
                <ul class="guide-list">
                  <li><strong>28–36 pts:</strong> High natural ease across temperament, communication, and household flow.</li>
                  <li><strong>18–27 pts:</strong> Solid traditional match—most healthy couples fall in the 19–26 range!</li>
                  <li><strong>Below 18 pts:</strong> Signals distinct personalities requiring extra maturity, communication, and deeper D1/D9 chart inspection.</li>
                </ul>
              </div>
              <div class="step-box">
                <div class="step-box-label">3. Why Nadi, Bhakoot &amp; Manglik Dosha Are Often Cancelled</div>
                <p>A low raw Koota score is NEVER the final word. Classical Pandits immediately check cancellation rules before raising concern:</p>
                <ul class="guide-list">
                  <li><strong>Same Rashi / Different Nakshatra or Pada:</strong> Often cancels Nadi Dosha.</li>
                  <li><strong>Friendly Moon-Sign Lords (Graha Maitri = 5):</strong> Frequently neutralizes Bhakoot or Gana friction.</li>
                  <li><strong>Manglik (Kuja) Dosha:</strong> Often neutralized when both partners share Manglik energy, when Mars is dignified/in Own Sign, or receives benefic Jupiter's gaze!</li>
                </ul>
              </div>
            </div>
          `
        };
      }

      case 'varga': {
        const gochar = state.gocharData;
        const d9Asc = Lore.RASHIS[k.vargas.D9.ascSign];
        const d10Asc = Lore.RASHIS[k.vargas.D10.ascSign];
        const vargottamaList = Lore.PLANET_ORDER.filter((pid) => k.planets[pid].isVargottama);
        const gocharNote = gochar
          ? `Currently, transit Jupiter (H${gochar.trJupH}) and Saturn (H${gochar.trSatH}) jointly spotlight House(s) <strong>${gochar.doubleTransitHouses.length ? gochar.doubleTransitHouses.map((h) => `H${h}`).join(' & ') : 'separate growth tracks'}</strong>, and Sade Sati status is <strong>${esc(gochar.sadeSati.phase)}</strong>.`
          : 'Enable Live Gochar on the Chart or Varga page to see how today’s planets cross your natal houses.';
        return {
          kicker: 'Deep-Dive Charts & Live Sky · Shodashvarga & Gochar',
          title: 'Varga (Divisional) Charts, Vargottama Strength & Live Transits',
          inYourChart: `Your core <strong>D1 Birth Chart</strong> zooms into <strong>D9 Navamsa (${esc(d9Asc.id)} rising)</strong> for marriage &amp; inner soul maturity, and <strong>D10 Dasamsa (${esc(d10Asc.id)} rising)</strong> for career execution. ${vargottamaList.length ? `<strong>Vargottama standout(s):</strong> ${vargottamaList.join(', ')} sit in the same sign in both D1 and D9—magnifying steadiness.` : ''} ${gocharNote}`,
          html: `
            <div class="step-box guide-section-block">
              <div class="step-box-label">1. Why One Birth Chart Splits Into 8 Zoomed Views</div>
              <p>Your main <strong>D1 Kundali</strong> is like a wide-angle photograph of your entire life. Classical Jyotish zooms into each 30° sign by dividing it into smaller harmonic slices (called <strong>Vargas</strong>) so specific topics—like marriage depth, career execution, wealth style, or fixed assets—come into sharp focus.</p>
            </div>

            <div class="grid-2 guide-section-block">
              <div class="step-box">
                <div class="step-box-label">2. Core Divisional Charts (Everyday Meaning)</div>
                <ul class="guide-list">
                  <li><strong>D1 (Rashi):</strong> The root seed—overall life direction, body, and major patterns.</li>
                  <li><strong>Chandra (Moon Chart):</strong> How you emotionally experience events, plus fallback chart if exact birth time is unknown.</li>
                  <li><strong>D9 (Navamsa — 1/9th):</strong> The "fruit of the tree." Reveals true planetary strength, long-term relationship/marriage harmony, and second-half-of-life maturity.</li>
                  <li><strong>D10 (Dasamsa — 1/10th):</strong> Career authority, workplace environment, reputation, and public achievements.</li>
                </ul>
              </div>
              <div class="step-box">
                <div class="step-box-label">3. Specialized Focus Charts &amp; Vargottama</div>
                <ul class="guide-list">
                  <li><strong>D2 (Hora):</strong> Wealth style—Sun Hora rewards independent drive; Moon Hora rewards diplomacy, service &amp; steadiness.</li>
                  <li><strong>D4 (Chaturthamsa):</strong> Real estate, vehicles, roots, and long-term inner peace.</li>
                  <li><strong>D7 (Saptamsa):</strong> Creative legacy, romance joy, children &amp; mentoring.</li>
                  <li><strong>D12 (Dwadasamsa):</strong> Parents, elders, lineage patterns, and inherited strengths.</li>
                  <li><strong>Vargottama Rule:</strong> Any planet occupying the exact same sign in D1 and D9 behaves like a tree with deep roots—resilient and reliable.</li>
                </ul>
              </div>
            </div>

            <div class="step-box">
              <div class="step-box-label">4. How Live Gochar (Transits), Sade Sati &amp; Double Transit Work</div>
              <ul class="guide-list">
                <li><strong>Gochar (Transits):</strong> Today’s real-time planets moving over your birth chart. They act like weather activating the climate of your active <strong>Dasha</strong>.</li>
                <li><strong>Jupiter–Saturn Double Transit:</strong> When wise, expansive Jupiter and slow, structuring Saturn simultaneously aspect or sit in the same natal house, major real-world milestones (career shifts, marriage, home moves) frequently crystallize there.</li>
                <li><strong>Sade Sati (7.5-Year Saturn Moon Cycle):</strong> Simply a season of emotional maturity, pruning distractions, and building honest foundations—not automatic doom!</li>
              </ul>
            </div>
          `
        };
      }

      case 'yogas': {
        const { yogas, sav, jaimini } = k;
        const sortedSav = [...sav.savByHouse].sort((a, b) => b.bindus - a.bindus);
        const topHouses = sortedSav.slice(0, 3).map((c) => `H${c.house} (${c.bindus})`).join(', ');
        const ak = jaimini.atmakaraka;
        const dk = jaimini.karakas[jaimini.karakas.length - 1];
        return {
          kicker: 'Chart Powerhouses & Scorecards · Yogas, Ashtakavarga & Jaimini',
          title: 'What Are Yogas, Doshas &amp; House Strength (Sarvashtakavarga)?',
          inYourChart: `In your chart, our scanner found <strong>${yogas.length} active or cancelled planetary patterns (Yogas/Doshas)</strong>. Your strongest natural battery reservoirs (Sarvashtakavarga) are Houses <strong>${topHouses}</strong> (out of ${sav.totalBindus} total points). In Jaimini astrology, <strong>${esc(ak.planetId)}</strong> is your <strong>Soul Compass (Atmakaraka)</strong> and <strong>${esc(dk.planetId)}</strong> shows your <strong>Partner Archetype (Darakaraka)</strong>.`,
          html: `
            <div class="step-box guide-section-block" style="border-left:3.5px solid var(--saffron);">
              <div class="step-box-label">0. First Things First: What Does "Yoga" Mean in Astrology?</div>
              <p><strong>It has nothing to do with physical exercise!</strong> In Sanskrit, <em>Yoga</em> literally means <strong>"union"</strong> or <strong>"team-up."</strong> When two or more planets land in helpful positions relative to each other—like teammates passing a ball smoothly—astrologers call that pattern a <strong>Yoga</strong> (a natural talent, boost, or protection).</p>
              <p style="margin-bottom:0;">When planets land in tense angles or sit isolated, it is called a <strong>Dosha</strong> (a pressure point asking for mindfulness—<strong>never a curse</strong>, and most Doshas get softened or cancelled by supportive planets nearby!).</p>
            </div>

            <div class="grid-2 guide-section-block">
              <div class="step-box">
                <div class="step-box-label">1. Complete Dictionary of Yogas &amp; Doshas Checked Here</div>
                <ul class="guide-list">
                  <li><strong>Gajakesari Yoga (Jupiter + Moon):</strong> "Elephant-Lion" team-up. Brings calm wisdom, public goodwill, and steady mentorship when Jupiter anchors the Moon.</li>
                  <li><strong>Budhaditya Yoga (Sun + Mercury):</strong> Confidence + intellect working together for sharp writing, speaking, and problem-solving.</li>
                  <li><strong>Pancha Mahapurusha Yogas (Hamsa, Malavya, Bhadra, Ruchaka, Shasha):</strong> Rare "Signature Strength" when a planet sits strongly in one of the 4 main pillar houses (1, 4, 7, 10).</li>
                  <li><strong>Dhana Yoga:</strong> When money and luck houses connect—supporting financial building power.</li>
                  <li><strong>Vipareeta Raja Yoga (Harsha, Sarala, Vimala):</strong> "Underdog / Comeback" strength—turning obstacles or unexpected shifts into resilience.</li>
                  <li><strong>Neecha Bhanga Raja Yoga:</strong> A planet that starts out struggling gets rescued by strong support, often giving late-blooming mastery.</li>
                  <li><strong>Kemadruma (Moon Alone Check):</strong> Checks if Moon sits between empty houses (2nd/12th); usually <em>Cancelled (Bhanga)</em> by anchor planets—turning solitude into strong independence.</li>
                  <li><strong>Kuja / Mangal Dosha:</strong> Simply measures Mars passion &amp; directness in relationships; frequently mitigated by Jupiter or Mars's own sign.</li>
                  <li><strong>Kaal Sarp Yoga:</strong> All 7 planets sitting on one side of Rahu–Ketu, producing intense single-minded ambition and major growth after age 36.</li>
                </ul>
              </div>
              <div class="step-box">
                <div class="step-box-label">2. Sarvashtakavarga (SAV) — Your 12-House Battery Score</div>
                <p>Ashtakavarga converts all planetary relationships into a clean point score (<strong>Bindus</strong>, totaling 337 across 12 houses):</p>
                <ul class="guide-list">
                  <li><strong>30+ Bindus:</strong> High natural reserve—events here flow easily and handle rough transits smoothly.</li>
                  <li><strong>25–29 Bindus:</strong> Balanced, reliable everyday performance.</li>
                  <li><strong>Under 25 Bindus:</strong> Sensitive area asking for steady preparation and patience during busy seasons.</li>
                </ul>
                <div class="step-box-label" style="margin-top:12px;">3. Jaimini Chara Karakas (Degree-Based Roles)</div>
                <p style="margin-bottom:6px;">Ranks planets purely by their degree progress inside a sign (0°–30°):</p>
                <ul class="guide-list">
                  <li><strong>Atmakaraka (Highest Degree):</strong> Your core soul theme and lifelong personal growth edge.</li>
                  <li><strong>Amatyakaraka (2nd Highest):</strong> Your primary career skill and livelihood engine.</li>
                  <li><strong>Darakaraka (Lowest Degree):</strong> The personality qualities you attract and learn through in close partnerships.</li>
                </ul>
              </div>
            </div>
          `
        };
      }

      case 'varshaphal': {
        const yr = new Date().getFullYear();
        const vf = (state.timeframeOutlook && state.timeframeOutlook.year) || Engine.calculateVarshaphal(k, yr);
        const mRows = [
          '1: Personal visibility, renewal & leadership', '2: Savings, family & clear speech',
          '3: Courage, short travel & outreach', '4: Home comfort, property & inner peace',
          '5: Creativity, learning & romance joy', '6: Disciplined health, service & overcoming rivals',
          '7: Partnerships, contracts & public rapport', '8: Deep research, restructuring & quiet renewal',
          '9: Fortune, mentors, long travel & Dharma', '10: Peak career rise, recognition & responsibility',
          '11: Income gains, allies & milestone fulfillment', '12: Rest, foreign ventures, charity & clean budgeting'
        ];
        return {
          kicker: `Annual Tajika System · Varshaphal ${vf.targetYear}`,
          title: 'Varshaphal (Annual Solar Return), Muntha & Year Lord Explained',
          inYourChart: `For <strong>${vf.targetYear} (Age ${vf.age})</strong>, your Sun returns to its exact birth degree on <strong>${esc(vf.returnDateLabel)}</strong>. Your <strong>Annual Rising Sign is ${esc(vf.varshaLagna.id)} (${esc(vf.varshaLagna.english)})</strong>, your <strong>Muntha sits in House ${vf.munthaHouse} (${esc(vf.munthaRashi.id)})</strong>, and your <strong>Year Lord (Varshesh) is ${esc(vf.varshesh)}</strong>.`,
          html: `
            <div class="grid-3 guide-section-block">
              <div class="step-box">
                <div class="step-box-label">1. Solar Return Chart</div>
                <p>Unlike calendar Jan–Dec forecasts, Vedic <strong>Varshaphal (Tajika)</strong> casts a fresh birth chart for the exact minute each year when the transiting Sun hits the exact degree, minute, and second of your natal Sun—governing the next 12 months until your next birthday.</p>
              </div>
              <div class="step-box">
                <div class="step-box-label">2. What Is Muntha?</div>
                <p>Think of <strong>Muntha</strong> as the moving spotlight of the year. Starting at your birth Ascendant at age 0, it advances 1 sign every birthday (` + "`(Birth Sign + Age) mod 12`" + `), spotlighting whichever house it lands inside that year’s Varsha chart.</p>
              </div>
              <div class="step-box">
                <div class="step-box-label">3. Varshesh (Lord of the Year)</div>
                <p>Evaluated among your Birth Lagna Lord, Annual Lagna Lord, and Muntha Lord, the strongest dignitary becomes <strong>Varshesh</strong>—indicating how smoothly the year's biggest goals come together.</p>
              </div>
            </div>

            <div class="step-box">
              <div class="step-box-label">4. Quick Key: Muntha in All 12 Houses</div>
              <div class="grid-3" style="margin-top:8px;">
                ${mRows.map((row, idx) => `
                  <div class="step-box" style="padding:8px 10px; ${(idx + 1) === vf.munthaHouse ? 'border-left:3.5px solid var(--saffron); background:var(--saffron-soft);' : ''}">
                    <strong style="font-size:0.8rem;">H${row.split(':')[0]}${(idx + 1) === vf.munthaHouse ? ' (YOUR YEAR)' : ''}</strong>
                    <div class="muted" style="font-size:0.78rem; margin-top:2px;">${esc(row.split(': ')[1])}</div>
                  </div>
                `).join('')}
              </div>
            </div>
          `
        };
      }

      case 'ratna': {
        const ratna = Engine.calculateRatnaSuggestions(k);
        return {
          kicker: 'Remedial Science & Compound Relationships · Ratna & Panchadha Maitri',
          title: 'How Vedic Gemstones (Ratna), Colors, Rudraksha & Friendships Work',
          inYourChart: `For your <strong>${esc(k.lagna.rashi.id)} Rising</strong> chart, supportive gemstones are <strong>${esc(ratna.recommended.map((r) => `${r.gem} (${r.planet})`).join(', '))}</strong>, while Dusthana rulers (<strong>${esc(ratna.avoid.map((a) => `${a.planet}`).join(', ') || 'none')}</strong>) are left un-amplified. Your supportive daily hue is <strong>${esc(ratna.luckyColor)}</strong>.`,
          html: `
            <div class="grid-2 guide-section-block">
              <div class="step-box">
                <div class="step-box-label">1. Golden Rule of Gemstone (Ratna) Selection</div>
                <p>A common myth is "wear the gem of a weak or scary planet." In classical Jyotish, gemstones act like <strong>amplifiers</strong>—so strengthening a 6th, 8th, or 12th lord can unintentionally amplify friction! Instead, Ratnas safely strengthen your <strong>Lagna Lord (1st)</strong>, <strong>Fortune Lord (9th)</strong>, and <strong>Yogakaraka / 5th / 10th Trikona-Kendra pillars</strong>.</p>
              </div>
              <div class="step-box">
                <div class="step-box-label">2. What Is Panchadha Maitri (5-Fold Friendship)?</div>
                <p>Planets don't just have permanent friends and rivals (<em>Naisargika Maitri</em>)—in your personal birth chart, two planets sitting 2, 3, 4, 10, 11, or 12 houses apart become <strong>temporary allies (Tatkalika Mitra)</strong>! Combining permanent + temporary creates 5 precise tiers: <strong>Adhi Mitra</strong> (Great Friend), <strong>Mitra</strong> (Friend), <strong>Sama</strong> (Neutral), <strong>Shatru</strong> (Enemy), and <strong>Adhi Shatru</strong> (Great Enemy).</p>
              </div>
            </div>

            <div class="step-box">
              <div class="step-box-label">3. Gentle Zero-Cost Alternatives (Colors, Metals &amp; Rudraksha)</div>
              <p>You never need expensive jewelry to align with a supportive planet: wearing your <strong>Lucky Color</strong> on key days, donating warm food/items on a planet's weekday, or keeping a clean <strong>Rudraksha</strong> recommended for your Ascendant gives gentle focus with zero financial pressure.</p>
            </div>
          `
        };
      }

      default:
        return getGuideContent('kundali', state);
    }
  }

  function getTopicMeta(topicId) {
    return GUIDE_TOPICS.find((t) => t.id === topicId) || GUIDE_TOPICS[0];
  }

  function renderGuideHtml(topicId, state, insideDrawer) {
    const content = getGuideContent(topicId, state);
    const pills = GUIDE_TOPICS.map((t) => `
      <button type="button" class="pill-btn ${t.id === topicId ? 'active' : ''}" data-guide-topic="${esc(t.id)}" data-in-drawer="${insideDrawer ? '1' : '0'}">${esc(t.label)}</button>
    `).join('');

    return `
      <div class="pill-row swipe-pill-row" style="margin-bottom:14px;">${pills}</div>
      ${insideDrawer ? '' : `
        <div style="margin-bottom:12px;">
          <div class="muted font-mono" style="font-size:0.74rem; text-transform:uppercase; letter-spacing:0.05em;">${esc(content.kicker)}</div>
          <h3 class="font-vedic" style="margin:3px 0 0; font-size:1.18rem; color:var(--saffron);">${esc(content.title)}</h3>
        </div>
      `}
      <div class="personal-signifies-box">
        <div class="step-box-label">✨ In Your Chart, This Signifies...</div>
        <div>${content.inYourChart}</div>
      </div>
      ${content.html}
    `;
  }

  global.JyotishLearnGuides = {
    GUIDE_TOPICS,
    getTopicMeta,
    getGuideContent,
    renderGuideHtml
  };
})(window);
