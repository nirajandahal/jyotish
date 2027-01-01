/**
 * Jyotish Vidya Peeth — UI Rendering & Reference Drawer Engine
 * Renders:
 *  1. Daily Horoscope & Panchang (+ Tarabala in Study Mode + Study CTA)
 *  2. Janma Kundali (Simple Core Triad/Dasha/Upaya vs Study Mode Telemetry/Table/Yuti/4-Step Deduction)
 *  3. 5-Level Vimshottari Dasha Explorer (Decoupled Inspection + Drill-Down)
 *  4. 8 Shodashvarga Divisional Charts & Live Gochar Overlay
 *  5. Yogas, Doshas, Sarvashtakavarga (337 Bindus) & Jaimini Chara Karakas
 *  6. Interconnected Vedic Encyclopedia (27 Nakshatras/108 Padas, 9 Grahas, 12 Rashis, 12 Bhavas)
 *  7. Live Cosmic News Feed & FreeAstrologyAPI Connector
 *  8. Slide-Over Jyotish Reference Drawer for any clicked entity
 */
(function (global) {
  'use strict';

  const Eph = global.JyotishEphemeris;
  const Lore = global.JyotishLore;
  const Engine = global.JyotishEngine;
  const ChartSVG = global.JyotishChartSVG;

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function entityLink(type, id, label) {
    return `<span class="entity-link" data-entity-type="${esc(type)}" data-entity-id="${esc(id)}">${esc(label)}</span>`;
  }

  function studyCtaButton(label) {
    return `<button type="button" class="btn-study-cta simple-only" data-action="switch-study">${esc(label || 'Switch to Study Mode: See Why & How →')}</button>`;
  }

  function readDetailBtn(topicId, label) {
    return `<button type="button" class="btn-read-detail" data-open-guide="${esc(topicId)}">${esc(label || '📖 Read in Detail →')}</button>`;
  }

  function detailSidebarBtn(detailKey, label) {
    return `<button type="button" class="btn-read-detail" data-open-detail="${esc(detailKey)}">${esc(label || '📖 Read in Detail →')}</button>`;
  }

  const SECTION_ABOUT_META = {
    kundali: {
      label: 'Birth Chart (Kundali)',
      what: 'A 12-house geometric snapshot of the sidereal sky at your exact birth minute and city.',
      why: 'Reveals how your Rising Sign (personality lens), emotional Moon, and all 9 planets shape different areas of life.',
      how: 'Tap any diamond house (or square sign in South view) to highlight connections and read plain-English meanings.',
      related: [{ tab: 'dasha', label: '⏳ Timing (Dasha)' }, { tab: 'varga', label: '◈ Deep Charts (Varga)' }]
    },
    daily: {
      label: 'Outlook & Horoscope',
      what: 'Combines today’s daily Vedic almanac (Panchang) with 7-day Moon flow, 30-day shifts, and your annual Solar Return.',
      why: 'Helps you pick calmer timing for important calls, avoid unnecessary rushing, and align with weekly/yearly currents.',
      how: 'Pick your Moon sign on the left, then switch between Today, This Week, This Month, and This Year (Varshaphal).',
      related: [{ tab: 'dasha', label: '⏳ Life Chapters' }, { tab: 'kundali', label: '☸ Your Birth Chart' }]
    },
    dasha: {
      label: 'Life Timing (Dashas)',
      what: 'Calculates when each planet’s promise activates across 120-year Vimshottari and 36-year Yogini timelines.',
      why: 'Explains why focus shifts every few years—showing which themes step onto center stage right now.',
      how: 'Switch between Vimshottari and Yogini above, click any era bar to preview it, or drill into sub-periods.',
      related: [{ tab: 'daily', label: '🌅 Monthly / Yearly Outlook' }, { tab: 'kundali', label: '☸ Birth Chart' }]
    },
    numerology: {
      label: 'Numerology & Lo Shu Grid',
      what: 'Evaluates your Driver (Mulank), Life Path (Bhagyank), 3×3 Lo Shu magic square, and Chaldean/Pythagorean name vibration.',
      why: 'Surfaces repeatable personality patterns, yearly focus digits, and supportive name spelling adjustments in A.D. or B.S.',
      how: 'Browse Birth Numerology, Lo Shu Grid, and Name Numerology sub-tabs, or expand the date bar to test variations.',
      related: [{ tab: 'lalkitab', label: '📕 Lal Kitab Remedies' }, { tab: 'kundali', label: '☸ Birth Chart' }]
    },
    lalkitab: {
      label: 'Lal Kitab & Karmic Debts',
      what: 'A practical North Indian house-centric system evaluating Pakka Ghar seats, quiet planets, and traditional Rin indicators.',
      why: 'Offers calm, low-cost everyday habits and charitable actions (Upay) focused on balance rather than fear.',
      how: 'Review any flagged Rin indicators first, then inspect individual planet house placements and gentle daily remedies.',
      related: [{ tab: 'numerology', label: '🔢 Numbers & Lo Shu' }, { tab: 'yogas', label: '✦ Yogas & Bindus' }]
    },
    dream: {
      label: 'Dream Analysis (Swapna Shastra)',
      what: 'Decodes common dream symbols through both everyday psychology and classical Swapna Shastra & night-hour (Prahar) timing.',
      why: 'Connects vivid motifs to current emotional moods and your active Moon/Dasha planetary climate.',
      how: 'Describe a dream or tap symbol chips on the left, choose waking tone & time, then click Analyze Dream.',
      related: [{ tab: 'daily', label: '🌅 Daily Moon Mood' }, { tab: 'dasha', label: '⏳ Active Dasha' }]
    },
    milan: {
      label: 'Kundali Milan (36-Point Match)',
      what: 'Compares two birth charts across the traditional 8-fold Ashta Koota system (36 points) plus Kuja/Manglik balance.',
      why: 'Highlights natural harmony in temperament, communication, and lifestyle alongside classical cancellation checks.',
      how: 'Sync your active chart into Partner A, enter Partner B details (A.D. or B.S.), and click Compute Match.',
      related: [{ tab: 'varga', label: '◈ D9 Marriage Lens' }, { tab: 'yogas', label: '✦ Chart Yogas' }]
    },
    varga: {
      label: 'Divisional Charts (Shodashvarga)',
      what: 'Zooms beyond the main D1 chart into harmonic lenses for Marriage (D9), Career (D10), Wealth (D2), Home (D4), Creativity (D7), and Lineage (D12).',
      why: 'Verifies whether planets keep deep staying power (Vargottama) and answers focused real-life questions cleanly.',
      how: 'Read the personal takeaway on any card, or click Read in Detail to inspect all 9 planets inside that harmonic lens.',
      related: [{ tab: 'yogas', label: '✦ Yogas & Bindus' }, { tab: 'kundali', label: '☸ Main Birth Chart' }]
    },
    gochar: {
      label: 'Live Sky Transits (Gochar)',
      what: 'Overlays today’s real-time sidereal positions of Saturn, Jupiter, Rahu, Ketu, and faster planets onto your birth chart.',
      why: 'Tracks active Sade Sati phases and Jupiter–Saturn Double Transits that trigger tangible real-world turning points.',
      how: 'Check which natal houses Jupiter and Saturn jointly aspect, or open Live Gochar in Detail for all 9 planets.',
      related: [{ tab: 'daily', label: '🌅 Week & Month Outlook' }, { tab: 'dasha', label: '⏳ Timing Chapters' }]
    },
    yogas: {
      label: 'Yogas & House Strength (Sarvashtakavarga)',
      what: 'Scans classical planetary team-ups (Yogas/Doshas), scores 12-house energy reserves (Sarvashtakavarga), and ranks Jaimini degree roles.',
      why: 'Turns technical placements into clear strengths, neutralized warnings, and house-by-house resilience scores.',
      how: 'Read the plain-English summary on any Yoga card, or click Read Full Explanation to open complete breakdowns.',
      related: [{ tab: 'varga', label: '◈ Divisional Charts' }, { tab: 'milan', label: '💞 Compatibility Match' }]
    }
  };

  function renderAboutSectionStrip(sectionKey) {
    const meta = SECTION_ABOUT_META[sectionKey];
    if (!meta) return '';
    const infoIcon = global.JyotishIcons ? global.JyotishIcons.svg('info', 14) : '';
    return `
      <details class="about-section-strip">
        <summary>
          <span class="about-strip-title icon-label">${infoIcon}<span>About ${esc(meta.label)}</span></span>
          <span class="about-strip-preview muted">— ${esc(meta.what)}</span>
          <span class="about-strip-cta">Guide &amp; Links ▾</span>
        </summary>
        <div class="about-strip-body">
          <div class="about-strip-grid">
            <div><strong>What is this?</strong> ${esc(meta.what)}</div>
            <div><strong>Why does it matter?</strong> ${esc(meta.why)}</div>
            <div><strong>How to use it:</strong> ${esc(meta.how)}</div>
          </div>
          <div class="about-strip-related">
            <span class="muted" style="font-size:0.75rem; font-weight:600;">Related sections:</span>
            ${meta.related.map((r) => `<button type="button" class="pill-btn about-rel-btn" data-switch-tab="${esc(r.tab)}">${esc(r.label)}</button>`).join('')}
          </div>
        </div>
      </details>
    `;
  }

  const PLANET_PLAIN_SIGNIF = {
    Sun: 'Soul, Confidence, Father & Leadership',
    Moon: 'Mind, Emotions, Mother & Peace',
    Mars: 'Energy, Courage, Action & Drive',
    Mercury: 'Intellect, Speech, Learning & Business',
    Jupiter: 'Wisdom, Luck, Children & Growth',
    Venus: 'Love, Comfort, Marriage & Arts',
    Saturn: 'Discipline, Hard Work, Time & Endurance',
    Rahu: 'Ambition, Foreign Links & Innovation',
    Ketu: 'Intuition, Spirituality & Letting Go'
  };

  function semanticPlanetDot(pid, kundali) {
    if (kundali && kundali.planets && kundali.planets[pid] && kundali.planets[pid].aspectColor) {
      return kundali.planets[pid].aspectColor;
    }
    if (pid === 'Jupiter' || pid === 'Venus' || pid === 'Mercury') return '#10B981';
    if (pid === 'Saturn' || pid === 'Moon') return '#7C3AED';
    if (pid === 'Mars' || pid === 'Sun') return '#DC2626';
    return '#0891B2';
  }

  function isInsightPinned(pinId) {
    try {
      const list = JSON.parse(localStorage.getItem('jyotish_pinned_insights_v1') || '[]');
      return Array.isArray(list) && list.some((p) => p.id === pinId);
    } catch (_) { return false; }
  }

  function pinBtnHtml(pinId, title, summary) {
    const pinned = isInsightPinned(pinId);
    return `<button type="button" class="btn-pin-insight ${pinned ? 'pinned' : ''}" data-pin-insight="${esc(pinId)}" data-pin-title="${esc(title)}" data-pin-summary="${esc(summary)}">${pinned ? '📌 Pinned' : '📌 Pin'}</button>`;
  }

  function computeTopTakeaways(kundali, activeChain) {
    const md = activeChain[0];
    const ad = activeChain[1] || md;
    const savList = (kundali.sav && kundali.sav.savByHouse) ? [...kundali.sav.savByHouse] : [];
    const topSav = savList.sort((a, b) => b.bindus - a.bindus)[0] || { house: 10, bindus: 30 };
    const topHouseObj = kundali.houses[topSav.house - 1];
    const watchPlanet = Lore.PLANET_ORDER.map((pid) => kundali.planets[pid]).sort((a, b) => a.dignityScore - b.dignityScore)[0];
    const dashaPlanet = kundali.planets[md.planet];
    return [
      {
        kicker: '1. Strongest Life Area',
        main: `${topHouseObj.plainDomain.split(',')[0].replace(/^./, (c) => c.toUpperCase())} (House ${topSav.house})`,
        sub: `Highest natural momentum (${topSav.bindus} support points) — tap to inspect`,
        actionAttr: `data-jump-house="${topSav.house}"`,
        color: '#10B981'
      },
      {
        kicker: '2. Current Life Chapter',
        main: `${md.planet} – ${ad.planet} Cycle`,
        sub: `Focus: ${(PLANET_PLAIN_SIGNIF[ad.planet] || '').split(',')[0]} (via House ${dashaPlanet.d1House}) — tap to inspect`,
        actionAttr: `data-jump-house="${dashaPlanet.d1House}"`,
        color: '#EA580C'
      },
      {
        kicker: '3. Key Watchout',
        main: `${(PLANET_PLAIN_SIGNIF[watchPlanet.id] || '').split(',')[0]} (${Engine.HOUSE_PLAIN_DOMAINS[watchPlanet.d1House].split(',')[0]})`,
        sub: `Needs steady awareness in House ${watchPlanet.d1House} — tap to inspect`,
        actionAttr: `data-jump-house="${watchPlanet.d1House}"`,
        color: '#D97706'
      }
    ];
  }

  function renderBirthEditorPreview(state) {
    const el = document.getElementById('birth-editor-live-preview');
    if (!el || !state.kundali) return;
    const k = state.kundali;
    const b = state.birthInput;
    const moonP = k.planets.Moon;
    const nowJD = Eph.toJulianDayUTC(
      new Date().getUTCFullYear(), new Date().getUTCMonth() + 1, new Date().getUTCDate(),
      new Date().getUTCHours(), new Date().getUTCMinutes(), new Date().getUTCSeconds(), 0
    );
    const chain = Engine.findActiveDashaChain(k.dashaRoot, nowJD);
    const md = chain[0];
    const ad = chain[1] || md;
    el.innerHTML = `
      <div class="badge badge-gold" style="margin-bottom:8px;">Live Loaded Profile Snapshot</div>
      <h3 class="font-vedic" style="margin:2px 0 6px; font-size:1.08rem;">${esc(b.name)}</h3>
      <div class="muted font-mono" style="font-size:0.78rem; margin-bottom:10px;">
        ${b.year}-${String(b.month).padStart(2, '0')}-${String(b.day).padStart(2, '0')} (${esc(k.bsDate.formatted)})
      </div>
      <ul class="empty-preview-list" style="margin:0 0 10px;">
        <li><strong>Outer Vibe:</strong> ${esc(b.unknownTime ? `${k.planets.Sun.rashi.english} Core (Noon / Moon Mode)` : `${k.lagna.rashi.english} Rising (${k.lagna.rashi.id})`)}</li>
        <li><strong>Emotional Mind:</strong> ${esc(moonP.rashi.english)} Moon · ${esc(moonP.nakshatra.id)} Star</li>
        <li><strong>Active Chapter:</strong> ${esc(md.planet)} – ${esc(ad.planet)} (until ${esc(ad.endLabel)})</li>
      </ul>
      <div class="muted" style="font-size:0.78rem;">Edit any detail on the left and click <strong>Compute Kundali</strong> to update every reading, chart aspect, and Dasha timer live.</div>
    `;
  }

  function renderPinnedDrawer(state) {
    const body = document.getElementById('pinned-drawer-body');
    const badge = document.getElementById('pinned-count-label');
    let list = [];
    try {
      list = JSON.parse(localStorage.getItem('jyotish_pinned_insights_v1') || '[]');
      if (!Array.isArray(list)) list = [];
    } catch (_) { list = []; }
    if (badge) badge.textContent = `Pinned (${list.length})`;
    if (!body) return;
    if (!list.length) {
      body.innerHTML = `
        <div class="empty-preview-card" style="text-align:center;">
          <div style="font-size:1.8rem; margin-bottom:6px;">📌</div>
          <strong>No Pinned Insights Yet</strong>
          <p class="muted" style="margin:6px 0 0;">Click <strong>📌 Pin</strong> on any House, Conjunction, Yoga, or Dasha card to save personal study notes here in your browser.</p>
        </div>
      `;
      return;
    }
    body.innerHTML = list.map((item) => `
      <div class="step-box" style="margin-bottom:12px;">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
          <strong>${esc(item.title)}</strong>
          <button type="button" class="btn-secondary" data-delete-pin="${esc(item.id)}" style="padding:2px 8px; font-size:0.72rem;">✕</button>
        </div>
        <div class="muted" style="font-size:0.82rem; margin:5px 0 8px;">${esc(item.summary)}</div>
        <div class="field">
          <label style="font-size:0.68rem;">Your Personal Note</label>
          <textarea rows="2" data-pin-note="${esc(item.id)}" placeholder="Write a reflection or reminder...">${esc(item.note || '')}</textarea>
        </div>
      </div>
    `).join('');
  }

  function syncBodyDrawerLock() {
    const pinnedOpen = document.getElementById('pinned-drawer')?.classList.contains('open');
    const refOpen = document.getElementById('ref-drawer')?.classList.contains('open');
    const sheetOpen = document.getElementById('mobile-house-sheet')?.classList.contains('open');
    const igOpen = document.getElementById('ig-story-overlay')?.classList.contains('open');
    document.body.classList.toggle('drawer-open', Boolean(pinnedOpen || refOpen || sheetOpen || igOpen));
  }

  function openPinnedDrawer(state) {
    renderPinnedDrawer(state);
    const bd = document.getElementById('pinned-backdrop');
    const dr = document.getElementById('pinned-drawer');
    if (bd) bd.classList.add('open');
    if (dr) dr.classList.add('open');
    syncBodyDrawerLock();
  }

  function closePinnedDrawer() {
    const bd = document.getElementById('pinned-backdrop');
    const dr = document.getElementById('pinned-drawer');
    if (bd) bd.classList.remove('open');
    if (dr) dr.classList.remove('open');
    syncBodyDrawerLock();
  }

  function signalPillHtml(tone, customLabel) {
    if (tone === 'cancelled' || tone === 'benefic' || tone === 'supportive') {
      return `<span class="badge signal-pill-supportive">✓ ${esc(customLabel || 'Supportive / Constructive')}</span>`;
    }
    if (tone === 'active' || tone === 'malefic' || tone === 'sensitive') {
      return `<span class="badge signal-pill-sensitive">⚡ ${esc(customLabel || 'Sensitive / Needs Awareness')}</span>`;
    }
    return `<span class="badge signal-pill-effort">⚖ ${esc(customLabel || 'Growth Through Effort / Mixed')}</span>`;
  }

  const GLOSSARY_TERMS = {
    'Drishti': 'Planetary gaze or aspect — how a planet projects its influence across other houses in the chart.',
    'Bhavat Bhavam': '"House from house" rule — checking how well a house\'s ruler sits relative to the house it owns.',
    'Upachaya': 'Growth houses (3, 6, 10, 11) where effort and even tough planets steadily improve results over time.',
    'Maraka': 'Houses (2 & 7) or their rulers tied to longevity boundaries and intense relational/financial turning points.',
    'Yogakaraka': 'A powerhouse planet for a specific Rising Sign that rules both a pillar (Kendra) and fortune (Trikona) house.',
    'Vargottama': 'A planet sitting in the exact same Zodiac Sign in both the main D1 chart and Navamsa D9 chart — giving deep inner stability.',
    'Ashtakavarga': 'Classical 8-source scoring grid measuring combined planetary strength (Bindus) across each of the 12 houses.',
    'Neecha Bhanga': 'Debilitation cancellation — chart conditions that lift a weak planet up, often creating resilience and rise after early effort.',
    'Kendra': 'The 4 structural pillar houses (1, 4, 7, 10) governing self, home, marriage, and career.',
    'Trikona': 'The 3 fortune and dharma houses (1, 5, 9) representing blessings, wisdom, creativity, and purpose.',
    'Dusthana': 'The 3 challenging or transformative houses (6, 8, 12) covering work hurdles, sudden shifts, and quiet release.',
    'Digbala': 'Directional strength — a planet occupying the compass angle (1, 4, 7, or 10) where it expresses most naturally.',
    'Atmakaraka': 'Soul indicator in Jaimini Jyotish — the planet at the highest degree, pointing to your core life lesson.',
    'Sade Sati': 'Saturn\'s 7.5-year transit across the signs before, over, and after your birth Moon — a maturity & restructuring phase.',
    'Mangal Dosha': 'Mars sitting in houses 1, 4, 7, 8, or 12, reflecting high passion/drive that balances smoothly with chart checks.',
    'Vargottama!': 'A planet occupying the same sign in both D1 and D9 charts for extra steadiness.',
    'Yuti': 'Planetary conjunction — two or more planets sharing the same house and blending their drives.',
    'Vakri': 'Retrograde apparent motion — internalizing a planet\'s energy so results come through deeper persistence.',
    'Asta': 'Combust — sitting close to the Sun, making the planet\'s expression more private or internalized.'
  };

  function annotateStudyGlossary(escapedHtml) {
    const keys = Object.keys(GLOSSARY_TERMS).sort((a, b) => b.length - a.length);
    const pattern = new RegExp(`\\b(${keys.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\b`, 'g');
    return String(escapedHtml || '').replace(pattern, (m) => `<span class="jargon-term" tabindex="0" data-glossary="${esc(m)}">${m}</span>`);
  }

  function showGlossaryPopover(el, ev) {
    const pop = document.getElementById('glossary-popover');
    if (!pop) return;
    const term = el.getAttribute('data-glossary') || el.textContent.trim();
    const def = GLOSSARY_TERMS[term];
    if (!def) return;
    pop.innerHTML = `<div style="font-weight:700; color:var(--marigold-bright); margin-bottom:2px;">${esc(term)}</div><div>${esc(def)}</div>`;
    pop.style.display = 'block';
    const rect = el.getBoundingClientRect();
    const clientX = ev && ev.clientX ? ev.clientX : rect.left;
    const clientY = ev && ev.clientY ? ev.clientY : rect.bottom;
    const w = pop.offsetWidth || 280;
    const h = pop.offsetHeight || 85;
    const left = Math.max(10, Math.min(window.innerWidth - w - 12, clientX - 20));
    const top = Math.max(10, Math.min(window.innerHeight - h - 12, clientY + 14));
    pop.style.left = `${left}px`;
    pop.style.top = `${top}px`;
  }

  function hideGlossaryPopover() {
    const pop = document.getElementById('glossary-popover');
    if (pop) pop.style.display = 'none';
  }

  function feedbackBarHtml(cardKey) {
    let voted = '';
    try {
      const store = JSON.parse(localStorage.getItem('jyotish_beta_feedback_v1') || '{}');
      voted = (store.votes && store.votes[cardKey]) || '';
    } catch (_) {}
    return `
      <div class="feedback-bar">
        <span class="feedback-status">${voted === 'up' ? 'Thanks for confirming!' : (voted === 'unclear' ? 'Noted — feedback recorded.' : 'Was this explanation clear?')}</span>
        <span class="feedback-actions">
          <button type="button" class="feedback-btn ${voted === 'up' ? 'voted' : ''}" data-feedback-vote="up" data-feedback-card="${esc(cardKey)}">👍 Yes</button>
          <button type="button" class="feedback-btn ${voted === 'unclear' ? 'voted' : ''}" data-feedback-vote="unclear" data-feedback-card="${esc(cardKey)}">🤔 Needs simpler wording</button>
        </span>
      </div>
    `;
  }

  function openMobileHouseSheet(htmlContent) {
    const backdrop = document.getElementById('mobile-sheet-backdrop');
    const sheet = document.getElementById('mobile-house-sheet');
    const body = document.getElementById('mobile-house-sheet-body');
    if (!backdrop || !sheet || !body) return;
    body.innerHTML = `
      <div style="display:flex; justify-content:flex-end; margin-bottom:6px;">
        <button type="button" class="btn-secondary" data-close-sheet="1" style="padding:4px 10px; font-size:0.76rem;">✕ Close</button>
      </div>
      ${htmlContent}
    `;
    backdrop.classList.add('open');
    sheet.classList.add('open');
    syncBodyDrawerLock();
  }

  function closeMobileHouseSheet() {
    const backdrop = document.getElementById('mobile-sheet-backdrop');
    const sheet = document.getElementById('mobile-house-sheet');
    if (backdrop) backdrop.classList.remove('open');
    if (sheet) sheet.classList.remove('open');
    syncBodyDrawerLock();
  }

  /**
   * 1. DAILY HOROSCOPE & PANCHANG
   */
  function renderDailyPanel(state) {
    const { panchang, kundali, selectedDailyRashi } = state;
    const moonNak = Lore.NAKSHATRAS[panchang.nakshatraIndex];
    const moonRashi = Lore.RASHIS[panchang.positions.planets.Moon.rashiIndex];
    const sunRashi = Lore.RASHIS[panchang.positions.planets.Sun.rashiIndex];

    // Panchang Banner (inside collapsed extra tools below Predictions)
    const tf = state.horoscopeTimeframe || 'today';
    const banner = document.getElementById('daily-panchang-banner');
    banner.innerHTML = `
      <div class="card-title">
        <span>🌅 Today's Cosmic Panchang — <span class="font-mono">${esc(panchang.dateStr)}</span></span>
        <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
          <span class="badge badge-saffron">${esc(panchang.vara.name)}</span>
          ${readDetailBtn('panchang', '📖 Panchang Guide →')}
        </div>
      </div>
      <div class="grid-4" style="margin-top:10px;">
        <div class="step-box">
          <div class="step-box-label">
            <span class="simple-only">Today's Lunar Mood</span>
            <span class="study-only">Tithi (Lunar Day) &amp; Paksha</span>
          </div>
          <strong>
            <span class="simple-only">${esc(panchang.tithi.paksha.includes('Shukla') ? 'Waxing Moon · Growing Momentum' : 'Waning Moon · Calm & Reflection')}</span>
            <span class="study-only">${esc(panchang.tithi.paksha)} ${esc(panchang.tithi.name)}</span>
          </strong>
          <div class="muted" style="font-size:0.78rem;">
            <span class="simple-only">Sunrise ${esc(panchang.sunriseStr)} · Steady pace works best</span>
            <span class="study-only">Tithi #${panchang.tithi.number} · Sunrise ${esc(panchang.sunriseStr)}</span>
          </div>
        </div>
        <div class="step-box">
          <div class="step-box-label">
            <span class="simple-only">Emotional Atmosphere</span>
            <span class="study-only">Chandra Rashi &amp; Janma Nakshatra</span>
          </div>
          <strong>
            <span class="simple-only">Moon in ${esc(moonRashi.english)} · ${esc(moonNak.id)}</span>
            <span class="study-only">${entityLink('rashi', moonRashi.index, moonRashi.id)} · ${entityLink('nakshatra', moonNak.index, moonNak.id)} (P${panchang.pada})</span>
          </strong>
          <div class="muted" style="font-size:0.76rem;">
            <span class="simple-only">${esc(moonNak.phal.split('.')[0])}.</span>
            <span class="study-only font-mono">Surya (Sun) in ${entityLink('rashi', sunRashi.index, sunRashi.id)}</span>
          </div>
        </div>
        <div class="step-box">
          <div class="step-box-label">
            <span class="simple-only">Best Green-Light Window</span>
            <span class="study-only">Abhijit Muhurat (Auspicious Window)</span>
          </div>
          <strong style="color: var(--benefic);">${esc(panchang.abhijitWindow)}</strong>
          <div class="muted" style="font-size:0.78rem;">
            <span class="simple-only">Ideal midday slot for key calls or starts</span>
            <span class="study-only">Brahma Muhurat: ${esc(panchang.brahmaWindow)}</span>
          </div>
        </div>
        <div class="step-box">
          <div class="step-box-label">
            <span class="simple-only">Pause &amp; Avoid Rushing</span>
            <span class="study-only">Rahu Kaal (Caution Window)</span>
          </div>
          <strong style="color: var(--caution);">${esc(panchang.rahuKaalWindow)}</strong>
          <div class="muted" style="font-size:0.78rem;">
            <span class="simple-only">Stick to routine tasks during this 90m window</span>
            <span class="study-only">Yoga: ${esc(panchang.yoga)} · Karana: ${esc(panchang.karana)}</span>
          </div>
        </div>
      </div>
    `;

    // 12 Rashi Selector Cards
    const sel = document.getElementById('daily-rashi-selector');
    sel.innerHTML = Lore.RASHIS.map((r) => `
      <div class="rashi-card ${r.index === selectedDailyRashi ? 'active' : ''}" data-rashi-pick="${r.index}">
        <span class="sym">${r.symbol}</span>
        <span class="name">${esc(r.id)}</span>
        <span class="sub">${esc(r.english)} · ${esc(r.ruler)}</span>
      </div>
    `).join('');

    // Personalized Daily Outlook
    const h = Engine.getDailyHoroscopeForRashi(selectedDailyRashi, panchang, kundali);

    // Balance left selector card cleanly with natal Moon quick-sync summary
    const helperEl = document.getElementById('daily-rashi-helper');
    if (helperEl) {
      const natalMoonR = kundali.planets.Moon.rashi;
      const isNatalMatch = natalMoonR.index === selectedDailyRashi;
      helperEl.innerHTML = `
        <div class="step-box" style="border-left:3px solid ${isNatalMatch ? 'var(--benefic)' : 'var(--marigold)'};">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap; margin-bottom:4px;">
            <strong style="font-size:0.82rem;">${isNatalMatch ? '✨ Matched to Your Birth Moon Sign' : `✨ Your Birth Moon: ${esc(natalMoonR.id)} (${esc(natalMoonR.english)})`}</strong>
            <span class="badge ${h.chandraFavorable ? 'badge-benefic' : 'badge-caution'}" style="font-size:0.68rem;">${esc(h.energyScore)}% Flow</span>
          </div>
          <div class="muted" style="font-size:0.78rem; line-height:1.48;">
            ${isNatalMatch
              ? `Viewing today's forecast for your natal Chandra Rashi (${esc(natalMoonR.id)}). Best window: ${esc(panchang.abhijitWindow)}.`
              : `Comparing ${esc(h.rashi.id)} against today's Moon in ${esc(moonRashi.id)}. Tap "Sync to My Moon" above anytime to jump back to your birth sign.`}
          </div>
        </div>
      `;
    }

    const outlook = state.timeframeOutlook || Engine.buildTimeframeOutlook(kundali, panchang, new Date().getFullYear());
    const chartStyle = state.chartStyle || 'north';

    const tfTabsHtml = `
      <div class="predictions-top-header" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:12px;">
        <div>
          <h2 class="font-vedic" style="margin:0; font-size:1.25rem;">Your Personal Predictions · <span class="font-devanagari" style="color:var(--saffron);">${esc(h.rashi.symbol)}</span> ${esc(h.rashi.id)} (${esc(h.rashi.english)})</h2>
          <p class="muted" style="margin:2px 0 0; font-size:0.83rem;">Based on your birth Moon &amp; current sky transits for ${esc(panchang.dateStr)}</p>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
          <button type="button" class="btn-secondary" data-open-daily-tools="1" style="padding:6px 11px; font-size:0.78rem;">Check another sign ▾</button>
          <button type="button" class="btn-read-detail" data-switch-tab="dasha">Life Chapters (Dashas) →</button>
        </div>
      </div>
      <div class="timeframe-tabs-bar swipe-pill-row" role="tablist" aria-label="Horoscope Timeframes" style="margin-bottom:12px;">
        <button type="button" class="pill-btn ${tf === 'today' ? 'active' : ''}" data-horoscope-tf="today">Today</button>
        <button type="button" class="pill-btn ${tf === 'week' ? 'active' : ''}" data-horoscope-tf="week">This Week</button>
        <button type="button" class="pill-btn ${tf === 'month' ? 'active' : ''}" data-horoscope-tf="month">This Month</button>
        <button type="button" class="pill-btn ${tf === 'year' ? 'active' : ''}" data-horoscope-tf="year">This Year (Varshaphal)</button>
      </div>
    `;

    let tfBodyHtml = '';
    if (tf === 'today') {
      tfBodyHtml = `
        <div class="card">
          <div class="card-title">
            <span><span class="font-devanagari" style="color:var(--saffron); font-weight:700;">${h.rashi.symbol}</span> ${entityLink('rashi', h.rashi.index, `${h.rashi.id} (${h.rashi.english})`)} — Daily Horoscope</span>
            <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
              <span class="badge ${h.chandraFavorable ? 'badge-benefic' : 'badge-caution'}">${esc(h.moodLabel)} · ${h.energyScore}%</span>
              <span class="badge badge-gold">Graha Lord (Ruler): ${entityLink('planet', h.rashi.ruler, h.rashi.ruler)}</span>
              ${detailSidebarBtn('horoscope', '📖 Read Daily Breakdown →')}
            </div>
          </div>

          <div class="energy-meter-wrap">
            <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.82rem;">
              <span><strong>Chandra Bala (Daily Moon Alignment)</strong></span>
              <span class="font-mono" style="color:var(--marigold-bright);">${h.energyScore}% · ${esc(h.moodLabel)}</span>
            </div>
            <div class="energy-meter-track">
              <div class="energy-meter-fill" style="width:${h.energyScore}%;"></div>
            </div>
          </div>

          <div class="grid-2" style="margin-top:12px;">
            <div class="step-box"><div class="step-box-label">💼 Career &amp; Purpose</div><div>${esc(h.careerText)}</div></div>
            <div class="step-box"><div class="step-box-label">💛 Love &amp; Relationships</div><div>${esc(h.loveText)}</div></div>
            <div class="step-box"><div class="step-box-label">💰 Finances &amp; Decisions</div><div>${esc(h.financeText)}</div></div>
            <div class="step-box"><div class="step-box-label">🌿 Health &amp; Balance</div><div>${esc(h.healthText)}</div></div>
          </div>

          <div class="grid-3" style="margin-top:12px;">
            <div class="step-box"><div class="step-box-label">Lucky Color</div><strong>${esc(h.luckyColor)}</strong></div>
            <div class="step-box"><div class="step-box-label">Lucky Numbers</div><strong class="font-mono">${esc(h.luckyNumber)}</strong></div>
            <div class="step-box"><div class="step-box-label">Auspicious Muhurat Window</div><strong style="color:var(--benefic);">${esc(h.muhurat)}</strong></div>
          </div>

          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; margin-top:12px;">
            ${detailSidebarBtn('ratna', '💎 Lucky Gemstones & Remedies →')}
            ${studyCtaButton('Switch to Study Mode: See Chandra Bala & Tarabala Proof →')}
          </div>

          <div class="study-only" style="margin-top:14px; border-top:1px solid var(--border-subtle); padding-top:12px;">
            <div class="step-box-label">📜 Jyotish Deduction Proof (Gochar &amp; Tarabala)</div>
            <p style="margin:4px 0 8px;">${esc(h.transitReason)}</p>
            ${h.tarabala ? `
              <div class="cancellation-box ${h.tarabala.favorable ? 'cancelled' : 'partial'}">
                <strong>Daily Tarabala vs. Your Birth Nakshatra (${entityLink('nakshatra', kundali.planets.Moon.nakshatraIndex, h.tarabala.birthNak)}):</strong>
                Count <strong>#${h.tarabala.count}</strong> → <strong>${esc(h.tarabala.name)}</strong> (${esc(h.tarabala.quality)}). ${esc(h.tarabala.meaning)}
              </div>
            ` : ''}
          </div>
        </div>
      `;
    } else if (tf === 'week') {
      const wk = outlook.week;
      tfBodyHtml = `
        <div class="card">
          <div class="card-title">
            <span>📆 7-Day Personal Summary — ${esc(wk.headline)}</span>
            <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
              <span class="badge badge-benefic">${wk.favorableDays.length} Supportive Days · ${wk.energyScore}%</span>
              ${detailSidebarBtn('horoscope:week', '📖 Read Week Breakdown →')}
            </div>
          </div>
          <p class="muted" style="margin:4px 0 10px; line-height:1.55;">${esc(wk.summary)}</p>

          <div class="energy-meter-wrap">
            <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.82rem;">
              <span><strong>Weekly Flow Momentum (7-Day Moon Rhythm)</strong></span>
              <span class="font-mono" style="color:var(--marigold-bright);">${wk.energyScore}% · ${esc(wk.moodLabel)}</span>
            </div>
            <div class="energy-meter-track">
              <div class="energy-meter-fill" style="width:${wk.energyScore}%;"></div>
            </div>
          </div>

          <div class="grid-2" style="margin-top:12px;">
            <div class="step-box"><div class="step-box-label">💼 Career &amp; Purpose This Week</div><div>${esc(wk.careerText)}</div></div>
            <div class="step-box"><div class="step-box-label">💛 Love &amp; Relationships This Week</div><div>${esc(wk.loveText)}</div></div>
            <div class="step-box"><div class="step-box-label">💰 Finances &amp; Decisions This Week</div><div>${esc(wk.financeText)}</div></div>
            <div class="step-box"><div class="step-box-label">🌿 Health &amp; Balance This Week</div><div>${esc(wk.healthText)}</div></div>
          </div>

          <div class="grid-3" style="margin-top:12px; margin-bottom:14px;">
            <div class="step-box"><div class="step-box-label">Weekly Power Color</div><strong>${esc(wk.luckyColor)}</strong></div>
            <div class="step-box"><div class="step-box-label">Strongest Days</div><strong style="color:var(--benefic);">${esc(wk.powerDays)}</strong></div>
            <div class="step-box"><div class="step-box-label">Quiet / Pacing Cue</div><strong style="color:var(--caution);">${esc(wk.cautionWindow)}</strong></div>
          </div>

          <div class="step-box-label" style="margin-bottom:6px;">📅 Day-by-Day 7-Day Transit Calendar</div>
          <div class="week-days-grid">
            ${wk.days.map((d) => `
              <div class="step-box" style="border-left:3px solid ${d.favorable ? 'var(--benefic)' : 'var(--marigold)'};">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                  <strong>${esc(d.dayName)} <span class="muted font-mono" style="font-size:0.74rem;">${esc(d.dateLabel)}</span></strong>
                  <span class="badge ${d.favorable ? 'badge-benefic' : 'badge-neutral'}">${esc(d.moonRashi.symbol)} ${esc(d.moonRashi.english)} (H${d.hFromMoon})</span>
                </div>
                <div class="muted" style="font-size:0.8rem; margin-top:4px;">${esc(d.note)}</div>
              </div>
            `).join('')}
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; margin-top:12px;">
            ${detailSidebarBtn('ratna', '💎 Lucky Gemstones & Remedies →')}
            ${readDetailBtn('panchang', '📖 How Weekly Transits Work →')}
          </div>
        </div>
      `;
    } else if (tf === 'month') {
      const mo = outlook.month;
      tfBodyHtml = `
        <div class="card">
          <div class="card-title">
            <span>📅 Next 30 Days Summary — ${esc(mo.headline)}</span>
            <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
              <span class="badge badge-saffron">${esc(mo.activeDashaLabel)} · ${mo.energyScore}%</span>
              ${detailSidebarBtn('horoscope:month', '📖 Read Month Breakdown →')}
            </div>
          </div>

          <div class="energy-meter-wrap">
            <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.82rem;">
              <span><strong>Monthly Momentum (Dasha + Sky Shifts)</strong></span>
              <span class="font-mono" style="color:var(--marigold-bright);">${mo.energyScore}% · ${esc(mo.moodLabel)}</span>
            </div>
            <div class="energy-meter-track">
              <div class="energy-meter-fill" style="width:${mo.energyScore}%;"></div>
            </div>
          </div>

          <div class="grid-2" style="margin-top:12px;">
            <div class="step-box"><div class="step-box-label">💼 Career &amp; Purpose This Month</div><div>${esc(mo.careerText)}</div></div>
            <div class="step-box"><div class="step-box-label">💛 Love &amp; Relationships This Month</div><div>${esc(mo.loveText)}</div></div>
            <div class="step-box"><div class="step-box-label">💰 Finances &amp; Decisions This Month</div><div>${esc(mo.financeText)}</div></div>
            <div class="step-box"><div class="step-box-label">🌿 Health &amp; Balance This Month</div><div>${esc(mo.healthText)}</div></div>
          </div>

          <div class="grid-3" style="margin-top:12px;">
            <div class="step-box"><div class="step-box-label">Monthly Power Color</div><strong>${esc(mo.luckyColor)}</strong></div>
            <div class="step-box"><div class="step-box-label">Key Lunar Milestone</div><strong style="color:var(--benefic);">${esc(mo.keyWindow)}</strong></div>
            <div class="step-box"><div class="step-box-label">Best Monthly Habit</div><strong style="font-size:0.84rem;">${esc(mo.bestHabit)}</strong></div>
          </div>

          <div class="grid-2" style="margin-top:12px;">
            <div class="step-box">
              <div class="step-box-label">🌙 Key Lunar Checkpoints</div>
              <div style="font-size:0.86rem; line-height:1.6;">
                <strong>Next Full Moon (Purnima):</strong> ${esc(mo.nextPurnima)}<br/>
                <strong>Next New Moon (Amavasya):</strong> ${esc(mo.nextAmavasya)}
              </div>
            </div>
            <div class="step-box">
              <div class="step-box-label">⏳ Active Life Timing Chapters</div>
              <div style="font-size:0.86rem; line-height:1.6;">
                <strong>Vimshottari:</strong> ${esc(mo.activeDashaLabel)}<br/>
                <strong>Yogini Cycle:</strong> ${esc(mo.activeYoginiLabel)}
              </div>
            </div>
          </div>
          <div class="step-box" style="margin-top:12px;">
            <div class="step-box-label">🪐 Planetary Sign Shifts Over Next 30 Days</div>
            ${mo.shifts.length
              ? `<ul class="guide-list" style="margin:4px 0 0;">${mo.shifts.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>`
              : `<div class="muted" style="font-size:0.84rem; margin-top:4px;">Major personal planets hold steady in their current signs over the next 30 days—ideal for deepening ongoing work without sudden detours.</div>`}
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; margin-top:12px;">
            ${detailSidebarBtn('ratna', '💎 Lucky Gemstones & Remedies →')}
            ${readDetailBtn('dasha', '📖 How Dasha Chapters Shape Months →')}
          </div>
        </div>
      `;
    } else {
      const yr = outlook.year;
      const mDomain = Engine.HOUSE_PLAIN_DOMAINS[yr.munthaHouse] || 'annual focus';
      tfBodyHtml = `
        <div class="card">
          <div class="card-title">
            <span>☀️ ${yr.targetYear} Annual Summary (Varshaphal · Age ${yr.age})</span>
            <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
              <span class="badge badge-saffron">Year Lord: ${esc(yr.varshesh)}</span>
              <span class="badge badge-gold">Muntha: H${yr.munthaHouse} (${esc(yr.munthaRashi.id)})</span>
              ${detailSidebarBtn('horoscope:year', '📖 Read Annual Breakdown →')}
            </div>
          </div>
          <div class="muted font-mono" style="font-size:0.77rem; margin-bottom:10px;">
            Exact Solar Return Moment: ${esc(yr.returnDateLabel)} · Annual Ascendant: ${esc(yr.varshaLagna.id)} (${esc(yr.varshaLagna.english)})
          </div>

          <div class="energy-meter-wrap">
            <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.82rem;">
              <span><strong>Annual Solar Return Momentum (${yr.targetYear})</strong></span>
              <span class="font-mono" style="color:var(--marigold-bright);">${yr.energyScore}% · ${esc(yr.moodLabel)}</span>
            </div>
            <div class="energy-meter-track">
              <div class="energy-meter-fill" style="width:${yr.energyScore}%;"></div>
            </div>
          </div>

          <div class="step-box" style="margin:12px 0; border-left:3.5px solid var(--saffron);">
            <div class="step-box-label">🧭 Annual Headline — Muntha in House ${yr.munthaHouse} (${esc(mDomain.split(',')[0])})</div>
            <p style="margin:4px 0 0; font-size:0.88rem; line-height:1.58;">${esc(yr.munthaMeaning)}</p>
          </div>

          <div class="grid-2" style="margin-bottom:12px;">
            <div class="step-box"><div class="step-box-label">💼 Career &amp; Standing This Year</div><div>With <strong>${esc(yr.varshesh)}</strong> ruling the year and Annual Rising in <strong>${esc(yr.varshaLagna.english)}</strong>, professional traction builds steadily around ${esc(mDomain.split(',')[0])}.</div></div>
            <div class="step-box"><div class="step-box-label">💛 Love &amp; Bonds This Year</div><div>Annual Venus in <strong>${esc(yr.varshaPlanets.Venus.rashi.english)}</strong> (H${yr.varshaPlanets.Venus.d1House}) sets a tone of ${esc(yr.varshaPlanets.Venus.rashi.traits.split(',').slice(0, 2).join(' and ').toLowerCase())} connection.</div></div>
            <div class="step-box"><div class="step-box-label">💰 Money &amp; Growth This Year</div><div>Muntha lord <strong>${esc(yr.munthaLord)}</strong> sits in House ${yr.varshaPlanets[yr.munthaLord].d1House} of your annual chart—rewarding steady follow-through and smart long-term decisions.</div></div>
            <div class="step-box"><div class="step-box-label">🌿 Health &amp; Rhythm This Year</div><div>Annual Moon in <strong>${esc(yr.varshaPlanets.Moon.rashi.english)}</strong> (H${yr.varshaPlanets.Moon.d1House}) encourages steady sleep, hydration, and pacing energy around busy months.</div></div>
          </div>

          <div class="grid-3" style="margin-bottom:12px;">
            <div class="step-box"><div class="step-box-label">Year Power Color</div><strong>${esc(yr.luckyColor)}</strong></div>
            <div class="step-box"><div class="step-box-label">Primary Theme</div><strong style="color:var(--benefic);">${esc(yr.powerFocus)}</strong></div>
            <div class="step-box"><div class="step-box-label">Smart Year Watchout</div><div style="font-size:0.8rem; line-height:1.45;">${esc(yr.cautionNote)}</div></div>
          </div>

          <div class="study-only" style="margin-top:14px; border-top:1px solid var(--border-subtle); padding-top:12px;">
            <div class="card-title" style="margin-bottom:8px;">
              <span>☸ Varshaphal (Tajika) Annual Chart — ${yr.targetYear}</span>
              <div class="chart-style-toggle" role="group" aria-label="Varshaphal Chart Style">
                <button type="button" class="cal-btn ${chartStyle === 'north' ? 'active' : ''}" data-chart-style="north">North</button>
                <button type="button" class="cal-btn ${chartStyle === 'south' ? 'active' : ''}" data-chart-style="south">South</button>
              </div>
            </div>
            <div class="grid-2" style="align-items:start;">
              <div id="varshaphal-svg-container" style="max-width:360px; width:100%; margin:0 auto;"></div>
              <div class="data-table-wrap">
                <table class="data-table">
                  <thead><tr><th>Planet</th><th>Annual Sign</th><th>Deg</th><th>Varsha House</th></tr></thead>
                  <tbody>
                    ${Lore.PLANET_ORDER.map((pid) => {
                      const vp = yr.varshaPlanets[pid];
                      return `<tr><td><strong>${esc(pid)}</strong></td><td>${esc(vp.rashi.id)}</td><td class="font-mono">${Eph.formatDMS(vp.degInSign, false)}</td><td><strong>H${vp.d1House}</strong></td></tr>`;
                    }).join('')}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; margin-top:12px;">
            ${detailSidebarBtn('ratna', '💎 Lucky Gemstones & Remedies →')}
            ${readDetailBtn('varshaphal', '📖 How Varshaphal & Muntha Work →')}
          </div>
        </div>
      `;
    }

    const out = document.getElementById('daily-reading-container');
    out.innerHTML = tfTabsHtml + tfBodyHtml;

    if (tf === 'year' && global.JyotishChartSVG) {
      const vMount = document.getElementById('varshaphal-svg-container');
      if (vMount) {
        ChartSVG.renderChart(vMount, outlook.year.varshaKundali, {
          chartStyle,
          vargaKey: 'D1',
          centerTitle: `Varshaphal ${outlook.year.targetYear}`,
          centerSub: `Muntha H${outlook.year.munthaHouse}`,
          onPlanetClick: (pid) => openReferenceDrawer('planet', pid, kundali)
        });
      }
    }
  }

  function renderDeityAffinityCardHtml(kundali) {
    const d = kundali.deityAffinity || (typeof Engine.calculateDeityAffinity === 'function'
      ? Engine.calculateDeityAffinity(kundali.planets, kundali.vargas.D9, kundali.houses, kundali.jaimini, kundali.birthInput)
      : null);
    if (!d) return '';
    return `
      <div class="card deity-affinity-card" style="margin-bottom:16px;">
        <div class="card-title">
          <span>🙏 Which Deity Should You Pray To? — Personal Affinity (<em>Ishta Devata</em>)</span>
          <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
            <span class="badge badge-saffron">${esc(d.planetId)} Affinity</span>
            ${detailSidebarBtn('deity', '📖 Read Deity & Reason in Detail →')}
          </div>
        </div>

        <div class="deity-hero-row">
          <div>
            <div class="step-box-label">Primary Spiritual Affinity · ${esc(d.devanagari)}</div>
            <h3 class="font-vedic deity-title-lg">${esc(d.deityName)}</h3>
            <div class="muted" style="font-size:0.83rem;"><strong>Core Virtues:</strong> ${esc(d.coreVirtues)}</div>
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <span class="badge badge-gold">Best Day: ${esc(d.bestDay)}</span>
            ${d.coInfluences && d.coInfluences.length ? `<span class="badge badge-neutral">Also touches: ${esc(d.coInfluences.join(', '))}</span>` : ''}
          </div>
        </div>

        ${d.unknownTimeNote ? `<div class="muted" style="font-size:0.79rem; margin-bottom:8px; padding:7px 10px; border-radius:8px; background:var(--bg-surface-inset); border:1px solid var(--border-subtle);">${esc(d.unknownTimeNote)}</div>` : ''}

        <div class="grid-2">
          <div class="step-box">
            <div class="step-box-label">✨ Why This Deity Resonates With You (Plain English)</div>
            <div style="font-size:0.86rem; line-height:1.58;">${esc(d.affinityReason)}</div>
            <div class="muted" style="font-size:0.79rem; margin-top:7px; line-height:1.5;">
              <strong>Chart Basis:</strong> ${esc(d.chartTrace)}
            </div>
          </div>
          <div class="step-box">
            <div class="step-box-label">🕉️ Daily Prayer &amp; Supporting Guardian</div>
            <div class="deity-mantra-box">
              <div class="font-devanagari" style="font-size:1rem; font-weight:700; color:var(--marigold-bright);">${esc(d.mantraDevanagari)}</div>
              <div style="font-size:0.8rem; margin-top:2px;">${esc(d.mantraTranslit)}</div>
            </div>
            <div style="font-size:0.83rem; margin-top:8px; line-height:1.54;">
              <strong>Simple Practice:</strong> ${esc(d.simplePractice)}
            </div>
            ${d.dailySupport && d.dailySupport.dailyWhy ? `
              <div class="muted" style="font-size:0.78rem; margin-top:6px; line-height:1.48;">
                <strong>Daily Mind &amp; Mantra Support:</strong> ${esc(d.dailySupport.dailyWhy)}
              </div>
            ` : ''}
          </div>
        </div>
      </div>
    `;
  }

  function renderRatnaCardHtml(kundali) {
    const ratna = Engine.calculateRatnaSuggestions(kundali);
    return `
      <div class="card ratna-card" style="margin-bottom:16px;">
        <div class="card-title">
          <span>💎 Lucky Gemstones, Colors &amp; Rudraksha (Ratna)</span>
          <span class="badge badge-gold">${esc(kundali.lagna.rashi.id)} Lagna</span>
        </div>
        <div class="grid-3" style="margin-top:8px;">
          ${ratna.recommended.map((item) => `
            <div class="step-box" style="border-left:3px solid var(--saffron);">
              <div class="step-box-label">${esc(item.role)}</div>
              <strong style="font-size:0.94rem;">💎 ${esc(item.gem)}</strong>
              <div class="muted" style="font-size:0.78rem; margin-top:4px; line-height:1.45;">
                ${esc(item.why)}<br/>
                <span class="font-mono" style="font-size:0.72rem;">Metal: ${esc(item.metal)} · ${esc(item.wearDay)}</span>
              </div>
            </div>
          `).join('')}
        </div>
        <div class="grid-2" style="margin-top:10px;">
          <div class="step-box">
            <div class="step-box-label">🎨 Color, Metal, Day &amp; Rudraksha</div>
            <div style="font-size:0.84rem; line-height:1.58;">
              <strong>Lucky Colors:</strong> ${esc(ratna.luckyColor)} (Asc) · ${esc(ratna.moonColor)} (Moon)<br/>
              <strong>Primary Metal &amp; Day:</strong> ${esc(ratna.metal)} · ${esc(ratna.wearDay)}<br/>
              <strong>Suggested Rudraksha:</strong> ${esc(ratna.rudraksha)}
            </div>
          </div>
          <div class="step-box" style="border-left:3px solid var(--caution);">
            <div class="step-box-label">⚠️ Gems to Avoid (Challenging House Lords)</div>
            ${ratna.avoid.length
              ? `<ul class="guide-list" style="margin:4px 0 0;">${ratna.avoid.map((a) => `<li><strong>${esc(a.gem)}</strong> (${esc(a.planet)}): <span class="muted">${esc(a.reason)}</span></li>`).join('')}</ul>`
              : '<div class="muted" style="font-size:0.82rem; margin-top:4px;">No harsh Dusthana-only stones flagged—keep choices minimal and calm.</div>'}
          </div>
        </div>
        <div class="muted" style="font-size:0.75rem; margin-top:10px; line-height:1.45;">⚠️ ${esc(ratna.disclaimer)}</div>
      </div>
    `;
  }

  function renderPanchadhaMatrixHtml(kundali) {
    const rows = kundali.panchadhaMatrix || Engine.calculatePanchadhaMatrix(kundali.planets);
    const shortRel = (rel) => {
      if (rel === 'Own Sign') return { lbl: 'Own', cls: 'badge-gold' };
      if (rel.startsWith('Adhi Mitra')) return { lbl: 'Adhi Mitra', cls: 'badge-benefic' };
      if (rel.startsWith('Mitra')) return { lbl: 'Mitra', cls: 'badge-benefic' };
      if (rel.startsWith('Sama')) return { lbl: 'Sama', cls: 'badge-neutral' };
      if (rel.startsWith('Adhi Shatru')) return { lbl: 'Adhi Shatru', cls: 'badge-malefic' };
      return { lbl: 'Shatru', cls: 'badge-caution' };
    };
    const seven = rows.map((r) => r.planet);
    return `
      <div class="card" style="margin-bottom:18px;">
        <div class="card-title">
          <span>🤝 Planetary Friendship Matrix (Panchadha Maitri)</span>
          <span class="badge badge-gold">5-Fold Compound Relations</span>
        </div>
        <p class="muted" style="margin:4px 0 10px; font-size:0.83rem;">Combines each planet's natural friendship with its temporary house placement in your birth chart (Adhi Mitra = Great Friend, Mitra = Friend, Sama = Neutral, Shatru = Enemy, Adhi Shatru = Great Enemy).</p>
        <div class="data-table-wrap">
          <table class="data-table maitri-table">
            <thead>
              <tr>
                <th>Planet ↓ / Toward →</th>
                ${seven.map((p) => `<th>${esc(Lore.PLANETS[p].abbr)}</th>`).join('')}
              </tr>
            </thead>
            <tbody>
              ${rows.map((r) => `
                <tr>
                  <td><strong>${esc(r.planet)}</strong></td>
                  ${r.cells.map((c) => {
                    const b = shortRel(c.relation);
                    return `<td><span class="badge ${b.cls}" style="font-size:0.68rem; white-space:nowrap;">${esc(b.lbl)}</span></td>`;
                  }).join('')}
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  const VARGA_WEALTH_CHANNELS = {
    Sun: 'leadership roles, personal authority, independent ownership & reputation',
    Moon: 'client trust, hospitality, caregiving, family networks & adaptable cash flow',
    Mars: 'engineering, property/real estate, bold execution & competitive drive',
    Mercury: 'trade, finance/analytics, writing, teaching & smart negotiations',
    Jupiter: 'advisory, education, mentoring, ethics & long-term institutional trust',
    Venus: 'design, partnerships, media, aesthetics & value-driven diplomacy',
    Saturn: 'steady operations, long-term compounding, systems & durable assets',
    Rahu: 'modern technology, foreign markets, media reach & unconventional growth',
    Ketu: 'deep niche expertise, specialized research & independent consulting'
  };

  function buildVargaPersonalReading(vargaKey, kundali) {
    const vk = vargaKey || 'D1';
    const v = (kundali.vargas && kundali.vargas[vk]) || kundali.vargas.D1;
    const ascR = Lore.RASHIS[v.ascSign];
    const traits3 = ascR.traits.split(',').slice(0, 3).map((s) => s.trim().toLowerCase()).join(', ');
    const traits2 = ascR.traits.split(',').slice(0, 2).map((s) => s.trim().toLowerCase()).join(' and ');
    const vargottama = Lore.PLANET_ORDER.filter((pid) => kundali.planets[pid] && kundali.planets[pid].isVargottama);
    const listPlanetsInV = (houseList) => Lore.PLANET_ORDER.filter((pid) => houseList.includes(v.planets[pid].house));

    if (vk === 'D2') {
      const sunPlanets = Lore.PLANET_ORDER.filter((pid) => v.planets[pid].signIdx === 4);
      const moonPlanets = Lore.PLANET_ORDER.filter((pid) => v.planets[pid].signIdx === 3);
      const isSunAsc = v.ascSign === 4;
      const sunCount = sunPlanets.length;
      const moonCount = moonPlanets.length;

      let balanceHeadline = `Balanced earning & saving style (${sunCount} Sun Hora · ${moonCount} Moon Hora)`;
      let humanNarrative = `Your wealth style blends active self-started income with calm saving and collaboration.`;
      let practicalTip = `Pair your natural relationship-based income (${moonCount} Moon Hora planets) with clear pricing and self-advocacy (${sunCount} Sun Hora planets).`;

      if (sunCount > moonCount) {
        balanceHeadline = `Action-driven earner: you grow wealth best through personal initiative (${sunCount} in Sun Hora vs. ${moonCount} in Moon Hora)`;
        humanNarrative = `With more planets in Sun Hora (Leo), money flows strongest when you take visible ownership, lead projects, or build something under your own name—rather than staying quietly in the background.`;
        practicalTip = `Set up automatic savings/investments right when income arrives, because Sun Hora energy earns fast through boldness and also spends readily on growth.`;
      } else if (moonCount > sunCount) {
        balanceHeadline = `Trust & retention builder: your wealth compounds through steady relationships (${moonCount} in Moon Hora vs. ${sunCount} in Sun Hora)`;
        humanNarrative = `With more planets in Moon Hora (Cancer), prosperity builds most reliably through loyal partnerships, client trust, advisory value, and calm long-term compounding—not high-stress speculative chasing.`;
        practicalTip = `Lean on your Moon Hora strength for steady retention, while consciously using your Sun Hora planets (${sunPlanets.join(', ') || ascR.ruler}) so you don’t undercharge for your work.`;
      }

      const fmtGroup = (arr) => arr.length
        ? arr.map((pid) => `<li><strong>${entityLink('planet', pid, pid)}:</strong> brings income through ${esc(VARGA_WEALTH_CHANNELS[pid] || 'steady effort')}.</li>`).join('')
        : `<li class="muted">No planets sit in this half of D2—use the opposite half as your primary wealth channel.</li>`;

      return {
        shortLabel: 'D2 Wealth Chart (Hora)',
        badge: '💰 D2 Wealth Chart',
        headline: balanceHeadline,
        html: `
          <p class="prose-block" style="margin:0 0 8px;">
            <strong>What this means for you:</strong> Your Wealth Rising Sign is <strong>${esc(ascR.english)} (${esc(ascR.id)})</strong>—so your core money mindset leans toward <strong>${isSunAsc ? 'independent initiative, personal drive, and owning your decisions' : 'people trust, careful saving, emotional security, and collaborative growth'}</strong>. ${esc(humanNarrative)}
          </p>
          <div class="grid-2" style="margin:8px 0;">
            <div class="step-box" style="border-left:3px solid var(--saffron);">
              <div class="step-box-label">☀️ How You Actively Earn (${sunCount} Sun Hora)</div>
              <ul class="guide-list" style="margin:4px 0 0; font-size:0.81rem;">${fmtGroup(sunPlanets)}</ul>
            </div>
            <div class="step-box" style="border-left:3px solid var(--benefic);">
              <div class="step-box-label">🌙 How You Grow &amp; Keep Wealth (${moonCount} Moon Hora)</div>
              <ul class="guide-list" style="margin:4px 0 0; font-size:0.81rem;">${fmtGroup(moonPlanets)}</ul>
            </div>
          </div>
        `,
        practicalTip
      };
    }

    if (vk === 'D9') {
      const h7Sign = Lore.RASHIS[(v.ascSign + 6) % 12];
      const h7Lord = h7Sign.ruler;
      const h7LordH = v.planets[h7Lord].house;
      const venH = v.planets.Venus.house;
      const jupH = v.planets.Jupiter.house;
      return {
        shortLabel: 'D9 Marriage & Maturity (Navamsa)',
        badge: '💍 D9 Marriage & Maturity',
        headline: `D9 Rising in ${ascR.english} (${ascR.id}) · Partnership tone: ${h7Sign.english}`,
        html: `
          <p class="prose-block" style="margin:0 0 8px;">
            <strong>What this means for you:</strong> D9 shows how your personality matures over time and what feels deeply natural in long-term commitment. With <strong>${esc(ascR.english)}</strong> rising here (${esc(traits2)}), you bond best through shared values rather than surface charm. Your <strong>Partnership House (D9 H7)</strong> falls in <strong>${esc(h7Sign.english)}</strong>, guided by <strong>${entityLink('planet', h7Lord, h7Lord)}</strong> in House ${h7LordH}—pointing toward a partner dynamic that values ${esc(h7Sign.traits.split(',').slice(0, 2).join(' and ').toLowerCase())}.
          </p>
          <p class="prose-block muted" style="margin:0 0 6px; font-size:0.86rem;">
            <strong>Lasting chart strengths:</strong> ${vargottama.length ? `<strong>${vargottama.join(', ')}</strong> sit in the exact same sign in both D1 and D9 (<em>Vargottama</em>), making those traits steady and dependable as you mature.` : `Venus sits in D9 House ${venH} and Jupiter in D9 House ${jupH}, showing warmth and wisdom grow stronger through honest communication.`}
          </p>
        `,
        practicalTip: `Look closely at House 7 and Venus (H${venH}) in this D9 chart to see what keeps long-term relationships balanced and supportive.`
      };
    }

    if (vk === 'D10') {
      const h10Sign = Lore.RASHIS[(v.ascSign + 9) % 12];
      const h10Lord = h10Sign.ruler;
      const h10LordH = v.planets[h10Lord].house;
      const careerDrivers = listPlanetsInV([1, 6, 10, 11]);
      return {
        shortLabel: 'D10 Career & Work (Dasamsa)',
        badge: '💼 D10 Career Chart',
        headline: `D10 Rising in ${ascR.english} · Career Crown (H10) in ${h10Sign.english}`,
        html: `
          <p class="prose-block" style="margin:0 0 8px;">
            <strong>What this means for you:</strong> D10 zooms strictly into your profession, reputation, and everyday work style. With <strong>${esc(ascR.english)}</strong> rising in D10, you thrive in roles that lean on <strong>${esc(traits3)}</strong>. Your <strong>D10 Career House (H10 in ${esc(h10Sign.english)})</strong> is steered by <strong>${entityLink('planet', h10Lord, h10Lord)}</strong> from D10 House ${h10LordH}, shaping where public respect and momentum build naturally.
          </p>
          <p class="prose-block muted" style="margin:0 0 6px; font-size:0.86rem;">
            <strong>Your strongest work levers here:</strong> ${careerDrivers.length ? careerDrivers.map((p) => `${entityLink('planet', p, p)} (H${v.planets[p].house})`).join(', ') : 'Steady consistent execution across Houses 2, 5, and 9'}.
          </p>
        `,
        practicalTip: `Tap House 10 or House 1 in this D10 chart to inspect the planets directly steering your career reputation.`
      };
    }

    if (vk === 'Chandra') {
      const cH4 = Lore.RASHIS[(v.ascSign + 3) % 12];
      const cH7 = Lore.RASHIS[(v.ascSign + 6) % 12];
      const moonNak = kundali.planets.Moon.nakshatra;
      return {
        shortLabel: 'Chandra Moon Chart',
        badge: '🌙 Chandra Moon Chart',
        headline: `Emotional home in ${ascR.english} (${ascR.id}) · ${moonNak.id} Nakshatra`,
        html: `
          <p class="prose-block" style="margin:0 0 8px;">
            <strong>What this means for you:</strong> Your Moon Chart reads life from the inside out—how work, people, and daily transits actually <em>feel</em> emotionally (and works reliably even if exact birth clock time isn’t known). With Moon in <strong>${esc(ascR.english)} (${esc(moonNak.id)})</strong>, you naturally seek ${esc(traits2)} in your inner rhythm, while peace at home (Chandra H4 in ${esc(cH4.english)}) and emotional bonding (Chandra H7 in ${esc(cH7.english)}) shape your daily mood.
          </p>
        `,
        practicalTip: `Notice planets in Houses 1, 4, 7, and 10 of this Moon chart—those are the triggers you feel fastest during weekly transits.`
      };
    }

    if (vk === 'D4') {
      const h4Sign = Lore.RASHIS[(v.ascSign + 3) % 12];
      const h4Lord = h4Sign.ruler;
      return {
        shortLabel: 'D4 Home & Assets (Chaturthamsa)',
        badge: '🏠 D4 Home & Assets',
        headline: `Home & property style: ${ascR.english} · D4 H4 in ${h4Sign.english}`,
        html: `
          <p class="prose-block" style="margin:0 0 8px;">
            <strong>What this means for you:</strong> D4 looks at living stability, real estate, vehicles, and peace of mind. With <strong>${esc(ascR.english)}</strong> rising and D4 House 4 in <strong>${esc(h4Sign.english)}</strong> (guided by <strong>${entityLink('planet', h4Lord, h4Lord)}</strong> in D4 House ${v.planets[h4Lord].house}), settled comfort grows when your environment reflects ${esc(traits2)}.
          </p>
        `,
        practicalTip: `Look at D4 Moon (H${v.planets.Moon.house}) and Venus (H${v.planets.Venus.house}) for timing property upgrades or creating a calmer home base.`
      };
    }

    if (vk === 'D7') {
      const h5Sign = Lore.RASHIS[(v.ascSign + 4) % 12];
      const h5Lord = h5Sign.ruler;
      return {
        shortLabel: 'D7 Creativity & Children (Saptamsa)',
        badge: '🌱 D7 Creativity & Legacy',
        headline: `Creative legacy in ${ascR.english} · D7 H5 in ${h5Sign.english}`,
        html: `
          <p class="prose-block" style="margin:0 0 8px;">
            <strong>What this means for you:</strong> D7 highlights creative projects, joy, mentoring, and children. With D7 House 5 in <strong>${esc(h5Sign.english)}</strong> steered by <strong>${entityLink('planet', h5Lord, h5Lord)}</strong> in House ${v.planets[h5Lord].house} and Jupiter in D7 House ${v.planets.Jupiter.house}, creative fulfillment grows naturally when you build or mentor with ${esc(traits2)}.
          </p>
        `,
        practicalTip: `Carve out steady space for teaching, creative play, or hands-on projects backed by D7 House 5 & Jupiter.`
      };
    }

    if (vk === 'D12') {
      return {
        shortLabel: 'D12 Parents & Lineage (Dwadasamsa)',
        badge: '🌳 D12 Parents & Heritage',
        headline: `Lineage lens in ${ascR.english} · Sun in D12 H${v.planets.Sun.house}, Moon in D12 H${v.planets.Moon.house}`,
        html: `
          <p class="prose-block" style="margin:0 0 8px;">
            <strong>What this means for you:</strong> D12 reflects inherited strengths, family traditions, and bonds with parents and elders. With <strong>${esc(ascR.english)}</strong> rising here, Sun in D12 House ${v.planets.Sun.house}, and Moon in D12 House ${v.planets.Moon.house}, family roots shape your sense of duty (${esc(traits2)}) while giving you clear lessons to carry forward in your own way.
          </p>
        `,
        practicalTip: `Tap House 4 (mother/roots) and House 9 (father/elders) in this D12 chart to see which planets color your family legacy.`
      };
    }

    return {
      shortLabel: 'D1 Main Birth Chart (Lagna)',
      badge: '☸ D1 Main Birth Chart',
      headline: `Overall Life Blueprint — ${ascR.english} (${ascR.id}) Rising`,
      html: '',
      practicalTip: ''
    };
  }

  const HOUSE_VARGA_MATCH = {
    1: { vk: 'Chandra', label: 'Chandra Moon Chart' },
    2: { vk: 'D2', label: 'D2 Wealth (Hora) Chart' },
    3: { vk: 'D10', label: 'D10 Career (Dasamsa) Chart' },
    4: { vk: 'D4', label: 'D4 Home & Property Chart' },
    5: { vk: 'D7', label: 'D7 Creativity & Children Chart' },
    6: { vk: 'D10', label: 'D10 Career & Daily Work Chart' },
    7: { vk: 'D9', label: 'D9 Marriage & Partnership Chart' },
    8: { vk: 'D9', label: 'D9 Soul & Longevity Chart' },
    9: { vk: 'D12', label: 'D12 Heritage & Dharma Chart' },
    10: { vk: 'D10', label: 'D10 Career (Dasamsa) Chart' },
    11: { vk: 'D2', label: 'D2 Gains & Wealth (Hora) Chart' },
    12: { vk: 'D12', label: 'D12 Lineage & Reflection Chart' }
  };

  function titleCaseShort(str) {
    return String(str || '').trim().replace(/(^|\s)\S/g, (m) => m.toUpperCase());
  }

  function ordinalNum(n) {
    const num = Number(n) || 1;
    if (num % 100 >= 11 && num % 100 <= 13) return `${num}th`;
    if (num % 10 === 1) return `${num}st`;
    if (num % 10 === 2) return `${num}nd`;
    if (num % 10 === 3) return `${num}rd`;
    return `${num}th`;
  }

  function learnTermBtn(topicId, label) {
    return `<button type="button" class="jyotish-term-link" data-open-guide="${esc(topicId)}">${esc(label)}</button>`;
  }

  function buildStructuredHouseAnalysisHtml(hObj, kundali, activeChain) {
    const chain = activeChain || [];
    const md = chain[0] || { planet: 'Current' };
    const ad = chain[1] || md;
    const hNum = hObj.house;
    const ordH = ordinalNum(hNum);
    const shortLabels = (ChartSVG && ChartSVG.HOUSE_SHORT_LABELS) || {
      1: 'Self', 2: 'Wealth', 3: 'Effort', 4: 'Home', 5: 'Mind', 6: 'Health',
      7: 'Partner', 8: 'Change', 9: 'Luck', 10: 'Career', 11: 'Gains', 12: 'Rest'
    };
    const domainShort = (hObj.plainDomain || hObj.bhava.significations || shortLabels[hNum] || '').split(',').slice(0, 2).map((s) => s.trim()).join(' & ');
    const lordTargetDomain = (kundali.houses[hObj.lordPlacedHouse - 1].plainDomain || '').split(',')[0].trim();
    const residents = hObj.residents || [];
    const vargaLink = HOUSE_VARGA_MATCH[hNum] || { vk: 'D9', label: 'D9 Navamsa Chart' };
    const isUnknownTime = Boolean(kundali.birthInput && kundali.birthInput.unknownTime);
    const savBindus = kundali.sav && kundali.sav.savByHouse && kundali.sav.savByHouse[hNum - 1]
      ? kundali.sav.savByHouse[hNum - 1].bindus
      : null;

    // Header Occupants & Ruler badges
    const occupantsSummaryHtml = residents.length
      ? residents.map((r) => entityLink('planet', r.id, `${r.info.symbol} ${r.id}`)).join(', ')
      : 'None (Empty house)';

    // What this house represents (beginner-friendly traditional significance)
    const representsText = `Traditionally known as ${hObj.bhava.name} (${hObj.bhava.group}), the ${ordH} house is associated with ${hObj.bhava.significations.toLowerCase()}. Natural significator (Karaka): ${hObj.bhava.karaka}.`;

    // What makes this house interesting in this chart?
    let interestingIntro = '';
    if (residents.length === 1) {
      const r = residents[0];
      const ownTxt = r.id === hObj.lordId ? `its own sign ${hObj.rashi.english} (Swakshetra)` : `${hObj.rashi.english} (${r.dignity})`;
      interestingIntro = `${r.id} is placed in ${ownTxt} inside your ${ordH} house (${domainShort}), while house ruler ${hObj.lordId} ${r.id === hObj.lordId ? 'reinforces this house directly from within' : `operates from House ${hObj.lordPlacedHouse} (${lordTargetDomain})`}.${r.retrograde && r.id !== 'Rahu' && r.id !== 'Ketu' ? ' Retrograde motion adds an intensified, revisited quality recognized across Jyotish traditions.' : ''}${hObj.incomingAspects.length ? ` This house also receives ${hObj.incomingAspects.length} incoming planetary aspect${hObj.incomingAspects.length > 1 ? 's' : ''} (${hObj.incomingAspects.map((a) => a.fromPlanet).join(', ')}).` : ''}`;
    } else if (residents.length >= 2) {
      const names = residents.map((r) => r.id === hObj.lordId ? `${r.id} (occupying its own sign ${hObj.rashi.english})` : `${r.id} (${r.dignity})`);
      interestingIntro = `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]} occupy ${hObj.rashi.english} together in your ${ordH} house (${domainShort}). Rather than acting separately, their themes merge here and interact closely with ${hObj.lordId}'s house governance.`;
    } else {
      interestingIntro = `No planets occupy your ${ordH} house (${hObj.rashi.english}) directly. In Vedic astrology, an empty house is neither weak nor automatically trouble-free—its results are evaluated through house ruler ${hObj.lordId} (placed in House ${hObj.lordPlacedHouse}: ${lordTargetDomain}), natural Karaka (${hObj.bhava.karaka})${hObj.incomingAspects.length ? `, incoming aspects from ${hObj.incomingAspects.map((a) => a.fromPlanet).join(' and ')}` : ''}, and active Dashas.`;
    }

    // 1. Sign influence
    const signTraits = hObj.rashi.traits.split(',').slice(0, 3).map((s) => s.trim().toLowerCase()).join(', ');
    const signInfluenceText = `${hObj.rashi.english} (${hObj.rashi.id}, a ${hObj.rashi.element} · ${hObj.rashi.modality} sign) shapes how your ${ordH} house themes express. This sign traditionally encourages a tone that is ${signTraits}.`;

    // 2. House ruler's influence
    const lordP = hObj.lordPlanet;
    const lordRuled = (lordP.funcNature && lordP.funcNature.ruledHouses) || [];
    const lordCondBits = [lordP.dignity];
    if (lordP.retrograde && lordP.id !== 'Rahu' && lordP.id !== 'Ketu') lordCondBits.push('Retrograde (tradition-dependent intensity)');
    if (lordP.combust) lordCondBits.push(`Combust (${lordP.sunOrb.toFixed(1)}° from Sun)`);
    if (lordP.isVargottama) lordCondBits.push('Vargottama in D9');
    const rulerInfluenceText = `Because ${hObj.rashi.english} occupies your ${ordH} house, ${hObj.lordId} acts as the house ruler (${hObj.lordId} also rules ${lordRuled.length > 1 ? `Houses ${lordRuled.join(' & ')}` : `House ${hNum}`}). ${hObj.lordId} is placed in House ${hObj.lordPlacedHouse} (${lordTargetDomain}) in ${lordP.rashi.english} (${lordCondBits.join('; ')}). This connects outcomes of ${domainShort.toLowerCase()} with ${lordTargetDomain.toLowerCase()}, depending on overall chart support and Dasha timing.`;

    // 3. Planetary influence (each occupant individually, or explicit empty-house note)
    let planetaryInfluenceHtml = '';
    if (residents.length) {
      planetaryInfluenceHtml = residents.map((r) => {
        const ded = kundali.deductions && kundali.deductions[r.id];
        const simpleReading = (ded && ded.matrixEntry && ded.matrixEntry.simpleSummary) || (PLANET_PLAIN_SIGNIF[r.id] || '');
        const isLord = r.id === hObj.lordId;
        const condNotes = [r.dignity];
        if (r.retrograde && r.id !== 'Rahu' && r.id !== 'Ketu') condNotes.push('Retrograde (Vakri — tradition-dependent interpretation)');
        if (r.combust) condNotes.push(`Combust (${r.sunOrb.toFixed(1)}° from Sun)`);
        if (r.isVargottama) condNotes.push('Vargottama');
        return `
          <div style="margin-top:6px; padding-top:6px; border-top:1px dashed var(--border-subtle);">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:4px;">
              <strong><span style="color:${r.aspectColor || 'var(--saffron)'};">●</span> ${entityLink('planet', r.id, `${r.info.symbol} ${r.id}`)} ${isLord ? '(House Ruler)' : ''}</strong>
              <span class="badge badge-neutral font-mono">${esc(r.dms)} · ${esc(condNotes[0])}</span>
            </div>
            <div style="font-size:0.84rem; margin-top:3px; line-height:1.52;">
              ${esc(simpleReading)} <span class="muted">(${esc(r.id)} holds ${esc(condNotes.join(', '))} and is traditionally associated with ${esc(PLANET_PLAIN_SIGNIF[r.id] || r.info.karakatvas.toLowerCase())}.)</span>
            </div>
          </div>
        `;
      }).join('');
    } else {
      planetaryInfluenceHtml = `
        <div style="font-size:0.85rem; line-height:1.55;">
          No planets occupy your ${ordH} house directly. In Parashari Jyotish, empty houses can still be highly active or sensitive depending on house ruler <strong>${entityLink('planet', hObj.lordId, hObj.lordId)}</strong> (in House ${hObj.lordPlacedHouse}), natural significator (${esc(hObj.bhava.karaka)}), and transiting/Dasha triggers.
        </div>
      `;
    }

    // 4. Combined interpretation
    let combinedText = '';
    if (hObj.conjunction && hObj.conjunction.primary) {
      const y = hObj.conjunction.primary;
      const orbNote = y.orb <= 8 ? `a relatively close ${y.orb.toFixed(1)}° orb` : `a wider ${y.orb.toFixed(1)}° separation within the same sign`;
      combinedText = `${residents.map((r) => r.id).join(' + ')} share ${hObj.rashi.english} (${orbNote}, ${y.pairData.name}), filtered through house ruler ${hObj.lordId} in House ${hObj.lordPlacedHouse}. Together, this combination may indicate ${y.pairData.mastery.charAt(0).toLowerCase() + y.pairData.mastery.slice(1)} A balanced approach helps manage potential tension (${y.pairData.shadow.charAt(0).toLowerCase() + y.pairData.shadow.slice(1)}).`;
    } else if (residents.length === 1 && hObj.incomingAspects.length) {
      const r = residents[0];
      const topInc = hObj.incomingAspects[0];
      combinedText = `${r.id} in ${hObj.rashi.english} interacts with house ruler ${hObj.lordId} (H${hObj.lordPlacedHouse}) and receives ${topInc.fromPlanet}'s ${topInc.offsetShort} aspect from House ${topInc.fromHouse}. This synthesis can be interpreted as blending ${domainShort.toLowerCase()} with ${topInc.chemistryBadge.toLowerCase()} (${topInc.plainReading}).`;
    } else if (residents.length === 1) {
      const r = residents[0];
      combinedText = `With ${r.id} occupying your ${ordH} house in ${hObj.rashi.english} and ruler ${hObj.lordId} placed in House ${hObj.lordPlacedHouse}, themes of ${domainShort.toLowerCase()} may express through ${PLANET_PLAIN_SIGNIF[r.id] || r.info.karakatvas.toLowerCase()} shaped by ${lordTargetDomain.toLowerCase()}.`;
    } else {
      combinedText = `Because ${hObj.lordId} governs ${hObj.rashi.english} from House ${hObj.lordPlacedHouse} (${lordTargetDomain})${hObj.incomingAspects.length ? ` while ${hObj.incomingAspects.map((a) => a.fromPlanet).join(', ')} aspect this house` : ''}, this life area may develop most noticeably whenever themes of House ${hObj.lordPlacedHouse} or ${hObj.lordId}'s Dasha periods become active.`;
    }

    // 5. Supporting influences (Aspects, Conjunctions, SAV, Varga)
    const supportBits = [];
    if (hObj.conjunction && hObj.conjunction.primary) {
      supportBits.push(`<li><strong>Conjunction (${learnTermBtn('yuti-drishti', 'Yuti')}):</strong> ${esc(residents.map((r) => r.id).join(' + '))} within <span class="font-mono">${hObj.conjunction.primary.orb.toFixed(1)}°</span> (${esc(hObj.conjunction.primary.pairData.name)}).</li>`);
    }
    if (hObj.incomingAspects.length) {
      supportBits.push(`<li><strong>Incoming ${learnTermBtn('yuti-drishti', 'Drishti (Aspects)')}:</strong> ${hObj.incomingAspects.map((a) => `${entityLink('planet', a.fromPlanet, a.fromPlanet)} casts a ${esc(a.offsetShort)} aspect from H${a.fromHouse} (${esc(a.chemistryBadge)})`).join('; ')}.</li>`);
    } else {
      supportBits.push(`<li><strong>Incoming Drishti:</strong> None directly into House ${hNum}; influence centers on ruler ${entityLink('planet', hObj.lordId, hObj.lordId)} and natural Karaka (${esc(hObj.bhava.karaka)}).</li>`);
    }
    if (hObj.outgoingAspects.length) {
      supportBits.push(`<li><strong>Outgoing Aspects:</strong> Occupants project aspects onto ${hObj.outgoingAspects.map((a) => `${entityLink('house', a.toHouse, `H${a.toHouse}`)}`).join(', ')}.</li>`);
    }
    if (savBindus !== null) {
      supportBits.push(`<li><strong>${learnTermBtn('yogas', 'Sarvashtakavarga (SAV)')} Context:</strong> <span class="font-mono">${savBindus} Bindus</span> (28+ is traditionally considered above average quantitative support; interpreted alongside lordship &amp; Dasha).</li>`);
    }

    // 6. Factors requiring further examination
    const examItems = [];
    (residents.length ? residents : [lordP]).forEach((pl) => {
      const retroTxt = (pl.retrograde && pl.id !== 'Rahu' && pl.id !== 'Ketu') ? ', Retrograde (Vakri — interpretation varies by school)' : '';
      const combTxt = pl.combust ? `, Combust (${pl.sunOrb.toFixed(1)}° from Sun)` : '';
      examItems.push(`<li><strong>Planetary degree &amp; condition (${entityLink('planet', pl.id, pl.id)}):</strong> <span class="font-mono">${esc(pl.dms)}</span> in ${esc(pl.rashi.english)} (${esc(pl.nakshatra.id)} P${pl.pada}); Dignity: ${esc(pl.dignity)} (${esc(pl.dignitySystem)})${esc(retroTxt)}${esc(combTxt)}.</li>`);
    });
    if (hObj.conjunction && hObj.conjunction.primary) {
      examItems.push(`<li><strong>Conjunction strength:</strong> Angular separation is <span class="font-mono">${hObj.conjunction.primary.orb.toFixed(1)}°</span> (tight orbs &lt;5° traditionally indicate stronger mutual blending).</li>`);
    }
    const ruledByInvolved = (residents.length ? residents : [lordP]).map((pl) => {
      const rh = (pl.funcNature && pl.funcNature.ruledHouses) || [];
      return rh.length
        ? `${esc(pl.id)} rules ${rh.map((x) => `H${x}`).join(' & ')}`
        : `${esc(pl.id)} is a shadow node (evaluated via ${esc(pl.signRuler)} in H${kundali.planets[pl.signRuler].d1House})`;
    }).join(' · ');
    examItems.push(`<li><strong>House lordships &amp; Bhavat Bhavam:</strong> ${ruledByInvolved}; ${esc(hObj.lordId)} sits ${ordinalNum(hObj.bhavatBhavamDist)} from House ${hNum}.</li>`);
    const activeDashaMatch = residents.some((r) => r.id === md.planet || r.id === ad.planet) || hObj.lordId === md.planet || hObj.lordId === ad.planet;
    examItems.push(`<li><strong>${learnTermBtn('dasha', 'Dasha & Antardasha')} timing:</strong> Currently in <strong>${esc(md.planet)}–${esc(ad.planet)}</strong> (${activeDashaMatch ? 'directly activates a planet linked to this house now' : `themes unfold more visibly during ${esc(residents[0] ? residents[0].id : hObj.lordId)} sub-periods`}) · <button type="button" class="fd-link-btn" data-switch-tab="dasha">Open Dasha Timeline →</button></li>`);
    examItems.push(`<li><strong>${learnTermBtn('varga', 'Divisional chart')} context:</strong> <button type="button" class="fd-link-btn" data-varga-pick="${esc(vargaLink.vk)}">Inspect ${esc(vargaLink.label)} →</button> (exact Shadbala/planetary war weights are not calculated here and remain nuance for advanced analysis).</li>`);
    if (isUnknownTime) {
      examItems.push(`<li><strong>Missing birth clock time notice:</strong> This chart uses a 12:00 PM noon fallback, so Ascendant-dependent house boundaries and rulers may shift by actual birth hour.</li>`);
    }

    // 7. Learning takeaway
    let learningPrinciple = '';
    if (!residents.length) {
      learningPrinciple = `An empty house never means an empty or trouble-free life area: Jyotish evaluates it through its sign ruler (${hObj.lordId}), house aspects, natural significator (${hObj.bhava.karaka}), and Dasha timing.`;
    } else if (residents.length >= 2) {
      learningPrinciple = `When multiple planets share one house (Yuti), their significations and house lordships blend—and degree closeness plus house ruler condition determine which theme leads.`;
    } else {
      learningPrinciple = `No single placement operates alone: a planet in House ${hNum} delivers results shaped by the sign it occupies, the condition of house ruler ${hObj.lordId}, and the other houses it rules.`;
    }

    // Expandable "Why this interpretation?" reasoning chain
    const whySupporting = [];
    if (residents.some((r) => r.id === hObj.lordId)) whySupporting.push(`${hObj.lordId} sits in its own sign ${hObj.rashi.english}, anchoring House ${hNum} themes directly.`);
    if (hObj.lordPlanet.dignityScore >= 1) whySupporting.push(`House ruler ${hObj.lordId} holds supportive dignity (${hObj.lordPlanet.dignity}) in House ${hObj.lordPlacedHouse}.`);
    if (hObj.incomingAspects.some((a) => a.type === 'benefic')) whySupporting.push(`Benefic aspect support (${hObj.incomingAspects.filter((a) => a.type === 'benefic').map((a) => a.fromPlanet).join(', ')}) arrives into House ${hNum}.`);
    if (!whySupporting.length) whySupporting.push(`Sign ruler ${hObj.lordId} and ${savBindus || 'house'} Ashtakavarga alignment provide the structural baseline.`);

    const whyModifying = [];
    if (residents.some((r) => r.id === 'Rahu' || r.id === 'Ketu')) whyModifying.push(`Shadow node presence (Rahu/Ketu) amplifies or unorthodoxly redirects the sign's themes; node classification depends on its dispositor ${hObj.lordId}.`);
    if (residents.some((r) => r.dignityScore < 0) || hObj.lordPlanet.dignityScore < 0) whyModifying.push(`Challenging sign/compound dignity introduces friction requiring patience and conscious channel selection.`);
    if (residents.some((r) => (r.retrograde && r.id !== 'Rahu' && r.id !== 'Ketu') || r.combust)) whyModifying.push(`Retrograde or combust condition alters outward visibility (classical schools weigh these nuances carefully).`);
    if (hObj.incomingAspects.some((a) => a.type === 'malefic')) whyModifying.push(`Malefic aspect pressure (${hObj.incomingAspects.filter((a) => a.type === 'malefic').map((a) => a.fromPlanet).join(', ')}) adds drive, tests, or urgency.`);
    if (!whyModifying.length) whyModifying.push(`No harsh inward aspects or debilitation dominate here, though results still await timing triggers.`);

    const whyUncertain = isUnknownTime
      ? `Exact birth clock time is marked unknown (noon fallback), making Ascendant sign, house number assignments, and fine Varga placements uncertain.`
      : `Full quantitative Shadbala strength, exact house-cusp Bhava Chalit shifts, and real-time transit double-triggers are not auto-weighted into one score here—always verify during active ${residents[0] ? residents[0].id : hObj.lordId} Dasha periods and the matching ${vargaLink.vk} chart.`;

    return `
      <div class="structured-house-analysis">
        <div class="house-analysis-kicker">
          <span class="font-mono" style="letter-spacing:0.06em; font-size:0.74rem; color:var(--saffron); font-weight:700;">${esc(hObj.rashi.id.toUpperCase())} · ${esc(hObj.rashi.english.toUpperCase())} · ${esc(hObj.bhava.name.toUpperCase())}</span>
          ${savBindus !== null ? `<span class="badge badge-neutral">SAV: ${savBindus} Bindus</span>` : ''}
        </div>

        <div class="house-meta-strip">
          <div class="house-meta-cell"><span class="muted">Sign:</span> <strong>${entityLink('rashi', hObj.rashi.index, `${hObj.rashi.english} (${hObj.rashi.id})`)}</strong></div>
          <div class="house-meta-cell"><span class="muted">House ruler:</span> <strong>${entityLink('planet', hObj.lordId, hObj.lordId)}</strong> <span class="muted">(in H${hObj.lordPlacedHouse})</span></div>
          <div class="house-meta-cell"><span class="muted">House occupants:</span> <strong>${occupantsSummaryHtml}</strong></div>
        </div>

        <div class="step-box" style="margin-bottom:8px;">
          <div class="step-box-label">What This House Represents</div>
          <div style="font-size:0.86rem; line-height:1.54;">${esc(representsText)}</div>
        </div>

        <div class="step-box" style="margin-bottom:10px; border-left:3.5px solid var(--saffron);">
          <div class="step-box-label">What Makes This House Interesting in This Chart?</div>
          <div style="font-size:0.87rem; line-height:1.56;">${esc(interestingIntro)}</div>
        </div>

        <details class="why-interp-details">
          <summary>
            <span>🧠 Why this interpretation? <span class="muted" style="font-weight:400; font-size:0.78rem;">(How this chart builds the reading)</span></span>
            <span class="muted" style="font-size:0.78rem;">Expand reasoning ▾</span>
          </summary>
          <div class="why-interp-body">
            <div><strong>How factors connect here:</strong> Sign ${esc(hObj.rashi.english)} sets the style; ${entityLink('planet', hObj.lordId, hObj.lordId)} acts as ruler from House ${hObj.lordPlacedHouse} (${esc(lordTargetDomain)})${lordRuled.length > 1 ? ` while also governing Houses ${lordRuled.join(' & ')}` : ''}; ${residents.length ? `${residents.map((r) => r.id).join(' & ')} occupy House ${hNum} and bring their own karakatvas and lordships directly into play` : `no planet occupies House ${hNum}, so ruler ${hObj.lordId} and incoming aspects carry the interpretation`}.</div>
            <div><strong>Supporting factors:</strong> ${esc(whySupporting.join(' '))}</div>
            <div><strong>Complicating / modifying factors:</strong> ${esc(whyModifying.join(' '))}</div>
            <div><strong>Missing or uncertain information:</strong> ${esc(whyUncertain)}</div>
            <div><strong>What an astrologer checks next:</strong> Degree closeness between planets, ${learnTermBtn('dasha', 'Vimshottari/Yogini Dasha')} activation, and the ${learnTermBtn('varga', vargaLink.label)}.</div>
          </div>
        </details>

        <div class="house-analysis-list">
          <div class="step-box" style="margin-bottom:8px;">
            <div style="font-weight:700; margin-bottom:4px;">1. Sign influence — ${esc(hObj.rashi.english)} (${learnTermBtn('kundali', 'Rashi basics →')})</div>
            <div style="font-size:0.85rem; line-height:1.54;">${esc(signInfluenceText)}</div>
          </div>

          <div class="step-box" style="margin-bottom:8px;">
            <div style="font-weight:700; margin-bottom:4px;">2. House ruler's influence — ${entityLink('planet', hObj.lordId, hObj.lordId)}</div>
            <div style="font-size:0.85rem; line-height:1.54;">${esc(rulerInfluenceText)}</div>
          </div>

          <div class="step-box" style="margin-bottom:8px;">
            <div style="font-weight:700; margin-bottom:4px;">3. Planetary influence (${residents.length ? `${residents.length} occupant${residents.length > 1 ? 's' : ''}` : 'Empty house assessment'})</div>
            ${planetaryInfluenceHtml}
          </div>

          <div class="step-box" style="margin-bottom:8px; background:var(--saffron-soft);">
            <div style="font-weight:700; margin-bottom:4px;">4. Combined interpretation</div>
            <div style="font-size:0.85rem; line-height:1.55;">${esc(combinedText)}</div>
          </div>

          <div class="step-box" style="margin-bottom:8px;">
            <div style="font-weight:700; margin-bottom:4px;">5. Supporting influences</div>
            <ul class="guide-list" style="margin:0; font-size:0.83rem; line-height:1.52;">${supportBits.join('')}</ul>
          </div>

          <div class="step-box" style="margin-bottom:8px;">
            <div style="font-weight:700; margin-bottom:4px;">6. Factors requiring further examination</div>
            <ul class="guide-list" style="margin:0; font-size:0.83rem; line-height:1.52;">${examItems.join('')}</ul>
          </div>

          <div class="step-box" style="margin-bottom:8px; border-left:3.5px solid var(--marigold);">
            <div style="font-weight:700; margin-bottom:4px;">7. Learning takeaway</div>
            <div style="font-size:0.85rem; line-height:1.54;">${esc(learningPrinciple)}</div>
            <div class="reading-learn-row">
              <span class="muted" style="font-size:0.76rem;">Learn more:</span>
              ${readDetailBtn('kundali', 'Kundali 101 →')}
              ${readDetailBtn('yuti-drishti', 'Aspects & Conjunctions →')}
              ${readDetailBtn(vargaLink.vk === 'D2' || vargaLink.vk === 'D9' || vargaLink.vk === 'D10' ? 'varga' : 'dasha', 'Timing & Divisional Charts →')}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  /**
   * 2. JANMA KUNDALI (CHART + SIMPLE VIEW + STUDY MODE DEDUCTION & YUTI)
   */
  function renderKundaliPanel(state) {
    const { kundali, activeChartVarga, lockedHouse, showGochar, gocharData } = state;
    const nowJD = Eph.toJulianDayUTC(
      new Date().getUTCFullYear(), new Date().getUTCMonth() + 1, new Date().getUTCDate(),
      new Date().getUTCHours(), new Date().getUTCMinutes(), new Date().getUTCSeconds(), 0
    );
    const activeChain = Engine.findActiveDashaChain(kundali.dashaRoot, nowJD);

    // Top 3 Takeaways Strip (Guided Starting Point)
    const takeawaysEl = document.getElementById('top-takeaways-strip');
    if (takeawaysEl) {
      const tks = computeTopTakeaways(kundali, activeChain);
      takeawaysEl.innerHTML = renderAboutSectionStrip('kundali') + `<div class="takeaways-row-inner">${tks.map((tk) => `
        <button type="button" class="takeaway-pill" style="border-left-color:${tk.color};" ${tk.actionAttr}>
          <div class="tk-kicker">${esc(tk.kicker)}</div>
          <div class="tk-main">${esc(tk.main)}</div>
          <div class="muted" style="font-size:0.74rem; margin-top:2px;">${esc(tk.sub)}</div>
        </button>
      `).join('')}</div>`;
    }

    const vargaLabels = {
      D1: 'D1 Lagna', Chandra: 'Chandra', D9: 'D9 Navamsa', D10: 'D10 Dasamsa',
      D2: 'D2 Hora', D7: 'D7 Saptamsa', D4: 'D4 Chaturthamsa', D12: 'D12 Dwadasamsa'
    };

    const chartStyle = state.chartStyle || 'north';
    document.getElementById('chart-heading').textContent = `${vargaLabels[activeChartVarga]} Kundali (${chartStyle === 'south' ? 'South Indian' : 'North Indian'})`;
    const ascSignIdx = kundali.vargas[activeChartVarga].ascSign;
    document.getElementById('chart-lagna-badge').textContent = `${Lore.RASHIS[ascSignIdx].id} Asc`;
    document.querySelectorAll('[data-chart-style]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-chart-style') === chartStyle);
    });

    const vargaNotes = {
      D1: 'Main birth chart (Lagna) — overall personality, health, life path, and core strengths.',
      Chandra: 'Moon chart (Chandra Lagna) — emotional temperament, mind, and daily instincts.',
      D9: 'Navamsa (D9) — marriage, partnerships, dharma, and true planetary strength.',
      D10: 'Dasamsa (D10) — career, profession, public recognition, and status.',
      D2: 'Hora (D2) — personal wealth, savings, and financial flow.',
      D4: 'Chaturthamsa (D4) — home, property, vehicles, and peace of mind.',
      D7: 'Saptamsa (D7) — children, creativity, and joyful legacy.',
      D12: 'Dwadasamsa (D12) — parents, ancestry, and family heritage.'
    };
    const vargaNoteEl = document.getElementById('chart-varga-note');
    if (vargaNoteEl) vargaNoteEl.textContent = vargaNotes[activeChartVarga] || '';

    const quickbar = document.getElementById('chart-varga-quickbar');
    if (quickbar) {
      quickbar.innerHTML = Object.keys(vargaLabels).map((vk) => `
        <button type="button" class="pill-btn ${vk === activeChartVarga ? 'active' : ''}" data-varga-pick="${vk}">${esc(vargaLabels[vk])}</button>
      `).join('');
    }

    const stickyVargaBar = document.getElementById('chart-sticky-varga-bar');
    if (stickyVargaBar) {
      const stickyLabels = {
        D1: '☸ D1 Lagna', Chandra: '🌙 Moon', D9: '💍 D9 Marriage', D10: '💼 D10 Career',
        D2: '💰 D2 Wealth', D4: '🏠 D4 Home', D7: '🌱 D7 Children', D12: '🌳 D12 Parents'
      };
      stickyVargaBar.innerHTML = Object.keys(stickyLabels).map((vk) => `
        <button type="button" class="pill-btn ${vk === activeChartVarga ? 'active' : ''}" data-varga-pick="${vk}">${esc(stickyLabels[vk])}</button>
      `).join('');
    }

    const gocharBtn = document.getElementById('btn-toggle-gochar');
    gocharBtn.classList.toggle('active', showGochar);

    const aspectFilters = state.aspectFilters || { supportive: true, karmic: true, friction: true, shadow: true };
    const aspectDisplayMode = state.aspectDisplayMode || 'selected';

    // Compute active arrow summary for plain-English clarity
    const arrowFocusLabel = aspectDisplayMode === 'all'
      ? 'Showing all chart arrows across 12 houses'
      : (lockedHouse
          ? (() => {
              const hSel = kundali.houses[lockedHouse - 1];
              const totalVec = hSel.outgoingAspects.filter((a) => aspectFilters[a.aspectCategory] !== false).length
                + hSel.incomingAspects.filter((a) => aspectFilters[a.aspectCategory] !== false).length;
              return totalVec
                ? `Tracing House ${lockedHouse}: ${totalVec} directional arrow${totalVec === 1 ? '' : 's'} shown (● Origin → ▶ Target)`
                : `House ${lockedHouse} is quiet with 0 direct arrows — tap Moon (H${kundali.planets.Moon.d1House}) or "Show All Arrows"`;
            })()
          : `Tap any occupied house (e.g., H${kundali.planets.Moon.d1House} Moon) or "Show All Arrows" to trace who influences whom`);

    // Interactive House Color, Arrow & 4-Color Aspect Legend Bar (single-row compact chrome so chart SVG stays large)
    const legendBar = document.getElementById('aspect-legend-bar');
    if (legendBar) {
      const shortArrowSummary = aspectDisplayMode === 'all'
        ? 'All arrows'
        : (lockedHouse ? `House ${lockedHouse}` : 'Filters & Key');
      legendBar.innerHTML = `
        <div class="legend-compact-row">
          <div class="pill-row">
            <button type="button" class="pill-btn ${aspectDisplayMode === 'selected' ? 'active' : ''}" data-aspect-mode="selected">Selected</button>
            <button type="button" class="pill-btn ${aspectDisplayMode === 'all' ? 'active' : ''}" data-aspect-mode="all">All Arrows</button>
          </div>
          <div class="legend-mini-dots" aria-label="Arrow color key">
            <span><i class="aspect-swatch" style="background:#10B981;"></i>Good</span>
            <span><i class="aspect-swatch" style="background:#7C3AED;"></i>Effort</span>
            <span><i class="aspect-swatch" style="background:#DC2626;"></i>Drive</span>
            <span><i class="aspect-swatch dashed"></i>Shift</span>
          </div>
        </div>
        <details class="legend-details-toggle">
          <summary>${esc(shortArrowSummary)} ▾</summary>
          <div class="legend-details-body">
            <div class="muted" style="font-size:0.75rem; margin-bottom:6px;">${esc(arrowFocusLabel)}</div>
            <div class="aspect-legend-pills">
              <button type="button" class="aspect-filter-pill ${aspectFilters.supportive !== false ? 'active' : ''}" data-aspect-filter="supportive" title="Helpful & supportive flow">
                <span class="aspect-swatch" style="background:#10B981;"></span> Good / Supportive (Ju/Ve/Me/Mo+)
              </button>
              <button type="button" class="aspect-filter-pill ${aspectFilters.karmic !== false ? 'active' : ''}" data-aspect-filter="karmic" title="Growth through steady patience & effort">
                <span class="aspect-swatch" style="background:#7C3AED;"></span> Effort / Karmic (Sa/Mo-)
              </button>
              <button type="button" class="aspect-filter-pill ${aspectFilters.friction !== false ? 'active' : ''}" data-aspect-filter="friction" title="High drive, heat or challenge to handle mindfully">
                <span class="aspect-swatch" style="background:#DC2626;"></span> Challenging / Drive (Ma/Su)
              </button>
              <button type="button" class="aspect-filter-pill ${aspectFilters.shadow !== false ? 'active' : ''}" data-aspect-filter="shadow" title="Sudden or unconventional shift">
                <span class="aspect-swatch dashed"></span> Sudden / Unconventional (Ra/Ke)
              </button>
            </div>
            <div class="house-legend-key">
              <span><i class="hkey-swatch hkey-locked"></i> Selected House</span>
              <span><i class="hkey-swatch hkey-owned"></i> Connected / Owned</span>
              <span><i class="hkey-swatch hkey-empty-glow"></i> Strongest Empty-House Influence</span>
              <span><strong>●→▶</strong> Origin → Target</span>
              <span><strong>←</strong> Incoming Gaze</span>
            </div>
          </div>
        </details>
      `;
    }

    ChartSVG.renderChart(document.getElementById('kundali-svg-container'), kundali, {
      chartStyle,
      vargaKey: activeChartVarga,
      lockedHouse,
      showGochar,
      gocharData,
      aspectFilters,
      aspectDisplayMode,
      onHouseHover: (hNum, ev, vk) => showHouseTooltip(hNum, ev, vk, kundali),
      onPlanetHover: (pid, hNum, ev, vk) => showPlanetTooltip(pid, hNum, ev, vk, kundali),
      onHouseMove: (ev) => moveHouseTooltip(ev),
      onHouseLeave: hideHouseTooltip,
      onHouseClick: (hNum) => {
        hideHouseTooltip();
        if (state.lockedHouse && state.lockedHouse !== hNum) {
          state.houseNavHistory = [...(state.houseNavHistory || []).slice(-5), state.lockedHouse];
        }
        state.lockedHouse = (state.lockedHouse === hNum) ? null : hNum;
        if (!state.lockedHouse) state.houseNavHistory = [];
        const prevY = window.scrollY;
        renderKundaliPanel(state);
        if (window.innerWidth >= 1025) {
          window.requestAnimationFrame(() => window.scrollTo(0, prevY));
        }
        const isTouchOrMobile = window.innerWidth <= 768 || (window.matchMedia && window.matchMedia('(hover: none)').matches);
        if (isTouchOrMobile && state.lockedHouse) {
          const lockCard = document.getElementById('house-lock-inspector');
          if (lockCard) openMobileHouseSheet(lockCard.innerHTML);
        } else if (!state.lockedHouse) {
          closeMobileHouseSheet();
        }
      },
      onPlanetClick: (pid) => openReferenceDrawer('planet', pid, kundali)
    });

    const vargaMetaReading = buildVargaPersonalReading(activeChartVarga, kundali);

    // Dynamic Active Chart Lens Card at TOP of right column (makes crystal clear WHICH chart is active + human-language meaning)
    const activeVargaHostEl = document.getElementById('kundali-active-varga-reading');
    if (activeVargaHostEl) {
      if (activeChartVarga === 'D1') {
        activeVargaHostEl.innerHTML = `
          <div class="varga-source-strip" style="margin-bottom:10px;">
            <span class="badge badge-saffron">☸ Reading: D1 Main Birth Chart (Lagna)</span>
            <span class="muted" style="font-size:0.78rem;">Everything on the right explains your overall birth chart. Pick Wealth (D2), Marriage (D9), or Career (D10) on the left to switch lenses.</span>
          </div>
        `;
      } else {
        activeVargaHostEl.innerHTML = `
          <div class="card varga-personal-card" style="margin-bottom:14px; border-left:4px solid var(--saffron);">
            <div class="card-title" style="margin-bottom:6px;">
              <span>🎯 ${esc(vargaMetaReading.shortLabel)} — What This Means for You</span>
              <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
                <span class="badge badge-saffron">From ${esc(activeChartVarga)} Chart</span>
                <button type="button" class="btn-secondary btn-compact" data-varga-pick="D1">← Back to D1 Main Chart</button>
              </div>
            </div>
            <div style="font-weight:700; font-size:0.93rem; margin-bottom:6px; color:var(--text-primary);">${esc(vargaMetaReading.headline)}</div>
            ${vargaMetaReading.html}
            <div class="muted" style="font-size:0.82rem; padding-top:8px; border-top:1px dashed var(--border-subtle); display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
              <span><strong>Next step for you:</strong> ${esc(vargaMetaReading.practicalTip)}</span>
              ${detailSidebarBtn(`varga:${activeChartVarga}`, `📖 Open Full ${activeChartVarga} Breakdown →`)}
            </div>
          </div>
        `;
      }
    }

    // House Click-Lock Inspector (Varga-Aware so D2/D9/D10 clicks inspect THAT chart; D1 gives full Parashari proof)
    const lockEl = document.getElementById('house-lock-inspector');
    if (lockedHouse && activeChartVarga !== 'D1') {
      const activeV = kundali.vargas[activeChartVarga] || kundali.vargas.D1;
      const vSignIdx = (activeV.ascSign + lockedHouse - 1) % 12;
      const vSign = Lore.RASHIS[vSignIdx];
      const vBhava = Lore.BHAVAS[lockedHouse - 1] || {};
      const vResidents = Lore.PLANET_ORDER.filter((pid) => activeV.planets[pid].house === lockedHouse);
      const vLord = vSign.ruler;
      const vLordHouse = activeV.planets[vLord].house;
      const vShortDomain = (Engine.HOUSE_PLAIN_DOMAINS[lockedHouse] || vBhava.significations || '').split(',').slice(0, 3).join(', ');
      const lensHint = activeChartVarga === 'D2'
        ? `In your D2 Wealth Chart, planets here show how ${vSignIdx === 4 ? 'active self-driven effort (Sun Hora · Leo)' : (vSignIdx === 3 ? 'trust, saving & steady collaboration (Moon Hora · Cancer)' : `${vSign.english} qualities`)} shape ${vShortDomain}.`
        : `In your ${vargaMetaReading.shortLabel}, this house shows how ${vSign.english} (${vSign.traits.split(',').slice(0, 2).join(', ').toLowerCase()}) operates inside ${vShortDomain}.`;

      const vResHtml = vResidents.length
        ? vResidents.map((pid) => {
            const ep = kundali.planets[pid];
            const extraRole = activeChartVarga === 'D2'
              ? `Wealth channel: ${VARGA_WEALTH_CHANNELS[pid] || 'steady personal effort'}`
              : (PLANET_PLAIN_SIGNIF[pid] || '');
            return `
              <div style="margin-top:6px; padding-top:6px; border-top:1px dashed var(--border-subtle);">
                <strong>${entityLink('planet', pid, `${ep.info.symbol} ${pid}`)}</strong>
                <span class="badge badge-neutral" style="margin-left:6px;">From ${esc(activeChartVarga)}</span>
                <div style="margin-top:3px; font-size:0.84rem;">${esc(extraRole)}</div>
              </div>
            `;
          }).join('')
        : `
          <div style="margin-top:6px; padding:10px 12px; border-radius:10px; background:var(--saffron-soft); border-left:3px solid var(--marigold);">
            <strong>No planets sit directly in House ${lockedHouse} of your ${esc(activeChartVarga)} chart.</strong>
            <div style="margin-top:4px; font-size:0.84rem; line-height:1.5;">
              Instead, this area is steered by <strong>${entityLink('planet', vLord, vLord)}</strong> sitting in <strong>${esc(activeChartVarga)} House ${vLordHouse}</strong>.
            </div>
            <div style="margin-top:8px;">
              <button type="button" class="btn-secondary" data-jump-house="${vLordHouse}" style="padding:5px 11px; font-size:0.78rem;">Jump to ${esc(activeChartVarga)} House ${vLordHouse} (${esc(vLord)}) →</button>
            </div>
          </div>
        `;

      lockEl.innerHTML = `
        <div class="card-title">
          <span>🔒 ${esc(activeChartVarga)} · House ${lockedHouse} — ${esc(vSign.english)} (${esc(vSign.id)})</span>
          <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
            <span class="badge badge-saffron">From ${esc(activeChartVarga)} Chart</span>
            <button type="button" class="btn-secondary btn-compact" data-varga-pick="D1">Switch to D1 Main Chart</button>
          </div>
        </div>
        <div class="prose-block" style="margin:6px 0 8px;"><strong>What This Means in ${esc(vargaMetaReading.shortLabel)}:</strong> ${esc(lensHint)}</div>
        <div class="step-box">
          <div><strong>Planets Inside ${esc(activeChartVarga)} House ${lockedHouse} (${vResidents.length}):</strong> ${vResidents.length ? vResidents.join(', ') : 'Empty in ' + esc(activeChartVarga)}</div>
          ${vResHtml}
        </div>
        <details class="why-interp-details" style="margin-top:10px;">
          <summary>
            <span>🧠 Why this interpretation? <span class="muted" style="font-weight:400; font-size:0.78rem;">(How ${esc(activeChartVarga)} calculates this house)</span></span>
            <span class="muted" style="font-size:0.78rem;">Expand reasoning ▾</span>
          </summary>
          <div class="why-interp-body">
            <div><strong>Chart basis:</strong> ${esc(activeChartVarga)} subdivides D1 planetary degrees into harmonic signs—here House ${lockedHouse} falls in ${esc(vSign.english)} (${esc(vSign.id)}), ruled by ${entityLink('planet', vLord, vLord)} in ${esc(activeChartVarga)} House ${vLordHouse}.</div>
            <div><strong>Condition &amp; uncertainty:</strong> ${Boolean(kundali.birthInput && kundali.birthInput.unknownTime) && activeChartVarga !== 'Chandra' ? 'Exact clock time is marked unknown (noon fallback); higher harmonic Vargas shift quickly across minutes and should be treated tentatively.' : 'Divisional placements refine specific life domains alongside D1 house strength, degrees, and active Dasha timing.'}</div>
            <div><strong>Learn more:</strong> ${learnTermBtn('varga', 'How Divisional Charts Work →')}</div>
          </div>
        </details>
      `;
    } else if (lockedHouse) {
      const hObj = kundali.houses[lockedHouse - 1];
      const lordTargetDomain = kundali.houses[hObj.lordPlacedHouse - 1].plainDomain.split(',')[0];
      const navHist = state.houseNavHistory || [];
      const backBtnHtml = navHist.length
        ? `<button type="button" class="btn-secondary" id="btn-house-back" style="padding:4px 10px; font-size:0.75rem; margin-bottom:8px;">← Back to House ${navHist[navHist.length - 1]}</button>`
        : '';

      const housePlainMeaning = hObj.residents.length
        ? hObj.residents.map((r) => {
            const ded = kundali.deductions && kundali.deductions[r.id];
            return (ded && ded.matrixEntry && ded.matrixEntry.simpleSummary) || '';
          }).filter(Boolean).join(' ')
        : `Even with no planets inside, your ${hObj.plainDomain} stays active through ${hObj.lordId}'s position in House ${hObj.lordPlacedHouse} (${lordTargetDomain})${hObj.incomingAspects.length ? ` and incoming gazes from ${hObj.incomingAspects.map((a) => a.fromPlanet).join(' & ')}` : ''}.`;

      const practicalTakeaway = hObj.residents.length
        ? (kundali.deductions[hObj.residents[0].id] && kundali.deductions[hObj.residents[0].id].matrixEntry.upaya) || hObj.residents[0].info.upaya
        : hObj.lordPlanet.info.upaya;

      const residentsBreakdownHtml = hObj.residents.length
        ? hObj.residents.map((r) => {
            const ded = kundali.deductions && kundali.deductions[r.id];
            const summary = (ded && ded.matrixEntry && ded.matrixEntry.simpleSummary) || (PLANET_PLAIN_SIGNIF[r.id] || '');
            return `
            <div style="margin-top:6px; padding-top:6px; border-top:1px dashed var(--border-subtle);">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:4px;">
                <span>
                  <span style="color:${r.aspectColor}; font-weight:700;">●</span>
                  <strong>${entityLink('planet', r.id, `${r.info.symbol} ${r.id}`)}</strong>
                  <span class="badge badge-neutral" style="margin-left:4px;">${esc(PLANET_PLAIN_SIGNIF[r.id] || '')}</span>
                </span>
                <span class="muted font-mono" style="font-size:0.74rem;">${esc(r.dms)} · ${esc(r.dignity)}</span>
              </div>
              <div style="margin-top:3px; font-size:0.84rem;">${esc(summary)}</div>
            </div>
          `;
          }).join('')
        : `
          <div style="margin-top:6px; padding:10px 12px; border-radius:10px; background:var(--saffron-soft); border-left:3px solid var(--marigold);">
            <strong>An empty house does not mean an empty area of life.</strong>
            <div style="margin-top:4px; font-size:0.84rem; line-height:1.5;">
              Think of a clean room with the lights smoothly controlled by two switches: <strong>(a) its ruling planet ${entityLink('planet', hObj.lordId, hObj.lordId)}</strong> (currently working from House ${hObj.lordPlacedHouse} — ${esc(lordTargetDomain)}) and <strong>(b) the incoming planetary gazes</strong> shown below.
            </div>
            <div style="margin-top:8px;">
              <button type="button" class="btn-secondary" data-jump-house="${hObj.lordPlacedHouse}" style="padding:5px 11px; font-size:0.78rem;">Jump to House Lord (${esc(hObj.lordId)} in House ${hObj.lordPlacedHouse}) →</button>
            </div>
          </div>
        `;

      const yutiBlock = hObj.conjunction ? `
        <div class="cancellation-box partial" style="margin-top:10px;">
          <div class="step-box-label">✦ Planet Pairing in House ${hObj.house}: ${esc(hObj.conjunction.primary.pairData.name)} (${hObj.conjunction.primary.orb.toFixed(1)}°)</div>
          <p style="margin:4px 0;"><strong>Strength:</strong> ${esc(hObj.conjunction.primary.pairData.mastery)}</p>
          <p style="margin:4px 0; color:var(--text-secondary);"><strong>Awareness point:</strong> ${esc(hObj.conjunction.primary.pairData.shadow)}</p>
        </div>
      ` : '';

      const incomingHtml = hObj.incomingAspects.length
        ? hObj.incomingAspects.map((a) => `
            <div class="drishti-item" style="border-left-color:${a.aspectColor};">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
                <span><span style="color:${a.aspectColor}; font-weight:700;">●</span> <strong>${entityLink('planet', a.fromPlanet, a.fromPlanet)} from H${a.fromHouse} → House ${hObj.house}</strong></span>
                <div style="display:flex; gap:5px; flex-wrap:wrap;">
                  <span class="chemistry-badge">${esc(a.chemistryBadge)}</span>
                  <span class="badge" style="background:transparent; border:1px solid ${a.aspectColor}; color:${a.aspectColor};">${esc(a.offsetShort)} Aspect</span>
                </div>
              </div>
              <div style="margin-top:4px;">${esc(a.plainReading)}</div>
            </div>
          `).join('')
        : `<div class="muted" style="margin-top:4px;">No outside planets cast an aspect into this house—its energy flows purely through its ruler ${entityLink('planet', hObj.lordId, hObj.lordId)}.</div>`;

      const outgoingHtml = hObj.outgoingAspects.length
        ? `
          <div style="margin-top:12px;">
            <div class="step-box-label">🏹 Aspects Cast BY Planets Here (Outgoing Influence)</div>
            ${hObj.outgoingAspects.map((a) => `
              <div class="drishti-item" style="border-left-color:${a.aspectColor};">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
                  <span><span style="color:${a.aspectColor}; font-weight:700;">●</span> <strong>${entityLink('planet', a.fromPlanet, a.fromPlanet)} → ${entityLink('house', a.toHouse, `House ${a.toHouse} (${kundali.houses[a.toHouse - 1].bhava.name.split(' ')[0]})`)}</strong></span>
                  <div style="display:flex; gap:5px; flex-wrap:wrap;">
                    <span class="chemistry-badge">${esc(a.chemistryBadge)}</span>
                    <span class="badge" style="background:transparent; border:1px solid ${a.aspectColor}; color:${a.aspectColor};">${esc(a.offsetShort)} Aspect</span>
                  </div>
                </div>
                <div style="margin-top:4px;">${esc(a.plainReading)}</div>
              </div>
            `).join('')}
          </div>
        ` : '';

      const hasMaleficOnly = hObj.residents.every((r) => ['Mars', 'Saturn', 'Rahu', 'Ketu'].includes(r.id));
      const hasBeneficHere = hObj.residents.some((r) => ['Jupiter', 'Venus', 'Mercury', 'Moon'].includes(r.id)) || hObj.incomingAspects.some((a) => a.aspectCategory === 'supportive');
      const houseSignalTone = !hObj.residents.length || hasBeneficHere ? 'supportive' : (hasMaleficOnly && [6, 8, 12].includes(hObj.house) ? 'sensitive' : 'effort');

      const whyProofDetails = `
        <details class="why-accordion">
          <summary>🔍 See Why &amp; How (Astrological Proof)</summary>
          <div class="why-accordion-body">
            <div><strong>Sign &amp; House Lord (${annotateStudyGlossary('Bhavat Bhavam')}):</strong> ${esc(hObj.rashi.id)} (${esc(hObj.rashi.english)}) sits on House ${hObj.house}; ruler ${entityLink('planet', hObj.lordId, hObj.lordId)} is placed in House ${hObj.lordPlacedHouse} (${ordinalNum(hObj.bhavatBhavamDist)} from its home) with dignity <em>${esc(hObj.lordPlanet.dignity)}</em>.</div>
            <div><strong>SAV Support Strength:</strong> <span class="font-mono">${kundali.sav.savByHouse[hObj.house - 1].bindus} Bindus</span> (28+ is naturally abundant).</div>
            ${hObj.residents.map((r) => {
              const ded = kundali.deductions[r.id];
              return `<div><strong>${esc(r.id)} Modifier:</strong> ${esc(ded.modifierReasons.join(' '))}</div>`;
            }).join('')}
          </div>
        </details>
      `;

      const structuredHouseHtml = buildStructuredHouseAnalysisHtml(hObj, kundali, activeChain);

      lockEl.innerHTML = `
        ${backBtnHtml}
        <div class="card-title">
          <span>🔒 Your ${ordinalNum(hObj.house)} House – ${esc(titleCaseShort((hObj.plainDomain || hObj.bhava.name).split(',')[0]))} (${esc(hObj.rashi.english)})</span>
          <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
            ${signalPillHtml(houseSignalTone)}
            ${pinBtnHtml(`house-${hObj.house}`, `House ${hObj.house}: ${hObj.bhava.name}`, housePlainMeaning)}
          </div>
        </div>

        ${structuredHouseHtml}

        ${!hObj.residents.length ? `
          <div style="margin:8px 0;">
            <button type="button" class="btn-secondary" data-jump-house="${hObj.lordPlacedHouse}" style="padding:5px 11px; font-size:0.78rem;">Jump to House Lord (${esc(hObj.lordId)} in House ${hObj.lordPlacedHouse}) →</button>
          </div>
        ` : ''}

        <div class="muted prose-block" style="margin:8px 0 10px; font-size:0.84rem;"><strong>Practical Takeaway:</strong> ${esc(practicalTakeaway)}</div>

        <details class="why-accordion" style="margin-top:8px;">
          <summary>🏹 View Incoming &amp; Outgoing Planetary Gazes (Aspects)</summary>
          <div style="margin-top:10px;">
            <div class="step-box-label">👁️ Aspects RECEIVED by House ${hObj.house}</div>
            ${incomingHtml}
            ${outgoingHtml}
          </div>
        </details>
        ${whyProofDetails}
        ${feedbackBarHtml(`house-${hObj.house}`)}
      `;
    } else {
      const vShort = activeChartVarga === 'D1' ? 'D1 Main Chart' : vargaMetaReading.shortLabel;
      lockEl.innerHTML = `
        <div class="card-title" style="margin-bottom:6px;">
          <span>🔍 House &amp; Influence Reader</span>
          <span class="badge ${activeChartVarga === 'D1' ? 'badge-neutral' : 'badge-saffron'}">Tap Chart Left · ${esc(activeChartVarga)}</span>
        </div>
        <div class="muted" style="font-size:0.86rem; line-height:1.55;">
          <strong>Click or tap any house on your ${esc(vShort)}</strong> on the left to inspect what that specific area means inside <strong>${esc(activeChartVarga)}</strong>${activeChartVarga === 'D1' ? ' (supportive green arrows, steady effort, or empty-house rulers)' : ' and see which planets sit there'}.
        </div>
      `;
    }

    // ---- SIMPLE MODE VIEW ----
    const md = activeChain[0];
    const ad = activeChain[1] || md;
    const moonP = kundali.planets.Moon;
    const sunP = kundali.planets.Sun;
    const simpleData = Engine.buildSimpleProfileContent(kundali, md, ad);
    const topicTab = state.simpleTopicTab || 'overview';

    // Collect top Yuti (Conjunctions) & prominent Drishti (Special / Kendra Aspects) for Simple Mode
    const simpleYutiHtml = kundali.conjunctions.length
      ? kundali.conjunctions.map((y) => `
          <div class="drishti-item" style="border-left-color: var(--saffron);">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
              <strong>House ${y.house} (${esc(kundali.houses[y.house - 1].plainDomain.split(',')[0])}): ${y.residents.map((r) => entityLink('planet', r.id, r.id)).join(' + ')}</strong>
              <span class="badge badge-saffron">${esc(y.primary.pairData.name.split('(')[0].trim())}</span>
            </div>
            <div style="margin-top:4px;"><strong>Strength:</strong> ${esc(y.primary.pairData.mastery)}</div>
            <div class="muted" style="margin-top:3px; font-size:0.8rem;"><strong>Balance point:</strong> ${esc(y.primary.pairData.shadow)}</div>
          </div>
        `).join('')
      : `<div class="muted">Your planets are spaced cleanly across separate houses without crowded conjunctions—giving each life area independent focus.</div>`;

    const allDrishtis = [];
    kundali.houses.forEach((hObj) => {
      hObj.incomingAspects.forEach((a) => allDrishtis.push(a));
    });
    const keyDrishtis = allDrishtis
      .sort((a, b) => {
        const score = (x) => (x.isSpecial ? 3 : 0) + ([1, 7, 10, 4, 5, 9].includes(x.toHouse) ? 2 : 0) + (x.fromPlanet === 'Jupiter' ? 2 : 0);
        return score(b) - score(a);
      })
      .slice(0, 4);

    const simpleDrishtiHtml = keyDrishtis.map((a) => `
      <div class="drishti-item ${a.type === 'malefic' ? 'malefic' : ''}">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
          <strong>${entityLink('planet', a.fromPlanet, a.fromPlanet)} (H${a.fromHouse}) → House ${a.toHouse}</strong>
          <span class="badge ${a.type === 'benefic' ? 'badge-gold' : 'badge-malefic'}">${esc(a.offsetLabel.split('(')[0].trim())}</span>
        </div>
        <div style="margin-top:4px;">${esc(a.plainReading)}</div>
      </div>
    `).join('');

    let topicBodyHtml = '';
    if (topicTab === 'overview') {
      topicBodyHtml = `
        <div class="step-box-label">Active Yuti (Planet Pairings)</div>
        ${simpleYutiHtml}
        <div class="step-box-label" style="margin-top:14px;">Key Drishti (Planetary Aspects)</div>
        ${simpleDrishtiHtml}
        <div class="step-box" style="margin-top:14px;">
          <div class="step-box-label">⏳ Dasha (Current Life Chapter: ${esc(md.planet)} – ${esc(ad.planet)})</div>
          <p style="margin:4px 0;"><strong>${entityLink('planet', md.planet, `${md.planet} Mahadasha`)}</strong> (${esc(md.startLabel)} – ${esc(md.endLabel)}): ${esc(kundali.deductions[md.planet].matrixEntry.simpleSummary)}</p>
          <p style="margin:4px 0 0;"><strong>${entityLink('planet', ad.planet, `${ad.planet} Antardasha`)}</strong> (${esc(ad.startLabel)} – ${esc(ad.endLabel)}): ${esc(kundali.deductions[ad.planet].matrixEntry.simpleSummary)}</p>
        </div>
      `;
    } else if (topicTab === 'career') {
      topicBodyHtml = `
        <div class="step-box-label">💼 Career, Purpose &amp; Wealth</div>
        ${simpleData.careerText.map((p) => `<div class="drishti-item" style="border-left-color:var(--saffron);">${esc(p)}</div>`).join('')}
      `;
    } else if (topicTab === 'love') {
      topicBodyHtml = `
        <div class="step-box-label">💛 Love, Marriage &amp; Partnerships</div>
        ${simpleData.loveText.map((p) => `<div class="drishti-item" style="border-left-color:var(--marigold-bright);">${esc(p)}</div>`).join('')}
      `;
    } else if (topicTab === 'health') {
      topicBodyHtml = `
        <div class="step-box-label">🌿 Health, Mind &amp; Vitality</div>
        ${simpleData.healthText.map((p) => `<div class="drishti-item" style="border-left-color:var(--benefic);">${esc(p)}</div>`).join('')}
      `;
    } else {
      topicBodyHtml = `
        <div class="step-box-label">✨ Upaya (Practical Daily Alignment)</div>
        <div class="drishti-item" style="border-left-color:var(--saffron);">
          <strong>For Your Current ${esc(md.planet)} Chapter:</strong> ${esc(kundali.planets[md.planet].info.upaya)}
        </div>
        <div class="drishti-item" style="border-left-color:var(--marigold-bright);">
          <strong>For Emotional Balance (${esc(moonP.rashi.id)} Rashi):</strong> ${esc(moonP.info.upaya)}
        </div>
        <div class="drishti-item" style="border-left-color:var(--benefic);">
          <strong>Daily Mantra for ${esc(md.planet)}:</strong> <span class="font-devanagari" style="color:var(--marigold-bright);">${esc(kundali.planets[md.planet].info.mantra)}</span>
        </div>
      `;
    }

    const unknownTimeBannerHtml = state.birthInput && state.birthInput.unknownTime ? `
      <div class="moon-fallback-banner">
        <strong>🌙 Unknown Birth Time Active (Chandra / Moon Chart Mode)</strong>
        <div style="margin-top:4px; line-height:1.5;">
          Using noon (12:00 PM) as a standard reference. <strong>Fully accurate for you:</strong> Emotional Moon Sign, Janma Nakshatra personality, Life Chapters (Dasha), planetary connections, Numerology, and Lo Shu Grid. <strong>Requires exact clock time:</strong> Rising Sign (Lagna) and exact house positions.
        </div>
      </div>
    ` : '';

    const isUnk = Boolean(state.birthInput && state.birthInput.unknownTime);

    // Top "About You" Summary on Chart Page — Full card when viewing D1; clearly tagged & compact when viewing D2/D9/D10
    const aboutTopEl = document.getElementById('kundali-about-top');
    if (aboutTopEl) {
      if (activeChartVarga === 'D1') {
        aboutTopEl.innerHTML = `
          ${unknownTimeBannerHtml}
          <div class="card kundali-about-top-card" style="margin-bottom:14px; padding:14px 18px;">
            <div class="card-title" style="margin-bottom:6px;">
              <span>✨ About You — Overall Life Summary</span>
              <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
                <span class="badge badge-saffron">From D1 Main Chart</span>
                <span class="badge badge-gold">${esc(kundali.bsDate.formatted)}</span>
                <span class="badge badge-neutral">${isUnk ? `${sunP.rashi.symbol} ${esc(sunP.rashi.english)} Core` : `${kundali.lagna.rashi.symbol} ${esc(kundali.lagna.rashi.english)} Rising`} · ${moonP.rashi.symbol} ${esc(moonP.rashi.english)} Moon</span>
                ${readDetailBtn('kundali', '📖 Guide →')}
              </div>
            </div>
            <div class="kundali-about-prose">
              <p class="prose-block" style="margin:2px 0 4px; font-size:0.9rem;">${esc(simpleData.aboutParagraph1)}</p>
              <p class="prose-block muted" style="margin:0; font-size:0.84rem;">${esc(simpleData.aboutParagraph2)} <span style="opacity:0.85;">· Tap any diamond house below to inspect its meaning &amp; arrows.</span></p>
            </div>
          </div>
        `;
      } else {
        aboutTopEl.innerHTML = `
          ${unknownTimeBannerHtml}
          <details class="card d1-ref-details" style="margin-bottom:14px; padding:11px 16px;">
            <summary style="cursor:pointer; font-weight:600; font-size:0.86rem; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; list-style:none;">
              <span>✨ About You — Overall Birth Summary <span class="badge badge-neutral" style="margin-left:6px;">From D1 Main Chart (not ${esc(activeChartVarga)})</span></span>
              <span class="muted" style="font-size:0.78rem;">Expand D1 Overview ▾</span>
            </summary>
            <div class="kundali-about-prose" style="margin-top:10px; padding-top:8px; border-top:1px dashed var(--border-subtle);">
              <p class="prose-block" style="margin:2px 0 4px; font-size:0.88rem;">${esc(simpleData.aboutParagraph1)}</p>
              <p class="prose-block muted" style="margin:0; font-size:0.82rem;">${esc(simpleData.aboutParagraph2)}</p>
            </div>
          </details>
        `;
      }
    }

  function renderHouseMap12Html(kundali, lockedHouse, chartVarga) {
    const vk = chartVarga || 'D1';
    const v = (kundali.vargas && kundali.vargas[vk]) || kundali.vargas.D1;
    const shortLabels = (ChartSVG && ChartSVG.HOUSE_SHORT_LABELS) || {
      1: 'Self', 2: 'Wealth', 3: 'Effort', 4: 'Home', 5: 'Mind', 6: 'Health',
      7: 'Partner', 8: 'Change', 9: 'Luck', 10: 'Career', 11: 'Gains', 12: 'Rest'
    };
    const tiles = kundali.houses.map((h) => {
      const bh = Lore.BHAVAS[h.house - 1] || {};
      const shortLbl = shortLabels[h.house] || '';
      const isSelected = lockedHouse === h.house;
      const vSignIdx = vk === 'D1' ? h.rashi.index : (v.ascSign + h.house - 1) % 12;
      const vSign = Lore.RASHIS[vSignIdx];
      const vResidents = vk === 'D1'
        ? (h.residents || []).map((r) => (r.info && r.info.abbr) || (r.id || '').slice(0, 2))
        : Lore.PLANET_ORDER.filter((pid) => v.planets[pid].house === h.house).map((pid) => Lore.PLANETS[pid].abbr);
      const vLord = vk === 'D1' ? h.lordId : vSign.ruler;
      const planetsLabel = vResidents.length ? vResidents.join(', ') : `Empty · ${vLord}`;
      return `
        <button type="button" class="house-map-tile ${isSelected ? 'is-active' : ''}" data-jump-house="${h.house}" title="Inspect ${esc(vk)} House ${h.house}: ${esc(bh.significations || shortLbl)}">
          <div class="hmt-top">
            <span class="hmt-num">H${h.house} · ${esc(shortLbl)}</span>
            <span class="hmt-sign">${esc(vSign.english)}</span>
          </div>
          <div class="hmt-planets">${esc(planetsLabel)}</div>
        </button>
      `;
    }).join('');
    return `
      <div class="card house-map-card" style="margin-bottom:16px;">
        <div class="card-title">
          <span>🏛 What Every House Holds in Your ${esc(vk === 'D1' ? 'Main Chart (D1)' : `${vk} Chart`)} (1–12)</span>
          <span class="badge ${vk === 'D1' ? 'badge-gold' : 'badge-saffron'}">Showing ${esc(vk)} · Tap any house</span>
        </div>
        <p class="muted" style="margin:2px 0 10px; font-size:0.82rem;">Every chart has 12 fixed houses (life areas). Tap any box below—or any diamond in the <strong>${esc(vk)}</strong> chart on the left—to inspect its planets &amp; meaning.</p>
        <div class="house-map-grid-12">${tiles}</div>
      </div>
    `;
  }

    const houseMapHtml = renderHouseMap12Html(kundali, state.lockedHouse, activeChartVarga);

    document.getElementById('kundali-simple-view').innerHTML = `
      ${houseMapHtml}

      <!-- Interactive Topic Tabs (Right beside the chart!) -->
      <div class="card" style="margin-bottom:16px;">
        <div class="card-title">
          <span>🧭 Explore Practical Life Areas &amp; Planet Pairings</span>
          <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
            ${activeChartVarga !== 'D1' ? '<span class="badge badge-neutral">From D1 Main Chart</span>' : ''}
            <span class="active-pulse">${esc(md.planet)} – ${esc(ad.planet)} Chapter</span>
          </div>
        </div>
        <div class="topic-tabs-row" style="margin-top:8px;">
          <button type="button" class="pill-btn ${topicTab === 'overview' ? 'active' : ''}" data-topic-tab="overview">✨ Key Highlights</button>
          <button type="button" class="pill-btn ${topicTab === 'career' ? 'active' : ''}" data-topic-tab="career">💼 Career &amp; Money</button>
          <button type="button" class="pill-btn ${topicTab === 'love' ? 'active' : ''}" data-topic-tab="love">💛 Love &amp; Relationships</button>
          <button type="button" class="pill-btn ${topicTab === 'health' ? 'active' : ''}" data-topic-tab="health">🌿 Mind &amp; Health</button>
          <button type="button" class="pill-btn ${topicTab === 'upaya' ? 'active' : ''}" data-topic-tab="upaya">✨ Practical Tips</button>
        </div>
        <div>${topicBodyHtml}</div>
        <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; margin-top:10px;">
          ${readDetailBtn('yuti-drishti', '📖 How Planet Pairings Work →')}
          ${studyCtaButton('Switch to Study Mode: See Full Proofs & Sanskrit →')}
        </div>
      </div>

      ${renderRatnaCardHtml(kundali, state)}

      <div id="kundali-positions-anchor" class="card" style="margin-bottom:16px;">
        <div class="card-title">
          <span>🪐 Your 9 Planetary Placements (Plain Summary)</span>
          <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
            ${activeChartVarga !== 'D1' ? '<span class="badge badge-neutral">From D1 Main Chart</span>' : ''}
            <span class="badge badge-gold">Click any planet for details</span>
          </div>
        </div>
        <div class="data-table-wrap">
          <table class="data-table">
            <thead><tr><th>Planet</th><th>Sign</th><th>House</th><th>Core Life Role</th></tr></thead>
            <tbody>
              ${Lore.PLANET_ORDER.map((pid) => {
                const ep = kundali.planets[pid];
                return `<tr><td>${entityLink('planet', pid, `${ep.info.symbol} ${pid}`)}</td><td>${entityLink('rashi', ep.rashiIndex, ep.rashi.english)}</td><td><strong>H${ep.d1House}</strong></td><td class="muted">${esc(PLANET_PLAIN_SIGNIF[pid] || '')}</td></tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Share My Triad Card -->
      <div id="share-triad-card" class="vibe-card">
        <div class="card-title">
          <span>🌟 Share My Triad Card</span>
          <span class="badge badge-gold">${esc(simpleData.vibe.tagline)}</span>
        </div>
        <div style="font-size:0.9rem; margin-top:4px;"><strong>${esc(simpleData.vibe.name)}</strong> · <span class="muted">${esc(simpleData.vibe.quote)}</span></div>
        <div class="vibe-card-grid">
          <div class="vibe-pill"><span>Outer Vibe (Rising)</span><strong>${esc(simpleData.vibe.rising)}</strong></div>
          <div class="vibe-pill"><span>Inner Mind (Moon)</span><strong>${esc(simpleData.vibe.moon)}</strong></div>
          <div class="vibe-pill"><span>Janma Nakshatra &amp; Sound</span><strong>${esc(simpleData.vibe.star)} · ${esc(simpleData.vibe.namakshar)}</strong></div>
          <div class="vibe-pill"><span>Natural Element</span><strong>${esc(simpleData.vibe.element)}</strong></div>
          <div class="vibe-pill"><span>Lucky Color</span><strong>${esc(simpleData.vibe.luckyColor)}</strong></div>
          <div class="vibe-pill"><span>Current Chapter</span><strong>${esc(simpleData.vibe.chapter)}</strong></div>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="btn-primary" id="btn-copy-whatsapp">💬 Copy WhatsApp Summary</button>
          <button type="button" class="btn-secondary" id="btn-copy-vibe">📋 Copy Text</button>
          <button type="button" class="btn-secondary" id="btn-download-vibe">🖼️ Download PNG</button>
          <button type="button" class="btn-secondary" data-action="share-url-trigger">🔗 Share Link</button>
        </div>
      </div>

      ${renderDeityAffinityCardHtml(kundali, state)}
    `;

    // ---- PANDIT / STUDY MODE VIEW ----
    const pos = kundali.positions;
    const bp = kundali.birthPanchang;
    const av = kundali.avakahada;
    const rowsHtml = Lore.PLANET_ORDER.map((pid) => {
      const ep = kundali.planets[pid];
      const pNam = Lore.getNamakshar(ep.nakshatraIndex, ep.pada);
      const tags = [];
      if (ep.retrograde && pid !== 'Rahu' && pid !== 'Ketu') tags.push('<span class="badge badge-caution">R</span>');
      if (ep.combust) tags.push('<span class="badge badge-malefic">C</span>');
      if (ep.isVargottama) tags.push('<span class="badge badge-gold">Vargottama</span>');
      if (ep.isDigbala) tags.push('<span class="badge badge-benefic">Digbala</span>');
      if (ep.neechaBhanga) tags.push('<span class="badge badge-benefic">NB</span>');

      return `
        <tr>
          <td><strong style="color:${semanticPlanetDot(pid)};">${ep.info.symbol}</strong> ${entityLink('planet', pid, pid)} ${tags.join(' ')}</td>
          <td class="font-mono">${ep.siderealLon.toFixed(2)}°</td>
          <td>${entityLink('rashi', ep.rashiIndex, ep.rashi.id)}</td>
          <td class="font-mono">${esc(ep.dms)}</td>
          <td>${entityLink('house', ep.d1House, `H${ep.d1House}`)}</td>
          <td>${entityLink('nakshatra', ep.nakshatraIndex, `${ep.nakshatra.id} (${ep.pada})`)}</td>
          <td><strong>${esc(pNam.label)}</strong></td>
          <td><span class="badge ${ep.dignityScore >= 2 ? 'badge-gold' : (ep.dignityScore < 0 ? 'badge-malefic' : 'badge-neutral')}">${esc(ep.dignity)}</span></td>
          <td>${annotateStudyGlossary(esc(ep.funcNature.label))}</td>
        </tr>
      `;
    }).join('');

    // Conjunction Synthesis Cards (placed ABOVE individual planet readings!)
    const yutiHtml = kundali.conjunctions.length ? `
      <div style="margin-bottom:20px;">
        <h3 class="font-vedic" style="margin:0 0 10px; color: var(--marigold-bright);">✦ Multi-Planet Conjunction (Yuti) Synthesis Engine</h3>
        ${kundali.conjunctions.map((y) => {
          const hasBenefic = y.residents.some((r) => ['Jupiter', 'Venus', 'Mercury', 'Moon'].includes(r.id)) || y.checks.some((c) => c.includes('Jupiterian Grace'));
          const yTone = hasBenefic ? 'supportive' : 'effort';
          return `
          <div class="yuti-card">
            <div class="card-title">
              <span>House ${y.house} (${entityLink('house', y.house, y.bhava.name)}) · ${y.residents.map((r) => entityLink('planet', r.id, r.id)).join(' + ')}</span>
              <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
                ${signalPillHtml(yTone)}
                <span class="badge badge-saffron font-mono">Orb ${y.primary.orb.toFixed(2)}° · ${esc(y.primary.orbTier)}</span>
                ${pinBtnHtml(`yuti-h${y.house}`, `House ${y.house}: ${y.primary.pairData.name}`, y.primary.pairData.mastery)}
              </div>
            </div>
            <div class="muted" style="font-size:0.82rem;">Primary Combination: <strong style="color:var(--text-primary);">${esc(y.primary.pairData.name)}</strong> (${esc(y.primary.pairData.classicalRef)})</div>
            <div class="yuti-triad">
              <div class="yuti-col">
                <div class="step-box-label">1. What It Is</div>
                <p style="margin:0;"><strong>${esc(y.primary.pairData.name)}</strong> in ${entityLink('rashi', y.rashi.index, y.rashi.id)} (${esc(y.bhava.significations.split(',')[0])}).</p>
                <div class="muted font-mono" style="margin-top:6px; font-size:0.76rem;">
                  ${y.pairs.map((pr) => `${pr.a.id}–${pr.b.id}: ${pr.orb.toFixed(1)}° (${pr.orbTier.split(' ')[0]})`).join('<br>')}
                </div>
              </div>
              <div class="yuti-col">
                <div class="step-box-label">2. What the Reading Is</div>
                <p style="margin:0 0 6px;"><strong style="color:var(--sensitive);">Growth Friction (Balanced Context):</strong> ${annotateStudyGlossary(esc(y.primary.pairData.shadow))}</p>
                <p style="margin:0;"><strong style="color:var(--benefic);">Constructive Mastery:</strong> ${annotateStudyGlossary(esc(y.primary.pairData.mastery))}</p>
              </div>
              <div class="yuti-col">
                <div class="step-box-label">3. Why &amp; How (Deduction Proof)</div>
                <p style="margin:0 0 6px;"><strong>Planetary Chemistry:</strong> ${annotateStudyGlossary(esc(y.primary.pairData.chemistry))}</p>
                <ul style="margin:0; padding-left:16px; font-size:0.8rem;">
                  ${y.checks.map((c) => `<li>${annotateStudyGlossary(esc(c))}</li>`).join('')}
                </ul>
              </div>
            </div>
            ${feedbackBarHtml(`yuti-h${y.house}`)}
          </div>
        `;
        }).join('')}
      </div>
    ` : '';

    // 4-Step Parashari Deduction Cards for all 9 Grahas
    const dedHtml = Lore.PLANET_ORDER.map((pid) => {
      const ep = kundali.planets[pid];
      const ded = kundali.deductions[pid];
      return `
        <div class="deduction-card">
          <div class="card-title">
            <span>${ep.info.symbol} ${entityLink('planet', pid, `${pid} (${ep.info.sanskrit})`)} in House ${ep.d1House} (${entityLink('rashi', ep.rashiIndex, ep.rashi.id)})</span>
            <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
              ${signalPillHtml(ded.statusTone)}
              ${pinBtnHtml(`planet-${pid}`, `${pid} in House ${ep.d1House} (${ep.rashi.english})`, ded.matrixEntry.simpleSummary)}
            </div>
          </div>
          <p class="prose-block" style="margin:6px 0;"><strong>What This Means for You:</strong> ${esc(ded.matrixEntry.simpleSummary)} ${annotateStudyGlossary(esc(ded.matrixEntry.spectrum))}</p>
          <p class="prose-block" style="margin:6px 0; color:var(--text-secondary);"><strong>Practical Takeaway:</strong> ${esc(ded.matrixEntry.upaya)}</p>

          <details class="why-accordion">
            <summary>🔍 See Why &amp; How (4-Step Parashari Proof &amp; Classical Modifiers)</summary>
            <div class="why-accordion-body">
              <div class="sutra-quote">${esc(ded.matrixEntry.source)}</div>
              <p class="prose-block" style="margin:4px 0; color:var(--text-secondary);"><strong>Classical Observation (Balanced Context):</strong> ${annotateStudyGlossary(esc(ded.matrixEntry.warning))}</p>
              <div class="cancellation-box ${ded.statusTone}" style="margin-top:4px;">
                <strong>Automated Chart Modifier &amp; Balance Audit (${esc(ded.status)}):</strong>
                ${ded.modifierReasons.map((r) => `<div>• ${annotateStudyGlossary(esc(r))}</div>`).join('')}
              </div>
              <div class="deduction-steps">
                <div class="step-box">
                  <div class="step-box-label">Step 1 — Bhava &amp; Karakatva</div>
                  <div>${annotateStudyGlossary(esc(ded.steps.step1))}</div>
                </div>
                <div class="step-box">
                  <div class="step-box-label">Step 2 — Lordship &amp; ${annotateStudyGlossary('Bhavat Bhavam')}</div>
                  <div>${annotateStudyGlossary(esc(ded.steps.step2))}</div>
                </div>
                <div class="step-box">
                  <div class="step-box-label">Step 3 — Bala, Dignity &amp; D9 Status</div>
                  <div class="font-mono" style="font-size:0.78rem;">${annotateStudyGlossary(esc(ded.steps.step3))}</div>
                </div>
                <div class="step-box">
                  <div class="step-box-label">Step 4 — ${annotateStudyGlossary('Drishti')} &amp; ${annotateStudyGlossary('Yuti')}</div>
                  <div>${annotateStudyGlossary(esc(ded.steps.step4))}</div>
                </div>
              </div>
            </div>
          </details>
          ${feedbackBarHtml(`ded-${pid}`)}
        </div>
      `;
    }).join('');

    document.getElementById('kundali-study-view').innerHTML = `
      ${unknownTimeBannerHtml}
      <!-- Pandit Mode: B.S. Date, Namakshar, Avakahada Chakra & Janma Panchang / Muhurta -->
      <div class="card-elevated" style="margin-bottom:18px;">
        <div class="card-title">
          <span>📜 Pandit Janma Patrika — B.S. Date, Namakshar &amp; Panchang</span>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <span class="badge badge-saffron">${esc(kundali.bsDate.formatted)}</span>
            <button type="button" class="btn-secondary" style="padding:4px 10px; font-size:0.76rem;" onclick="window.print()">🖨️ Print A4 Patrika</button>
          </div>
        </div>
        <div class="grid-4" style="margin-top:10px;">
          <div class="step-box">
            <div class="step-box-label">Bikram Sambat (B.S.)</div>
            <strong>${esc(kundali.bsDate.formatted)}</strong>
            <div class="font-devanagari muted" style="font-size:0.84rem;">${esc(kundali.bsDate.formattedDevanagari)}</div>
          </div>
          <div class="step-box">
            <div class="step-box-label">Namakshar (Birth Syllable)</div>
            <strong style="font-size:1.1rem; color:var(--marigold-bright);">${esc(av.namakshar.label)}</strong>
            <div class="muted" style="font-size:0.78rem;">${esc(kundali.planets.Moon.nakshatra.id)} · Pada ${kundali.planets.Moon.pada}</div>
          </div>
          <div class="step-box">
            <div class="step-box-label">Avakahada Chakra</div>
            <div style="font-size:0.8rem;">Varna: <strong>${esc(av.varna)}</strong> · Gana: <strong>${esc(av.gana)}</strong></div>
            <div style="font-size:0.8rem;">Nadi: <strong>${esc(av.nadi)}</strong> · Yoni: <strong>${esc(av.yoni)}</strong> · Paya: <strong>${esc(av.paya)}</strong></div>
          </div>
          <div class="step-box">
            <div class="step-box-label">Janma Panchang &amp; Muhurta</div>
            <div style="font-size:0.8rem;">Tithi: <strong>${esc(bp.tithi.paksha)} ${esc(bp.tithi.name)}</strong> · Yoga: <strong>${esc(bp.yoga)}</strong></div>
            <div class="muted" style="font-size:0.75rem;">Abhijit: ${esc(bp.abhijitWindow)} · Rahu Kaal: ${esc(bp.rahuKaalWindow)} · Yamaganda: ${esc(bp.yamagandaWindow)}</div>
          </div>
        </div>
      </div>

      ${houseMapHtml}

      <div id="kundali-study-positions-anchor" class="card" style="margin-bottom:18px;">
        <div class="card-title">
          <span>🔭 Graha Sphuta (Nirayana Planetary Longitudes) &amp; Telemetry</span>
          <span class="badge badge-gold font-mono">JD ${pos.jd.toFixed(5)}</span>
        </div>
        <div class="grid-3" style="margin-top:8px;">
          <div class="step-box">
            <div class="step-box-label">Sidereal Ascendant (Lagna)</div>
            <strong>${entityLink('rashi', kundali.lagna.signIdx, kundali.lagna.rashi.id)} · <span class="font-mono">${esc(kundali.lagna.dms)}</span></strong>
            <div class="muted" style="font-size:0.78rem;">${entityLink('nakshatra', kundali.lagna.nakshatra.index, `${kundali.lagna.nakshatra.id} P${kundali.lagna.pada}`)} · Lord ${entityLink('planet', kundali.lagna.lordId, kundali.lagna.lordId)}</div>
          </div>
          <div class="step-box">
            <div class="step-box-label">Ayanamsa &amp; Lunar Paksha</div>
            <strong class="font-mono">${esc(pos.ayanamsaDMS)} (${esc(pos.ayanamsaMode.toUpperCase())})</strong>
            <div class="muted" style="font-size:0.78rem;">${esc(pos.paksha)} (${pos.pakshaStrengthPct}%)</div>
          </div>
          <div class="step-box">
            <div class="step-box-label">Midheaven (10th Cusp MC)</div>
            <strong class="font-mono">${esc(Eph.formatDMS(pos.mc % 30, false))} ${entityLink('rashi', Math.floor(pos.mc / 30), Lore.RASHIS[Math.floor(pos.mc / 30)].id)}</strong>
            <div class="muted" style="font-size:0.78rem;">Birth Nakshatra Balance: ${kundali.dashaRoot.fracRemainingPct}%</div>
          </div>
        </div>

        <div class="data-table-wrap" style="margin-top:14px;">
          <table class="data-table">
            <thead>
              <tr>
                <th>Graha</th><th>Nirayana Lon</th><th>Rashi</th><th>Degree</th><th>House</th><th>Nakshatra (Pada)</th><th>Namakshar</th><th>Dignity</th><th>Functional Nature</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      </div>

      ${renderPanchadhaMatrixHtml(kundali)}

      ${renderDeityAffinityCardHtml(kundali, state)}

      ${renderRatnaCardHtml(kundali, state)}

      ${yutiHtml}

      <h3 class="font-vedic" style="margin:18px 0 10px; color: var(--marigold-bright);">📜 4-Step Parashari Deduction &amp; Sutra Matrix (All 9 Grahas)</h3>
      ${dedHtml}
    `;

    // Keep A4 print Patrika sheet updated in sync
    renderPrintPatrika(state);
  }

  /**
   * 3. 5-LEVEL VIMSHOTTARI DASHA EXPLORER (DECOUPLED INSPECTION + DRILL-DOWN)
   */
  function renderDashaPanel(state) {
    const { kundali, dashaPath, inspectedDashaKey } = state;
    const dashaSystem = state.dashaSystem || 'vimshottari';
    const nowJD = Eph.toJulianDayUTC(
      new Date().getUTCFullYear(), new Date().getUTCMonth() + 1, new Date().getUTCDate(),
      new Date().getUTCHours(), new Date().getUTCMinutes(), new Date().getUTCSeconds(), 0
    );
    const systemToggleHtml = `
      <div class="card dasha-compact-bar" style="margin-bottom:14px; padding:12px 16px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; border-left:4px solid var(--saffron);">
        <div class="dasha-system-switch" style="display:flex; align-items:center; flex-wrap:wrap; gap:10px;">
          <div class="cal-toggle" role="tablist" aria-label="Dasha Timing System">
            <button type="button" class="cal-btn ${dashaSystem === 'vimshottari' ? 'active' : ''}" data-dasha-system="vimshottari">Vimshottari (120 Yr)</button>
            <button type="button" class="cal-btn ${dashaSystem === 'yogini' ? 'active' : ''}" data-dasha-system="yogini">Yogini (36 Yr)</button>
          </div>
          <span class="muted" style="font-size:0.8rem;">${dashaSystem === 'yogini' ? 'Fast 36-year Nepali &amp; classical cycle across 8 Yoginis' : 'Standard 120-year 9-planet life clock'}</span>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
          ${readDetailBtn(dashaSystem === 'yogini' ? 'yogini' : 'dasha', 'How Dashas Work →')}
        </div>
      </div>
    `;

    if (dashaSystem === 'yogini') {
      const yRoot = kundali.yoginiRoot || Engine.buildYoginiDashaRoot(kundali.planets.Moon.siderealLon, kundali.jd, kundali.birthInput.tz);
      const yChain = Engine.findActiveYoginiChain(yRoot, nowJD);
      const yArch = Engine.YOGINI_ARCHETYPES || {};
      const yPath = state.yoginiPath || [];
      let yList = yRoot.periods.slice(0, 16);
      if (yPath.length === 1 && yRoot.periods[yPath[0]]) {
        yList = Engine.generateYoginiSubDashas(yRoot.periods[yPath[0]], yRoot.tzOffset);
      }
      const selY = yList.find((p) => p.lineage.join('>') === state.inspectedYoginiKey) ||
        yList.find((p) => nowJD >= p.startJD && nowJD < p.endJD) ||
        yList[0];
      const selArch = yArch[selY.yogini] || {};
      const isSelActive = nowJD >= selY.startJD && nowJD < selY.endJD;
      const selPct = Math.max(0, Math.min(100, Math.round(((nowJD - selY.startJD) / Math.max(0.01, selY.endJD - selY.startJD)) * 100)));
      const selIdxY = Math.max(0, yList.findIndex((p) => p.lineage.join('>') === selY.lineage.join('>')));
      const first8 = yRoot.periods.slice(0, 8);
      const yTotalDays = first8.reduce((acc, p) => acc + Math.max(1, p.endJD - p.startJD), 0) || 1;
      const prevYKey = selIdxY > 0 ? yList[selIdxY - 1].lineage.join('>') : '';
      const nextYKey = selIdxY < yList.length - 1 ? yList[selIdxY + 1].lineage.join('>') : '';

      const container = document.getElementById('dasha-explorer-container');
      container.innerHTML = `
        ${systemToggleHtml}
        <div class="card" style="margin-bottom:16px;">
          <div class="card-title">
            <span>✨ 36-Year Yogini Dasha Cycle</span>
            <span class="badge badge-saffron font-mono">Active: ${esc(yChain.map((c) => `${c.yogini} (${c.planet})`).join(' → '))}</span>
          </div>
          <p class="muted" style="margin:4px 0 10px;">Widely trusted across Nepal &amp; Northern India for crisp medium-term shifts across 8 energetic Yoginis (Mangala through Sankata, cycling every 36 years).</p>
          <div class="dasha-tl-track" role="list" aria-label="First 36-Year Yogini Cycle">
            ${first8.map((yp) => {
              const spanRatio = Math.max(5, ((yp.endJD - yp.startJD) / yTotalDays) * 100);
              const isNow = nowJD >= yp.startJD && nowJD < yp.endJD;
              const isPast = nowJD >= yp.endJD;
              const isSelSeg = yPath.length === 0 && selY && selY.lineage.join('>') === yp.lineage.join('>');
              return `
                <button type="button" class="dasha-tl-seg ${isNow ? 'now' : ''} ${isPast ? 'past' : 'future'} ${isSelSeg ? 'selected' : ''}"
                  style="flex:${spanRatio.toFixed(2)} 1 0%; --tl-color:${semanticPlanetDot(yp.planet)};"
                  data-yogini-inspect="${esc(yp.lineage.join('>'))}"
                  title="${esc(yp.yogini)} (${esc(yp.planet)}) · ${esc(yp.startLabel)} → ${esc(yp.endLabel)}">
                  <span class="dasha-tl-label">${esc(yp.yogini.slice(0, 4))}</span>
                  <span class="dasha-tl-yr">${esc(yp.planet.slice(0, 2))}</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <div class="card-elevated" style="margin-bottom:16px;">
          <div class="card-title">
            <span>${isSelActive ? '🔥 Active Yogini Now' : '🔍 Yogini Preview'}: ${esc(selY.yogini)} (${entityLink('planet', selY.planet, selY.planet)}) — ${esc(selY.lineage.join(' → '))}</span>
            <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
              <span class="badge badge-gold font-mono">${esc(selY.startLabel)} → ${esc(selY.endLabel)}</span>
              ${readDetailBtn('dasha', '📖 How Dashas Work →')}
            </div>
          </div>
          <div class="dasha-switcher-strip" style="margin:6px 0 10px;">
            <div class="dasha-switcher-top">
              <span class="step-box-label" style="margin:0;">Switch Yogini Chapter</span>
              <div class="dasha-nav-controls">
                <button type="button" class="btn-secondary btn-compact" data-yogini-inspect="${esc(prevYKey)}" ${!prevYKey ? 'disabled' : ''}>‹ Prev</button>
                <select class="dasha-switcher-select" data-dasha-select="yogini" aria-label="Switch Yogini Period">
                  ${yList.map((yp) => {
                    const key = yp.lineage.join('>');
                    const st = nowJD >= yp.endJD ? 'PAST' : (nowJD >= yp.startJD && nowJD < yp.endJD ? 'NOW' : 'NEXT');
                    return `<option value="${esc(key)}" ${key === selY.lineage.join('>') ? 'selected' : ''}>[${st}] ${esc(yp.yogini)} (${esc(yp.planet)}) · ${esc(yp.startLabel.split(' ').slice(-1)[0])}–${esc(yp.endLabel.split(' ').slice(-1)[0])}</option>`;
                  }).join('')}
                </select>
                <button type="button" class="btn-secondary btn-compact" data-yogini-inspect="${esc(nextYKey)}" ${!nextYKey ? 'disabled' : ''}>Next ›</button>
                ${!isSelActive ? `<button type="button" class="btn-primary btn-compact" data-dasha-active-now="yogini">🎯 Active Now</button>` : ''}
              </div>
            </div>
          </div>
          <div class="muted" style="font-size:0.84rem; line-height:1.55; margin-bottom:10px; padding:8px 10px; border-radius:10px; background:var(--saffron-soft); border:1px solid var(--border-subtle);">
            <strong>What is Yogini Dasha?</strong> Think of Dashas as life’s weather seasons. While your birth chart shows your lifelong strengths, Yogini Dasha cycles every 36 years through 8 quick-moving planetary chapters—showing which themes step onto center stage right now.
          </div>
          ${isSelActive ? `
            <div class="dasha-progress-row">
              <span class="muted" style="font-size:0.76rem;">Yogini Progress</span>
              <div class="dasha-progress-track"><div class="dasha-progress-fill" style="width:${selPct}%;"></div></div>
              <span class="font-mono" style="font-size:0.76rem; font-weight:700;">${selPct}%</span>
            </div>
          ` : ''}
          <p class="prose-block" style="margin:8px 0 8px; line-height:1.6;"><strong>What This Chapter Feels Like:</strong> ${esc(selArch.vibe || '')}</p>
          <p class="prose-block" style="margin:0 0 8px; line-height:1.6; color:var(--text-secondary);"><strong>Where It Lands in Your Chart:</strong> Your natal ${esc(selY.planet)} sits in <strong>House ${kundali.planets[selY.planet] ? kundali.planets[selY.planet].d1House : 1}</strong> (${esc((kundali.deductions[selY.planet] && kundali.deductions[selY.planet].dignity) || 'balanced strength')}), which means this ${esc(selY.yogini)} period directly stirs events around that area of life—bringing fresh momentum whenever ${esc(selY.planet)} is respected through daily discipline.</p>
          <p class="muted" style="margin:0; font-size:0.86rem; line-height:1.55;"><strong>Practical Focus:</strong> ${esc(selArch.focus || '')}</p>
        </div>

        <div class="card">
          <div class="card-title">
            <span>📅 ${yPath.length ? 'Yogini Antardasha Sub-Periods' : 'Yogini Eras (Cycles 1 & 2 · 72 Years)'}</span>
            ${yPath.length ? `<button type="button" class="btn-secondary btn-compact" data-yogini-crumb="root">← Back to All Yoginis</button>` : ''}
          </div>
          <div class="dasha-list-wrap">
            ${yList.map((yp, idx) => {
              const key = yp.lineage.join('>');
              const isAct = nowJD >= yp.startJD && nowJD < yp.endJD;
              const isSel = selY && selY.lineage.join('>') === key;
              return `
                <div class="dasha-list-row ${isSel ? 'inspected' : ''} ${isAct ? 'active-now' : ''}" data-yogini-inspect="${esc(key)}">
                  <div class="dasha-row-main">
                    <div class="dasha-row-head">
                      <strong style="color:${semanticPlanetDot(yp.planet)};">${esc(yp.yogini)} (${esc(yp.planet)})</strong>
                      <span class="muted font-mono" style="font-size:0.75rem;">${esc(yp.startLabel)} → ${esc(yp.endLabel)}</span>
                      ${isAct ? '<span class="active-pulse">NOW</span>' : ''}
                    </div>
                    <div class="dasha-row-sub">${esc((yArch[yp.yogini] && yArch[yp.yogini].vibe) || '')}</div>
                  </div>
                  ${yPath.length === 0 ? `<button type="button" class="btn-secondary btn-compact" data-yogini-drill="${idx}">Sub-periods →</button>` : ''}
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
      return;
    }

    // Traverse dashaPath to get current level's 9 sibling periods
    let list = kundali.dashaRoot.periods;
    const crumbs = [{ label: 'Mahadasha (Level 1)', path: [] }];
    for (let i = 0; i < dashaPath.length; i++) {
      const idx = dashaPath[i];
      const chosen = list[idx] || list[0];
      crumbs.push({
        label: `${chosen.planet} (${Engine.DASHA_LEVEL_NAMES[chosen.level]})`,
        path: dashaPath.slice(0, i + 1)
      });
      if (chosen.level < 4) {
        list = Engine.generateSubDashas(chosen, kundali.dashaRoot.tzOffset);
      }
    }

    const currentLevelName = list.length ? list[0].levelName : 'Mahadasha';
    const inspectedPeriod = list.find((p) => p.lineage.join('>') === inspectedDashaKey) ||
      list.find((p) => nowJD >= p.startJD && nowJD < p.endJD) ||
      list[0];

    const interp = Engine.interpretDashaPeriod(inspectedPeriod, kundali);
    const activeChain = Engine.findActiveDashaChain(kundali.dashaRoot, nowJD);
    const activeBlend = Engine.buildActiveDashaBlend(activeChain, kundali);
    const archetypes = Engine.DASHA_LIFE_ARCHETYPES || {};

    // Visual 120-Year Life Timeline across top-level Mahadashas
    const rootPeriods = kundali.dashaRoot.periods || [];
    const totalCycleDays = rootPeriods.reduce((acc, p) => acc + Math.max(1, p.endJD - p.startJD), 0) || 1;
    const birthYear = (state.birthInput && state.birthInput.year) || 1995;
    const approxAge = Math.max(0, Math.round((new Date().getFullYear() - birthYear)));
    const inspectedPct = inspectedPeriod
      ? Math.max(0, Math.min(100, Math.round(((nowJD - inspectedPeriod.startJD) / Math.max(0.01, inspectedPeriod.endJD - inspectedPeriod.startJD)) * 100)))
      : 0;
    const isInspectedActive = inspectedPeriod && nowJD >= inspectedPeriod.startJD && nowJD < inspectedPeriod.endJD;

    const timelineBarHtml = rootPeriods.map((rp) => {
      const spanRatio = Math.max(4, ((rp.endJD - rp.startJD) / totalCycleDays) * 100);
      const isNow = nowJD >= rp.startJD && nowJD < rp.endJD;
      const isPast = nowJD >= rp.endJD;
      const isSelected = dashaPath.length === 0 && inspectedPeriod && inspectedPeriod.planet === rp.planet;
      const pColor = semanticPlanetDot(rp.planet);
      return `
        <button type="button"
          class="dasha-tl-seg ${isNow ? 'now' : ''} ${isPast ? 'past' : 'future'} ${isSelected ? 'selected' : ''}"
          style="flex: ${spanRatio.toFixed(2)} 1 0%; --tl-color: ${pColor};"
          data-dasha-inspect="${esc(rp.lineage.join('>'))}"
          title="${esc(rp.planet)} Era (${esc(rp.startLabel)} → ${esc(rp.endLabel)})">
          <span class="dasha-tl-label">${esc(Lore.PLANETS[rp.planet].abbr)}</span>
          <span class="dasha-tl-yr">${esc(rp.startLabel.split(' ')[1] || rp.startLabel)}</span>
        </button>
      `;
    }).join('');

    // Sleek clickable row/strip instead of 9 giant stacked boxes
    const chapterStripHtml = list.map((p, idx) => {
      const key = p.lineage.join('>');
      const isInspected = inspectedPeriod && (inspectedPeriod.lineage.join('>') === key);
      const isActiveNow = nowJD >= p.startJD && nowJD < p.endJD;
      const canDrill = p.level < 4;
      const planetColor = semanticPlanetDot(p.planet);
      const arch = archetypes[p.planet] || {};
      const pHouse = kundali.planets[p.planet].d1House;
      const pDomain = (Engine.HOUSE_PLAIN_DOMAINS[pHouse] || '').split(',').slice(0, 2).join(',');
      return `
        <div class="dasha-list-row ${isInspected ? 'inspected' : ''} ${isActiveNow ? 'active-now' : ''}" data-dasha-inspect="${esc(key)}">
          <div class="dasha-row-main">
            <div class="dasha-row-head">
              <strong style="color:${planetColor};">${Lore.PLANETS[p.planet].symbol} ${esc(p.planet)}</strong>
              <span class="muted font-mono" style="font-size:0.75rem;">${esc(p.startLabel)} → ${esc(p.endLabel)}</span>
              ${isActiveNow ? '<span class="active-pulse">NOW</span>' : ''}
            </div>
            <div class="dasha-row-sub">${esc(arch.shortChapterBlurb || '')} <span class="muted">· H${pHouse} (${esc(pDomain)})</span></div>
          </div>
          <div class="dasha-row-actions">
            ${canDrill ? `<button type="button" class="btn-secondary btn-compact" data-dasha-drill="${idx}">Sub-periods →</button>` : `<span class="badge badge-gold">Prana</span>`}
          </div>
        </div>
      `;
    }).join('');

    const inspectedIdx = Math.max(0, list.findIndex((p) => p.lineage.join('>') === inspectedPeriod.lineage.join('>')));
    const prevDashaKey = inspectedIdx > 0 ? list[inspectedIdx - 1].lineage.join('>') : '';
    const nextDashaKey = inspectedIdx < list.length - 1 ? list[inspectedIdx + 1].lineage.join('>') : '';
    const subPreviewList = (inspectedPeriod && inspectedPeriod.level < 4)
      ? Engine.generateSubDashas(inspectedPeriod, kundali.dashaRoot.tzOffset)
      : [];

    const container = document.getElementById('dasha-explorer-container');
    container.innerHTML = `
      ${systemToggleHtml}
      <!-- 1. CLEAN VISUAL LIFE TIMELINE + CURRENT SEASON -->
      <div class="card" style="margin-bottom:16px;">
        <div class="card-title">
          <span>⏳ Your Life Chapter Timeline</span>
          <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
            <span class="badge badge-saffron font-mono">Age ~${approxAge} · ${esc(activeBlend ? activeBlend.headline : `${interp.planet}`)}</span>
            ${readDetailBtn('dasha', '📖 How Dashas Work →')}
          </div>
        </div>
        ${activeBlend ? `<p class="prose-block" style="margin:4px 0 10px; line-height:1.6;">${esc(activeBlend.seasonNarrative)}</p>` : ''}
        <div class="muted" style="font-size:0.84rem; line-height:1.58; margin-bottom:12px; padding:10px 12px; border-radius:10px; background:var(--saffron-soft); border:1px solid var(--border-subtle);">
          <strong>Understanding Your Timing (What Is a Dasha?):</strong> Think of your Kundali as the blueprint of a house, and <strong>Dasha</strong> as which rooms have the lights switched on during a specific season of life. The big timeline bar below shows your multi-year <em>Mahadasha</em> (major theme), while sub-periods below it (<em>Antardasha</em> &amp; <em>Pratyantardasha</em>) fine-tune which specific goals, relationships, or shifts show up month by month.
        </div>
        <div class="dasha-tl-track" role="list" aria-label="120-Year Dasha Timeline">
          ${timelineBarHtml}
        </div>
        <div class="dasha-tl-caption">
          <span class="muted">Tap any planet block above to preview that chapter of your life</span>
          <span class="font-mono muted">${esc(kundali.dashaRoot.nakshatra.id)} Nakshatra Start (${kundali.dashaRoot.fracRemainingPct}% initial balance)</span>
        </div>
      </div>

      <!-- 2. CLEAN EDITORIAL SPOTLIGHT WITH DIRECT DASHA SWITCHER -->
      <div class="card-elevated" style="margin-bottom:16px;">
        <div class="card-title">
          <span>${isInspectedActive ? '🔥 Happening Now' : '🔍 Chapter Preview'}: ${entityLink('planet', interp.planet, `${interp.planet} (${interp.sanskrit})`)} — ${esc(interp.lineageStr)}</span>
          <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
            ${signalPillHtml(kundali.deductions[interp.planet] ? kundali.deductions[interp.planet].statusTone : 'effort')}
            ${pinBtnHtml(`dasha-${interp.planet}`, `Dasha Period: ${interp.lineageStr}`, interp.plainMeaning)}
          </div>
        </div>

        <div class="dasha-switcher-strip" style="margin:6px 0 10px;">
          <div class="dasha-switcher-top">
            <span class="step-box-label" style="margin:0;">Switch ${esc(currentLevelName)}</span>
            <div class="dasha-nav-controls">
              <button type="button" class="btn-secondary btn-compact" data-dasha-inspect="${esc(prevDashaKey)}" ${!prevDashaKey ? 'disabled' : ''}>‹ Prev</button>
              <select class="dasha-switcher-select" data-dasha-select="vimshottari" aria-label="Switch Vimshottari Dasha Period">
                ${list.map((p) => {
                  const key = p.lineage.join('>');
                  const st = nowJD >= p.endJD ? 'PAST' : (nowJD >= p.startJD && nowJD < p.endJD ? 'NOW' : 'NEXT');
                  const yrSpan = `${p.startLabel.split(' ').slice(-1)[0]}–${p.endLabel.split(' ').slice(-1)[0]}`;
                  return `<option value="${esc(key)}" ${key === inspectedPeriod.lineage.join('>') ? 'selected' : ''}>[${st}] ${esc(p.planet)} · ${esc(yrSpan)}</option>`;
                }).join('')}
              </select>
              <button type="button" class="btn-secondary btn-compact" data-dasha-inspect="${esc(nextDashaKey)}" ${!nextDashaKey ? 'disabled' : ''}>Next ›</button>
              ${!isInspectedActive || dashaPath.length > 0 ? `<button type="button" class="btn-primary btn-compact" data-dasha-active-now="vimshottari">🎯 Active Now</button>` : ''}
            </div>
          </div>
          ${subPreviewList.length ? `
            <div style="display:flex; flex-direction:column; gap:4px;">
              <span class="muted" style="font-size:0.74rem; font-weight:600;">Jump inside ${esc(inspectedPeriod.planet)}'s sub-periods:</span>
              <div class="dasha-subpill-row" role="group" aria-label="Sub-periods inside selected Dasha">
                ${subPreviewList.map((sp, si) => {
                  const isSubNow = nowJD >= sp.startJD && nowJD < sp.endJD;
                  return `<button type="button" class="dasha-subpill ${isSubNow ? 'is-now' : ''}" data-dasha-jump-sub="${inspectedIdx}:${si}" title="${esc(sp.lineage.join(' → '))} · ${esc(sp.startLabel)} → ${esc(sp.endLabel)}">${esc(sp.planet)} (${esc(sp.startLabel.split(' ').slice(-1)[0])})${isSubNow ? ' · Now' : ''}</button>`;
                }).join('')}
              </div>
            </div>
          ` : ''}
        </div>

        ${isInspectedActive ? `
          <div class="dasha-progress-row">
            <span class="muted" style="font-size:0.76rem;">Chapter Progress</span>
            <div class="dasha-progress-track"><div class="dasha-progress-fill" style="width:${inspectedPct}%;"></div></div>
            <span class="font-mono" style="font-size:0.76rem; font-weight:700;">${inspectedPct}%</span>
          </div>
        ` : ''}

        <p class="prose-block" style="margin:8px 0 8px; font-size:0.95rem; line-height:1.65;">${esc(interp.plainMeaning)}</p>
        <p class="prose-block" style="margin:0 0 10px; font-size:0.88rem; line-height:1.6; color:var(--text-secondary);">
          <strong>How This Period Plays Out Day to Day:</strong> Because <strong>${esc(interp.planet)}</strong> sits in <strong>House ${interp.d1House}</strong> (${esc(interp.rashi)}) with <strong>${esc(interp.dignity)}</strong> dignity and acts as a <strong>${esc(interp.funcNature.label)}</strong> for your chart, its chapter naturally pulls your energy toward that house’s priorities. Lean into the constructive highlights below rather than forcing outcomes in unrelated areas—even slower or tougher chapters become turning points when aligned with patience and clarity.
        </p>
        <div class="muted" style="font-size:0.79rem; margin-bottom:12px;">
          Natal Seat: House <strong>${entityLink('house', interp.d1House, `H${interp.d1House}`)}</strong> in <strong>${entityLink('rashi', kundali.planets[interp.planet].rashiIndex, interp.rashi)}</strong> ·
          Nakshatra: ${entityLink('nakshatra', kundali.planets[interp.planet].nakshatraIndex, interp.nakshatra)} (Lord ${entityLink('planet', interp.nakLord, interp.nakLord)})
        </div>

        <div class="dasha-editorial-list">
          ${(interp.lifeHighlights || []).map((hl) => `
            <div class="dasha-editorial-item">
              <div class="dasha-ed-label">${hl.icon} ${esc(hl.area)}</div>
              <div class="dasha-ed-text">${esc(hl.text)}</div>
            </div>
          `).join('')}
        </div>

        <div class="dasha-guidance-split">
          <div>
            <strong style="color:var(--caution); font-size:0.82rem;">⚠️ Mindful Watchout:</strong>
            <span style="font-size:0.84rem; color:var(--text-secondary);"> ${esc(interp.watchoutTip)}</span>
          </div>
          <div>
            <strong style="color:var(--benefic); font-size:0.82rem;">🌿 Practical Habit:</strong>
            <span style="font-size:0.84rem; color:var(--text-secondary);"> ${esc(interp.growthHabit)}</span>
          </div>
        </div>

        <details class="why-accordion">
          <summary>🔍 See Why &amp; How (Dignity, Lordship &amp; Classical Dasha Result)</summary>
          <div class="why-accordion-body">
            <div><strong>Dignity &amp; Role:</strong> ${esc(interp.dignity)} · ${esc(interp.funcNature.label)}</div>
            <div><strong>Classical Spectrum:</strong> ${annotateStudyGlossary(esc(interp.classicalSpectrum))}</div>
            <div style="color:var(--text-secondary);"><strong>Balanced Observation:</strong> ${annotateStudyGlossary(esc(interp.caution))}</div>
            <div><strong>Mantra:</strong> <span class="font-devanagari" style="color:var(--marigold-bright);">${esc(interp.mantra)}</span></div>
          </div>
        </details>
        ${feedbackBarHtml(`dasha-${interp.planet}`)}
      </div>

      <!-- 3. INTERACTIVE PERIODS & SUB-LEVEL EXPLORER (CLEAN LIST INSTEAD OF 9 BOXES) -->
      <div class="card" style="margin-bottom:16px;">
        <div class="card-title">
          <span>📅 ${esc(currentLevelName)} Breakdown &amp; Sub-Periods</span>
          <button type="button" class="btn-secondary btn-compact" id="btn-jump-active-dasha">🎯 Jump to Active Day/Week</button>
        </div>

        <div class="dasha-breadcrumbs">
          ${crumbs.map((c, idx) => `
            <button type="button" class="crumb-btn ${idx === crumbs.length - 1 ? 'active' : ''}" data-dasha-crumb='${JSON.stringify(c.path)}'>${esc(c.label)}</button>
          `).join('<span class="muted">›</span>')}
        </div>

        <div class="dasha-list-wrap">${chapterStripHtml}</div>

        <details class="why-accordion" style="margin-top:12px;">
          <summary>🗺️ Quick Guide: What Each of the 9 Planet Eras Means</summary>
          <div class="why-accordion-body">
            ${Object.keys(archetypes).map((pl) => {
              const a = archetypes[pl];
              return `<div style="padding:5px 0; border-bottom:1px dashed var(--border-subtle);"><strong style="color:${semanticPlanetDot(pl)};">${Lore.PLANETS[pl].symbol} ${esc(pl)} (${a.years} yrs):</strong> <span class="muted">${esc(a.shortChapterBlurb)}</span></div>`;
            }).join('')}
          </div>
        </details>
      </div>
    `;
  }

  /**
   * 4. SHODASHVARGA (8 CHARTS) & LIVE GOCHAR OVERLAY
   */
  function renderVargaGocharPanel(state) {
    const { kundali, gocharData } = state;
    const vargottamaList = Lore.PLANET_ORDER.filter((pid) => kundali.planets[pid].isVargottama);
    const vargaMeta = [
      {
        key: 'D1', title: 'D1 — Rashi (Main Birth Chart)',
        desc: 'Your overall life blueprint—body, core habits, personality, and how all 12 domains connect.',
        plainTakeaway: (v, ascR) => `With ${ascR.english} (${ascR.id}) rising here, your main life baseline centers around ${ascR.traits.split(',').slice(0, 3).join(', ').toLowerCase()}.`,
        practicalTip: (v, ascR) => `Focus on strengthening ${ascR.ruler}'s traits (House ${v.planets[ascR.ruler].house} themes) since your Ascendant ruler drives overall chart momentum.`,
        qaPairs: (v, ascR) => {
          const heavyHouse = [1,2,3,4,5,6,7,8,9,10,11,12].reduce((best, h) => {
            const cnt = Lore.PLANET_ORDER.filter((pid) => v.planets[pid].house === h).length;
            return cnt > best.cnt ? { h, cnt } : best;
          }, { h: 1, cnt: 0 });
          const heavyDom = (Engine.HOUSE_PLAIN_DOMAINS[heavyHouse.h] || '').split(',').slice(0, 2).join(' & ');
          return [
            { q: 'What sets my overall life direction?', a: `Your ${ascR.english} Rising puts ${ascR.ruler} in charge from House ${v.planets[ascR.ruler].house} (${(Engine.HOUSE_PLAIN_DOMAINS[v.planets[ascR.ruler].house] || '').split(',')[0]}), making self-direction grow through that area.` },
            { q: 'Where does life energy naturally concentrate?', a: `House ${heavyHouse.h} (${heavyDom}) holds the strongest planetary cluster (${heavyHouse.cnt} planet${heavyHouse.cnt === 1 ? '' : 's'}), acting as an active anchor across seasons.` }
          ];
        }
      },
      {
        key: 'Chandra', title: 'Chandra — Moon Chart (Emotional Lens)',
        desc: 'Shows how you actually feel life on the inside—and acts as the reliable primary chart if exact birth time is unknown.',
        plainTakeaway: (v, ascR) => `Your Moon rests in ${ascR.english} (${ascR.id}), shaping how your mind reacts to work, stress, and daily transits.`,
        practicalTip: () => 'Watch Houses 1, 4, 7, and 10 from your Moon sign—this is where inner emotional peace either flourishes or asks for calm boundaries.',
        qaPairs: (v, ascR) => {
          const chH4 = Lore.RASHIS[(v.ascSign + 3) % 12];
          return [
            { q: 'How do I process emotions & pressure?', a: `With your Moon in ${ascR.english}, your mind naturally leans toward ${ascR.traits.split(',').slice(0, 2).join(' and ').toLowerCase()} reactions before speaking or acting.` },
            { q: 'What keeps my inner peace steady?', a: `Your inner-home sector from Moon (Chandra H4 in ${chH4.english}, ruled by ${chH4.ruler} in Chandra H${v.planets[chH4.ruler].house}) stabilizes when routines feel emotionally safe and predictable.` }
          ];
        }
      },
      {
        key: 'D9', title: 'D9 — Navamsa (Soul Strength & Marriage)',
        desc: 'The fruit of the chart: reveals long-term relationship harmony, inner maturity, and whether D1 planets hold lasting staying power.',
        plainTakeaway: (v, ascR) => {
          const d9H7Sign = Lore.RASHIS[(v.ascSign + 6) % 12];
          const d9H7Lord = d9H7Sign.ruler;
          return `${ascR.english} (${ascR.id}) shapes your mature path; D9 partnership house sits in ${d9H7Sign.english} ruled by ${d9H7Lord} (in D9 H${v.planets[d9H7Lord].house}).${vargottamaList.length ? ` Vargottama standouts (${vargottamaList.join(', ')}) repeat from D1 for extra steadiness.` : ''}`;
        },
        practicalTip: (v) => {
          const d9VenusH = v.planets.Venus.house;
          return `Look at D9 Venus (House ${d9VenusH}) and Jupiter (House ${v.planets.Jupiter.house}) to see how relationship warmth matures naturally in the second half of life.`;
        },
        qaPairs: (v, ascR) => {
          const d9H7Sign = Lore.RASHIS[(v.ascSign + 6) % 12];
          const d9H7Lord = d9H7Sign.ruler;
          const h7Res = Lore.PLANET_ORDER.filter((pid) => v.planets[pid].house === 7);
          return [
            { q: 'What kind of long-term partner fits me?', a: `D9 Partnership (H7 in ${d9H7Sign.english}) points toward mutual respect built on ${d9H7Sign.traits.split(',').slice(0, 2).join(' and ').toLowerCase()} qualities${h7Res.length ? `, directly energized by ${h7Res.join(' & ')} inside H7` : `, steered by ${d9H7Lord} in D9 H${v.planets[d9H7Lord].house}`}.` },
            { q: 'How does my chart age in later decades?', a: vargottamaList.length ? `${vargottamaList.join(', ')} repeat the same sign from D1 (Vargottama), staying extra reliable and authentic as life matures.` : `D9 Rising in ${ascR.english} with Venus in D9 H${v.planets.Venus.house} shows emotional maturity and partnership trust deepen gradually through lived experience.` }
          ];
        }
      },
      {
        key: 'D10', title: 'D10 — Dasamsa (Career & Public Work)',
        desc: 'Zooms strictly into vocation, authority, workplace dynamics, and where long-term professional respect grows.',
        plainTakeaway: (v, ascR) => {
          const d10H10Sign = Lore.RASHIS[(v.ascSign + 9) % 12];
          const d10H10Lord = d10H10Sign.ruler;
          return `Work feels most natural in ${ascR.english}-style roles—while D10's career crown (H10 in ${d10H10Sign.english}) is led by ${d10H10Lord} from D10 House ${v.planets[d10H10Lord].house}.`;
        },
        practicalTip: (v) => `Planets sitting in D10 Houses 1, 6, 10, or 11 (especially ${Lore.PLANET_ORDER.filter((p) => [1, 6, 10, 11].includes(v.planets[p].house)).join(', ') || 'Saturn/Mercury'}) show your strongest career levers.`,
        qaPairs: (v, ascR) => {
          const d10H10Sign = Lore.RASHIS[(v.ascSign + 9) % 12];
          const d10H10Lord = d10H10Sign.ruler;
          const d10TenPlanets = Lore.PLANET_ORDER.filter((pid) => v.planets[pid].house === 10);
          return [
            { q: 'What work environment brings me respect?', a: `D10 Career Crown (H10 in ${d10H10Sign.english}) rewards ${d10H10Sign.traits.split(',').slice(0, 2).join(' and ').toLowerCase()} execution; ${d10TenPlanets.length ? `${d10TenPlanets.join(' & ')} sit right in D10 H10, accelerating visible authority.` : `lord ${d10H10Lord} guides reputation through D10 H${v.planets[d10H10Lord].house}.`}` },
            { q: 'Do I thrive better leading or collaborating?', a: `D10 Rising in ${ascR.english} puts Saturn in D10 H${v.planets.Saturn.house} and Sun in D10 H${v.planets.Sun.house}—blending steady execution with structured autonomy.` }
          ];
        }
      },
      {
        key: 'D2', title: 'D2 — Hora (How You Earn & Save Wealth)',
        desc: 'Splits planets between Sun Hora (Leo · active self-effort) and Moon Hora (Cancer · diplomacy, nurturing & steady saving).',
        plainTakeaway: (v) => {
          const sunPs = Lore.PLANET_ORDER.filter((pid) => v.planets[pid].signIdx === 4);
          const moonPs = Lore.PLANET_ORDER.filter((pid) => v.planets[pid].signIdx === 3);
          return `Active Earning (Sun Hora — ${sunPs.length}): ${sunPs.join(', ') || 'None'} · Savings & Trust Wealth (Moon Hora — ${moonPs.length}): ${moonPs.join(', ') || 'None'}.`;
        },
        practicalTip: (v) => {
          const sunCount = Lore.PLANET_ORDER.filter((pid) => v.planets[pid].signIdx === 4).length;
          return sunCount > 4
            ? 'Your wealth expands faster through bold self-started leadership and visible effort—pair with automated savings so gains stay locked in.'
            : 'Your wealth compounds best through loyal client trust, calm partnerships, advisory/service roles, and steady long-term holding.';
        },
        qaPairs: (v, ascR) => {
          const sunPs = Lore.PLANET_ORDER.filter((pid) => v.planets[pid].signIdx === 4);
          const moonPs = Lore.PLANET_ORDER.filter((pid) => v.planets[pid].signIdx === 3);
          const sunLeads = sunPs.length > moonPs.length;
          const evenSplit = sunPs.length === moonPs.length;
          return [
            { q: 'Do I earn better solo or via steady trust/systems?', a: evenSplit ? `You have an even balance (${sunPs.length} Sun vs. ${moonPs.length} Moon), succeeding with both independent projects and team/client retainers.` : (sunLeads ? `With ${sunPs.length} planets in Sun Hora (Leo: ${sunPs.join(', ')}), income accelerates when you take direct ownership, negotiate visibly, and lead initiatives.` : `With ${moonPs.length} planets in Moon Hora (Cancer: ${moonPs.join(', ')}), money compounds steadily through repeat clients, advisory trust, family/team continuity, and patient holding.`) },
            { q: 'What kind of wealth leak should I watch?', a: ascR.index === 4 ? 'Because Hora Ascendant leans Sun-driven, watch impulse status spending right after big wins—automate long-term reserves first.' : 'Because Hora Ascendant leans Moon-receptive, avoid underpricing your time out of politeness—put clear contracts and rates in writing.' }
          ];
        }
      },
      {
        key: 'D7', title: 'D7 — Saptamsa (Creativity & Children)',
        desc: 'Reflects creative legacy, joy, parenting instinct, mentoring, and projects you bring into the world.',
        plainTakeaway: (v, ascR) => {
          const d7H5Sign = Lore.RASHIS[(v.ascSign + 4) % 12];
          return `Your creative & mentoring style carries ${ascR.english} (${ascR.id}) energy, with D7 House 5 (joy & creation) in ${d7H5Sign.english} (lord ${d7H5Sign.ruler}).`;
        },
        practicalTip: (v) => `Check D7 Jupiter (House ${v.planets.Jupiter.house}) for how naturally mentorship, joyful creative projects, and family warmth expand.`,
        qaPairs: (v) => {
          const d7H5Sign = Lore.RASHIS[(v.ascSign + 4) % 12];
          const d7H5Lord = d7H5Sign.ruler;
          return [
            { q: 'How does my creative or mentoring instinct shine?', a: `D7 H5 falls in ${d7H5Sign.english} (ruled by ${d7H5Lord} in D7 H${v.planets[d7H5Lord].house}), so original projects flourish when given consistent, structured expression.` },
            { q: 'What supports family joy & lasting legacy?', a: `D7 Jupiter sits in House ${v.planets.Jupiter.house} while Venus sits in H${v.planets.Venus.house}, showing teaching, warm encouragement, and shared playful projects keep joy alive.` }
          ];
        }
      },
      {
        key: 'D4', title: 'D4 — Chaturthamsa (Home, Property & Inner Peace)',
        desc: 'Examines real estate, vehicles, homeland roots, and what brings genuine domestic contentment.',
        plainTakeaway: (v, ascR) => {
          const d4H4Sign = Lore.RASHIS[(v.ascSign + 3) % 12];
          return `Stability at home aligns with ${ascR.english} qualities, while D4 Property House (H4 in ${d4H4Sign.english}) is guided by ${d4H4Sign.ruler} from D4 House ${v.planets[d4H4Sign.ruler].house}.`;
        },
        practicalTip: (v) => `Check D4 Moon (House ${v.planets.Moon.house}) and Mars/Venus for whether contentment grows faster through quiet roots or flexible property moves.`,
        qaPairs: (v, ascR) => {
          const d4H4Sign = Lore.RASHIS[(v.ascSign + 3) % 12];
          return [
            { q: 'What helps property & home stability settle?', a: `D4 H4 (${d4H4Sign.english}) is governed by ${d4H4Sign.ruler} in D4 H${v.planets[d4H4Sign.ruler].house}; fixed assets consolidate best after disciplined planning rather than rushed moves.` },
            { q: 'What kind of living space recharges me?', a: `${ascR.english} rising in D4 with Moon in D4 H${v.planets.Moon.house} craves a calm, uncluttered base reflecting ${ascR.traits.split(',').slice(0, 2).join(' and ').toLowerCase()} comfort.` }
          ];
        }
      },
      {
        key: 'D12', title: 'D12 — Dwadasamsa (Parents & Lineage)',
        desc: 'Reveals inherited family values, relationship dynamics with parents/elders, and ancestral continuity.',
        plainTakeaway: (v, ascR) => `Family heritage flows through ${ascR.english} (${ascR.id}), connecting ancestral strengths to your current path via D12 Sun (H${v.planets.Sun.house}) and Moon (H${v.planets.Moon.house}).`,
        practicalTip: () => 'Click Read D12 in Detail to inspect parental house lords and the gifts passed down through your family line.',
        qaPairs: (v, ascR) => [
          { q: 'What strengths come from paternal & maternal roots?', a: `D12 Sun in House ${v.planets.Sun.house} reflects paternal drive and standards, while D12 Moon in House ${v.planets.Moon.house} carries maternal care and emotional memory.` },
          { q: 'How do I honor heritage without feeling boxed in?', a: `D12 Rising in ${ascR.english} lets you keep inherited ${ascR.traits.split(',')[0].toLowerCase()} values while expressing them in your own modern way.` }
        ]
      }
    ];

    const vargaCards = vargaMeta.map((vm) => {
      const v = kundali.vargas[vm.key];
      const ascR = Lore.RASHIS[v.ascSign];
      const qaItems = vm.qaPairs ? vm.qaPairs(v, ascR) : [];
      return `
        <div class="card">
          <div class="card-title">
            <span>${esc(vm.title)}</span>
            <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
              <span class="badge badge-gold">Asc: ${entityLink('rashi', ascR.index, ascR.id)}</span>
              ${detailSidebarBtn(`varga:${vm.key}`, `📖 Read ${vm.key} in Detail →`)}
            </div>
          </div>
          <div class="step-box" style="margin:0 0 8px; padding:9px 12px; font-size:0.82rem; line-height:1.5; border-left:3px solid var(--saffron);">
            <div><strong>In Your Chart:</strong> ${esc(vm.plainTakeaway(v, ascR))}</div>
            <div class="muted" style="font-size:0.78rem; margin-top:3px;"><strong>Takeaway:</strong> ${esc(vm.practicalTip(v, ascR))}</div>
          </div>
          ${qaItems.length ? `
            <div class="varga-qa-list">
              ${qaItems.map((item) => `
                <div class="varga-qa-item">
                  <div class="varga-qa-q">${esc(item.q)}</div>
                  <div class="varga-qa-a">${esc(item.a)}</div>
                </div>
              `).join('')}
            </div>
          ` : ''}
          <div id="mini-varga-svg-${vm.key}" class="mini-varga-mount"></div>
        </div>
      `;
    }).join('');

    const container = document.getElementById('varga-gochar-container');
    container.innerHTML = `
      <div class="card" style="margin-bottom:16px;">
        <div class="card-title">
          <span>◈ Divisional Charts (Varga) &amp; Live Sky Transits</span>
          ${readDetailBtn('varga', '📖 How Varga & Gochar Work →')}
        </div>
        <p class="muted" style="margin:2px 0 0; font-size:0.85rem; line-height:1.5;">
          Zoom from your overall <strong>D1 Birth Chart</strong> into dedicated lenses for Marriage (<strong>D9</strong>), Career (<strong>D10</strong>), Wealth (<strong>D2</strong>), Home (<strong>D4</strong>), Creativity (<strong>D7</strong>), and Lineage (<strong>D12</strong>). Hover any diamond or planet for lens-specific explanations, or click to read in full.
        </p>
      </div>

      <div id="varga-gochar-anchor" class="card-elevated" style="margin-bottom:18px;">
        ${renderAboutSectionStrip('gochar')}
        <div class="card-title">
          <span>🛰️ Live Gochar (Today’s Planetary Sky) vs. Your Birth Chart</span>
          <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
            <span class="badge ${gocharData.sadeSati.active ? 'badge-caution' : 'badge-benefic'}">${esc(gocharData.sadeSati.phase)}</span>
            ${detailSidebarBtn('gochar', '📖 Read Live Gochar in Detail →')}
          </div>
        </div>
        <p style="margin:6px 0; line-height:1.55;">${esc(gocharData.sadeSati.desc)}</p>
        <div class="grid-2" style="margin-top:10px;">
          <div class="step-box">
            <div class="step-box-label">Jupiter–Saturn Double Transit (Where Milestones Trigger)</div>
            <div style="font-size:0.84rem; line-height:1.52;">Gochar Jupiter in <strong>H${gocharData.trJupH}</strong> &amp; Gochar Saturn in <strong>H${gocharData.trSatH}</strong> jointly activate Natal House(s):
              <strong>${gocharData.doubleTransitHouses.length ? gocharData.doubleTransitHouses.map((h) => entityLink('house', h, `H${h} (${kundali.houses[h - 1].bhava.name.split(' ')[0]})`)).join(', ') : 'Separate focus tracks'}</strong>.
              <div class="muted" style="font-size:0.78rem; margin-top:4px;">When expansive Jupiter and steady Saturn gaze at the same house together, major real-life events tend to ripen there.</div>
            </div>
          </div>
          <div class="step-box">
            <div class="step-box-label">Live Transit Positions (Sidereal)</div>
            <div class="font-mono" style="font-size:0.78rem;">
              ${Lore.PLANET_ORDER.map((pid) => {
                const tp = gocharData.transitHouses[pid];
                return `${Lore.PLANETS[pid].abbr}: ${tp.rashi.id} ${Eph.formatDMS(tp.degInSign, false)} (H${tp.fromLagna} Lagna / H${tp.fromMoon} Moon)`;
              }).join('<br>')}
            </div>
          </div>
        </div>
      </div>

      <h3 class="font-vedic" style="margin:0 0 12px; color:var(--marigold-bright);">◈ Your 8 Shodashvarga Divisional Lenses</h3>
      <div class="grid-2">${vargaCards}</div>
    `;

    // Render SVG inside each of the 8 Varga cards with full lens-aware hover tooltips
    const vStyle = state.chartStyle || 'north';
    vargaMeta.forEach((vm) => {
      const el = document.getElementById(`mini-varga-svg-${vm.key}`);
      if (el) {
        ChartSVG.renderChart(el, kundali, {
          chartStyle: vStyle,
          vargaKey: vm.key,
          showGochar: (vm.key === 'D1' || vm.key === 'Chandra') && state.showGochar,
          gocharData,
          onHouseHover: (hNum, ev, vk) => showHouseTooltip(hNum, ev, vk || vm.key, kundali),
          onHouseMove: (ev) => moveHouseTooltip(ev),
          onHouseLeave: hideHouseTooltip,
          onPlanetHover: (pid, hNum, ev, vk) => showPlanetTooltip(pid, hNum, ev, vk || vm.key, kundali),
          onPlanetMove: (ev) => moveHouseTooltip(ev),
          onHouseClick: () => openDetailDrawer(`varga:${vm.key}`, state),
          onPlanetClick: (pid) => openReferenceDrawer('planet', pid, kundali)
        });
      }
    });
  }

  /**
   * 5. YOGAS, DOSHAS, SARVASHTAKAVARGA (337 BINDUS) & JAIMINI KARAKAS
   */
  function getPlainYogaInfo(y) {
    const n = String((y && y.name) || '');
    const map = [
      { match: 'Gajakesari', plainTitle: 'The Wisdom & Goodwill Team-Up (Jupiter + Moon)', simpleWhy: 'Jupiter sits in a key anchor house (1, 4, 7, or 10) counted from your emotional Moon, giving calm perspective.', lifeImpact: 'People naturally trust your judgment and goodwill; helps you bounce back smoothly during stress.' },
      { match: 'Budhaditya', plainTitle: 'The Sharp Mind & Clear Voice Team-Up (Sun + Mercury)', simpleWhy: 'Sun (confidence) and Mercury (intelligence) sit together in the exact same life area.', lifeImpact: 'Boosts quick thinking, clear speech, analytical problem-solving, and writing or leadership skill.' },
      { match: 'Mahapurusha', plainTitle: 'Signature Planet Superpower (Strong Pillar Placement)', simpleWhy: 'One major planet sits in its strongest home sign inside a core pillar house (1, 4, 7, or 10).', lifeImpact: 'Gives standout talent, magnetic reliability, and leadership in everything that planet governs.' },
      { match: 'Vipareeta', plainTitle: 'The Comeback & Resilience Pattern (Turning Setbacks Into Wins)', simpleWhy: 'Planets managing life hurdles sit inside problem-solving houses, turning friction into fuel.', lifeImpact: 'You thrive under pressure—unexpected obstacles or rivals often end up pushing you into a stronger position.' },
      { match: 'Neecha Bhanga', plainTitle: 'Late-Blooming Mastery (Challenge Turned Into Strength)', simpleWhy: 'A planet that starts in a tricky position gets rescued by strong planetary support.', lifeImpact: 'Early insecurities in that topic push you to work harder, often resulting in real expertise over time.' },
      { match: 'Dhana', plainTitle: 'Natural Wealth-Building Teamwork', simpleWhy: 'Your money and fortune rulers team up inside a prosperity house.', lifeImpact: 'Supports steady income growth, smart resource habits, and compounding returns.' },
      { match: 'Kemadruma', plainTitle: 'Independent Mind Check (Empty Houses Next to Moon)', simpleWhy: 'The two houses immediately beside your Moon have no planets—yet anchor planets nearby step in to support you.', lifeImpact: y.tone === 'cancelled' ? 'Cancelled/softened in your chart: instead of feeling isolated, this makes you emotionally self-reliant and steady on your own.' : 'You think deeply and independently; staying connected with close friends keeps quiet overthinking away.' },
      { match: 'Mangal', plainTitle: 'High Drive & Directness in Relationships (Mars Check)', simpleWhy: 'Energetic Mars sits in a house linked to self, home, partnerships, or shared life.', lifeImpact: y.tone === 'cancelled' ? 'Balanced/softened in your chart: gives healthy energy, loyalty, and drive without causing relationship friction.' : 'Brings strong passion and straightforwardness—thrives with patient communication and mutual respect.' },
      { match: 'Kaal Sarp', plainTitle: 'All Planets Aligned Along One Side (Intense Focus)', simpleWhy: 'All 7 visible planets sit between Rahu and Ketu, channeling life momentum along one strong track.', lifeImpact: 'Creates big, unconventional ambition and deep turning points—often stabilizing strongly after age 36.' }
    ];
    const hit = map.find((m) => n.includes(m.match)) || {
      plainTitle: y.category || 'Planetary Combination',
      simpleWhy: y.rule,
      lifeImpact: y.meaning
    };
    const friendlyBadge = y.tone === 'benefic'
      ? '✨ Helpful Strength'
      : (y.tone === 'cancelled' ? '🛡️ Softened / Balanced' : '⚖️ Mindful Focus');
    return { ...hit, friendlyBadge };
  }

  const SAV_HOUSE_ADVICE = {
    1: {
      high: 'Strong personal vitality, confidence, and quick physical bounce-back. People notice your presence easily.',
      mid: 'Steady health and self-direction when you keep consistent sleep and daily habits.',
      low: 'Sensitive energy levels—overcommitting drains you quickly, so protecting rest makes a big difference.',
      doHigh: 'Step into visible leadership and start self-driven projects—your stamina backs your ambition.',
      doLow: 'Build daily energy anchors (morning movement, clear boundaries, and pacing big commitments).'
    },
    2: {
      high: 'Strong financial cushion, supportive family speech, and reliable saving power.',
      mid: 'Steady cashflow and practical family harmony when you stick to clear budgets.',
      low: 'Money flows out almost as fast as it enters if spending goes untracked; blunt words can cause friction.',
      doHigh: 'Channel extra cashflow into long-term compounding assets rather than impulse upgrades.',
      doLow: 'Automate savings right on payday and pause before reacting in sensitive family conversations.'
    },
    3: {
      high: 'Bold initiative, persuasive communication, and fearless self-made momentum.',
      mid: 'Consistent skills and sibling/peer rapport built through regular practice.',
      low: 'Hesitation before starting or scattered focus across too many side ideas.',
      doHigh: 'Publish, pitch, negotiate, and launch hands-on skills—your effort turns quickly into traction.',
      doLow: 'Pick one skill or short-term project at a time and finish small daily milestones.'
    },
    4: {
      high: 'Deep inner peace, warm home base, property comfort, and strong emotional resilience.',
      mid: 'Peaceful domestic rhythm when you keep work stress from spilling into home life.',
      low: 'Inner restlessness or domestic/property delays if too many responsibilities pile up at home.',
      doHigh: 'Invest in your living space, family roots, or real-estate stability—this is a natural sanctuary.',
      doLow: 'Protect quiet evenings at home and inspect property/vehicle paperwork thoroughly before signing.'
    },
    5: {
      high: 'Sharp intellect, lucky creative timing, joyful romance, and strong mentor/child blessings.',
      mid: 'Solid learning capacity and steady creative output when practiced regularly.',
      low: 'Overthinking decisions, emotional second-guessing, or speculative risks backfiring.',
      doHigh: 'Back your original ideas, teaching/mentoring, and creative craftsmanship—clarity is on your side.',
      doLow: 'Avoid high-risk speculation/gambling and test creative plans with small, structured prototypes first.'
    },
    6: {
      high: 'Strong competitive edge, quick recovery from setbacks, and ability to clear obstacles or rivals.',
      mid: 'Healthy work ethic and manageable routine pressure with basic organization.',
      low: 'Stress easily shows up in digestion, fatigue, or messy schedules if routines slip.',
      doHigh: 'Note: In H6, high Bindus can either power you past competitors OR amplify debts/conflicts if careless—stay disciplined.',
      doLow: 'A slightly lower H6 (under 25) is actually protective for peace—keep simple health checkups and zero debt creep.'
    },
    7: {
      high: 'Natural charm in partnerships, helpful collaborators, and supportive long-term commitments.',
      mid: 'Balanced relationship growth through shared respect and honest give-and-take.',
      low: 'Partnerships need explicit communication and patience—assumptions create avoidable friction.',
      doHigh: 'Build strategic partnerships, client relationships, and equal commitments—teamwork multiplies results.',
      doLow: 'Slow down major legal/marriage agreements until expectations, roles, and values are crystal clear.'
    },
    8: {
      high: 'Strong crisis resilience, deep research intuition, and comfort handling shared resources or taxes.',
      mid: 'Calm adaptation during life transitions when emergency buffers are kept ready.',
      low: 'Sudden changes feel jarring unless backup plans and insurance/savings buffers are maintained.',
      doHigh: 'Great capacity for deep investigation, psychology, auditing, or long-term wealth restructuring.',
      doLow: 'Keep an emergency fund ready, avoid secretive financial shortcuts, and prioritize calm stress recovery.'
    },
    9: {
      high: 'Strong protective luck, wise mentors, spiritual clarity, and rewarding long-distance growth.',
      mid: 'Steady progress through continuous learning, ethical choices, and patient timing.',
      low: 'Plans can meet detours with higher-ups or travel unless prepared well ahead.',
      doHigh: 'Say yes to travel, higher education, publishing, and mentor collaborations—grace supports your reach.',
      doLow: 'Double-check travel/visa/legal details early and rely on proven frameworks instead of blind luck.'
    },
    10: {
      high: 'High career durability, natural public respect, and resilience during demanding work seasons.',
      mid: 'Reliable professional climb powered by consistent deliverables and clear reputation.',
      low: 'Career recognition feels slower or requires switching from lone effort to structured systems.',
      doHigh: 'Aim for visible responsibility, leadership roles, and flagship projects—your work structure holds up.',
      doLow: 'Document achievements clearly, partner with high-Bindu mentors, and avoid burning out for uncredited work.'
    },
    11: {
      high: 'Abundant income channels, helpful social networks, and reliable turning of effort into gains.',
      mid: 'Steady earnings and warm friendships when you nurture genuine connections.',
      low: 'Income spikes inconsistently or social circles feel draining without selective boundaries.',
      doHigh: 'Grow your professional network, negotiate compensation confidently, and scale community projects.',
      doLow: 'Build multiple predictable income streams and invest time in a small circle of trusted allies.'
    },
    12: {
      high: 'Peaceful rest, vivid intuition, comfortable foreign links, and restorative solo time.',
      mid: 'Balanced spending and healthy sleep when screen time and work hours stay bounded.',
      low: 'Lower H12 (under 25) is actually helpful for keeping expenses controlled and grounded in daily life!',
      doHigh: 'Watch quiet expense leaks—channel H12 strength intentionally into travel, meditation, or global work.',
      doLow: 'Keep calm bedtime wind-down rituals and review recurring subscriptions so subtle leaks stay small.'
    }
  };

  function renderSavHouseInsightHtml(kundali, houseNum) {
    const hNum = Math.max(1, Math.min(12, Number(houseNum) || 1));
    const cell = kundali.sav.savByHouse.find((c) => c.house === hNum) || kundali.sav.savByHouse[0];
    const hObj = kundali.houses[hNum - 1];
    const domain = Engine.HOUSE_PLAIN_DOMAINS[hNum] || (hObj && hObj.bhava && hObj.bhava.significations) || '';
    const advice = SAV_HOUSE_ADVICE[hNum] || SAV_HOUSE_ADVICE[1];

    const isHigh = cell.bindus >= 30;
    const isMid = cell.bindus >= 25 && cell.bindus < 30;
    const tierBadge = isHigh ? 'badge-benefic' : (isMid ? 'badge-gold' : 'badge-caution');
    const tierLabel = cell.bindus >= 33
      ? `⚡ Powerhouse Reserve (${cell.bindus} pts)`
      : (isHigh ? `✨ Strong Support (${cell.bindus} pts)` : (isMid ? `⚖️ Balanced & Steady (${cell.bindus} pts)` : `🛡️ Mindful Care (${cell.bindus} pts)`));

    const residents = (hObj && hObj.residents) ? hObj.residents : [];
    const residentNames = residents.map((p) => {
      const degStr = p.dms ? `${p.dms.split('°')[0]}°` : (Number.isFinite(p.degInSign) ? `${Math.floor(p.degInSign)}°` : '');
      return degStr ? `${p.id} (${degStr})` : p.id;
    }).join(', ');
    const lordId = hObj && (hObj.lordId || hObj.lord);
    const lordPlaced = lordId && kundali.planets[lordId] ? kundali.planets[lordId].d1House : null;

    const meaningLine = isHigh ? advice.high : (isMid ? advice.mid : advice.low);
    const actionLine = isHigh
      ? advice.doHigh
      : (isMid ? `${advice.doHigh.split('—')[0].trim()} with steady pacing.` : advice.doLow);

    const chartNote = residents.length
      ? `In your chart, <strong>${esc(residentNames)}</strong> sits here inside <strong>${esc(cell.rashi.id)}</strong>, actively shaping this house.`
      : `Empty in your D1 chart (no problem!), guided by its ruler ${lordId ? entityLink('planet', lordId, lordId) : ''}${lordPlaced ? ` sitting in House ${lordPlaced}` : ''} in <strong>${esc(cell.rashi.id)}</strong>.`;

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:8px;">
        <div>
          <strong style="font-size:0.96rem;">House ${hNum} · ${esc(cell.rashi.id)} (${esc(cell.rashi.english || '')})</strong>
          <span class="muted" style="font-size:0.8rem; margin-left:6px;">(${esc(domain)})</span>
        </div>
        <span class="badge ${tierBadge}">${esc(tierLabel)}</span>
      </div>
      <div style="font-size:0.86rem; line-height:1.54; margin-bottom:6px;">
        <strong>What ${cell.bindus} Bindus mean here:</strong> ${esc(meaningLine)}
      </div>
      <div style="font-size:0.85rem; line-height:1.52; margin-bottom:8px;">
        <strong>What to do in your chart:</strong> ${esc(actionLine)}
      </div>
      <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; font-size:0.8rem;">
        <span class="muted">${chartNote}</span>
        <button type="button" class="pill-btn" data-entity-type="house" data-entity-id="${hNum}">Inspect House ${hNum} →</button>
      </div>
    `;
  }

  function renderYogasSavJaiminiPanel(state) {
    const { kundali } = state;
    const { yogas, sav, jaimini } = kundali;

    const sortedSav = [...sav.savByHouse].sort((a, b) => b.bindus - a.bindus);
    const topSavStr = sortedSav.slice(0, 3).map((c) => `H${c.house} (${c.bindus})`).join(', ');
    const activeSavHouse = state.activeSavHouse || (sortedSav[0] ? sortedSav[0].house : 1);
    const ak = jaimini.atmakaraka;
    const amk = jaimini.karakas[1] || ak;
    const dk = jaimini.karakas[jaimini.karakas.length - 1] || ak;

    const yogaHtml = yogas.length ? yogas.map((y, idx) => {
      const pInfo = getPlainYogaInfo(y);
      return `
      <div class="step-box" style="display:flex; flex-direction:column; justify-content:space-between; gap:8px;">
        <div>
          <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
            <strong>${esc(y.name)}</strong>
            <span class="badge ${y.tone === 'benefic' ? 'badge-benefic' : (y.tone === 'cancelled' ? 'badge-gold' : 'badge-caution')}">${esc(pInfo.friendlyBadge)}</span>
          </div>
          <div style="font-size:0.83rem; font-weight:600; color:var(--saffron); margin-top:4px;">${esc(pInfo.plainTitle)}</div>
          <div style="font-size:0.84rem; line-height:1.52; margin-top:5px;"><strong>What this means for you:</strong> ${esc(pInfo.lifeImpact)}</div>
          <div class="muted" style="font-size:0.78rem; margin-top:5px; line-height:1.45;"><strong>Why it formed:</strong> ${esc(pInfo.simpleWhy)} <span class="study-only font-mono">(${esc(y.rule)} · ${esc(y.status)})</span></div>
        </div>
        <div style="display:flex; justify-content:flex-end;">
          ${detailSidebarBtn(`yoga:${idx}`, '📖 Read Full Explanation →')}
        </div>
      </div>
    `;
    }).join('') : '<div class="muted">No major classical exceptions triggered; chart expresses steady baseline planetary dignity.</div>';

    const savCells = sav.savByHouse.map((cell) => {
      const color = cell.bindus >= 30 ? 'var(--benefic)' : (cell.bindus >= 25 ? 'var(--marigold-bright)' : 'var(--malefic)');
      const isAct = Number(activeSavHouse) === cell.house;
      return `
        <div class="sav-cell ${isAct ? 'active' : ''}" role="button" tabindex="0" data-sav-house="${cell.house}" title="Hover or click to see House ${cell.house} advice">
          <div class="muted" style="font-size:0.75rem;">House ${cell.house} (${cell.rashi.id.slice(0, 3)})</div>
          <div class="sav-score" style="color:${color};">${cell.bindus}</div>
          <div class="muted" style="font-size:0.72rem;">${esc(cell.strength)}</div>
        </div>
      `;
    }).join('');
    const savInspectorHtml = renderSavHouseInsightHtml(kundali, activeSavHouse);

    const jaiminiRows = jaimini.karakas.map((k) => `
      <tr>
        <td><strong>${esc(k.name)}</strong></td>
        <td>${entityLink('planet', k.planetId, k.planetId)}</td>
        <td class="font-mono">${esc(k.dms)}</td>
        <td>${entityLink('rashi', k.rashi.index, k.rashi.id)}</td>
        <td>${entityLink('house', k.d1House, `H${k.d1House}`)}</td>
        <td class="muted">${esc(k.role)}</td>
      </tr>
    `).join('');

    document.getElementById('yogas-sav-jaimini-container').innerHTML = `
      ${renderAboutSectionStrip('yogas')}
      <div class="card-elevated" style="margin-bottom:16px; border-left:4px solid var(--saffron);">
        <div class="card-title">
          <span>✦ What Are "Yogas" in Astrology? (Zero Jargon Guide)</span>
          ${readDetailBtn('yogas', '📖 Read Complete Guide →')}
        </div>
        <p style="margin:6px 0 6px; font-size:0.92rem; line-height:1.58;">
          <strong>Note: This has nothing to do with physical exercise!</strong> In Vedic astrology, <em>Yoga</em> literally means a <strong>"team-up" or "combination"</strong> between planets in your birth chart.
        </p>
        <p class="muted" style="margin:0; font-size:0.86rem; line-height:1.55;">
          • <strong>Supportive Yogas (Green):</strong> Helpful planets team up—creating natural strengths, wisdom, or resilience.<br/>
          • <strong>Softened / Cancelled Doshas (Gold):</strong> Intense patterns that look tricky at first, yet other planets step in to balance them out.<br/>
          • <strong>Mindful Checks (Amber):</strong> Pressure points to handle gently with self-awareness—never bad-luck curses!
        </p>
      </div>

      <div class="card" style="margin-bottom:18px;">
        <div class="card-title">
          <span>✦ Your Chart’s Active Yogas &amp; Dosha Checks</span>
          <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
            <span class="badge badge-saffron">${yogas.length} Combinations Found</span>
            ${detailSidebarBtn('yogas-all', '📖 Read All in Sidebar →')}
          </div>
        </div>
        <div class="grid-2" style="margin-top:10px;">${yogaHtml}</div>
      </div>

      <div class="card" style="margin-bottom:18px;">
        <div class="card-title">
          <span>📊 Sarvashtakavarga (SAV) — 12-House Energy Scorecard</span>
          <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
            <span class="badge badge-gold font-mono">Total: ${sav.totalBindus} / 337 Points</span>
            ${detailSidebarBtn('sav', '📖 Read House Energy Scores in Detail →')}
          </div>
        </div>
        <p class="muted" style="margin:4px 0 10px; line-height:1.52;"><strong>What this is:</strong> Think of each house like a battery holding 18 to 40+ energy points (called <em>Bindus</em>). Areas with <strong>30+ points</strong> run smoothly with strong backup; <strong>25–29</strong> stay steady; <strong>under 25</strong> reward intentional planning. <strong>Your strongest natural areas:</strong> ${esc(topSavStr)}. <em>Hover or tap any house tile to see what it means &amp; what to do:</em></p>
        <div class="sav-grid">${savCells}</div>
        <div id="sav-hover-inspector" class="sav-hover-inspector" aria-live="polite">${savInspectorHtml}</div>
      </div>

      <div class="card">
        <div class="card-title">
          <span>✨ Jaimini Chara Karakas (Your Core Planetary Life Roles)</span>
          <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
            <span class="badge badge-saffron">Karakamsa (Soul Sign in D9): ${entityLink('rashi', jaimini.karakamsa.signIdx, jaimini.karakamsa.rashi.id)}</span>
            ${detailSidebarBtn('jaimini', '📖 Read Jaimini Roles in Detail →')}
          </div>
        </div>
        <div class="step-box" style="margin:6px 0 12px; font-size:0.84rem; line-height:1.54;">
          <strong>What this means in plain English:</strong> Instead of looking only at zodiac signs, Jaimini ranks your 7 planets purely by how far they moved inside their sign (0°–30°). The highest-degree planet becomes your <strong>Soul Compass (Atmakaraka: ${entityLink('planet', ak.planetId, ak.planetId)})</strong>, the 2nd highest is your <strong>Career Skill (${entityLink('planet', amk.planetId, amk.planetId)})</strong>, and the lowest-degree planet shows your <strong>Partner Archetype (Darakaraka: ${entityLink('planet', dk.planetId, dk.planetId)})</strong>.
        </div>
        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>Role Name</th><th>Planet</th><th>Progress in Sign</th><th>Zodiac Sign</th><th>House</th><th>Life Domain</th></tr>
            </thead>
            <tbody>${jaiminiRows}</tbody>
          </table>
        </div>
      </div>

      ${renderDeityAffinityCardHtml(kundali, state)}
    `;
  }

  /**
   * 6. UNIFIED LEARN & GUIDES + VEDIC ENCYCLOPEDIA
   */
  function renderEncyclopediaPanel(state) {
    const sub = state.encyclopediaTab || 'guides';
    const { kundali } = state;
    const Learn = global.JyotishLearnGuides;

    let bodyHtml = '';
    let labKundali = null;
    if (sub === 'guides') {
      const topic = state.learnTopic || 'kundali';
      bodyHtml = Learn ? Learn.renderGuideHtml(topic, state, false) : '';
    } else if (sub === 'sandbox') {
      const sb = state.learnSandbox || { lagnaSign: 0, chartStyle: 'north', lockedHouse: 1, placements: {} };
      labKundali = Engine.analyzeSandboxChart(sb);
      const selHNum = Number(sb.lockedHouse || 1);
      const selH = labKundali.houses[selHNum - 1] || labKundali.houses[0];
      const activePlacements = Lore.PLANET_ORDER.filter((pid) => labKundali.planets[pid]);
      const lChartStyle = sb.chartStyle || state.chartStyle || 'north';
      const MatrixRef = global.JyotishMatrix;

      const labHouseOptions = (pid, curHouse) => {
        let opts = `<option value="0" ${!curHouse ? 'selected' : ''}>— Off</option>`;
        for (let h = 1; h <= 12; h++) {
          const rObj = Lore.RASHIS[Engine.signOfHouse(h, sb.lagnaSign)];
          opts += `<option value="${h}" ${Number(curHouse) === h ? 'selected' : ''}>H${h} (${esc(rObj.english.slice(0, 3))})</option>`;
        }
        return opts;
      };

      const buildDignityPlainNote = (rp) => {
        const parts = [];
        if (rp.dignityScore >= 2) parts.push(`${rp.id} sits in high dignity (${rp.dignity}), allowing its qualities to flow naturally and reliably without needing force.`);
        else if (rp.dignityScore <= -2) parts.push(`${rp.id} sits in debilitation (${rp.dignity}), meaning its gifts mature through conscious effort, humility, and patience rather than instant ease.`);
        else if (rp.dignityScore === 1) parts.push(`${rp.id} rests in friendly ${rp.rashi.english} territory, offering steady cooperative support.`);
        else parts.push(`${rp.id} operates with balanced, adaptive expression inside ${rp.rashi.english}.`);
        if (rp.retrograde) parts.push(`Retrograde motion turns ${rp.id} inward first—you reflect deeply and revisit choices before expressing them publicly.`);
        if (rp.combust) parts.push(`Being combust near the Sun internalizes ${rp.id}'s qualities, channeling them quietly through personal conviction.`);
        if (rp.isDigbala) parts.push(`It also gains Digbala (directional strength) in House ${rp.d1House}, sharpening focus and real-world momentum.`);
        return parts.join(' ');
      };

      const lordDomain = selH.lordPlacedHouse ? (Engine.HOUSE_PLAIN_DOMAINS[selH.lordPlacedHouse] || '').split(',')[0] : '';
      const houseHeadline = selH.residents.length
        ? `${selH.residents.map((r) => r.id).join(' & ')} in your ${ordinalNum(selH.house)} House (${selH.rashi.english})`
        : `${ordinalNum(selH.house)} House in ${selH.rashi.english} — Led quietly by ${selH.lordId}`;

      const hookSummary = selH.residents.length
        ? `When ${selH.residents.map((r) => r.id).join(' and ')} sit inside ${selH.rashi.english} in House ${selH.house} (${selH.plainDomain.split(',')[0]}), everyday decisions around ${(selH.bhava.significations || '').split(',').slice(0, 3).join(', ').toLowerCase()} take on a distinct ${selH.rashi.traits.split(',').slice(0, 2).join(' and ').toLowerCase()} rhythm.`
        : `Even with no planets sitting directly inside House ${selH.house}, your experience of ${selH.plainDomain.split(',')[0]} stays fully alive—shaped by ${selH.rashi.english}'s ${selH.rashi.traits.split(',')[0].toLowerCase()} tone and steered by ${selH.lordId}${selH.lordPlacedHouse ? ` from House ${selH.lordPlacedHouse} (${lordDomain})` : ''}.`;

      // Rich Conjunction (Yuti) Synthesis if >=2 planets occupy this lab house
      let yutiHtml = '';
      if (selH.residents.length >= 2 && MatrixRef && MatrixRef.YUTI_PAIR_DATA) {
        const pairCards = [];
        for (let i = 0; i < selH.residents.length; i++) {
          for (let j = i + 1; j < selH.residents.length; j++) {
            const a = selH.residents[i];
            const b = selH.residents[j];
            const yKey = [a.id, b.id].sort().join('+');
            const yd = MatrixRef.YUTI_PAIR_DATA[yKey] || {
              name: `${a.id}–${b.id} Conjunction (Yuti)`,
              classicalRef: 'Parashari Planetary Blend',
              chemistry: `${a.id} merges with ${b.id} inside ${selH.rashi.english}, fusing their distinct instincts into House ${selH.house}.`,
              mastery: `Together they build versatile mastery across ${selH.plainDomain}.`,
              shadow: `Watch for internal push-and-pull between pace and patience when stress rises.`
            };
            pairCards.push(`
              <div class="lab-planet-essay" style="border-left:3.5px solid var(--marigold);">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
                  <strong>✦ Conjunction Blend: ${esc(yd.name)}</strong>
                  <span class="badge badge-gold">${esc(yd.classicalRef)}</span>
                </div>
                <p class="lab-essay-p"><strong>Chemistry:</strong> ${esc(yd.chemistry)}</p>
                <p class="lab-essay-p"><strong>Highest Potential:</strong> ${esc(yd.mastery)}</p>
                <p class="lab-essay-p muted"><strong>Balance Point:</strong> ${esc(yd.shadow)}</p>
              </div>
            `);
          }
        }
        yutiHtml = pairCards.join('');
      }

      const resListHtml = selH.residents.length
        ? selH.residents.map((rp) => {
            const mEntry = MatrixRef && MatrixRef.HOUSE_PLANET_MATRIX && MatrixRef.HOUSE_PLANET_MATRIX[rp.id] && MatrixRef.HOUSE_PLANET_MATRIX[rp.id][selH.house];
            const ruledH = (rp.funcNature && rp.funcNature.ruledHouses) || [];
            const spectrum = (mEntry && mEntry.spectrum) || `${rp.id} brings ${(PLANET_PLAIN_SIGNIF[rp.id] || '').toLowerCase()} into House ${selH.house}.`;
            const warning = (mEntry && mEntry.warning) || '';
            const upaya = (mEntry && mEntry.upaya) || '';
            const simpleHook = (mEntry && mEntry.simpleSummary) || '';
            const src = (mEntry && mEntry.source) || `Parashari Analysis · ${rp.id} in H${selH.house}`;
            return `
              <div class="lab-planet-essay" style="border-left:3.5px solid ${rp.aspectColor};">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
                  <strong style="font-size:0.96rem;">${rp.info.symbol} ${esc(rp.id)} (${esc(rp.info.sanskrit)}) · ${esc(rp.dignity)}${rp.retrograde ? ' · Retrograde (R)' : ''}${rp.combust ? ' · Combust (C)' : ''}</strong>
                  <span class="badge badge-neutral">${ruledH.length ? `Rules ${ruledH.map((rh) => `H${rh}`).join(' & ')}` : 'Shadow Node'}</span>
                </div>
                ${simpleHook ? `<p class="lab-essay-p" style="font-weight:600; color:var(--saffron);">${esc(simpleHook)}</p>` : ''}
                <p class="lab-essay-p"><strong>Core Gifts &amp; Expression:</strong> ${esc(spectrum)}</p>
                <p class="lab-essay-p"><strong>Sign &amp; Condition Nuance:</strong> ${esc(buildDignityPlainNote(rp))}</p>
                ${warning ? `<p class="lab-essay-p"><strong>Watchouts &amp; Friction:</strong> ${esc(warning)}</p>` : ''}
                ${upaya ? `<p class="lab-essay-p"><strong>Practical Alignment:</strong> ${esc(upaya)}</p>` : ''}
                <div class="muted font-mono" style="font-size:0.72rem;">Classical Reference: ${esc(src)}</div>
              </div>
            `;
          }).join('')
        : `
          <div class="lab-planet-essay" style="border-left:3.5px solid var(--marigold);">
            <strong>Understanding an Empty House ${selH.house} (${esc(selH.rashi.english)})</strong>
            <p class="lab-essay-p">
              An empty house does <strong>not</strong> mean nothing happens in ${esc(selH.plainDomain)}. In Vedic astrology, unoccupied houses operate steadily with less turbulence through three anchors: the sign sitting here (<strong>${esc(selH.rashi.english)}</strong> — ${esc(selH.rashi.traits.toLowerCase())}), the natural significator (<strong>${esc(selH.bhava.karaka)}</strong>), and above all the house ruler <strong>${esc(selH.lordId)}</strong>.
            </p>
            <p class="lab-essay-p">
              ${selH.lordPlacedHouse
                ? `In this setup, ruler <strong>${esc(selH.lordId)}</strong> sits in <strong>House ${selH.lordPlacedHouse}</strong> (${esc(lordDomain)}), meaning your ${ordinalNum(selH.house)}-house outcomes connect closely with themes of House ${selH.lordPlacedHouse} (${esc(labKundali.planets[selH.lordId].dignity)}).`
                : `Tip: Place <strong>${esc(selH.lordId)}</strong> in the builder on the left to watch how this house connects dynamically to wherever its ruler lands!`}
            </p>
          </div>
        `;

      const aspectsHtml = selH.incomingAspects.length
        ? selH.incomingAspects.map((a) => {
            const mText = typeof a.meaning === 'string'
              ? a.meaning
              : (a.meaning && (a.meaning.plainReading || a.meaning.studyReading)) || `${a.fromPlanet} aspects House ${selH.house} from House ${a.fromHouse}.`;
            const badge = a.chemistryBadge ? ` <span class="badge badge-neutral" style="font-size:0.68rem;">${esc(a.chemistryBadge)}</span>` : '';
            return `<li><strong>${esc(a.fromPlanet)} from House ${a.fromHouse} (${esc(a.offsetShort)}):</strong>${badge} ${esc(mText)}</li>`;
          }).join('')
        : '';

      // Store formatted Instagram / Social Post caption text safely on button
      const captionLines = [
        `${houseHeadline}`,
        ``,
        hookSummary,
        ``,
        ...(selH.residents.length
          ? selH.residents.map((rp) => {
              const mEntry = MatrixRef && MatrixRef.HOUSE_PLANET_MATRIX && MatrixRef.HOUSE_PLANET_MATRIX[rp.id] && MatrixRef.HOUSE_PLANET_MATRIX[rp.id][selH.house];
              return `• ${rp.id} (${rp.dignity.split('(')[0].trim()}): ${mEntry ? mEntry.spectrum : (PLANET_PLAIN_SIGNIF[rp.id] || '')}${mEntry && mEntry.upaya ? ` Tip: ${mEntry.upaya}` : ''}`;
            })
          : [`• Sign & Ruler: ${selH.rashi.english} ruled by ${selH.lordId}${selH.lordPlacedHouse ? ` in House ${selH.lordPlacedHouse} (${lordDomain})` : ''}.`]),
        ...(labKundali.yogas.length ? [``, `Active Yogas: ${labKundali.yogas.map((y) => y.name).join(', ')}`] : []),
        ``,
        `Explored via Jyotish Vidya Peeth — Kundali Lab`
      ];
      state._lastLabCaption = captionLines.join('\n');

      bodyHtml = `
        <div class="lab-split">
          <!-- LEFT COLUMN: COMPACT, ZERO-CLUTTER BUILDER -->
          <div class="lab-builder-card">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
              <strong style="font-size:0.88rem;">Quick Chart Setup</strong>
              <div style="display:flex; gap:5px; flex-wrap:wrap;">
                <button type="button" class="btn-secondary btn-compact" data-lab-copy-chart="1">Copy My Chart</button>
                <button type="button" class="btn-secondary btn-compact" data-lab-clear="1">Clear</button>
              </div>
            </div>

            <div class="field" style="margin:0;">
              <label for="lab-lagna-select" style="font-size:0.74rem; font-weight:700; margin-bottom:3px;">Lagna (Rising Sign)</label>
              <select id="lab-lagna-select" data-lab-lagna="1">
                ${Lore.RASHIS.map((r, idx) => `<option value="${idx}" ${Number(sb.lagnaSign) === idx ? 'selected' : ''}>${idx + 1}. ${esc(r.english)} (${esc(r.id)})</option>`).join('')}
              </select>
            </div>

            <div>
              <div class="step-box-label" style="margin-bottom:5px;">Famous Yoga Presets</div>
              <div style="display:flex; flex-wrap:wrap; gap:5px;">
                <button type="button" class="pill-btn" data-lab-preset="gajakesari">Gajakesari</button>
                <button type="button" class="pill-btn" data-lab-preset="shani_rahu_10">Shani–Rahu 10th</button>
                <button type="button" class="pill-btn" data-lab-preset="budhaditya">Budhaditya</button>
                <button type="button" class="pill-btn" data-lab-preset="mahapurusha">Mahapurusha</button>
              </div>
            </div>

            <div>
              <div class="step-box-label" style="margin-bottom:6px;">Place 9 Grahas (R = Retro · C = Combust)</div>
              <div class="lab-compact-grid">
                ${Lore.PLANET_ORDER.map((pid) => {
                  const slot = (sb.placements && sb.placements[pid]) || { house: 0, retro: false, combust: false };
                  const pInfo = Lore.PLANETS[pid];
                  const isNode = pid === 'Rahu' || pid === 'Ketu';
                  return `
                    <div class="lab-graha-tile">
                      <div class="lab-tile-top">
                        <span class="lab-graha-name" style="color:${pInfo.color};">${pInfo.symbol} ${esc(pid)}</span>
                        <div style="display:flex; gap:4px; align-items:center;">
                          ${!isNode ? `<label class="lab-retro-chk"><input type="checkbox" data-lab-planet-retro="${esc(pid)}" ${slot.retro ? 'checked' : ''} />R</label>` : ''}
                          ${(pid !== 'Sun' && !isNode) ? `<label class="lab-retro-chk"><input type="checkbox" data-lab-planet-combust="${esc(pid)}" ${slot.combust ? 'checked' : ''} />C</label>` : ''}
                        </div>
                      </div>
                      <select data-lab-planet-house="${esc(pid)}" aria-label="${esc(pid)} House Placement">
                        ${labHouseOptions(pid, slot.house)}
                      </select>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>

            <div class="muted" style="font-size:0.75rem; line-height:1.45;">
              Safe sandbox—adjusting placements here never modifies your saved personal chart.
            </div>
          </div>

          <!-- RIGHT COLUMN: PRACTICE CHART + SHAREABLE FULL-DETAIL READING -->
          <div>
            <div class="chart-wrapper" style="margin-bottom:16px;">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
                <div>
                  <strong>Practice Chart · ${esc(labKundali.lagna.rashi.english)} Lagna</strong>
                  <span class="badge badge-gold" style="margin-left:6px;">${activePlacements.length} / 9 Placed</span>
                </div>
                <div class="chart-style-toggle" role="group" aria-label="Lab Chart Style">
                  <button type="button" class="cal-btn ${lChartStyle === 'north' ? 'active' : ''}" data-lab-chartstyle="north">North</button>
                  <button type="button" class="cal-btn ${lChartStyle === 'south' ? 'active' : ''}" data-lab-chartstyle="south">South</button>
                </div>
              </div>
              <div id="lab-kundali-svg"></div>
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-top:8px;">
                <span class="muted" style="font-size:0.77rem;">${activePlacements.length === 0 ? 'Assign any planet to House 1–12 on the left to build a custom Kundali, then tap a house to read it.' : 'Tap any house in the chart to read its full breakdown below.'}</span>
                ${labKundali.yogas.length ? `<span class="badge badge-saffron">${labKundali.yogas.length} Yoga(s): ${esc(labKundali.yogas.map((y) => y.name).slice(0, 2).join(', '))}</span>` : ''}
              </div>
            </div>

            ${activePlacements.length === 0 ? `
              <div class="lab-post-hook" style="margin-bottom:16px;">
                <strong style="font-size:0.98rem;">Create Your Practice Kundali by Assigning Planets to Houses</strong>
                <p class="lab-essay-p" style="margin-top:4px;">Start fresh: pick your <strong>Lagna (Rising Sign)</strong> on the left and assign 1 to 9 planets into Houses <code>H1–H12</code> to test placements, conjunctions, and Yoga combinations—or tap any <strong>Famous Yoga Preset</strong> or <strong>Copy My Chart</strong> to experiment right away.</p>
              </div>
            ` : ''}

            <div class="card" style="padding:20px 22px; margin-bottom:16px;">
              <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:10px; margin-bottom:10px;">
                <div>
                  <div class="step-box-label">Detailed House &amp; Placement Reading · House ${selH.house}</div>
                  <h3 class="font-vedic" style="margin:2px 0 0; font-size:1.35rem;">${esc(houseHeadline)}</h3>
                </div>
                <button type="button" class="btn-primary btn-compact" data-lab-copy-post="1">Copy Share / Post Text</button>
              </div>

              <div class="lab-post-hook">
                <div class="muted font-mono" style="font-size:0.72rem; margin-bottom:4px;">${esc(selH.bhava.name)} (${esc(selH.bhava.group)}) · Sign Ruler: ${esc(selH.lordId)}${selH.lordPlacedHouse ? ` (in H${selH.lordPlacedHouse})` : ''} · Natural Karaka: ${esc(selH.bhava.karaka)}</div>
                <p class="lab-essay-p" style="font-weight:500;">${esc(hookSummary)}</p>
                <p class="muted" style="margin:6px 0 0; font-size:0.82rem; line-height:1.5;"><strong>Life Area:</strong> ${esc(selH.bhava.significations)}. <strong>Structural Link:</strong> ${esc(selH.bhava.bhavat)}</p>
              </div>

              ${resListHtml}
              ${yutiHtml}

              ${aspectsHtml ? `
                <div class="lab-planet-essay">
                  <strong>Incoming Planetary Aspects (Drishti onto House ${selH.house})</strong>
                  <ul style="margin:4px 0 0; padding-left:18px; display:flex; flex-direction:column; gap:6px; font-size:0.86rem; line-height:1.55;">
                    ${aspectsHtml}
                  </ul>
                </div>
              ` : ''}
            </div>

            <div class="card" style="padding:16px 20px;">
              <div class="card-title" style="margin-bottom:8px;">
                <span>Detected Lab Yogas &amp; Chart Combinations</span>
                <span class="badge badge-neutral">${labKundali.yogas.length} Found</span>
              </div>
              ${labKundali.yogas.length ? `
                <div style="display:flex; flex-direction:column; gap:8px;">
                  ${labKundali.yogas.map((y) => `
                    <div class="step-box" style="padding:10px 12px;">
                      <strong>${esc(y.name)}</strong>
                      <div class="muted" style="font-size:0.83rem; margin-top:3px; line-height:1.5;">${esc(y.rule)}</div>
                    </div>
                  `).join('')}
                </div>
              ` : '<p class="muted" style="margin:0; font-size:0.84rem;">No major named Yoga triggered yet—try placing Moon &amp; Jupiter angular to each other, Sun &amp; Mercury together, or a Kendra planet in its own sign.</p>'}
            </div>
          </div>
        </div>
      `;
    } else {
      const selMap = state.selectedLookup || { nakshatras: 0, planets: 'Sun', rashis: 0, bhavas: 1 };
      let listHtml = '';
      let detailSpec = { type: 'nakshatra', id: 0 };

      if (sub === 'nakshatras') {
        const activeId = Number(selMap.nakshatras || 0);
        const birthNakIdx = kundali.planets.Moon.nakshatraIndex;
        detailSpec = { type: 'nakshatra', id: activeId };
        listHtml = Lore.NAKSHATRAS.map((n) => {
          const dist = ((n.index - birthNakIdx + 27) % 27) + 1;
          const tara = Lore.TARABALA_TABLE[(dist - 1) % 9];
          return `
            <button type="button" class="lookup-list-item ${n.index === activeId ? 'active' : ''}" data-lookup-pick="nakshatras:${n.index}">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                <strong>${n.index + 1}. ${esc(n.id)} <span class="font-devanagari" style="color:var(--marigold-bright);">${n.devanagari}</span></strong>
                <span class="badge ${tara.favorable ? 'badge-benefic' : 'badge-caution'}">${esc(tara.name.split(' ')[0])}</span>
              </div>
              <div class="font-mono muted" style="font-size:0.74rem; margin-top:2px;">${esc(n.spanLabel)} · Lord: ${esc(n.dashaLord)}</div>
            </button>
          `;
        }).join('');
      } else if (sub === 'planets') {
        const activeId = selMap.planets || 'Sun';
        detailSpec = { type: 'planet', id: activeId };
        listHtml = Lore.PLANET_ORDER.map((pid) => {
          const p = Lore.PLANETS[pid];
          const natal = kundali.planets[pid];
          return `
            <button type="button" class="lookup-list-item ${pid === activeId ? 'active' : ''}" data-lookup-pick="planets:${pid}">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                <strong style="color:${semanticPlanetDot(pid)};">${p.symbol} ${esc(pid)} (${esc(p.sanskrit)})</strong>
                <span class="badge badge-gold">H${natal.d1House} · ${esc(natal.rashi.id)}</span>
              </div>
              <div class="muted" style="font-size:0.76rem; margin-top:2px;">${esc(natal.funcNature.label)} · ${esc(natal.dignity)}</div>
            </button>
          `;
        }).join('');
      } else if (sub === 'rashis') {
        const activeId = Number(selMap.rashis || 0);
        detailSpec = { type: 'rashi', id: activeId };
        listHtml = Lore.RASHIS.map((r) => `
          <button type="button" class="lookup-list-item ${r.index === activeId ? 'active' : ''}" data-lookup-pick="rashis:${r.index}">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
              <strong><span class="font-devanagari" style="color:var(--saffron);">${r.symbol}</span> ${esc(r.id)} (${esc(r.english)})</strong>
              <span class="badge badge-saffron">${esc(r.ruler)}</span>
            </div>
            <div class="muted" style="font-size:0.76rem; margin-top:2px;">${esc(r.element)} · ${esc(r.modality)}</div>
          </button>
        `).join('');
      } else {
        const activeId = Number(selMap.bhavas || 1);
        detailSpec = { type: 'house', id: activeId };
        listHtml = Lore.BHAVAS.map((b) => `
          <button type="button" class="lookup-list-item ${b.house === activeId ? 'active' : ''}" data-lookup-pick="bhavas:${b.house}">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
              <strong>House ${b.house}: ${esc(b.name)}</strong>
              <span class="badge badge-gold">${esc(b.group)}</span>
            </div>
            <div class="muted" style="font-size:0.76rem; margin-top:2px;">${esc(b.significations.split(',').slice(0, 3).join(', '))}</div>
          </button>
        `).join('');
      }

      const detail = buildEntityDetailHtml(detailSpec.type, detailSpec.id, kundali);
      bodyHtml = `
        <div class="split-layout">
          <div class="split-left">
            <div class="step-box-label" style="margin-bottom:8px;">Select to Inspect Side-by-Side</div>
            <div class="lookup-list-scroll">${listHtml}</div>
          </div>
          <div class="split-right">
            <div class="card-elevated">
              <div class="muted font-mono" style="font-size:0.72rem; text-transform:uppercase; letter-spacing:0.05em;">${esc(detail.kicker)}</div>
              <h3 class="font-vedic" style="margin:4px 0 12px; font-size:1.15rem;">${detail.title}</h3>
              ${detail.body}
            </div>
          </div>
        </div>
      `;
    }

    let headerTitle = '📚 Learn Everything on Jyotish Vidya Peeth (15 Guides & Encyclopedias)';
    let headerDesc = 'Explore any guide or lookup item below—each section explains the system plainly and connects it directly to your birth chart.';
    if (sub === 'guides' && Learn && Learn.getTopicMeta) {
      const tm = Learn.getTopicMeta(state.learnTopic || 'kundali');
      headerTitle = `📚 Now Learning: ${tm.label}`;
      headerDesc = tm.shortDesc || headerDesc;
    } else if (sub === 'nakshatras') {
      const selN = Lore.NAKSHATRAS[Number((state.selectedLookup && state.selectedLookup.nakshatras) || 0)] || Lore.NAKSHATRAS[0];
      headerTitle = `📚 27 Nakshatras — Inspecting ${selN.id} (${selN.devanagari})`;
      headerDesc = `Viewing Nakshatra #${selN.index + 1} (${selN.spanLabel}), ruled by ${selN.dashaLord}, plus how it relates to your own Moon Nakshatra (${kundali.planets.Moon.nakshatra.id}).`;
    } else if (sub === 'planets') {
      const selP = (state.selectedLookup && state.selectedLookup.planets) || 'Sun';
      const pNatal = kundali.planets[selP];
      headerTitle = `📚 9 Navagrahas — Inspecting ${selP} (${Lore.PLANETS[selP].sanskrit})`;
      headerDesc = `Viewing universal planetary qualities for ${selP} alongside where it sits in your chart (House ${pNatal.d1House} in ${pNatal.rashi.id} · ${pNatal.dignity}).`;
    } else if (sub === 'rashis') {
      const selR = Lore.RASHIS[Number((state.selectedLookup && state.selectedLookup.rashis) || 0)] || Lore.RASHIS[0];
      headerTitle = `📚 12 Rashis — Inspecting ${selR.symbol} ${selR.id} (${selR.english})`;
      headerDesc = `Viewing ${selR.element} · ${selR.modality} sign ruled by ${selR.ruler} and which life area it shapes in your Kundali.`;
    } else if (sub === 'sandbox') {
      headerTitle = '🧪 Kundali Lab — Interactive Chart Placement Tester';
      headerDesc = 'Place or move any planet across houses and Rashis to test Yogas, dignities, and aspects safely without modifying your personal birth chart.';
    } else if (sub === 'bhavas') {
      const selH = Number((state.selectedLookup && state.selectedLookup.bhavas) || 1);
      const bObj = Lore.BHAVAS[selH - 1] || Lore.BHAVAS[0];
      headerTitle = `📚 12 Houses (Bhavas) — Inspecting House ${bObj.house}: ${bObj.name}`;
      headerDesc = `Viewing what House ${bObj.house} governs (${bObj.significations.split(',').slice(0, 3).join(', ')}) and how it behaves in your personal chart.`;
    }

    document.getElementById('encyclopedia-container').innerHTML = `
      <div class="card">
        <div class="card-title">
          <span>${esc(headerTitle)}</span>
          <div class="pill-row">
            <button type="button" class="pill-btn ${sub === 'guides' ? 'active' : ''}" data-enc-tab="guides">🧭 All 15 System Guides</button>
            <button type="button" class="pill-btn ${sub === 'sandbox' ? 'active' : ''}" data-enc-tab="sandbox">🧪 Kundali Lab (Tester)</button>
            <button type="button" class="pill-btn ${sub === 'nakshatras' ? 'active' : ''}" data-enc-tab="nakshatras">27 Nakshatras</button>
            <button type="button" class="pill-btn ${sub === 'planets' ? 'active' : ''}" data-enc-tab="planets">9 Planets</button>
            <button type="button" class="pill-btn ${sub === 'rashis' ? 'active' : ''}" data-enc-tab="rashis">12 Rashis</button>
            <button type="button" class="pill-btn ${sub === 'bhavas' ? 'active' : ''}" data-enc-tab="bhavas">12 Houses</button>
          </div>
        </div>
        <p class="muted" style="margin:4px 0 14px; line-height:1.52;">${esc(headerDesc)}</p>
        ${bodyHtml}
      </div>
    `;

    if (sub === 'sandbox' && labKundali && global.JyotishChartSVG) {
      const sb = state.learnSandbox || { lagnaSign: 0, chartStyle: 'north', lockedHouse: 1 };
      const labSvgMount = document.getElementById('lab-kundali-svg');
      if (labSvgMount) {
        ChartSVG.renderChart(labSvgMount, labKundali, {
          chartStyle: sb.chartStyle || state.chartStyle || 'north',
          vargaKey: 'D1',
          lockedHouse: Number(sb.lockedHouse || 1),
          showGochar: false,
          aspectFilters: { supportive: true, karmic: true, friction: true, shadow: true },
          aspectDisplayMode: 'selected',
          onHouseMove: hideHouseTooltip,
          onHouseLeave: hideHouseTooltip,
          onHouseClick: (hNum) => {
            const yPos = window.scrollY;
            state.learnSandbox = state.learnSandbox || {};
            state.learnSandbox.lockedHouse = hNum;
            renderEncyclopediaPanel(state);
            window.requestAnimationFrame(() => window.scrollTo(0, yPos));
          }
        });
      }
    }
  }

  /**
   * 7. LIVE COSMIC NEWS FEED & FREE API CONNECTOR
   */
  function renderNewsAndApiPanel(state) {
    const { newsData, apiSettings, apiCrossCheckResult } = state;
    const allItems = [...(newsData.alerts || []), ...(newsData.rssItems || [])];

    // Preview on Daily Horoscope landing page
    const previewEl = document.getElementById('daily-news-preview');
    if (previewEl) {
      previewEl.innerHTML = allItems.slice(0, 3).map((item) => `
        <div class="news-item">
          <div style="display:flex; justify-content:space-between; gap:6px; align-items:center;">
            <span class="badge badge-${item.tone === 'gold' ? 'gold' : (item.tone === 'crimson' ? 'malefic' : 'saffron')}">${esc(item.badge)}</span>
            <span class="font-mono muted" style="font-size:0.72rem;">${esc(item.timeLabel)}</span>
          </div>
          <strong style="font-size:0.88rem;">${esc(item.title)}</strong>
          <div class="muted" style="font-size:0.8rem;">${esc(item.summary)}</div>
        </div>
      `).join('');
    }

    const newsContainer = document.getElementById('news-api-container');
    newsContainer.innerHTML = `
      <div class="grid-2">
        <div class="card">
          <div class="card-title">
            <span>📡 Real-Time Cosmic, Eclipse &amp; Panchang Feed</span>
            <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
              <span class="font-mono muted" id="news-countdown-panel" style="font-size:0.78rem;">Refresh: ${state.newsCountdown}s</span>
              ${detailSidebarBtn('gochar', '📖 How Transits Affect You →')}
              <button type="button" class="btn-secondary" id="btn-refresh-news" style="padding:5px 10px; font-size:0.78rem;">↻ Refresh Now</button>
            </div>
          </div>
          <p class="muted" style="margin:4px 0 12px;">Combines real-time on-device Sidereal Gochar/Panchang scanning (next 30 days) with optional live RSS-to-JSON cosmic news (auto-refreshes every 60s).</p>
          <div style="display:flex; flex-direction:column; gap:10px;">
            ${allItems.map((item) => `
              <div class="news-item">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                  <span class="badge badge-${item.tone === 'gold' ? 'gold' : (item.tone === 'crimson' ? 'malefic' : (item.tone === 'neutral' ? 'neutral' : 'saffron'))}">${esc(item.badge)}</span>
                  <span class="font-mono muted" style="font-size:0.74rem;">${esc(item.timeLabel)} · ${esc(item.source)}</span>
                </div>
                <strong>${esc(item.title)}</strong>
                <div class="muted">${esc(item.summary)}</div>
                ${item.link ? `<a href="${esc(item.link)}" target="_blank" rel="noopener noreferrer" style="font-size:0.8rem;">Read Dispatch ↗</a>` : ''}
              </div>
            `).join('')}
          </div>
        </div>

        <div class="card">
          <div class="card-title">
            <span>🔌 Optional FreeAstrologyAPI / FreeAstroAPI Connector</span>
            <span class="badge badge-benefic">Zero-Backend Primary Active</span>
          </div>
          <p class="muted" style="margin:4px 0 12px;">Your platform runs 100% client-side with zero API keys required. Optionally add a free FreeAstrologyAPI / FreeAstroAPI key to cross-check raw tropical/sidereal degrees against an external server.</p>

          <form id="api-settings-form" style="display:flex; flex-direction:column; gap:10px;">
            <div class="field">
              <label for="api-endpoint">Endpoint URL</label>
              <input id="api-endpoint" type="url" value="${esc(apiSettings.customEndpoint || 'https://json.freeastrologyapi.com/planets')}" />
            </div>
            <div class="field">
              <label for="api-key">Optional API Key (stored locally in browser)</label>
              <input id="api-key" type="password" value="${esc(apiSettings.apiKey || '')}" placeholder="Paste FreeAstrologyAPI key (optional)" />
            </div>
            <label style="display:flex; align-items:center; gap:8px; font-size:0.84rem; cursor:pointer;">
              <input id="api-rss-toggle" type="checkbox" ${apiSettings.enableLiveRss ? 'checked' : ''} />
              Enable live RSS-to-JSON cosmic feed (api.rss2json.com)
            </label>
            <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:4px;">
              <button type="submit" class="btn-primary">Save Settings</button>
              <button type="button" class="btn-secondary" id="btn-run-crosscheck">Cross-Check Current Chart</button>
            </div>
          </form>

          ${apiCrossCheckResult ? `
            <div class="step-box" style="margin-top:14px;">
              <div class="step-box-label">API Cross-Check Result</div>
              ${apiCrossCheckResult.ok
                ? `<pre class="font-mono" style="font-size:0.74rem; max-height:260px; overflow:auto; margin:0;">${esc(JSON.stringify(apiCrossCheckResult.data, null, 2))}</pre>`
                : `<div style="color:var(--caution);">${esc(apiCrossCheckResult.error)}</div>`}
            </div>
          ` : ''}
        </div>
      </div>
    `;
  }

  /**
   * 8. INTERCONNECTED JYOTISH REFERENCE DRAWER
   */
  function buildEntityDetailHtml(type, id, kundali) {
    let kicker = '';
    let title = '';
    let body = '';
    if (type === 'planet') {
      const p = Lore.PLANETS[id];
      const ep = kundali.planets[id];
      const hObj = kundali.houses[ep.d1House - 1];
      const nowJD = Eph.toJulianDayUTC(
        new Date().getUTCFullYear(), new Date().getUTCMonth() + 1, new Date().getUTCDate(),
        new Date().getUTCHours(), new Date().getUTCMinutes(), new Date().getUTCSeconds(), 0
      );
      const activeChain = Engine.findActiveDashaChain(kundali.dashaRoot, nowJD);
      const md = activeChain[0] || { planet: 'Current' };
      const ad = activeChain[1] || md;
      const exSign = p.exaltation ? `${Lore.RASHIS[p.exaltation.sign].id} (${p.exaltation.deg}°)` : 'N/A';
      const debSign = p.debilitation ? `${Lore.RASHIS[p.debilitation.sign].id} (${p.debilitation.deg}°)` : 'N/A';
      const ruled = (ep.funcNature && ep.funcNature.ruledHouses) || [];
      const coResidents = hObj.residents.filter((r) => r.id !== id);
      const outgoingAspects = hObj.outgoingAspects.filter((a) => a.fromPlanet === id);
      const incomingAspects = hObj.incomingAspects || [];
      const isNode = id === 'Rahu' || id === 'Ketu';
      const isUnk = Boolean(kundali.birthInput && kundali.birthInput.unknownTime);
      const ded = kundali.deductions && kundali.deductions[id];
      const matrixSummary = (ded && ded.matrixEntry && ded.matrixEntry.simpleSummary) || '';

      // 3. House lordships for Ascendant
      const lordshipText = isNode
        ? `${id} is a shadow node (Chaya Graha) without physical sign rulership in standard Parashari astrology; instead, it reflects House ${ep.d1House} (${hObj.plainDomain.split(',')[0]}) and channels its sign dispositor ${ep.signRuler} (placed in House ${kundali.planets[ep.signRuler].d1House}).`
        : `For your ${kundali.lagna.rashi.english} Ascendant, ${id} governs ${ruled.map((h) => `House ${h} (${kundali.houses[h - 1].plainDomain.split(',')[0]})`).join(' and ')} — classified as ${ep.funcNature.label}. ${ep.funcNature.explanation}`;

      // 4. Dignity & condition methodology
      const condExtras = [];
      if (id === 'Moon') condExtras.push(`Lunar Paksha strength: ${kundali.positions.paksha} (${kundali.positions.pakshaStrengthPct}%)`);
      if (ep.isDigbala) condExtras.push(`Attains Digbala (Directional Strength in House ${ep.d1House})`);
      if (ep.isVargottama) condExtras.push(`Vargottama (occupies ${ep.rashi.english} in both D1 and D9 Navamsa)`);
      if (ep.neechaBhanga) condExtras.push(`Neecha Bhanga checks present: ${ep.neechaBhangaReasons.join('; ')}`);
      if (ep.retrograde && !isNode) condExtras.push('Retrograde (Vakri): increases apparent brightness (Chesta Bala); traditions vary on whether this intensifies, internalizes, or delays results');
      if (ep.combust) condExtras.push(`Combust (Asta at ${ep.sunOrb.toFixed(1)}° from Sun): may internalize or temper outer expression`);

      // 5. Conjunctions (Yuti)
      const conjText = coResidents.length
        ? coResidents.map((cr) => {
            const orb = Eph.angDiff(ep.siderealLon, cr.siderealLon).toFixed(1);
            const pairNote = hObj.conjunction && hObj.conjunction.primary
              ? ` (${hObj.conjunction.primary.pairData.name}: ${hObj.conjunction.primary.pairData.mastery})`
              : '';
            return `Shares House ${ep.d1House} with ${entityLink('planet', cr.id, cr.id)} (${orb}° orb)${esc(pairNote)}`;
          }).join('; ')
        : `Occupies House ${ep.d1House} alone without planetary conjunctions in ${ep.rashi.english}.`;

      // 6. Planetary aspects
      const aspectOutText = outgoingAspects.length
        ? outgoingAspects.map((a) => `${entityLink('house', a.toHouse, `House ${a.toHouse}`)} (${esc(a.offsetShort)})`).join(', ')
        : 'None';
      const aspectInText = incomingAspects.length
        ? incomingAspects.map((a) => `${entityLink('planet', a.fromPlanet, a.fromPlanet)} from H${a.fromHouse} (${esc(a.offsetShort)})`).join(', ')
        : 'None directly onto its house';

      // 7. Influence on ruled houses
      const ruledInfluenceText = isNode
        ? `While ${id} has no standard sign lordship, it influences where dispositor ${ep.signRuler} operates (House ${kundali.planets[ep.signRuler].d1House}), plus the houses it aspects (${ep.aspectedHouses.map((h) => `H${h}`).join(', ')}).`
        : ruled.map((rh) => {
            const rhDomain = (kundali.houses[rh - 1].plainDomain || '').split(',')[0];
            return `From House ${ep.d1House}, ${id} shapes House ${rh} (${rhDomain})—linking ${rhDomain.toLowerCase()} with your ${ordinalNum(ep.d1House)} house activities.`;
          }).join(' ');

      // 8. Combined overall chart interaction
      const disp = kundali.planets[ep.signRuler];
      const overallSynthesis = `${matrixSummary ? matrixSummary + ' ' : ''}${id} does not act in isolation: its ${ep.rashi.english} sign placement connects directly to ${ep.signRuler} in House ${disp.d1House} (${disp.dignity})${coResidents.length ? `, co-resident ${coResidents.map((c) => c.id).join(' & ')}` : ''}${incomingAspects.length ? `, and incoming gaze(s) from ${incomingAspects.map((a) => a.fromPlanet).join(', ')}` : ''}.`;

      // 9. Further examination & Why this interpretation
      const d10H = kundali.vargas && kundali.vargas.D10 ? kundali.vargas.D10.planets[id].house : null;
      const d9H = kundali.vargas && kundali.vargas.D9 ? kundali.vargas.D9.planets[id].house : null;
      const activeDashaFlag = md.planet === id || ad.planet === id;

      kicker = `Navagraha Reading · ${p.sanskrit}`;
      title = `${p.symbol} ${esc(id)} in ${esc(ep.rashi.english)} (House ${ep.d1House}) <span class="font-devanagari" style="color:var(--marigold-bright);">${p.devanagari}</span>`;
      body = `
        <div class="card-elevated" style="margin-bottom:12px;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
            <span class="badge badge-saffron">${esc(ep.dignity)}</span>
            <span class="badge badge-gold font-mono">${esc(ep.dms)} · ${esc(ep.nakshatra.id)} P${ep.pada}</span>
          </div>
          <div style="margin-top:8px; font-size:0.86rem; line-height:1.54;">
            <strong>Placement:</strong> ${entityLink('rashi', ep.rashiIndex, `${ep.rashi.english} (${ep.rashi.id})`)} · House ${entityLink('house', ep.d1House, `H${ep.d1House}`)} · ${entityLink('nakshatra', ep.nakshatraIndex, `${ep.nakshatra.id} Pada ${ep.pada}`)} · D9: ${esc(ep.d9Rashi.english)}
          </div>
          <div style="margin-top:6px;">${pinBtnHtml(`planet-${id}`, `${id} in H${ep.d1House} (${ep.rashi.english})`, overallSynthesis)}</div>
        </div>

        <details class="why-interp-details">
          <summary>
            <span>🧠 Why this interpretation? <span class="muted" style="font-weight:400; font-size:0.78rem;">(How ${esc(id)} works in your chart)</span></span>
            <span class="muted" style="font-size:0.78rem;">Expand reasoning ▾</span>
          </summary>
          <div class="why-interp-body">
            <div><strong>Reasoning chain:</strong> ${esc(id)} sits in ${esc(ep.rashi.english)} (ruled by ${entityLink('planet', ep.signRuler, ep.signRuler)} in House ${disp.d1House}), bringing ${esc(PLANET_PLAIN_SIGNIF[id] || p.karakatvas.toLowerCase())} into House ${ep.d1House} (${esc(hObj.plainDomain.split(',')[0])})${ruled.length ? ` while simultaneously connecting your ${ruled.map((h) => `H${h}`).join(' & ')} themes` : ''}.</div>
            <div><strong>Supporting factors:</strong> ${ep.dignityScore >= 1 || ep.isVargottama || ep.isDigbala ? `Constructive baseline (${esc(ep.dignity)}${ep.isVargottama ? ', Vargottama' : ''}${ep.isDigbala ? ', Digbala' : ''})` : `Dignity (${esc(ep.dignity)})`} and ${incomingAspects.some((a) => a.type === 'benefic') ? `helpful aspect support from ${incomingAspects.filter((a) => a.type === 'benefic').map((a) => a.fromPlanet).join(', ')}` : `dispositor ${ep.signRuler} in H${disp.d1House}`}.</div>
            <div><strong>Modifying or uncertain factors:</strong> ${ep.dignityScore < 0 ? `Tense sign/compound dignity (${esc(ep.dignity)}) may require patience; ` : ''}${ep.combust || (ep.retrograde && !isNode) ? `special orbital motion (retrograde/combust nuances vary by lineage); ` : ''}${isUnk ? 'exact clock time unknown (noon fallback makes house placement tentative).' : 'actual strength and timing depend heavily on degree closeness, Shadbala weight (not shown), and Dasha periods.'}</div>
            <div><strong>What an astrologer checks next:</strong> Dispositor ${esc(ep.signRuler)}'s condition, ${learnTermBtn('dasha', 'active Dasha')}, and ${learnTermBtn('varga', 'D9 / D10 placements')}.</div>
          </div>
        </details>

        <div class="step-box" style="margin-bottom:8px;">
          <div style="font-weight:700; margin-bottom:4px;">1. What ${esc(id)} represents in Vedic astrology</div>
          <div style="font-size:0.85rem; line-height:1.54;">Traditionally signifies <strong>${esc(p.karakatvas)}</strong>. In everyday life: ${esc(PLANET_PLAIN_SIGNIF[id] || p.nature)}.</div>
        </div>

        <div class="step-box" style="margin-bottom:8px;">
          <div style="font-weight:700; margin-bottom:4px;">2. Sign, house &amp; Nakshatra placement</div>
          <div style="font-size:0.85rem; line-height:1.54;">Located at <span class="font-mono">${esc(ep.dms)}</span> in ${entityLink('rashi', ep.rashiIndex, `${ep.rashi.english} (${ep.rashi.id})`)} inside ${entityLink('house', ep.d1House, `${ordinalNum(ep.d1House)} House`)} (${esc(hObj.plainDomain.split(',')[0])}), Nakshatra ${entityLink('nakshatra', ep.nakshatraIndex, `${ep.nakshatra.id} Pada ${ep.pada}`)}.</div>
        </div>

        <div class="step-box" style="margin-bottom:8px;">
          <div style="font-weight:700; margin-bottom:4px;">3. House lordships for your Ascendant</div>
          <div style="font-size:0.85rem; line-height:1.54;">${esc(lordshipText)}</div>
        </div>

        <div class="step-box" style="margin-bottom:8px;">
          <div style="font-weight:700; margin-bottom:4px;">4. Dignity &amp; condition (with methodology)</div>
          <div style="font-size:0.85rem; line-height:1.54;">
            <strong>Status:</strong> ${esc(ep.dignity)}. <strong>Calculation basis:</strong> ${esc(ep.dignitySystem)}.
            ${condExtras.length ? `<div class="muted" style="margin-top:4px;">${esc(condExtras.join(' · '))}.</div>` : ''}
          </div>
        </div>

        <div class="step-box" style="margin-bottom:8px;">
          <div style="font-weight:700; margin-bottom:4px;">5. Conjunctions (${learnTermBtn('yuti-drishti', 'Yuti')})</div>
          <div style="font-size:0.85rem; line-height:1.54;">${conjText}</div>
        </div>

        <div class="step-box" style="margin-bottom:8px;">
          <div style="font-weight:700; margin-bottom:4px;">6. Planetary aspects (${learnTermBtn('yuti-drishti', 'Drishti')})</div>
          <div style="font-size:0.85rem; line-height:1.54;">
            <div><strong>Aspects cast by ${esc(id)}:</strong> ${aspectOutText}.</div>
            <div style="margin-top:3px;"><strong>Aspects received on House ${ep.d1House}:</strong> ${aspectInText}.</div>
          </div>
        </div>

        <div class="step-box" style="margin-bottom:8px;">
          <div style="font-weight:700; margin-bottom:4px;">7. Influence on the houses it rules</div>
          <div style="font-size:0.85rem; line-height:1.54;">${esc(ruledInfluenceText)}</div>
        </div>

        <div class="step-box" style="margin-bottom:8px; background:var(--saffron-soft);">
          <div style="font-weight:700; margin-bottom:4px;">8. Overall chart interaction (Combined interpretation)</div>
          <div style="font-size:0.85rem; line-height:1.55;">${esc(overallSynthesis)}</div>
        </div>

        <div class="step-box" style="margin-bottom:10px;">
          <div style="font-weight:700; margin-bottom:4px;">9. Additional factors requiring examination</div>
          <ul class="guide-list" style="margin:0; font-size:0.83rem; line-height:1.52;">
            <li><strong>Dispositor condition:</strong> Sign ruler ${entityLink('planet', ep.signRuler, ep.signRuler)} sits in House ${disp.d1House} (${esc(disp.dignity)}).</li>
            <li><strong>Dasha timing:</strong> Running <strong>${esc(md.planet)}–${esc(ad.planet)}</strong> (${activeDashaFlag ? 'currently active!' : `watch ${esc(id)} Mahadasha/Antardasha`}) · <button type="button" class="fd-link-btn" data-switch-tab="dasha">Open Dasha Timeline →</button></li>
            <li><strong>Divisional charts:</strong> In ${learnTermBtn('varga', 'D9 Navamsa')} House ${d9H} (${esc(ep.d9Rashi.english)})${d10H ? `; in D10 Career House ${d10H}` : ''}. (Full Shadbala &amp; exact Ashtakavarga bindu contributions are nuanced beyond this summary.)</li>
            ${isUnk ? '<li><strong>Clock time note:</strong> Birth time unknown uses noon fallback; house number depends on clock time.</li>' : ''}
          </ul>
          <div class="reading-learn-row">
            <span class="muted" style="font-size:0.76rem;">Explore concepts:</span>
            ${readDetailBtn('kundali', 'Grahas & Signs →')}
            ${readDetailBtn('yuti-drishti', 'Yuti & Drishti →')}
            ${readDetailBtn('ratna', 'Gemstones & Remedies →')}
          </div>
        </div>

        <div class="step-box" style="margin-bottom:10px;">
          <div class="step-box-label">Classical Reference &amp; Practical Upaya</div>
          <div style="font-size:0.82rem;"><strong>Own Signs:</strong> ${p.ownSigns.map((s) => Lore.RASHIS[s].id).join(', ')} · <strong>Exaltation:</strong> ${esc(exSign)} · <strong>Debilitation:</strong> ${esc(debSign)}</div>
          <div class="font-devanagari" style="color:var(--marigold-bright); margin:6px 0 4px;">${esc(p.mantra)}</div>
          <div style="font-size:0.82rem;"><strong>Practical Upaya:</strong> ${esc(p.upaya)}</div>
        </div>
      `;
    } else if (type === 'rashi') {
      const r = Lore.RASHIS[Number(id)];
      const lord = r.ruler;
      const natalLord = kundali.planets[lord];
      const hNum = Engine.houseOf(r.index, kundali.lagna.signIdx);
      kicker = `Rashi (Zodiac Sign) Reference · #${r.index + 1}`;
      title = `<span class="font-devanagari" style="color:var(--saffron);">${r.symbol}</span> ${esc(r.id)} (${esc(r.english)})`;
      body = `
        <div class="sutra-quote">${esc(r.sutra)}</div>
        <div class="card-elevated" style="margin-bottom:12px;">
          <div class="step-box-label">In Your Kundali</div>
          <div>${esc(r.id)} falls on your <strong>House ${entityLink('house', hNum, `H${hNum} (${kundali.houses[hNum - 1].bhava.name})`)}</strong>.</div>
          <div style="margin-top:4px;">Its ruler ${entityLink('planet', lord, lord)} sits in House ${natalLord.d1House} (${natalLord.rashi.id}, ${natalLord.dignity}).</div>
        </div>
        <div class="step-box" style="margin-bottom:12px;">
          <div class="step-box-label">Classical Attributes</div>
          <div><strong>Ruler:</strong> ${entityLink('planet', lord, lord)} · <strong>Element:</strong> ${esc(r.element)} · <strong>Modality:</strong> ${esc(r.modality)}</div>
          <div><strong>Direction:</strong> ${esc(r.direction)} · <strong>Body Parts:</strong> ${esc(r.bodyParts)}</div>
          <div style="margin-top:4px;"><strong>Resident Nakshatras:</strong> ${r.nakshatras.join(', ')}</div>
        </div>
        <div class="step-box">
          <div class="step-box-label">Archetype &amp; Qualities</div>
          <div>${esc(r.traits)}</div>
        </div>
      `;
    } else if (type === 'nakshatra') {
      const n = Lore.NAKSHATRAS[Number(id)];
      const birthNakIdx = kundali.planets.Moon.nakshatraIndex;
      const dist = ((n.index - birthNakIdx + 27) % 27) + 1;
      const tara = Lore.TARABALA_TABLE[(dist - 1) % 9];
      const residents = Lore.PLANET_ORDER.filter((pid) => kundali.planets[pid].nakshatraIndex === n.index);

      kicker = `Nakshatra #${n.index + 1} of 27 · ${n.spanLabel}`;
      title = `${esc(n.id)} <span class="font-devanagari" style="color:var(--marigold-bright);">${n.devanagari}</span>`;
      body = `
        <div class="card-elevated" style="margin-bottom:12px;">
          <div class="step-box-label">Your Kundali &amp; Live Tarabala</div>
          <div><strong>Tarabala vs. Your Janma Nakshatra (${Lore.NAKSHATRAS[birthNakIdx].id}):</strong> #${dist} → <strong>${esc(tara.name)}</strong> (${esc(tara.quality)})</div>
          <div style="margin-top:4px;"><strong>Natal Planets Here:</strong> ${residents.length ? residents.map((pid) => entityLink('planet', pid, `${pid} (Pada ${kundali.planets[pid].pada})`)).join(', ') : 'None'}</div>
        </div>
        <div class="step-box" style="margin-bottom:12px;">
          <div class="step-box-label">Classical Metadata</div>
          <div><strong>Dasha Lord:</strong> ${entityLink('planet', n.dashaLord, n.dashaLord)} · <strong>Deity:</strong> ${esc(n.deity)}</div>
          <div><strong>Symbol:</strong> ${esc(n.symbol)} · <strong>Gana:</strong> ${esc(n.gana)} · <strong>Yoni:</strong> ${esc(n.yoni)}</div>
          <div><strong>Nadi:</strong> ${esc(n.nadi)} · <strong>Varna:</strong> ${esc(n.varna)} · <strong>Tatva:</strong> ${esc(n.tatva)}</div>
        </div>
        <div class="step-box" style="margin-bottom:12px;">
          <div class="step-box-label">Nakshatra Phal (Life &amp; Personality) &amp; Careers</div>
          <div>${esc(n.phal)}</div>
          <div class="muted" style="margin-top:6px;"><strong>Vocations:</strong> ${esc(n.careers)}</div>
        </div>
        <div class="step-box">
          <div class="step-box-label">4 Padas (Navamsa Breakdown)</div>
          ${n.padas.map((pd) => `
            <div style="margin-bottom:6px;">
              <strong>Pada ${pd.pada} (${entityLink('rashi', pd.navamsaSignIdx, `${pd.navamsaSign} Navamsa`)}):</strong> ${esc(pd.description)}
            </div>
          `).join('')}
        </div>
      `;
    } else if (type === 'house') {
      const hNum = Number(id);
      const hObj = kundali.houses[hNum - 1];
      const b = hObj.bhava;
      const nowJD = Eph.toJulianDayUTC(
        new Date().getUTCFullYear(), new Date().getUTCMonth() + 1, new Date().getUTCDate(),
        new Date().getUTCHours(), new Date().getUTCMinutes(), new Date().getUTCSeconds(), 0
      );
      const activeChain = Engine.findActiveDashaChain(kundali.dashaRoot, nowJD);
      kicker = `House Reference · Your ${ordinalNum(hNum)} House`;
      title = `Your ${ordinalNum(hNum)} House – ${esc(titleCaseShort((hObj.plainDomain || b.name).split(',')[0]))} <span class="font-devanagari" style="color:var(--marigold-bright);">${b.devanagari}</span>`;
      body = `
        ${buildStructuredHouseAnalysisHtml(hObj, kundali, activeChain)}
        <div class="step-box" style="margin-top:10px; margin-bottom:10px;">
          <div class="step-box-label">Classification &amp; Significations</div>
          <div><strong>Group:</strong> ${esc(b.group)} · <strong>Karaka:</strong> ${esc(b.karaka)} · <strong>Body:</strong> ${esc(b.body)}</div>
          <div style="margin-top:6px;">${esc(b.significations)}</div>
        </div>
        <div class="step-box">
          <div class="step-box-label">Bhavat Bhavam Link</div>
          <div>${esc(b.bhavat)}</div>
        </div>
      `;
    }
    return { kicker, title, body };
  }

  function openReferenceDrawer(type, id, kundali) {
    const kickerEl = document.getElementById('drawer-kicker');
    const titleEl = document.getElementById('drawer-title');
    const bodyEl = document.getElementById('drawer-body');
    const detail = buildEntityDetailHtml(type, id, kundali);
    kickerEl.textContent = detail.kicker;
    titleEl.innerHTML = detail.title;
    bodyEl.innerHTML = detail.body;

    if (!arguments[3]) {
      drawerHistory.push({ kind: 'ref', type, id });
    }
    syncDrawerBackBtn();
    document.getElementById('drawer-backdrop').classList.add('open');
    const drawer = document.getElementById('ref-drawer');
    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    syncBodyDrawerLock();
  }

  const drawerHistory = [];

  function syncDrawerBackBtn() {
    const backBtn = document.getElementById('btn-drawer-back');
    if (backBtn) backBtn.style.display = drawerHistory.length > 1 ? 'inline-flex' : 'none';
  }

  function buildCustomDetailContent(detailKey, state) {
    const k = state.kundali;
    const key = String(detailKey || '');

    // 1. ALL 8 VARGA DIVISIONAL CHARTS (WITH RICH D2 HORA BREAKDOWN)
    if (key.startsWith('varga:')) {
      const vk = key.split(':')[1] || 'D1';
      const v = k.vargas[vk] || k.vargas.D1;
      const ascR = Lore.RASHIS[v.ascSign];
      const vargaGuides = {
        D1: { title: 'D1 — Rashi Kundali (Main Birth Chart)', sub: 'Physical Path, Temperament & Root Chart', focus: 'Shows the primary houses (H1–H12), outer personality, and seed promises of your entire chart.' },
        Chandra: { title: 'Chandra Kundali (Moon Lens)', sub: 'Emotional Experience & Mental Flow', focus: 'Reads every life area from your Moon’s perspective—crucial for inner happiness, relationships, and transits.' },
        D9: { title: 'D9 — Navamsa (Soul Strength & Marriage)', sub: 'Partnership Depth, Inner Dharma & Maturity', focus: 'Checks whether planets keep deep strength (Vargottama) and reveals long-term marriage & second-half-of-life flowering.' },
        D10: { title: 'D10 — Dasamsa (Career & Public Work)', sub: 'Profession, Rank, Skill & Contribution', focus: 'Pinpoints work environment, authority style, recognition, and what makes your career feel purposeful.' },
        D2: { title: 'D2 — Hora (Wealth & Earning Style)', sub: 'Proactive Drive (Sun) vs. Collaborative Retention (Moon)', focus: 'Divides every sign into Sun Hora (Leo — self-earned initiative & leadership) and Moon Hora (Cancer — steady compounding, trust & asset preservation).' },
        D7: { title: 'D7 — Saptamsa (Creativity & Children)', sub: 'Legacy, Joy, Parenting & Creative Output', focus: 'Reflects creative fertility, mentoring instinct, family joy, and ideas you bring into lasting form.' },
        D4: { title: 'D4 — Chaturthamsa (Home, Property & Peace)', sub: 'Real Estate, Vehicles, Roots & Contentment', focus: 'Shows how easily fixed assets, vehicles, homeland comfort, and emotional groundedness stabilize.' },
        D12: { title: 'D12 — Dwadasamsa (Lineage & Parents)', sub: 'Heritage, Ancestors, Father & Mother Bonds', focus: 'Illuminates ancestral support, dynamics with parents/elders, and inherited strengths.' }
      };
      const meta = vargaGuides[vk] || vargaGuides.D1;

      if (vk === 'D2') {
        const sunPlanets = Lore.PLANET_ORDER.filter((pid) => v.planets[pid].signIdx === 4);
        const moonPlanets = Lore.PLANET_ORDER.filter((pid) => v.planets[pid].signIdx === 3);
        const isSunHoraAsc = v.ascSign === 4;
        const wealthChannels = {
          Sun: 'executive leadership, government/corporate visibility, independent self-backing & personal reputation',
          Moon: 'public rapport, hospitality, caregiving/counseling, family support & calm emotional adaptability',
          Mars: 'technical execution, engineering, real estate/property, courage & competitive initiative',
          Mercury: 'communication, business/trade, finance/analytics, writing, teaching & smart negotiations',
          Jupiter: 'wisdom advisory, education, finance, ethics, mentoring & steady institutional trust',
          Venus: 'design, luxury/aesthetics, partnerships, media, diplomacy & value-adding client grace',
          Saturn: 'long-term systems, disciplined operations, persistent compounding & durable assets',
          Rahu: 'modern tech, foreign markets, unconventional scale, media reach & bold breakthroughs',
          Ketu: 'deep niche expertise, research, spiritual/consulting wisdom & detached precision'
        };
        const renderHoraRow = (pid) => {
          const ep = k.planets[pid];
          const domain = (Engine.HOUSE_PLAIN_DOMAINS[ep.d1House] || '').split(',').slice(0, 2).join(', ');
          return `
            <div style="padding:8px 0; border-bottom:1px dashed var(--border-subtle);">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
                <strong>${entityLink('planet', pid, `${ep.info.symbol} ${pid}`)}</strong>
                <span class="badge badge-neutral">Natal H${ep.d1House} (${esc(domain)})</span>
              </div>
              <div style="font-size:0.82rem; margin-top:4px; line-height:1.48; color:var(--text-secondary);">
                Generates wealth via <strong>${esc(wealthChannels[pid] || 'steady personal effort')}</strong>.
              </div>
            </div>
          `;
        };
        const balanceSummary = sunPlanets.length > moonPlanets.length
          ? 'With more planets in Sun Hora, wealth grows fastest through proactive self-started leadership, solo ownership, and visible accountability—pair that drive with automated savings so money sticks.'
          : (moonPlanets.length > sunPlanets.length
              ? 'With more planets in Moon Hora, wealth compounds strongest through collaboration, public trust, steady saving, client retention, and calm long-term systems—don’t undersell your value or hold back when it’s time to negotiate.'
              : 'Your planets sit evenly balanced between Sun & Moon Hora—blending proactive earning drive with natural saving and people-centered wealth.');

        return {
          kicker: 'D2 Hora Wealth Deep Dive · Shodashvarga',
          title: 'D2 Hora Chart: How You Earn, Spend & Build Wealth',
          body: `
            <div class="personal-signifies-box">
              <div class="step-box-label">✨ In Your Chart (${sunPlanets.length} Sun Hora vs. ${moonPlanets.length} Moon Hora)</div>
              <div>
                Your <strong>Hora Rising Sign is ${esc(ascR.id)} (${esc(ascR.english)})</strong>—meaning your core wealth instinct leans toward <strong>${isSunHoraAsc ? 'independent initiative, personal mastery, and taking direct ownership (Sun Hora)' : 'relationship trust, emotional intelligence, steady savings, and nurturing value (Moon Hora)'}</strong>. ${esc(balanceSummary)}
              </div>
            </div>

            <div class="step-box" style="margin-bottom:12px;">
              <div class="step-box-label">1. What D2 Hora Measures in Vedic Astrology</div>
              <p style="margin:4px 0 0; font-size:0.86rem; line-height:1.58;">
                In classical <em>Parashara</em> Hora, every 30° sign splits into two 15° halves: <strong>Sun Hora (Leo)</strong> and <strong>Moon Hora (Cancer)</strong>. Sun Hora planets show how you actively <em>earn and pioneer</em> income through effort and visibility; Moon Hora planets show how you <em>grow, collaborate, protect, and retain</em> prosperity over time.
              </p>
            </div>

            <div class="grid-2" style="margin-bottom:12px;">
              <div class="step-box" style="border-left:3.5px solid var(--saffron);">
                <div class="step-box-label">☀️ Sun Hora (${sunPlanets.length} Planets) — Active Earning &amp; Drive</div>
                ${sunPlanets.length ? sunPlanets.map(renderHoraRow).join('') : '<div class="muted" style="font-size:0.82rem;">No planets sit in Sun Hora—income leans more toward collaborative &amp; steady systems.</div>'}
              </div>
              <div class="step-box" style="border-left:3.5px solid var(--benefic);">
                <div class="step-box-label">🌙 Moon Hora (${moonPlanets.length} Planets) — Retention &amp; Collaborative Flow</div>
                ${moonPlanets.length ? moonPlanets.map(renderHoraRow).join('') : '<div class="muted" style="font-size:0.82rem;">No planets sit in Moon Hora—income leans strongly toward self-started initiative.</div>'}
              </div>
            </div>

            <div class="step-box" style="margin-bottom:12px;">
              <div class="step-box-label">2. Practical Money Strategy for Your Hora Split</div>
              <ul class="guide-list" style="margin:4px 0 0;">
                <li><strong>Play to Your Moon Hora (${moonPlanets.length}):</strong> Build recurring client trust, advisory/teaching assets, long-horizon investments, or steady compounding funds instead of high-stress speculative flips.</li>
                <li><strong>Ignite Your Sun Hora (${sunPlanets.length}):</strong> Use those planets (${sunPlanets.join(', ') || 'your 10th-house drive'}) as your front-line growth engine—ask clearly for compensation and step into visible leadership roles.</li>
              </ul>
            </div>

            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="btn-secondary" data-open-guide="varga">Read All 8 Varga &amp; Gochar Guides →</button>
              <button type="button" class="btn-primary" id="btn-drawer-done">← Return to Varga Page</button>
            </div>
          `
        };
      }

      // Detailed Sidebar for D1, Chandra, D9, D10, D4, D7, D12
      const vargottama = Lore.PLANET_ORDER.filter((pid) => k.planets[pid].isVargottama);
      const keySpotlightHouse = vk === 'D9' ? 7 : (vk === 'D10' ? 10 : (vk === 'D4' ? 4 : (vk === 'D7' ? 5 : 1)));
      const keySign = Lore.RASHIS[(v.ascSign + keySpotlightHouse - 1) % 12];
      const keyResidents = Lore.PLANET_ORDER.filter((pid) => v.planets[pid].house === keySpotlightHouse);
      const spotlightLord = keySign.ruler;
      const spotlightLordHouse = v.planets[spotlightLord].house;

      const vargaQuestionsMap = {
        D1: [
          { q: 'What sets your primary life direction?', a: `${ascR.english} Rising puts ${ascR.ruler} in charge from House ${v.planets[ascR.ruler].house} (${(Engine.HOUSE_PLAIN_DOMAINS[v.planets[ascR.ruler].house] || '').split(',')[0]}). Your growth comes fastest when you lean into ${ascR.ruler}-aligned habits.` },
          { q: 'Where does your daily attention naturally flow?', a: `Look closely at houses holding multiple planets or your active Mahadasha/Antardasha lord—that sector stays center-stage for several years at a time.` },
          { q: 'What practical habit supports the whole chart?', a: `Align daily routine and decision pacing with ${ascR.ruler} (${ascR.traits.split(',')[0].toLowerCase()}), so every area shares a calm center.` }
        ],
        Chandra: [
          { q: 'How do you process emotions and recharge?', a: `Your Moon in ${ascR.english} (${ascR.id}) naturally seeks ${ascR.traits.split(',').slice(0, 2).join(' and ').toLowerCase()} environments when processing big changes.` },
          { q: 'Why read Chandra Chart alongside D1?', a: `It works like an inner-weather lens—showing how daily Gochar transits, stress, and family dynamics actually feel on the inside.` },
          { q: 'What stabilizes your peace of mind?', a: `Keep people, schedules, and living habits around your Chandra H4 (${Lore.RASHIS[(v.ascSign + 3) % 12].english}) supportive, unhurried, and emotionally honest.` }
        ],
        D9: [
          { q: 'What kind of long-term partnership suits you best?', a: `D9 Marriage House (H7 in ${keySign.english}) points toward a partner dynamic with ${keySign.traits.split(',').slice(0, 2).join(' and ').toLowerCase()} qualities—${keyResidents.length ? `energized directly by ${keyResidents.join(' & ')} inside D9 H7` : `guided steadily by ${spotlightLord} from D9 House ${spotlightLordHouse}`}.` },
          { q: 'How do your D1 talents mature over time?', a: vargottama.length ? `${vargottama.join(', ')} repeat the exact same sign from D1 (Vargottama), staying extra reliable and authentic as life matures.` : `Your core strengths settle steadily in your 30s+ as you practice ${spotlightLord}'s lessons (D9 H${spotlightLordHouse}) with patience.` },
          { q: 'How do warmth & wisdom deepen in commitment?', a: `With D9 Venus in House ${v.planets.Venus.house} and D9 Jupiter in House ${v.planets.Jupiter.house}, shared values and respectful communication matter more than surface excitement.` }
        ],
        D10: [
          { q: 'Where does real career recognition come from?', a: `D10 Career Crown (H10 in ${keySign.english}) ties public credibility to ${spotlightLord} in D10 House ${spotlightLordHouse}—rewarding steady, ${keySign.traits.split(',')[0].toLowerCase()} delivery.` },
          { q: 'What work style brings out your best?', a: `D10 Rising in ${ascR.english} thrives when your daily role gives room for ${ascR.traits.split(',').slice(0, 2).join(' and ').toLowerCase()} execution.` },
          { q: 'Which planets give the clearest career leverage?', a: `Planets sitting in D10 Kendra or Upachaya houses (${Lore.PLANET_ORDER.filter((pid) => [1, 4, 7, 10, 6, 11].includes(v.planets[pid].house)).slice(0, 4).join(', ') || 'Saturn/Mercury'}) bring the most practical workplace traction.` }
        ],
        D7: [
          { q: 'What fuels your creative & mentoring side?', a: `D7 Creative Center (H5 in ${keySign.english}) expresses through ${spotlightLord} in House ${spotlightLordHouse}, making steady hands-on creation deeply energizing.` },
          { q: 'What kind of mentor or parent tone do you carry?', a: `D7 Jupiter sits in House ${v.planets.Jupiter.house} while Venus sits in H${v.planets.Venus.house}, blending warmth, encouragement, and joyful teaching.` },
          { q: 'How do ideas turn into lasting legacy?', a: `Give regular unstructured time to building, mentoring, or playful creation—it keeps enthusiasm alive across busy seasons.` }
        ],
        D4: [
          { q: 'How do property, home & roots stabilize?', a: `D4 Home Pillar (H4 in ${keySign.english}) leans on ${spotlightLord} in D4 House ${spotlightLordHouse}, favoring thoughtful long-term decisions over rushed moves.` },
          { q: 'What helps you feel genuinely settled?', a: `${ascR.english} rising in D4 with Moon in D4 H${v.planets.Moon.house} craves ${ascR.traits.split(',').slice(0, 2).join(' and ').toLowerCase()} order inside your personal space.` },
          { q: 'When do home or asset milestones move smoothly?', a: `Keeping workspaces uncluttered and timing major property steps during supportive Jupiter or Venus sub-periods keeps stress low.` }
        ],
        D12: [
          { q: 'What parental & ancestral strengths support you?', a: `D12 Sun (H${v.planets.Sun.house}) reflects paternal drive and standards; D12 Moon (H${v.planets.Moon.house}) reflects maternal care, memory, and intuition.` },
          { q: 'How does family heritage shape your instincts?', a: `D12 Rising in ${ascR.english} passes down strong ${ascR.traits.split(',')[0].toLowerCase()} values that quietly guide how you make long-term commitments.` },
          { q: 'How do you make the most of your lineage?', a: `Honoring what elders did well while updating methods for your own generation turns inherited patterns into steady backing.` }
        ]
      };

      const vargaRoleLabel = {
        D1: 'Life Blueprint',
        Chandra: 'Emotional Lens',
        D9: 'Inner Maturity & Bonds',
        D10: 'Career Execution',
        D7: 'Creative Legacy',
        D4: 'Home & Assets',
        D12: 'Lineage & Parents'
      }[vk] || 'Focus';

      const planetRows = Lore.PLANET_ORDER.map((pid) => {
        const ep = k.planets[pid];
        const vp = v.planets[pid];
        const vRashi = Lore.RASHIS[vp.signIdx];
        const domain = (Engine.HOUSE_PLAIN_DOMAINS[vp.house] || '').split(',').slice(0, 2).join(', ');
        return `
          <tr>
            <td>${entityLink('planet', pid, `${ep.info.symbol} ${pid}`)}${vk === 'D9' && ep.isVargottama ? ' <span class="badge badge-gold">Vargottama</span>' : ''}</td>
            <td><strong>H${vp.house}</strong> <span class="muted">(${esc(domain)})</span></td>
            <td>${entityLink('rashi', vRashi.index, `${vRashi.id} (${vRashi.english})`)}</td>
            <td style="font-size:0.78rem;">Brings ${esc((ep.info.karakatvas || 'life focus').split(',').slice(0, 2).join(' & ').toLowerCase())} into ${esc(vRashi.english)}-style ${esc(domain)} (${esc(vRashi.ruler)}’s house).</td>
          </tr>
        `;
      }).join('');

      const qList = vargaQuestionsMap[vk] || vargaQuestionsMap.D1;

      return {
        kicker: `${vk} Divisional Deep Dive · Shodashvarga`,
        title: meta.title,
        body: `
          <div class="personal-signifies-box">
            <div class="step-box-label">✨ In Your Chart (${esc(vk)} Lens — ${esc(vargaRoleLabel)})</div>
            <div>
              Your ${esc(vk)} chart rises in <strong>${esc(ascR.id)} (${esc(ascR.english)})</strong>, ruled by <strong>${esc(ascR.ruler)}</strong>. This sets the baseline tone of <em>${esc(meta.sub.toLowerCase())}</em> around ${esc(ascR.traits.toLowerCase())}.
              For the core spotlight house here (<strong>H${keySpotlightHouse} in ${esc(keySign.id)}</strong>), ${keyResidents.length ? `<strong>${keyResidents.join(' & ')}</strong> sit directly inside, shaping outcomes actively.` : `ruler <strong>${esc(spotlightLord)}</strong> steers outcomes from ${esc(vk)} House ${spotlightLordHouse}.`}
              ${vk === 'D9' && vargottama.length ? ` <strong>Vargottama anchors:</strong> ${vargottama.join(', ')} keep the exact same sign from D1, making them unusually steady.` : ''}
            </div>
          </div>

          <div class="step-box" style="margin-bottom:12px;">
            <div class="step-box-label">1. Your Key Questions Answered by ${esc(vk)}</div>
            <div class="varga-qa-list" style="margin-bottom:0;">
              ${qList.map((item) => `
                <div class="varga-qa-item">
                  <div class="varga-qa-q">${esc(item.q)}</div>
                  <div class="varga-qa-a">${esc(item.a)}</div>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="step-box" style="margin-bottom:12px;">
            <div class="step-box-label">2. What ${esc(vk)} Reveals in Classical Jyotish</div>
            <p style="margin:4px 0 0; font-size:0.86rem; line-height:1.58;">${esc(meta.focus)}</p>
          </div>

          <div class="step-box" style="margin-bottom:12px;">
            <div class="step-box-label">3. All 9 Planets Inside Your ${esc(vk)} Chart</div>
            <div class="data-table-wrap" style="margin-top:8px;">
              <table class="data-table">
                <thead><tr><th>Planet</th><th>${esc(vk)} House</th><th>Sign (Rashi)</th><th>Plain-English Role in ${esc(vk)}</th></tr></thead>
                <tbody>${planetRows}</tbody>
              </table>
            </div>
          </div>

          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="btn-secondary" data-open-guide="varga">Read Complete 8-Varga Guide →</button>
            <button type="button" class="btn-primary" id="btn-drawer-done">← Return to Varga Page</button>
          </div>
        `
      };
    }

    // 2. LIVE GOCHAR (TRANSITS) DETAIL SIDEBAR
    if (key === 'gochar') {
      const g = state.gocharData;
      const transitRows = Lore.PLANET_ORDER.map((pid) => {
        const tp = g.transitHouses[pid];
        return `
          <tr>
            <td>${entityLink('planet', pid, pid)}</td>
            <td>${entityLink('rashi', tp.rashi.index, tp.rashi.id)} <span class="font-mono muted">${Eph.formatDMS(tp.degInSign, false)}</span></td>
            <td><strong>H${tp.fromLagna}</strong> (${esc((Engine.HOUSE_PLAIN_DOMAINS[tp.fromLagna] || '').split(',')[0])})</td>
            <td><strong>H${tp.fromMoon}</strong> from Moon</td>
          </tr>
        `;
      }).join('');
      return {
        kicker: 'Live Planetary Weather · Gochar Breakdown',
        title: 'Live Gochar (Transits) & How Today’s Sky Touches Your Chart',
        body: `
          <div class="personal-signifies-box">
            <div class="step-box-label">✨ Right Now in Your Sky (${esc(g.sadeSati.phase)})</div>
            <div>
              ${esc(g.sadeSati.desc)} Meanwhile, slow-moving <strong>Jupiter (H${g.trJupH})</strong> and <strong>Saturn (H${g.trSatH})</strong> jointly focus on <strong>${g.doubleTransitHouses.length ? g.doubleTransitHouses.map((h) => `House ${h}`).join(' & ') : 'separate life lanes'}</strong>—acting like cosmic spotlights on those areas.
            </div>
          </div>
          <div class="step-box" style="margin-bottom:12px;">
            <div class="step-box-label">All 9 Live Transiting Planets Relative to Your Birth Chart</div>
            <div class="data-table-wrap" style="margin-top:8px;">
              <table class="data-table">
                <thead><tr><th>Planet</th><th>Current Sky Sign</th><th>From Lagna</th><th>From Birth Moon</th></tr></thead>
                <tbody>${transitRows}</tbody>
              </table>
            </div>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="btn-secondary" data-open-guide="varga">Read Varga &amp; Gochar Guide →</button>
            <button type="button" class="btn-primary" id="btn-drawer-done">← Return to Page</button>
          </div>
        `
      };
    }

    // 3. INDIVIDUAL YOGA / DOSHA OR ALL YOGAS DETAIL SIDEBAR
    if (key.startsWith('yoga:') || key === 'yogas-all') {
      const yogas = k.yogas || [];
      if (key === 'yogas-all') {
        const listHtml = yogas.map((y, idx) => {
          const pInfo = getPlainYogaInfo(y);
          return `
          <div class="step-box" style="margin-bottom:10px; border-left:3.5px solid ${y.tone === 'benefic' ? 'var(--benefic)' : (y.tone === 'cancelled' ? 'var(--marigold)' : 'var(--caution)')};">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
              <strong>${idx + 1}. ${esc(y.name)}</strong>
              <span class="badge ${y.tone === 'benefic' ? 'badge-benefic' : (y.tone === 'cancelled' ? 'badge-gold' : 'badge-caution')}">${esc(pInfo.friendlyBadge)}</span>
            </div>
            <div style="font-size:0.81rem; font-weight:600; color:var(--saffron); margin-top:3px;">${esc(pInfo.plainTitle)}</div>
            <div style="font-size:0.85rem; line-height:1.54; margin-top:4px;">${esc(pInfo.lifeImpact)}</div>
            <div class="muted" style="font-size:0.77rem; margin-top:4px;"><strong>How it formed:</strong> ${esc(pInfo.simpleWhy)} (${esc(y.rule)})</div>
          </div>
        `;
        }).join('');
        return {
          kicker: 'Complete Yoga & Dosha Guide (Plain English)',
          title: 'What Yogas Mean in Your Birth Chart',
          body: `
            <div class="personal-signifies-box">
              <div class="step-box-label">✨ First: What Is a "Yoga"?</div>
              <div>In Vedic astrology, <strong>Yoga means a planetary team-up</strong> (not physical yoga!). Supportive Yogas show where planets collaborate smoothly for you; Doshas highlight friction points that are often softened by other planets.</div>
            </div>
            ${listHtml}
            <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:10px;">
              <button type="button" class="btn-secondary" data-open-guide="yogas">Read Complete Yogas &amp; SAV Dictionary →</button>
              <button type="button" class="btn-primary" id="btn-drawer-done">← Return to Yogas Page</button>
            </div>
          `
        };
      }

      const idx = Number(key.split(':')[1] || 0);
      const y = yogas[idx] || yogas[0];
      if (y) {
        const pInfo = getPlainYogaInfo(y);
        const isBenefic = y.tone === 'benefic';
        const isCancelled = y.tone === 'cancelled';
        const practicalTip = isBenefic
          ? 'Lean intentionally into the habits linked to these planets—this combination rewards steady action cleanly during its Dasha chapters.'
          : (isCancelled
              ? 'Even though this pattern shows up on paper, supportive planets neutralize its sharp edge—turning early independence or tension into lasting strength.'
              : 'Treat this simply as a mindfulness reminder: stay patient around these houses/planets and keep communication calm and clear.');
        return {
          kicker: `Plain-English Yoga Breakdown · ${pInfo.friendlyBadge}`,
          title: `${y.name} — ${pInfo.plainTitle}`,
          body: `
            <div class="personal-signifies-box">
              <div class="step-box-label">✨ In Simple Words (${esc(y.status)})</div>
              <div><strong>What "Yoga" means here:</strong> It is a planetary team-up in your chart. <strong>Why yours formed:</strong> ${esc(pInfo.simpleWhy)}</div>
              <div class="muted font-mono" style="font-size:0.75rem; margin-top:5px;">Chart Note: ${esc(y.rule)}</div>
            </div>

            <div class="step-box" style="margin-bottom:12px;">
              <div class="step-box-label">1. What This Actually Means for Your Real Life</div>
              <p style="margin:4px 0 6px; font-size:0.88rem; line-height:1.6;">${esc(pInfo.lifeImpact)}</p>
              <p class="muted" style="margin:0; font-size:0.83rem; line-height:1.54;"><strong>Classical Jyotish Note:</strong> ${esc(y.meaning)}</p>
            </div>

            <div class="step-box" style="margin-bottom:12px; border-left:3.5px solid ${isBenefic ? 'var(--benefic)' : (isCancelled ? 'var(--marigold)' : 'var(--caution)')};">
              <div class="step-box-label">2. Practical Takeaway &amp; How to Use It</div>
              <p style="margin:4px 0 0; font-size:0.86rem; line-height:1.58;">${esc(practicalTip)}</p>
            </div>

            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="btn-secondary" data-open-detail="yogas-all">View All ${yogas.length} Yogas Plainly →</button>
              <button type="button" class="btn-secondary" data-open-guide="yogas">Read Yogas Dictionary →</button>
              <button type="button" class="btn-primary" id="btn-drawer-done">← Return to Yogas Page</button>
            </div>
          `
        };
      }
    }

    // 4. SARVASHTAKAVARGA (SAV) 12-HOUSE DETAIL SIDEBAR
    if (key === 'sav') {
      const sav = k.sav;
      const sorted = [...sav.savByHouse].sort((a, b) => b.bindus - a.bindus);
      const rows = sorted.map((cell, rIdx) => {
        const domain = Engine.HOUSE_PLAIN_DOMAINS[cell.house] || k.houses[cell.house - 1].bhava.name;
        const badgeCls = cell.bindus >= 30 ? 'badge-benefic' : (cell.bindus >= 25 ? 'badge-gold' : 'badge-caution');
        return `
          <tr>
            <td class="font-mono">#${rIdx + 1}</td>
            <td><strong>${entityLink('house', cell.house, `House ${cell.house}`)}</strong> (${esc(cell.rashi.id)})</td>
            <td class="font-mono"><strong>${cell.bindus}</strong></td>
            <td><span class="badge ${badgeCls}">${esc(cell.strength)}</span></td>
            <td class="muted" style="font-size:0.79rem;">${esc(domain)}</td>
          </tr>
        `;
      }).join('');
      return {
        kicker: 'Sarvashtakavarga · 337-Point Strength Audit',
        title: 'Your 12 Houses Ranked by SAV Bindu Support',
        body: `
          <div class="personal-signifies-box">
            <div class="step-box-label">✨ Strongest Life Reservoirs</div>
            <div>Your highest natural reserves sit in <strong>House ${sorted[0].house} (${sorted[0].bindus} Bindus)</strong>, <strong>House ${sorted[1].house} (${sorted[1].bindus})</strong>, and <strong>House ${sorted[2].house} (${sorted[2].bindus})</strong>. Even tough transits pass more smoothly here—while lower-scoring houses simply reward steadier planning and patience.</div>
          </div>
          <div class="step-box" style="margin-bottom:12px;">
            <div class="step-box-label">Complete Ranking (Strongest to Mindful Planning)</div>
            <div class="data-table-wrap" style="margin-top:8px;">
              <table class="data-table">
                <thead><tr><th>Rank</th><th>House</th><th>Bindus</th><th>Tier</th><th>Life Area Governed</th></tr></thead>
                <tbody>${rows}</tbody>
              </table>
            </div>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="btn-secondary" data-open-guide="yogas">Read SAV &amp; Yogas Guide →</button>
            <button type="button" class="btn-primary" id="btn-drawer-done">← Return to Yogas Page</button>
          </div>
        `
      };
    }

    // 5. JAIMINI CHARA KARAKAS DETAIL SIDEBAR
    if (key === 'jaimini') {
      const j = k.jaimini;
      const ak = j.atmakaraka;
      const amk = j.karakas[1] || ak;
      const dk = j.karakas[j.karakas.length - 1] || ak;
      const cards = j.karakas.map((item) => `
        <div class="step-box" style="margin-bottom:8px;">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
            <strong>${esc(item.name)} — ${entityLink('planet', item.planetId, item.planetId)}</strong>
            <span class="badge badge-gold font-mono">${esc(item.dms)} · H${item.d1House}</span>
          </div>
          <div style="font-size:0.83rem; margin-top:4px; line-height:1.5;">${esc(item.role)} (in ${entityLink('rashi', item.rashi.index, item.rashi.id)})</div>
        </div>
      `).join('');
      return {
        kicker: 'Jaimini System · Degree-Based Soul Roles',
        title: 'Jaimini Chara Karakas & Karakamsa Deep Dive',
        body: `
          <div class="personal-signifies-box">
            <div class="step-box-label">✨ Your Big 3 Jaimini Roles</div>
            <div>
              <strong>Soul Compass (Atmakaraka):</strong> ${esc(ak.planetId)} at ${esc(ak.dms)} in H${ak.d1House} (forming Karakamsa in <strong>${esc(j.karakamsa.rashi.id)}</strong> in D9).<br/>
              <strong>Career Engine (Amatyakaraka):</strong> ${esc(amk.planetId)} (${esc(amk.role)}).<br/>
              <strong>Partner Archetype (Darakaraka):</strong> ${esc(dk.planetId)}—showing the qualities you naturally value and learn through in close relationships.
            </div>
          </div>
          ${cards}
          <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:10px;">
            <button type="button" class="btn-secondary" data-open-guide="yogas">Read Yogas &amp; Jaimini Guide →</button>
            <button type="button" class="btn-primary" id="btn-drawer-done">← Return to Yogas Page</button>
          </div>
        `
      };
    }

    // 5B. ISHTA DEVATA & PRAYER AFFINITY DETAIL SIDEBAR
    if (key === 'deity') {
      const d = k.deityAffinity || (typeof Engine.calculateDeityAffinity === 'function'
        ? Engine.calculateDeityAffinity(k.planets, k.vargas.D9, k.houses, k.jaimini, k.birthInput)
        : null);
      if (!d) return null;
      return {
        kicker: 'Personal Spiritual Affinity · Ishta Devata (Jaimini + Parashari)',
        title: `${d.deityName} (${d.devanagari})`,
        body: `
          <div class="personal-signifies-box">
            <div class="step-box-label">🙏 Why This Deity Matches Your Chart</div>
            <div>${esc(d.affinityReason)}</div>
          </div>

          ${d.unknownTimeNote ? `<div class="unknown-time-notice">${esc(d.unknownTimeNote)}</div>` : ''}

          <div class="step-box" style="margin-bottom:12px;">
            <div class="step-box-label">1. Step-by-Step Chart Derivation (Ishta Devata)</div>
            <p style="margin:4px 0 0; font-size:0.86rem; line-height:1.58;">${esc(d.chartTrace)}</p>
            <div class="muted" style="font-size:0.8rem; margin-top:6px;">
              <strong>Method:</strong> ${esc(d.determinationMethod)} · <strong>Karakamsa (D9):</strong> ${esc(d.karakamsaSign.english)} · <strong>12th from Karakamsa:</strong> ${esc(d.ishtaSign.english)}
            </div>
          </div>

          <div class="step-box" style="margin-bottom:12px;">
            <div class="step-box-label">2. Mantra, Best Day &amp; Everyday Practice</div>
            <div class="deity-mantra-box" style="margin-bottom:8px;">
              <div class="font-devanagari" style="font-size:1.05rem; font-weight:700; color:var(--marigold-bright);">${esc(d.mantraDevanagari)}</div>
              <div style="font-size:0.82rem; margin-top:2px;">${esc(d.mantraTranslit)}</div>
            </div>
            <ul class="guide-list" style="margin:4px 0 0;">
              <li><strong>Core Virtues Awakened:</strong> ${esc(d.coreVirtues)}</li>
              <li><strong>Best Weekly Day:</strong> ${esc(d.bestDay)}</li>
              <li><strong>Practical Daily Devotion:</strong> ${esc(d.simplePractice)}</li>
            </ul>
          </div>

          ${d.dailySupport && d.dailySupport.dailyWhy ? `
            <div class="step-box" style="margin-bottom:14px;">
              <div class="step-box-label">3. Supporting Daily Mantra &amp; Emotional Guardian (5th House + Moon Nakshatra)</div>
              <p style="margin:4px 0 0; font-size:0.85rem; line-height:1.58;">${esc(d.dailySupport.dailyWhy)}</p>
            </div>
          ` : ''}

          <button type="button" class="btn-primary" id="btn-drawer-done">← Return to Reading</button>
        `
      };
    }

    // 6. DAILY / WEEKLY / MONTHLY / YEARLY HOROSCOPE DETAIL SIDEBAR
    if (key.startsWith('horoscope:')) {
      const tfKind = key.split(':')[1];
      const outlook = state.timeframeOutlook || Engine.buildTimeframeOutlook(k, state.panchang, new Date().getFullYear());
      if (tfKind === 'week') {
        const wk = outlook.week;
        return {
          kicker: `7-Day Outlook · ${wk.moodLabel}`,
          title: 'This Week’s Complete Transit & Energy Breakdown',
          body: `
            <div class="personal-signifies-box">
              <div class="step-box-label">✨ Weekly Momentum: ${wk.energyScore}% (${esc(wk.moodLabel)})</div>
              <div>${esc(wk.transitReason)}</div>
            </div>
            <div class="grid-2" style="margin-bottom:12px;">
              <div class="step-box"><div class="step-box-label">💼 Career</div><div>${esc(wk.careerText)}</div></div>
              <div class="step-box"><div class="step-box-label">💛 Love</div><div>${esc(wk.loveText)}</div></div>
              <div class="step-box"><div class="step-box-label">💰 Money</div><div>${esc(wk.financeText)}</div></div>
              <div class="step-box"><div class="step-box-label">🌿 Health</div><div>${esc(wk.healthText)}</div></div>
            </div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="btn-secondary" data-open-guide="panchang">Read Panchang &amp; Weekly Transits Guide →</button>
              <button type="button" class="btn-primary" id="btn-drawer-done">← Return to Outlook</button>
            </div>
          `
        };
      }
      if (tfKind === 'month') {
        const mo = outlook.month;
        return {
          kicker: `30-Day Outlook · ${mo.moodLabel}`,
          title: 'Next 30 Days Complete Breakdown',
          body: `
            <div class="personal-signifies-box">
              <div class="step-box-label">✨ Monthly Momentum: ${mo.energyScore}% (${esc(mo.moodLabel)})</div>
              <div>${esc(mo.transitReason)}</div>
            </div>
            <div class="grid-2" style="margin-bottom:12px;">
              <div class="step-box"><div class="step-box-label">💼 Career</div><div>${esc(mo.careerText)}</div></div>
              <div class="step-box"><div class="step-box-label">💛 Love</div><div>${esc(mo.loveText)}</div></div>
              <div class="step-box"><div class="step-box-label">💰 Money</div><div>${esc(mo.financeText)}</div></div>
              <div class="step-box"><div class="step-box-label">🌿 Health</div><div>${esc(mo.healthText)}</div></div>
            </div>
            <div class="step-box" style="margin-bottom:12px;">
              <div class="step-box-label">🌙 Upcoming Lunar &amp; Sign Shifts</div>
              <div style="font-size:0.84rem; line-height:1.55;">
                <strong>Purnima:</strong> ${esc(mo.nextPurnima)} · <strong>Amavasya:</strong> ${esc(mo.nextAmavasya)}<br/>
                ${mo.shifts.length ? esc(mo.shifts.join(' · ')) : 'Personal planets hold steady without sudden sign changes.'}
              </div>
            </div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="btn-secondary" data-open-guide="dasha">Read How Dashas Shape Months →</button>
              <button type="button" class="btn-primary" id="btn-drawer-done">← Return to Outlook</button>
            </div>
          `
        };
      }
      const yr = outlook.year;
      return {
        kicker: `Annual Solar Return · Varshaphal ${yr.targetYear}`,
        title: `${yr.targetYear} Complete Annual Forecast (Age ${yr.age})`,
        body: `
          <div class="personal-signifies-box">
            <div class="step-box-label">✨ Annual Momentum: ${yr.energyScore}% (${esc(yr.moodLabel)})</div>
            <div>Exact Solar Return occurs <strong>${esc(yr.returnDateLabel)}</strong> with <strong>${esc(yr.varshaLagna.id)} (${esc(yr.varshaLagna.english)})</strong> rising, <strong>Muntha in H${yr.munthaHouse} (${esc(yr.munthaRashi.id)})</strong>, and <strong>${esc(yr.varshesh)}</strong> as Lord of the Year.</div>
          </div>
          <div class="step-box" style="margin-bottom:12px;">
            <div class="step-box-label">🧭 Annual Headline &amp; Watchout</div>
            <p style="margin:4px 0 6px; font-size:0.86rem;"><strong>Core Focus:</strong> ${esc(yr.munthaMeaning)}</p>
            <p class="muted" style="margin:0; font-size:0.82rem;"><strong>Watchout:</strong> ${esc(yr.cautionNote)}</p>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="btn-secondary" data-open-guide="varshaphal">Read Full Varshaphal &amp; Muntha Guide →</button>
            <button type="button" class="btn-primary" id="btn-drawer-done">← Return to Outlook</button>
          </div>
        `
      };
    }

    if (key === 'horoscope') {
      const h = Engine.getDailyHoroscopeForRashi(state.selectedDailyRashi, state.panchang, k);
      const pan = state.panchang;
      return {
        kicker: `Daily Chandra Gochar · ${h.rashi.id} (${h.rashi.english})`,
        title: `${h.rashi.symbol} ${h.rashi.id} Daily Energy & Timing Breakdown`,
        body: `
          <div class="personal-signifies-box">
            <div class="step-box-label">✨ Today’s Overall Alignment: ${h.energyScore}% (${esc(h.moodLabel)})</div>
            <div>${esc(h.transitReason)}</div>
          </div>
          ${h.tarabala ? `
            <div class="step-box" style="margin-bottom:12px;">
              <div class="step-box-label">🌟 Personal Tarabala vs. Your Janma Nakshatra (${esc(h.tarabala.birthNak)})</div>
              <p style="margin:4px 0 0; font-size:0.85rem; line-height:1.55;">Count <strong>#${h.tarabala.count} (${esc(h.tarabala.name)})</strong> — ${esc(h.tarabala.quality)}. ${esc(h.tarabala.meaning)}</p>
            </div>
          ` : ''}
          <div class="step-box" style="margin-bottom:12px;">
            <div class="step-box-label">🕰️ How to Pace Today’s Hours</div>
            <ul class="guide-list" style="margin:4px 0 0;">
              <li><strong>Early Planning (Brahma Muhurta):</strong> ${esc(pan.brahmaWindow)}</li>
              <li><strong>Green-Light Peak (Abhijit Muhurat):</strong> <span style="color:var(--benefic); font-weight:700;">${esc(pan.abhijitWindow)}</span> — best for launches &amp; key conversations.</li>
              <li><strong>Pause &amp; Routine (Rahu Kaal):</strong> <span style="color:var(--caution); font-weight:700;">${esc(pan.rahuKaalWindow)}</span> — finish chores rather than forcing big new commitments.</li>
            </ul>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="btn-secondary" data-open-guide="panchang">Read Panchang &amp; Horoscope Guide →</button>
            <button type="button" class="btn-primary" id="btn-drawer-done">← Return to Horoscope</button>
          </div>
        `
      };
    }

    // 7. RATNA (GEMSTONES, COLORS & RUDRAKSHA) DETAIL SIDEBAR
    if (key === 'ratna') {
      return {
        kicker: `Vedic Ratna Guide · ${k.lagna.rashi.id} Lagna`,
        title: 'Your Lucky Gemstones, Colors, Metal & Rudraksha',
        body: `
          ${renderRatnaCardHtml(k, state)}
          <div class="step-box" style="margin-bottom:12px;">
            <div class="step-box-label">How Astrological Gems Are Selected</div>
            <p style="margin:4px 0 0; font-size:0.85rem; line-height:1.58;">
              Rather than guessing by zodiac sun sign alone, Jyotish picks stones for the planets governing your <strong>Ascendant (1st)</strong>, <strong>Fortune (9th)</strong>, and <strong>Career/Yogakaraka</strong>—and explicitly avoids stones for harsh 6th/8th/12th house rulers so energy stays balanced.
            </p>
          </div>
          <button type="button" class="btn-primary" id="btn-drawer-done">← Return to My Reading</button>
        `
      };
    }

    // 8. METHODOLOGY & TRANSPARENCY DETAIL DRAWER
    if (key === 'methodology') {
      const b = k.birthInput || {};
      return {
        kicker: 'Calculation Transparency & Ethics · Beta Release',
        title: 'Methodology, Ephemeris & Interpretation Transparency',
        body: `
          <div class="personal-signifies-box">
            <div class="step-box-label">🔭 Astronomical Precision (Objective Calculations)</div>
            <div>
              All planetary longitudes, ascendant cusps, Nakshatras, Dashas, and Varshaphal solar returns are calculated directly in your browser using a zero-backend <strong>Sidereal (Nirayana) ephemeris</strong>: direct UTC Julian Day conversion, ELP2000 28-term lunar theory, Keplerian orbital mechanics with Jupiter–Saturn Great Inequality corrections, and default <strong>Chitrapaksha (Lahiri) Ayanamsa</strong> (plus optional KP and B.V. Raman toggles in Pandit View).
            </div>
          </div>

          <div class="step-box" style="margin-bottom:12px;">
            <div class="step-box-label">🕒 Birth Time Sensitivity &amp; Unknown-Time Fallback</div>
            <ul class="guide-list" style="margin:6px 0 0;">
              <li><strong>Exact Clock Time Required:</strong> Your Rising Sign (<em>Lagna</em>), 12 house boundaries, and fine divisional charts (<strong>D9, D10, D4, D7, D12</strong>) shift roughly every 2 hours (or faster in higher Vegas).</li>
              <li><strong>When "I don't know my exact birth time" Is Checked:</strong> The engine uses <strong>12:00 PM noon</strong> as a stable reference and centers your reading on the <strong>Chandra (Moon) Kundali</strong>. Your Moon Sign, Janma Nakshatra, planetary pairings, Vimshottari/Yogini Dashas, Numerology, and Lo Shu Grid remain reliable; exact Ascendant and house-cusp claims are gently de-emphasized.</li>
              <li><strong>B.S. (Bikram Sambat) Dates:</strong> Converted via astronomical solar Sankrantis (~±1 day tolerance near month borders compared with regional printed Patros).</li>
            </ul>
          </div>

          <div class="step-box" style="margin-bottom:12px;">
            <div class="step-box-label">📜 Calculations vs. Traditional Interpretations</div>
            <p style="margin:4px 0 6px; font-size:0.85rem; line-height:1.58;">
              Astronomical coordinates (e.g., <strong>${esc(k.planets.Moon.rashi.id)} ${Eph.formatDMS(k.planets.Moon.degInSign, false)}</strong>, active Ayanamsa <strong>${esc((b.ayanamsaMode || 'lahiri').toUpperCase())}</strong>) are mathematical geometry. The meanings beside them draw from classical Vedic traditions—<em>Parashari Jyotish</em>, <em>Yogini Dasha</em>, <em>Tajika Varshaphal</em>, <em>Ashta Koota</em>, <em>Lal Kitab</em>, <em>Swapna Shastra</em>, and applied <em>Numerology / Lo Shu</em>—framed in calm, modern, non-fatalistic language for self-reflection.
            </p>
            <p class="muted" style="margin:0; font-size:0.82rem; line-height:1.52;">
              Jyotish Vidya Peeth never substitutes for licensed medical, financial, mental-health, or legal advice, and includes zero paid consultations, ads, or paywalls in this beta.
            </p>
          </div>

          <div class="step-box" style="margin-bottom:14px;">
            <div class="step-box-label">🔒 Privacy &amp; Beta Telemetry</div>
            <p style="margin:4px 0 0; font-size:0.84rem; line-height:1.55;">
              Your saved charts, pinned notes, and recent history stay locally in your own browser (<code>localStorage</code>) with no signup required. During controlled beta, chart submissions, dream lookups, and card clarity votes send lightweight anonymous telemetry to help refine explanations and fix confusing spots.
            </p>
          </div>

          <button type="button" class="btn-primary" id="btn-drawer-done">← Return to My Reading</button>
        `
      };
    }

    // 9. PRIVACY POLICY DETAIL DRAWER
    if (key === 'privacy') {
      return {
        kicker: 'Privacy & Data Stewardship · Zero Account Required',
        title: 'Privacy Policy — Jyotish Vidya Peeth',
        body: `
          <div class="personal-signifies-box">
            <div class="step-box-label">🔒 Core Privacy Commitment</div>
            <div>
              Jyotish Vidya Peeth does <strong>not</strong> require user registration, passwords, or payment details. All birth chart calculations run locally inside your web browser—saved profiles and personal study notes stay inside your device's <code>localStorage</code>.
            </div>
          </div>

          <div class="step-box" style="margin-bottom:12px;">
            <div class="step-box-label">1. What Stays Strictly Local on Your Device</div>
            <ul class="guide-list" style="margin:4px 0 0;">
              <li>Saved charts (up to 5 bookmarked profiles) and recent chart quick-chips.</li>
              <li>Your Personal Study Notebook pins &amp; notes, UI theme preference, and Simple / Pandit mode selection.</li>
              <li>Optional FreeAstrologyAPI cross-check key (only stored locally if you choose to enter one).</li>
            </ul>
          </div>

          <div class="step-box" style="margin-bottom:12px;">
            <div class="step-box-label">2. Sharing Links &amp; Optional Beta Telemetry</div>
            <ul class="guide-list" style="margin:4px 0 0;">
              <li><strong>Share URLs:</strong> If you click Share Link, birth parameters are encoded in the link itself only for whomever you choose to send it to.</li>
              <li><strong>Beta Clarity Feedback &amp; Submissions:</strong> When submitting a chart calculation or feedback note, lightweight telemetry is posted to help improve calculation clarity and beta accuracy. We do not run third-party advertising trackers or sell personal information.</li>
            </ul>
          </div>

          <button type="button" class="btn-primary" id="btn-drawer-done">← Return to Page</button>
        `
      };
    }

    return null;
  }

  function openDetailDrawer(detailKey, state, skipPush) {
    const content = buildCustomDetailContent(detailKey, state);
    if (!content) return;
    document.getElementById('drawer-kicker').textContent = content.kicker;
    document.getElementById('drawer-title').textContent = content.title;
    document.getElementById('drawer-body').innerHTML = content.body;
    if (!skipPush) drawerHistory.push({ kind: 'detail', detailKey });
    syncDrawerBackBtn();
    document.getElementById('drawer-backdrop').classList.add('open');
    const drawer = document.getElementById('ref-drawer');
    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    syncBodyDrawerLock();
  }

  function openGuideDrawer(topicId, state, skipPush) {
    const Learn = global.JyotishLearnGuides;
    if (!Learn) return;
    const content = Learn.getGuideContent(topicId, state);
    document.getElementById('drawer-kicker').textContent = content.kicker;
    document.getElementById('drawer-title').textContent = content.title;
    document.getElementById('drawer-body').innerHTML = Learn.renderGuideHtml(topicId, state, true) +
      `<div style="margin-top:16px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <button type="button" class="btn-secondary" data-jump-learn="${esc(topicId)}">Open Full Learn &amp; Guides Page ↗</button>
        <button type="button" class="btn-primary" id="btn-drawer-done">← Return to My Reading</button>
      </div>`;
    if (!skipPush) drawerHistory.push({ kind: 'guide', topicId });
    syncDrawerBackBtn();
    document.getElementById('drawer-backdrop').classList.add('open');
    const drawer = document.getElementById('ref-drawer');
    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    syncBodyDrawerLock();
  }

  function drawerBack(state) {
    if (drawerHistory.length <= 1) return;
    drawerHistory.pop();
    const prev = drawerHistory[drawerHistory.length - 1];
    if (prev.kind === 'guide') openGuideDrawer(prev.topicId, state, true);
    else if (prev.kind === 'detail') openDetailDrawer(prev.detailKey, state, true);
    else openReferenceDrawer(prev.type, prev.id, state.kundali, true);
  }

  function closeReferenceDrawer() {
    drawerHistory.length = 0;
    syncDrawerBackBtn();
    document.getElementById('drawer-backdrop').classList.remove('open');
    const drawer = document.getElementById('ref-drawer');
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    syncBodyDrawerLock();
  }

  /**
   * Floating House & Planet Hover Tooltips
   */
  const VARGA_HOVER_LENS = {
    D1: { badge: 'D1 Birth Chart · Root Blueprint', houseFocus: 'Core physical life area & everyday reality' },
    Chandra: { badge: 'Chandra · Emotional Mind Lens', houseFocus: 'How your inner mind & feelings experience this area' },
    D9: { badge: 'D9 Navamsa · Marriage & Maturity', houseFocus: 'Long-term partnership dynamics, dharma & how D1 matures' },
    D10: { badge: 'D10 Dasamsa · Career & Status', houseFocus: 'Public standing, workplace skill & authority' },
    D2: { badge: 'D2 Hora · Wealth & Earning Lens', houseFocus: 'Money style—Sun Hora (Leo: self-earned drive) vs. Moon Hora (Cancer: steady retention)' },
    D4: { badge: 'D4 Chaturthamsa · Home & Assets', houseFocus: 'Living space, property stability & emotional contentment' },
    D7: { badge: 'D7 Saptamsa · Creativity & Legacy', houseFocus: 'Creative output, mentorship, joy & children' },
    D12: { badge: 'D12 Dwadasamsa · Parents & Lineage', houseFocus: 'Family roots, parents & ancestral strengths' }
  };

  function showHouseTooltip(hNum, ev, vargaKey, kundali) {
    const tip = document.getElementById('chart-tooltip');
    const vk = vargaKey || 'D1';
    const v = (kundali.vargas && kundali.vargas[vk]) || kundali.vargas.D1;
    const lens = VARGA_HOVER_LENS[vk] || VARGA_HOVER_LENS.D1;
    const signIdx = (v.ascSign + hNum - 1) % 12;
    const rashi = Lore.RASHIS[signIdx];
    const bhava = Lore.BHAVAS[hNum - 1];
    const resIds = Lore.PLANET_ORDER.filter((pid) => v.planets[pid].house === hNum);
    const hObj = kundali.houses[hNum - 1];
    const houseAbout = Engine.HOUSE_PLAIN_DOMAINS[hNum] || bhava.significations;
    const lordPlacedInVarga = v.planets[rashi.ruler] ? v.planets[rashi.ruler].house : hObj.lordPlacedHouse;
    const lordDomain = (Engine.HOUSE_PLAIN_DOMAINS[lordPlacedInVarga] || '').split(',')[0].trim();
    const horaNote = vk === 'D2'
      ? (signIdx === 4
          ? 'Sun Hora (Leo) here favors direct personal initiative, bold ownership, and active earning.'
          : (signIdx === 3
              ? 'Moon Hora (Cancer) here favors steady saving, client trust, family support, and calm retention.'
              : `${rashi.english} background frame in the ${vk} chart.`))
      : '';

    let residentsHtml = '';
    if (resIds.length) {
      residentsHtml = resIds.map((pid) => {
        const p = kundali.planets[pid];
        const ded = kundali.deductions && kundali.deductions[pid];
        const sig = PLANET_PLAIN_SIGNIF[pid] || '';
        const meaning = (vk === 'D1' && ded && ded.matrixEntry)
          ? ded.matrixEntry.simpleSummary
          : (vk === 'D2'
              ? `${sig} channels wealth via ${signIdx === 4 ? 'proactive self-effort (Sun Hora)' : 'relationship trust & steady saving (Moon Hora)'} (Natal H${p.d1House}).`
              : `${sig} actively shapes ${bhava.name.split(' ')[0].toLowerCase()} through ${rashi.english} style in ${vk} (shifted from Natal H${p.d1House}).`);
        return `
          <div style="margin-top:5px; padding-top:4px; border-top:1px dashed var(--border-subtle);">
            <div><strong style="color:${p.info.color};">${p.info.symbol} ${esc(pid)}</strong> <span class="muted">· Placed in ${esc(vk)} H${hNum} (${esc(p.dignity.split('(')[0].trim())})</span></div>
            <div style="font-size:0.75rem; color:var(--text-primary);">${esc(meaning)}</div>
          </div>
        `;
      }).join('');
    } else {
      const incoming = vk === 'D1' && hObj.incomingAspects.length
        ? ` Also receives aspects from ${hObj.incomingAspects.map((a) => a.fromPlanet).join(', ')}.`
        : '';
      residentsHtml = `
        <div style="margin-top:6px; padding:6px 8px; border-radius:8px; background:var(--bg-surface-elevated); border-left:2px solid var(--marigold);">
          <div style="font-weight:700; color:var(--marigold-bright); font-size:0.75rem;">House occupants: None (Empty house in ${esc(vk)})</div>
          <div style="font-size:0.74rem; color:var(--text-secondary);">Empty houses are judged by ruler <strong>${esc(rashi.ruler)}</strong> (placed in ${esc(vk)} House ${lordPlacedInVarga}: ${esc(lordDomain)}), natural Karaka (${esc(bhava.karaka)}), and Dashas.${esc(incoming)}</div>
        </div>
      `;
    }

    tip.innerHTML = `
      <div style="font-size:0.68rem; font-weight:700; letter-spacing:0.05em; text-transform:uppercase; color:var(--saffron); margin-bottom:2px;">${esc(lens.badge)}</div>
      <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
        <strong style="color:var(--marigold-bright);">House ${hNum} · ${esc(bhava.name)}</strong>
        <span class="badge badge-saffron">${esc(rashi.english)} (${esc(rashi.id)})</span>
      </div>
      <div style="margin-top:3px; font-size:0.76rem;"><strong>${esc(vk)} Lens:</strong> ${esc(horaNote || `${lens.houseFocus} — ${houseAbout.toLowerCase()}.`)}</div>
      <div class="muted" style="margin-top:3px; font-size:0.74rem; line-height:1.4;">
        <strong>Sign:</strong> ${esc(rashi.english)} (${esc(rashi.id)}) | <strong>Ruler:</strong> ${esc(rashi.ruler)} | <strong>${esc(rashi.ruler)} sits in:</strong> ${esc(vk)} H${lordPlacedInVarga} (${esc(lordDomain)})
      </div>
      ${residentsHtml}
      <div class="muted" style="font-size:0.7rem; margin-top:6px;">${vk === 'D1' ? 'Click house for full 7-part reading & "Why this interpretation?"' : `Click anywhere on ${esc(vk)} to open full ${esc(vk)} questions & breakdown`}</div>
    `;
    tip.style.display = 'block';
    moveHouseTooltip(ev);
  }

  function showPlanetTooltip(pid, hNum, ev, vargaKey, kundali) {
    const tip = document.getElementById('chart-tooltip');
    const p = kundali.planets[pid];
    if (!p) return;
    const vk = vargaKey || 'D1';
    const lens = VARGA_HOVER_LENS[vk] || VARGA_HOVER_LENS.D1;
    const ded = kundali.deductions && kundali.deductions[pid];
    const bhava = Lore.BHAVAS[hNum - 1];
    const v = (kundali.vargas && kundali.vargas[vk]) || kundali.vargas.D1;
    const signIdx = (v.planets[pid] && v.planets[pid].signIdx != null) ? v.planets[pid].signIdx : p.rashiIndex;
    const vRashi = Lore.RASHIS[signIdx];
    const ruledHouses = (p.funcNature && p.funcNature.ruledHouses) || [];
    const dispHouse = v.planets[vRashi.ruler] ? v.planets[vRashi.ruler].house : p.d1House;
    const lordLabel = (pid === 'Rahu' || pid === 'Ketu')
      ? `Shadow node (channels ${vk} H${hNum} & sign ruler ${vRashi.ruler} in ${vk} H${dispHouse})`
      : `Rules Natal ${ruledHouses.map((rh) => `H${rh}`).join(' & ')} (${p.funcNature.label.split('(')[0].trim()})`;
    const sig = PLANET_PLAIN_SIGNIF[pid] || p.info.karakatvas;
    const meaning = (vk === 'D1' && ded && ded.matrixEntry)
      ? ded.matrixEntry.simpleSummary
      : (vk === 'D2'
          ? `${p.id} channels ${sig.toLowerCase()} into ${signIdx === 4 ? 'Sun Hora (active enterprise & personal leadership)' : 'Moon Hora (relationship trust, compounding & saving)'}.`
          : `${p.id} brings ${sig.toLowerCase()} into ${vk} House ${hNum} (${bhava.name.split(' ')[0]}) in ${vRashi.english} style—building upon Natal House ${p.d1House}.`);
    const flags = [];
    if (p.retrograde && pid !== 'Rahu' && pid !== 'Ketu') flags.push('Retrograde (tradition-dependent)');
    if (p.combust) flags.push('Combust (Asta)');
    if (vk === 'D9' && p.isVargottama) flags.push('Vargottama (extra steady)');

    tip.innerHTML = `
      <div style="font-size:0.68rem; font-weight:700; letter-spacing:0.05em; text-transform:uppercase; color:var(--saffron); margin-bottom:2px;">${esc(lens.badge)}</div>
      <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
        <strong style="color:${p.info.color};">${p.info.symbol} ${esc(p.id)} (${esc(p.info.sanskrit)}) · ${esc(vk)} H${hNum}${vk !== 'D1' ? ` (D1 H${p.d1House})` : ''}</strong>
        <span class="badge badge-gold">${esc(p.dignity.split('(')[0].trim())}</span>
      </div>
      <div class="muted" style="margin-top:3px; font-size:0.74rem; line-height:1.4;">
        <strong>${esc(vk)} Sign:</strong> ${esc(vRashi.english)} (${esc(vRashi.id)}) | <strong>Ruler:</strong> ${esc(vRashi.ruler)} | <strong>${esc(lordLabel)}</strong>
      </div>
      <div style="margin-top:4px; font-size:0.76rem;"><strong>What ${esc(p.id)} represents:</strong> ${esc(sig)}${flags.length ? ` · <em>${esc(flags.join(', '))}</em>` : ''}</div>
      <div style="margin-top:4px; font-size:0.76rem;"><strong>${esc(vk)} meaning:</strong> ${esc(meaning)}</div>
      <div class="muted" style="font-size:0.7rem; margin-top:6px;">Click ${esc(p.id)} for full 9-part planetary reading &amp; "Why this interpretation?"</div>
    `;
    tip.style.display = 'block';
    moveHouseTooltip(ev);
  }

  function moveHouseTooltip(ev) {
    const tip = document.getElementById('chart-tooltip');
    const w = tip.offsetWidth || 330;
    const h = tip.offsetHeight || 190;
    const left = Math.max(10, Math.min(window.innerWidth - w - 12, ev.clientX + 14));
    const top = Math.max(10, Math.min(window.innerHeight - h - 12, ev.clientY + 14));
    tip.style.left = `${left}px`;
    tip.style.top = `${top}px`;
  }

  function hideHouseTooltip() {
    document.getElementById('chart-tooltip').style.display = 'none';
  }

  /**
   * 3B. PANDIT TWO-PERSON 36-POINT KUNDALI MILAN (ASHTA KOOTA)
   */
  function renderMilanPanel(state) {
    const p1 = state.milanPerson1;
    const p2 = state.milanPerson2;
    const res = state.milanResult;
    const pad = (n) => String(n).padStart(2, '0');
    const cityOptions = (selectedId) => Eph.CITY_PRESETS.map((c) =>
      `<option value="${c.id}" ${c.id === selectedId ? 'selected' : ''}>${esc(c.name)} (${esc(c.tzLabel)})</option>`
    ).join('') + `<option value="custom" ${selectedId === 'custom' ? 'selected' : ''}>Custom Coordinates</option>`;

    const showResult = Boolean(res && state.milanSubmitted);
    const resultHtml = showResult ? `
      <div class="card-elevated">
        <div class="card-title">
          <span>💞 Ashta Koota Gun Milan Result — ${esc(res.k1.birthInput.name)} &amp; ${esc(res.k2.birthInput.name)}</span>
          <span class="badge ${res.tone === 'cancelled' ? 'badge-benefic' : (res.tone === 'active' ? 'badge-malefic' : 'badge-caution')}" style="font-size:0.84rem;">
            ${res.totalPoints} / 36 Points · ${esc(res.verdict)}
          </span>
        </div>

        <div class="energy-meter-wrap">
          <div style="display:flex; justify-content:space-between; font-size:0.84rem;">
            <strong>Compatibility Score (Gun Milan)</strong>
            <span class="font-mono">${res.totalPoints} / 36 (${Math.round((res.totalPoints / 36) * 100)}%)</span>
          </div>
          <div class="energy-meter-track">
            <div class="energy-meter-fill" style="width:${Math.round((res.totalPoints / 36) * 100)}%;"></div>
          </div>
        </div>

        <div class="grid-2" style="margin-bottom:14px;">
          <div class="step-box">
            <div class="step-box-label">Partner A (${esc(res.k1.birthInput.name)})</div>
            <div><strong>B.S.:</strong> ${esc(res.k1.bsDate.formatted)} · <strong>Namakshar:</strong> ${esc(res.k1.avakahada.namakshar.label)}</div>
            <div><strong>Moon:</strong> ${esc(res.k1.planets.Moon.rashi.id)} · ${esc(res.k1.planets.Moon.nakshatra.id)} P${res.k1.planets.Moon.pada} · <strong>Manglik:</strong> ${esc(res.manglik1.label)} (Mars H${res.manglik1.houseFromLagna})</div>
          </div>
          <div class="step-box">
            <div class="step-box-label">Partner B (${esc(res.k2.birthInput.name)})</div>
            <div><strong>B.S.:</strong> ${esc(res.k2.bsDate.formatted)} · <strong>Namakshar:</strong> ${esc(res.k2.avakahada.namakshar.label)}</div>
            <div><strong>Moon:</strong> ${esc(res.k2.planets.Moon.rashi.id)} · ${esc(res.k2.planets.Moon.nakshatra.id)} P${res.k2.planets.Moon.pada} · <strong>Manglik:</strong> ${esc(res.manglik2.label)} (Mars H${res.manglik2.houseFromLagna})</div>
          </div>
        </div>

        <div class="cancellation-box partial" style="margin-bottom:14px;">
          <strong>Kuja / Manglik Dosha Audit:</strong> ${esc(res.manglikBalance)}
        </div>

        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>Koota (Factor)</th><th>Score</th><th>Max</th><th>Pandit Evaluation &amp; Exceptions</th></tr>
            </thead>
            <tbody>
              ${res.kootas.map((k) => `
                <tr>
                  <td><strong>${esc(k.name)}</strong></td>
                  <td class="font-mono"><strong>${k.score}</strong></td>
                  <td class="font-mono muted">${k.max}</td>
                  <td>${esc(k.detail)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    ` : `
      <div class="empty-preview-card">
        <div class="badge badge-gold" style="margin-bottom:8px;">36-Point Ashta Koota &amp; Manglik Check</div>
        <h3 class="font-vedic" style="margin:4px 0 8px; font-size:1.08rem;">Live Compatibility Report Preview</h3>
        <p class="muted" style="margin:0 0 10px;">Fill in Partner A &amp; Partner B birth details on the left—or click below for an instant sample compatibility walkthrough:</p>
        <ul class="empty-preview-list">
          <li><strong>Ashta Koota (8 Factors):</strong> Varna, Vashya, Tara, Yoni, Graha Maitri, Gana, Bhakoot, and Nadi points out of 36.</li>
          <li><strong>Manglik / Kuja Balance:</strong> Automatic mitigation and maturity audit across both charts.</li>
          <li><strong>B.S. &amp; A.D. Calendar Support:</strong> Toggle either partner seamlessly between Bikram Sambat and English dates.</li>
        </ul>
        <button type="button" class="btn-primary" id="btn-preview-sample-milan">👁️ Preview Sample Match</button>
      </div>
    `;

    document.getElementById('milan-container').innerHTML = `
      ${renderAboutSectionStrip('milan')}
      <div class="card" style="margin-bottom:16px;">
        <div class="card-title">
          <span>💞 Two-Person 36-Point Kundali Milan (Compatibility Match)</span>
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
            ${readDetailBtn('milan', '📖 How Gun Milan Works →')}
            <button type="button" class="btn-secondary" id="btn-milan-sync-p1">Copy Active Profile into Partner A</button>
          </div>
        </div>
        <p class="muted" style="margin:4px 0 0; line-height:1.52;"><strong>What this page checks:</strong> Traditional 8-part harmony scoring (communication, values, temperament &amp; affection out of 36 points, where 18+ is considered solid) plus whether high-drive Mars (<em>Manglik</em>) traits balance cleanly between both partners.</p>
      </div>

      <div class="split-layout">
        <div class="card split-left">
          <form id="milan-form">
            <div style="display:grid; gap:14px;">
              ${['p1', 'p2'].map((pk) => {
                const person = pk === 'p1' ? p1 : p2;
                const cal = (state.milanCal && state.milanCal[pk]) || 'ad';
                const bs = Eph.adToBs(person.year, person.month, person.day);
                const dispY = cal === 'bs' ? bs.year : person.year;
                const dispM = cal === 'bs' ? bs.month : person.month;
                const dispD = cal === 'bs' ? bs.day : person.day;
                const minY = cal === 'bs' ? 1980 : 1923;
                const maxY = cal === 'bs' ? 2092 : 2035;
                let yOpts = '';
                for (let y = maxY; y >= minY; y--) yOpts += `<option value="${y}" ${y === dispY ? 'selected' : ''}>${y}</option>`;
                const adMonths = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
                const mOpts = cal === 'bs'
                  ? Eph.BS_MONTHS.map((bm, i) => `<option value="${i + 1}" ${(i + 1) === dispM ? 'selected' : ''}>${bm.name} (${bm.devanagari})</option>`).join('')
                  : adMonths.map((nm, i) => `<option value="${i + 1}" ${(i + 1) === dispM ? 'selected' : ''}>${nm} (${i + 1})</option>`).join('');
                const maxD = cal === 'bs' ? Eph.getBsMonthDays(dispY, dispM) : new Date(dispY, dispM, 0).getDate();
                let dOpts = '';
                for (let d = 1; d <= maxD; d++) dOpts += `<option value="${d}" ${d === dispD ? 'selected' : ''}>${d}</option>`;
                const hr24 = person.hour;
                const ampm = hr24 >= 12 ? 'PM' : 'AM';
                const hr12 = (hr24 % 12) === 0 ? 12 : (hr24 % 12);
                let hOpts = '';
                for (let h = 1; h <= 12; h++) hOpts += `<option value="${h}" ${h === hr12 ? 'selected' : ''}>${pad(h)}</option>`;
                let minOpts = '';
                for (let m = 0; m < 60; m++) minOpts += `<option value="${m}" ${m === person.minute ? 'selected' : ''}>${pad(m)}</option>`;

                return `
                  <div class="step-box">
                    <div class="step-box-label">${pk === 'p1' ? 'Partner A (Var / Partner 1)' : 'Partner B (Vadhu / Partner 2)'}</div>
                    <div style="display:grid; gap:10px; margin-top:6px;">
                      <div class="field"><label>Name</label><input id="milan-${pk}-name" type="text" value="${esc(person.name)}" required /></div>
                      <div class="field">
                        <div style="display:flex; justify-content:space-between; align-items:center;">
                          <label>Birth Date</label>
                          <div class="cal-toggle">
                            <button type="button" class="cal-btn ${cal === 'ad' ? 'active' : ''}" data-milan-cal="${pk}:ad">A.D.</button>
                            <button type="button" class="cal-btn ${cal === 'bs' ? 'active' : ''}" data-milan-cal="${pk}:bs">B.S.</button>
                          </div>
                        </div>
                        <div class="triple-select">
                          <select id="milan-${pk}-year">${yOpts}</select>
                          <select id="milan-${pk}-month">${mOpts}</select>
                          <select id="milan-${pk}-day">${dOpts}</select>
                        </div>
                      </div>
                      <div class="field">
                        <label>Birth Time</label>
                        <div class="triple-select">
                          <select id="milan-${pk}-hour">${hOpts}</select>
                          <select id="milan-${pk}-min">${minOpts}</select>
                          <select id="milan-${pk}-ampm"><option value="AM" ${ampm === 'AM' ? 'selected' : ''}>AM</option><option value="PM" ${ampm === 'PM' ? 'selected' : ''}>PM</option></select>
                        </div>
                      </div>
                      <div class="field"><label>City</label><select id="milan-${pk}-city">${cityOptions(person.cityId || 'kathmandu')}</select></div>
                      <details class="advanced-coords" style="margin-top:0; padding:6px 10px;">
                        <summary>⚙️ Coordinates (${person.lat}, ${person.lon})</summary>
                        <div class="grid-3" style="margin-top:8px;">
                          <div class="field"><label>Lat</label><input id="milan-${pk}-lat" type="number" step="0.0001" value="${person.lat}" required /></div>
                          <div class="field"><label>Lon</label><input id="milan-${pk}-lon" type="number" step="0.0001" value="${person.lon}" required /></div>
                          <div class="field"><label>UTC Offset</label><input id="milan-${pk}-tz" type="text" value="${person.tz >= 0 ? '+' : '-'}${pad(Math.floor(Math.abs(person.tz)))}:${pad(Math.round((Math.abs(person.tz) % 1) * 60))}" required /></div>
                        </div>
                      </details>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>

            <div style="margin-top:14px;">
              <button type="submit" class="btn-primary" style="width:100%;">💞 Compute 36-Point Kundali Milan</button>
            </div>
          </form>
        </div>

        <div class="split-right">${resultHtml}</div>
      </div>
    `;
  }

  /**
   * A4 PRINT PATRIKA SHEET RENDERER
   */
  function renderPrintPatrika(state) {
    const { kundali } = state;
    const sheet = document.getElementById('print-patrika-sheet');
    if (!sheet || !kundali) return;

    const b = kundali.birthInput;
    const pad = (n) => String(n).padStart(2, '0');
    const av = kundali.avakahada;
    const bp = kundali.birthPanchang;
    const rows = Lore.PLANET_ORDER.map((pid) => {
      const ep = kundali.planets[pid];
      const nam = Lore.getNamakshar(ep.nakshatraIndex, ep.pada);
      return `
        <tr>
          <td><strong>${esc(pid)}</strong> (${esc(ep.info.sanskrit)})</td>
          <td>${ep.siderealLon.toFixed(2)}°</td>
          <td>${esc(ep.rashi.id)}</td>
          <td>${esc(ep.dms)}</td>
          <td>H${ep.d1House}</td>
          <td>${esc(ep.nakshatra.id)} (${ep.pada})</td>
          <td>${esc(nam.label)}</td>
          <td>${esc(ep.dignity)}</td>
        </tr>
      `;
    }).join('');

    const dashaRows = kundali.dashaRoot.periods.map((d) => `
      <tr>
        <td><strong>${esc(d.planet)}</strong></td>
        <td>${esc(d.startLabel)}</td>
        <td>${esc(d.endLabel)}</td>
        <td>${d.balanceYears.toFixed(1)} yrs</td>
      </tr>
    `).join('');

    const nowJD = Eph.toJulianDayUTC(
      new Date().getUTCFullYear(), new Date().getUTCMonth() + 1, new Date().getUTCDate(),
      new Date().getUTCHours(), new Date().getUTCMinutes(), new Date().getUTCSeconds(), 0
    );
    const activeChain = Engine.findActiveDashaChain(kundali.dashaRoot, nowJD);
    const tks = computeTopTakeaways(kundali, activeChain);

    sheet.innerHTML = `
      <div class="patrika-frame">
        <div class="patrika-header">
          <div class="font-devanagari" style="font-size:13pt; color:#C2410C;">ॐ श्री गणेशाय नमः · श्रीमद्‌जन्मपत्रिका</div>
          <h2 class="font-vedic" style="margin:2px 0; font-size:15pt;">JANMA PATRIKA SUMMARY — ${esc(b.name.toUpperCase())}</h2>
          <div style="font-size:8.5pt;">Jyotish Vidya Peeth · Chitrapaksha (${esc(kundali.positions.ayanamsaMode.toUpperCase())}) Ayanamsa: ${esc(kundali.positions.ayanamsaDMS)} · Active Chapter: ${esc(activeChain[0].planet)}–${esc((activeChain[1] || activeChain[0]).planet)}</div>
        </div>

        <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:8px; margin-bottom:10px; font-size:8.5pt;">
          ${tks.map((tk) => `
            <div style="border:1px solid #E7E5E4; border-left:3px solid ${tk.color}; padding:6px 8px; border-radius:4px;">
              <div style="font-weight:700; color:#57534E;">${esc(tk.kicker)}</div>
              <div style="font-weight:700;">${esc(tk.main)}</div>
            </div>
          `).join('')}
        </div>

        <div class="patrika-meta-grid">
          <div>
            <strong>A.D. Date &amp; Time:</strong> ${b.year}-${pad(b.month)}-${pad(b.day)} · ${b.unknownTime ? 'Noon (Moon Mode)' : `${pad(b.hour)}:${pad(b.minute)}`}<br/>
            <strong>B.S. Date:</strong> ${esc(kundali.bsDate.formatted)}<br/>
            <strong>Coordinates:</strong> ${b.lat.toFixed(4)}°N, ${b.lon.toFixed(4)}°E (UTC ${b.tz >= 0 ? '+' : ''}${b.tz})<br/>
            <strong>Janma Panchang:</strong> ${esc(bp.vara.name)} · ${esc(bp.tithi.paksha)} ${esc(bp.tithi.name)} · ${esc(bp.yoga)} Yoga
          </div>
          <div>
            <strong>Lagna (Ascendant):</strong> ${esc(kundali.lagna.rashi.id)} (${esc(kundali.lagna.rashi.english)}) ${esc(kundali.lagna.dms)}<br/>
            <strong>Moon Sign &amp; Nakshatra:</strong> ${esc(kundali.planets.Moon.rashi.id)} (${esc(kundali.planets.Moon.rashi.english)}) · ${esc(kundali.planets.Moon.nakshatra.id)} (P${kundali.planets.Moon.pada})<br/>
            <strong>Namakshar:</strong> ${esc(av.namakshar.label)} · <strong>Paya:</strong> ${esc(av.paya)}<br/>
            <strong>Avakahada:</strong> Varna ${esc(av.varna)} · Gana ${esc(av.gana)} · Nadi ${esc(av.nadi)} · Yoni ${esc(av.yoni)}
          </div>
        </div>

        <div class="patrika-charts-row">
          <div>
            <div style="text-align:center; font-weight:700; font-size:9pt; margin-bottom:4px;">D1 — Lagna Kundali (${esc(kundali.lagna.rashi.id)})</div>
            <div id="patrika-d1-svg"></div>
          </div>
          <div>
            <div style="text-align:center; font-weight:700; font-size:9pt; margin-bottom:4px;">D9 — Navamsa Kundali (${esc(Lore.RASHIS[kundali.vargas.D9.ascSign].id)})</div>
            <div id="patrika-d9-svg"></div>
          </div>
        </div>

        <div style="font-weight:700; font-size:9.5pt; margin-bottom:4px;">Graha Sphuta (Planetary Summary)</div>
        <table class="patrika-table">
          <thead>
            <tr><th>Graha</th><th>Lon</th><th>Rashi</th><th>Degree</th><th>House</th><th>Nakshatra</th><th>Namakshar</th><th>Dignity</th></tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>

        <div style="font-weight:700; font-size:9.5pt; margin-bottom:4px;">Vimshottari Mahadasha Cycle</div>
        <table class="patrika-table">
          <thead><tr><th>Mahadasha Lord</th><th>Start Date</th><th>End Date</th><th>Span</th></tr></thead>
          <tbody>${dashaRows}</tbody>
        </table>
      </div>
      ${global.JyotishLifeStory ? global.JyotishLifeStory.buildExtendedPrintStoryHtml(state) : ''}
    `;

    ChartSVG.renderNorthIndianChart(document.getElementById('patrika-d1-svg'), kundali, { vargaKey: 'D1' });
    ChartSVG.renderNorthIndianChart(document.getElementById('patrika-d9-svg'), kundali, { vargaKey: 'D9' });
  }

  /**
   * Canvas-rendered Shareable Vibe Card PNG Download
   */
  function downloadVibeCardPNG(kundali) {
    const nowJD = Eph.toJulianDayUTC(
      new Date().getUTCFullYear(), new Date().getUTCMonth() + 1, new Date().getUTCDate(),
      new Date().getUTCHours(), new Date().getUTCMinutes(), new Date().getUTCSeconds(), 0
    );
    const chain = Engine.findActiveDashaChain(kundali.dashaRoot, nowJD);
    const md = chain[0];
    const ad = chain[1] || md;
    const data = Engine.buildSimpleProfileContent(kundali, md, ad).vibe;

    const canvas = document.createElement('canvas');
    canvas.width = 960;
    canvas.height = 540;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 960, 540);
    grad.addColorStop(0, '#181310');
    grad.addColorStop(1, '#2D1A0E');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 960, 540);

    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 20, 920, 500);

    ctx.fillStyle = '#FF6B00';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('ॐ  JYOTISH VIDYA PEETH · COSMIC VIBE CARD', 52, 72);

    ctx.fillStyle = '#FAF7F2';
    ctx.font = 'bold 40px Georgia, serif';
    ctx.fillText(data.name, 52, 134);

    ctx.fillStyle = '#FBBF24';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(data.tagline, 52, 174);

    ctx.fillStyle = '#A8A29E';
    ctx.font = '18px sans-serif';
    ctx.fillText(data.quote.slice(0, 82), 52, 212);

    const cells = [
      ['LAGNA (RISING)', data.rising],
      ['RASHI (MOON)', data.moon],
      ['NAKSHATRA', data.star],
      ['NAMAKSHAR', data.namakshar],
      ['ELEMENT', data.element],
      ['ACTIVE CHAPTER', data.chapter]
    ];
    cells.forEach(([lbl, val], i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const x = 52 + col * 292;
      const y = 250 + row * 112;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.fillRect(x, y, 272, 92);
      ctx.strokeStyle = 'rgba(249, 115, 22, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x, y, 272, 92);
      ctx.fillStyle = '#F59E0B';
      ctx.font = 'bold 13px sans-serif';
      ctx.fillText(lbl, x + 16, y + 30);
      ctx.fillStyle = '#FAF7F2';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText(String(val).slice(0, 22), x + 16, y + 64);
    });

    const a = document.createElement('a');
    a.download = `${(data.name || 'kundali').toLowerCase().replace(/[^a-z0-9]+/g, '-')}-vibe-card.png`;
    a.href = canvas.toDataURL('image/png');
    a.click();
  }

  function renderNameBlockHtml(res, label) {
    if (!res) return `<div class="muted">Enter letters A–Z to compute Chaldean &amp; Pythagorean vibrations.</div>`;
    const matchBadgeClass = (m) => m === 'Harmonious' ? 'badge-benefic' : (m === 'Friction' ? 'badge-malefic' : 'badge-caution');
    return `
      <div class="step-box" style="margin-top:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:10px;">
          <strong style="font-size:0.98rem;">${esc(label)}: "${esc(res.rawName)}" (${res.letterCount} letters)</strong>
          <span class="badge ${matchBadgeClass(res.overallMatch)}">${esc(res.overallMatch)} vs. Birth Numbers</span>
        </div>
        <div class="grid-2">
          <div class="drishti-item" style="margin-top:0; border-left-color:var(--saffron);">
            <div class="step-box-label">Chaldean (1–8 Sound &amp; Compound System)</div>
            <div style="margin-bottom:4px;">Compound: <strong class="font-mono">${res.chaldean.compound}</strong> → Root: <strong class="font-mono" style="font-size:1.08rem;">${res.chaldean.root}</strong> (${entityLink('planet', res.chaldean.planet, res.chaldean.planet)})</div>
            <div class="muted" style="font-size:0.78rem; margin-bottom:6px;">${esc(res.chaldean.tone)} · vs Mulank: <strong>${esc(res.chVsMulank)}</strong> · vs Bhagyank: <strong>${esc(res.chVsBhagyank)}</strong></div>
            <div style="font-size:0.83rem; line-height:1.55;"><strong>Compound ${res.chaldean.compound} Meaning:</strong> ${esc(res.chaldean.insight)}</div>
            <div class="muted" style="font-size:0.8rem; margin-top:5px; line-height:1.5;"><strong>Career &amp; Wealth Pulse:</strong> ${esc(res.chaldean.careerFit)}</div>
          </div>
          <div class="drishti-item" style="margin-top:0; border-left-color:var(--marigold-bright);">
            <div class="step-box-label">Pythagorean (1–9 Cycle — 3 Lenses)</div>
            <div style="margin-bottom:6px;">Expression / Destiny: <strong class="font-mono" style="font-size:1.05rem;">${res.pythagorean.expression}</strong>${res.pythagorean.expressionMaster ? ` <span class="badge badge-gold">Master ${res.pythagorean.expressionMaster}</span>` : ''} · Soul Urge: <strong>${res.pythagorean.soulUrge}</strong> · Personality: <strong>${res.pythagorean.personality}</strong></div>
            <div style="font-size:0.82rem; line-height:1.52;"><strong>• Outer Expression (${res.pythagorean.expression}):</strong> ${esc(res.pythagorean.expressionInsight)}</div>
            <div class="muted" style="font-size:0.8rem; margin-top:4px; line-height:1.48;"><strong>• Inner Heart's Desire / Soul Urge (${res.pythagorean.soulUrge}):</strong> ${esc(res.pythagorean.soulInsight)}</div>
            <div class="muted" style="font-size:0.8rem; margin-top:4px; line-height:1.48;"><strong>• First Impression / Personality (${res.pythagorean.personality}):</strong> ${esc(res.pythagorean.personalityInsight)}</div>
          </div>
        </div>
        <p style="margin:10px 0 0; font-size:0.86rem; line-height:1.55;"><strong>How This Spelling Works With Your Birth Numbers:</strong> ${esc(res.matchNote)}</p>
      </div>
    `;
  }

  function getEffectiveNumerology(state) {
    return state.browsedNumerology || state.numerology;
  }

  function renderNameSuggestionsHtml(state) {
    const eff = getEffectiveNumerology(state);
    if (!eff) return '';
    const { birthNum, nameNum } = eff;
    const activeGoal = (nameNum && nameNum.goalKey) || state.nameNumGoal || 'all';
    const suggestions = (nameNum && nameNum.suggestions) || [];
    const primary = nameNum && nameNum.primary;
    const loadedVariant = (state.nameNumVariant || '').trim().toLowerCase();
    const matchBadgeClass = (m) => m === 'Harmonious' ? 'badge-benefic' : (m === 'Friction' ? 'badge-malefic' : 'badge-caution');

    const goalsList = [
      { id: 'all', label: '✨ All-Round Harmony' },
      { id: 'career', label: '💼 Career & Authority' },
      { id: 'wealth', label: '💰 Wealth & Business' },
      { id: 'relationships', label: '🤝 Relationships & Charm' }
    ];

    if (!primary) {
      return `<div class="step-box" style="margin-top:14px;"><div class="muted">Enter a valid name with A–Z letters above to generate tailored spelling options for career, wealth, and birth-number alignment.</div></div>`;
    }

    const compareRows = [
      `
        <tr style="background:var(--bg-surface-inset);">
          <td><strong>${esc(primary.rawName)}</strong> <span class="badge badge-neutral">Current</span></td>
          <td class="font-mono">${primary.chaldean.compound} → <strong>${primary.chaldean.root}</strong> (${esc(primary.chaldean.planet)})</td>
          <td class="font-mono">${primary.pythagorean.expression} / ${primary.pythagorean.soulUrge} / ${primary.pythagorean.personality}</td>
          <td><span class="badge ${matchBadgeClass(primary.overallMatch)}">${esc(primary.overallMatch)}</span></td>
          <td style="font-size:0.78rem;">Baseline spelling</td>
          <td>—</td>
        </tr>
      `,
      ...suggestions.map((s) => {
        const a = s.analysis;
        const isLoaded = loadedVariant && loadedVariant === s.suggestedName.toLowerCase();
        return `
          <tr>
            <td><strong>${esc(s.suggestedName)}</strong><div class="muted" style="font-size:0.72rem;">${esc(s.changeSummary)}</div></td>
            <td class="font-mono">${a.chaldean.compound} → <strong>${a.chaldean.root}</strong> (${esc(a.chaldean.planet)})<div class="muted" style="font-size:0.71rem;">${esc(a.chaldean.tone)}</div></td>
            <td class="font-mono">${a.pythagorean.expression} / ${a.pythagorean.soulUrge} / ${a.pythagorean.personality}</td>
            <td><span class="badge ${matchBadgeClass(a.overallMatch)}">${esc(a.overallMatch)}</span> <span class="font-mono muted" style="font-size:0.72rem;">(${s.fitScore}%)</span></td>
            <td style="font-size:0.78rem;">${s.goalsSupported.map((g) => `<span class="badge badge-gold" style="margin:1px 2px;">${esc(g)}</span>`).join('')}</td>
            <td>
              <button type="button" class="btn-secondary" style="padding:5px 10px; font-size:0.76rem; white-space:nowrap;" data-apply-name-variant="${esc(s.suggestedName)}">
                ${isLoaded ? '✓ Loaded Above' : '🧪 Compare'}
              </button>
            </td>
          </tr>
        `;
      })
    ].join('');

    return `
      <div class="step-box" style="margin-top:16px;">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; flex-wrap:wrap;">
          <div>
            <div class="step-box-label" style="margin-bottom:2px;">✨ Spelling Optimizer for Career, Wealth &amp; Birth Alignment</div>
            <p class="muted" style="margin:0; font-size:0.84rem; line-height:1.5;">
              Evaluated against your <strong>${birthNum.activeCal.toUpperCase()} Mulank ${birthNum.mulank} (${esc(birthNum.mulankInfo.planet)})</strong> &amp; <strong>Bhagyank ${birthNum.bhagyank} (${esc(birthNum.bhagyankInfo.planet)})</strong>. Pick a life goal below and compare natural spelling refinements side-by-side without changing your identity.
            </p>
          </div>
        </div>

        <div class="name-goal-pills" role="tablist" aria-label="Name Optimization Goal">
          ${goalsList.map((g) => `
            <button type="button" class="name-goal-btn ${activeGoal === g.id ? 'active' : ''}" data-num-goal="${g.id}">${g.label}</button>
          `).join('')}
        </div>

        <div class="data-table-wrap" style="margin-bottom:14px;">
          <table class="data-table name-compare-table">
            <thead>
              <tr>
                <th>Spelling Option</th>
                <th>Chaldean (Comp → Root)</th>
                <th>Pythagorean (E / S / P)</th>
                <th>Birth Fit (${birthNum.mulank} &amp; ${birthNum.bhagyank})</th>
                <th>Key Growth Focus</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>${compareRows}</tbody>
          </table>
        </div>

        <div class="name-suggestions-grid">
          ${suggestions.map((s, idx) => {
            const a = s.analysis;
            const isLoaded = loadedVariant && loadedVariant === s.suggestedName.toLowerCase();
            return `
              <div class="name-suggestion-card ${isLoaded ? 'is-loaded' : ''}">
                <div>
                  <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
                    <strong style="font-size:1.05rem; color:var(--text-primary);">${idx + 1}. "${esc(s.suggestedName)}"</strong>
                    <span class="badge ${matchBadgeClass(a.overallMatch)}">Alignment ${s.fitScore}/100</span>
                  </div>
                  <div style="margin:6px 0; display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
                    <span class="name-diff-pill">${esc(s.changeSummary)}</span>
                    <span class="badge badge-saffron font-mono">Chaldean ${a.chaldean.compound} → ${a.chaldean.root}</span>
                    <span class="badge badge-gold font-mono">Pythagorean ${a.pythagorean.expression}</span>
                  </div>
                  <div style="margin:6px 0; display:flex; gap:5px; flex-wrap:wrap;">
                    ${s.goalsSupported.map((g) => `<span class="badge badge-neutral">${esc(g)}</span>`).join('')}
                  </div>
                  <p style="margin:8px 0 0; font-size:0.83rem; line-height:1.58; color:var(--text-secondary);">${esc(s.whyItHelps)}</p>
                </div>
                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; padding-top:8px; border-top:1px dashed var(--border-subtle);">
                  <span class="muted" style="font-size:0.75rem;">vs Mulank: <strong>${esc(a.chVsMulank)}</strong> · vs Bhagyank: <strong>${esc(a.chVsBhagyank)}</strong></span>
                  <button type="button" class="btn-secondary" style="padding:6px 12px; font-size:0.78rem;" data-apply-name-variant="${esc(s.suggestedName)}">
                    ${isLoaded ? '✓ Loaded in Comparison Box' : '🧪 Test in Variant Box'}
                  </button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function updateNameNumerologyResults(state) {
    const statusWrap = document.getElementById('num-browser-status-wrap');
    if (statusWrap) statusWrap.innerHTML = renderNumBrowserStatusHtml(state);
    const el = document.getElementById('name-numerology-results');
    const eff = getEffectiveNumerology(state);
    if (!el || !eff) return;
    const { nameNum } = eff;
    el.innerHTML = renderNameBlockHtml(nameNum.primary, 'Primary Name') +
      (nameNum.variant ? renderNameBlockHtml(nameNum.variant, 'Variant / Brand Comparison') : '') +
      renderNameSuggestionsHtml(state);
  }

  function renderNumBrowserStatusHtml(state) {
    const eff = getEffectiveNumerology(state);
    const isCustom = Boolean(eff && eff.isCustom);
    const savedName = (state.birthInput && state.birthInput.name) || 'Sample Chart';
    const savedDate = state.numerology && state.numerology.birthNum ? state.numerology.birthNum.activeDateLabel : '';
    return `
      <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
        <span class="badge ${isCustom ? 'badge-saffron' : 'badge-neutral'}">
          ${isCustom ? `🔍 Previewing Custom Values · Saved Chart (${esc(savedName)}) Unchanged` : `✓ Showing Your Chart (${esc(savedName)} · ${esc(savedDate)})`}
        </span>
        ${isCustom ? `
          <button type="button" class="btn-primary" id="btn-nb-apply-kundali" style="padding:5px 11px; font-size:0.77rem;">💾 Save as My Main Chart</button>
          <button type="button" class="btn-secondary" id="btn-nb-reset" style="padding:5px 11px; font-size:0.77rem;">🔄 Reset to My Chart</button>
        ` : ''}
      </div>
    `;
  }

  function renderNumerologyBrowserBarHtml(state) {
    const NumLK = global.JyotishNumerologyLalKitab;
    const activeCal = state.numerologyCal === 'bs' ? 'bs' : 'ad';
    const nb = state.numBrowser || {};
    const curY = Number(nb.year) || (activeCal === 'bs' ? 2052 : 1995);
    const curM = Number(nb.month) || (activeCal === 'bs' ? 2 : 5);
    const curD = Number(nb.day) || (activeCal === 'bs' ? 1 : 15);
    const yMin = activeCal === 'bs' ? 1980 : 1923;
    const yMax = activeCal === 'bs' ? 2092 : 2035;
    const adMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const mOpts = activeCal === 'bs'
      ? Eph.BS_MONTHS.map((bm, i) => `<option value="${i + 1}" ${(i + 1) === curM ? 'selected' : ''}>${i + 1} · ${bm.name}</option>`).join('')
      : adMonths.map((nm, i) => `<option value="${i + 1}" ${(i + 1) === curM ? 'selected' : ''}>${i + 1} · ${nm}</option>`).join('');
    const maxDays = activeCal === 'bs' ? Eph.getBsMonthDays(curY, curM) : new Date(curY, curM, 0).getDate();

    const yearOpts = [];
    for (let y = yMax; y >= yMin; y--) {
      yearOpts.push(`<option value="${y}" ${y === curY ? 'selected' : ''}>${y}</option>`);
    }
    const dayOpts = [];
    for (let d = 1; d <= maxDays; d++) {
      dayOpts.push(`<option value="${d}" ${d === Math.min(maxDays, curD) ? 'selected' : ''}>${d}</option>`);
    }

    const digitOpts = [`<option value="auto" ${!nb.mulankOverride || nb.mulankOverride === 'auto' ? 'selected' : ''}>Auto (from Day)</option>`];
    const bhagyankOpts = [`<option value="auto" ${!nb.bhagyankOverride || nb.bhagyankOverride === 'auto' ? 'selected' : ''}>Auto (from Date)</option>`];
    for (let n = 1; n <= 9; n++) {
      const pName = NumLK.NUM_PLANET_MAP[n].planet;
      digitOpts.push(`<option value="${n}" ${String(nb.mulankOverride) === String(n) ? 'selected' : ''}>${n} · ${pName}</option>`);
      bhagyankOpts.push(`<option value="${n}" ${String(nb.bhagyankOverride) === String(n) ? 'selected' : ''}>${n} · ${pName}</option>`);
    }

    const baseLoShu = state.numerology && state.numerology.loShu;
    const missingStr = baseLoShu && baseLoShu.missingDigitsList.length ? baseLoShu.missingDigitsList.join('') : '56';
    const isOpen = state.numBrowserOpen !== false;

    return `
      <div class="card num-browser-card" style="margin-bottom:16px;">
        <div class="num-browser-head">
          <div>
            <strong style="font-size:0.96rem;">📅 Birth Date, Calendar (${activeCal.toUpperCase()}) &amp; Combination Explorer</strong>
            <div id="num-browser-status-wrap" style="margin-top:4px;">
              ${renderNumBrowserStatusHtml(state)}
            </div>
          </div>
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <div class="num-cal-pills" role="group" aria-label="Numerology Calendar Mode">
              <button type="button" class="num-cal-btn ${activeCal === 'ad' ? 'active' : ''}" data-num-cal="ad">📅 A.D.</button>
              <button type="button" class="num-cal-btn ${activeCal === 'bs' ? 'active' : ''}" data-num-cal="bs">🇳🇵 B.S.</button>
            </div>
            <button type="button" class="btn-secondary" id="btn-nb-toggle" style="padding:6px 12px; font-size:0.78rem; white-space:nowrap;">
              ${isOpen ? '▴ Minimize Date Editor' : '▾ Edit Date / Try Numbers'}
            </button>
          </div>
        </div>

        <div id="num-browser-body" style="${isOpen ? '' : 'display:none;'}">
          <p class="muted" style="margin:6px 0 10px; font-size:0.81rem; line-height:1.5;">
            Edit the birth date, name, or numbers below to preview <strong>Birth Numerology</strong>, <strong>Lo Shu Grid</strong>, and <strong>Name Numerology</strong> immediately—or click <strong>Save as My Main Chart</strong> to update your full Kundali too.
          </p>

          <div class="num-browser-grid">
            <div class="field" style="margin:0;">
              <label for="nb-name">Name</label>
              <input id="nb-name" type="text" value="${esc(nb.name !== undefined ? nb.name : state.birthInput.name)}" placeholder="Your name, brand or partner name" />
            </div>

            <div class="field" style="margin:0;">
              <label>Birth Date (${activeCal.toUpperCase()} — Y / M / D)</label>
              <div class="triple-select">
                <select id="nb-year" aria-label="Explorer Year">${yearOpts.join('')}</select>
                <select id="nb-month" aria-label="Explorer Month">${mOpts}</select>
                <select id="nb-day" aria-label="Explorer Day">${dayOpts.join('')}</select>
              </div>
            </div>

            <div class="field" style="margin:0;">
              <label for="nb-mulank">Mulank (1–9)</label>
              <select id="nb-mulank">${digitOpts.join('')}</select>
            </div>

            <div class="field" style="margin:0;">
              <label for="nb-bhagyank">Bhagyank (1–9)</label>
              <select id="nb-bhagyank">${bhagyankOpts.join('')}</select>
            </div>

            <div class="field" style="margin:0;">
              <label for="nb-extra-digits">Add Lo Shu Digits</label>
              <input id="nb-extra-digits" type="text" value="${esc(nb.extraDigits || '')}" placeholder="e.g. ${esc(missingStr)}" />
            </div>
          </div>

          <div class="sandbox-preset-row" style="margin-top:10px; margin-bottom:0;">
            <span class="muted" style="font-size:0.76rem; font-weight:600; align-self:center;">Quick Browse:</span>
            <button type="button" class="recent-chip" data-nb-preset="fillMissing">🎯 Fill My Missing (${esc(missingStr)})</button>
            <button type="button" class="recent-chip" data-nb-preset="leader">👑 Leadership (1 &amp; 5)</button>
            <button type="button" class="recent-chip" data-nb-preset="prosperity">💎 Prosperity (6 &amp; 3)</button>
            <button type="button" class="recent-chip" data-nb-preset="master">🌟 Master 11/22 Sample</button>
            <button type="button" class="recent-chip" data-nb-preset="reset">🔄 My Chart</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderNumerologyDynamicViewsHtml(state) {
    const NumLK = global.JyotishNumerologyLalKitab;
    const eff = getEffectiveNumerology(state);
    if (!eff) return '';
    const { birthNum, loShu, nameNum, isCustom } = eff;
    const nb = state.numBrowser || {};
    const primaryNameVal = nb.name !== undefined ? nb.name : state.birthInput.name;
    const variantNameVal = state.nameNumVariant || '';

    const matchBadgeClass = (m) => m === 'Harmonious' ? 'badge-benefic' : (m === 'Friction' ? 'badge-malefic' : 'badge-caution');
    const activeCal = birthNum.activeCal || 'ad';
    const subTab = state.numerologySubTab || 'birth';
    const showBirth = subTab === 'birth' || subTab === 'all';
    const showLoShu = subTab === 'loshu' || subTab === 'all';
    const showName = subTab === 'name' || subTab === 'all';

    // Selected Lo Shu digit for interactive tile deep-dive
    const defaultDigit = (loShu.missing[0] && loShu.missing[0].digit) || (loShu.repeating[0] && loShu.repeating[0].digit) || 5;
    const selectedDigit = Number(state.selectedLoShuDigit) || defaultDigit;
    const selectedCell = loShu.cells.find((c) => c.digit === selectedDigit) || loShu.cells[4];

    // Quick 1-9 number guide browser inside Birth Numerology
    const browsedDigit = Math.max(1, Math.min(9, Number(state.browsedBirthNumDigit) || birthNum.mulank || 1));
    const browsedInfo = NumLK.NUM_PLANET_MAP[browsedDigit] || NumLK.NUM_PLANET_MAP[1];

    // Live plain-English math breakdown for casual readers
    const dayDigits = String(birthNum.day).split('').map(Number);
    const daySum1 = dayDigits.reduce((a, b) => a + b, 0);
    const dayFormula = birthNum.mulankOverridden
      ? `Custom override selected → ${birthNum.mulank}`
      : (dayDigits.length > 1
        ? `Day ${birthNum.day} → ${dayDigits.join(' + ')} = ${daySum1}${daySum1 >= 10 ? ` → ${String(daySum1).split('').join(' + ')} = ${birthNum.mulank}` : ''}`
        : `Day ${birthNum.day} → ${birthNum.mulank}`);

    const rawDateDigits = `${birthNum.year}${String(birthNum.month).padStart(2, '0')}${String(birthNum.day).padStart(2, '0')}`;
    const fullDigits = rawDateDigits.split('').map(Number);
    const fullSum1 = fullDigits.reduce((a, b) => a + b, 0);
    const fullSum2 = String(fullSum1).split('').map(Number).reduce((a, b) => a + b, 0);
    const fullFormula = birthNum.bhagyankOverridden
      ? `Custom override selected → ${birthNum.bhagyank}`
      : `${fullDigits.join('+')} = ${fullSum1}${fullSum1 >= 10 ? ` → ${String(fullSum1).split('').join('+')} = ${fullSum2}${fullSum2 >= 10 ? ` → ${String(fullSum2).split('').join('+')} = ${birthNum.bhagyank}` : ''}` : ''}`;

    const pairPlainMeaning = birthNum.mulankBhagyankRelation === 'Harmonious'
      ? 'Your daily instincts and your long-term destiny naturally pull in the same direction—making consistency easier.'
      : (birthNum.mulankBhagyankRelation === 'Friction'
        ? 'Your daily pace and long-term path have different styles—teaching adaptability and helping you grow strong through contrast.'
        : 'Your daily style and life path balance each other calmly—steady everyday habits shape your results.');

    return `
      ${showBirth ? `
      <!-- 1. BIRTH NUMEROLOGY -->
      <div class="card" style="margin-bottom:18px;">
        <div class="card-title">
          <span>🔢 Birth Numerology (${activeCal.toUpperCase()}${isCustom ? ' · Explorer Preview' : ''}) — Mulank (Driver), Bhagyank (Life Path) &amp; Year Cycle</span>
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
            <span class="badge ${matchBadgeClass(birthNum.mulankBhagyankRelation)}">Mulank × Bhagyank: ${esc(birthNum.mulankBhagyankRelation)}</span>
            ${readDetailBtn('birth-numerology', '📖 Read in Detail →')}
          </div>
        </div>

        <!-- CASUAL-READER EXPLAINER: WHAT ARE MULANK & BHAGYANK? -->
        <div class="num-concept-guide">
          <div class="num-concept-head">
            <div>
              <strong style="font-size:0.95rem;">💡 What Do Mulank &amp; Bhagyank Mean? (Simple Guide for Everyone)</strong>
              <div class="muted" style="font-size:0.8rem; margin-top:2px;">
                Active Date: <strong class="font-mono" style="color:var(--text-primary);">${esc(birthNum.activeDateLabel)}</strong>
              </div>
            </div>
            <button type="button" class="btn-secondary" id="btn-nb-focus-date" style="padding:5px 11px; font-size:0.77rem;">✏️ Edit Birth Date</button>
          </div>

          <div class="grid-3" style="margin-top:10px; gap:10px;">
            <div class="num-concept-box">
              <div class="num-concept-tag">1. What Is Mulank? (Driver Number)</div>
              <p style="margin:0 0 6px; font-size:0.82rem; line-height:1.52;">
                <strong>In simple words:</strong> Think of <strong>Mulank</strong> as your <em>everyday personality and natural engine</em>—how you think, react, form habits, and come across when people first meet you. It is strongest in your daily choices and early adulthood.
              </p>
              <div class="num-math-pill font-mono">Your Math: ${esc(dayFormula)}</div>
            </div>

            <div class="num-concept-box">
              <div class="num-concept-tag">2. What Is Bhagyank? (Life Path)</div>
              <p style="margin:0 0 6px; font-size:0.82rem; line-height:1.52;">
                <strong>In simple words:</strong> Think of <strong>Bhagyank</strong> as the <em>long-term highway and bigger destiny</em> life puts in front of you. It shows the opportunities you attract over decades, where your career matures, and what gives lasting fulfillment.
              </p>
              <div class="num-math-pill font-mono">Your Math: ${esc(fullFormula)}</div>
            </div>

            <div class="num-concept-box">
              <div class="num-concept-tag">3. How They Work Together + This Year</div>
              <p style="margin:0 0 6px; font-size:0.82rem; line-height:1.52;">
                <strong>Easy analogy:</strong> <em>Mulank is the car you drive; Bhagyank is the road ahead.</em> ${esc(pairPlainMeaning)} Meanwhile, <strong>Personal Year (${birthNum.personalYear})</strong> is simply this year's seasonal weather (1–9 cycle).
              </p>
              <div class="num-math-pill">Pair Mood: <strong>${esc(birthNum.mulankBhagyankRelation)} (${birthNum.mulank} &amp; ${birthNum.bhagyank})</strong></div>
            </div>
          </div>
        </div>

        ${birthNum.isOverridden ? `
          <div class="cancellation-box partial" style="margin-top:8px;">
            <strong>🎛️ Custom Number Override Active:</strong>
            Showing ${birthNum.mulankOverridden ? `Mulank <strong>${birthNum.mulank} (${esc(birthNum.mulankInfo.planet)})</strong>` : ''}${birthNum.mulankOverridden && birthNum.bhagyankOverridden ? ' &amp; ' : ''}${birthNum.bhagyankOverridden ? `Bhagyank <strong>${birthNum.bhagyank} (${esc(birthNum.bhagyankInfo.planet)})</strong>` : ''}. Set dropdown to <em>Auto</em> or click <em>Reset to My Chart</em> to return to date-derived numbers.
          </div>
        ` : ''}

        ${birthNum.adSummary && birthNum.bsSummary ? `
          <div class="ad-bs-compare-strip">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
              <strong>🔄 A.D. vs. B.S. (Bikram Sambat) Number Comparison</strong>
              <span class="badge ${birthNum.otherCalSummary && birthNum.otherCalSummary.differs ? 'badge-saffron' : 'badge-benefic'}">
                ${birthNum.otherCalSummary && birthNum.otherCalSummary.differs ? 'Numbers Differ by Calendar' : 'Same Numbers in Both Calendars'}
              </span>
            </div>
            <div class="grid-2" style="margin-top:4px;">
              <div style="font-size:0.82rem;">
                <strong>A.D. (${esc(birthNum.adDateStr)}):</strong>
                Mulank <strong class="font-mono">${birthNum.adSummary.mulank}</strong>${birthNum.adSummary.mulankMaster ? ` <span class="badge badge-gold">M${birthNum.adSummary.mulankMaster}</span>` : ''} (${esc(birthNum.adSummary.mulankInfo.planet)}) ·
                Bhagyank <strong class="font-mono">${birthNum.adSummary.bhagyank}</strong>${birthNum.adSummary.bhagyankMaster ? ` <span class="badge badge-gold">M${birthNum.adSummary.bhagyankMaster}</span>` : ''} (${esc(birthNum.adSummary.bhagyankInfo.planet)})
              </div>
              <div style="font-size:0.82rem;">
                <strong>B.S. (${esc(birthNum.bsDateStr)}):</strong>
                Mulank <strong class="font-mono">${birthNum.bsSummary.mulank}</strong>${birthNum.bsSummary.mulankMaster ? ` <span class="badge badge-gold">M${birthNum.bsSummary.mulankMaster}</span>` : ''} (${esc(birthNum.bsSummary.mulankInfo.planet)}) ·
                Bhagyank <strong class="font-mono">${birthNum.bsSummary.bhagyank}</strong>${birthNum.bsSummary.bhagyankMaster ? ` <span class="badge badge-gold">M${birthNum.bsSummary.bhagyankMaster}</span>` : ''} (${esc(birthNum.bsSummary.bhagyankInfo.planet)})
              </div>
            </div>
            <div class="muted" style="font-size:0.8rem; line-height:1.5;">${esc(birthNum.calCompareNote)}</div>
          </div>
        ` : ''}

        <div class="grid-3" style="margin-top:14px;">
          <div class="step-box">
            <div class="step-box-label">Mulank (Psychic / Driver · ${birthNum.mulankOverridden ? 'Selected' : `Day ${birthNum.day}`})</div>
            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
              <strong class="font-mono" style="font-size:1.65rem; color:var(--saffron);">${birthNum.mulank}</strong>
              ${birthNum.mulankMaster ? `<span class="badge badge-gold">Master ${birthNum.mulankMaster}</span>` : ''}
              <span class="badge badge-neutral">${entityLink('planet', birthNum.mulankInfo.planet, `${birthNum.mulankInfo.planet} (${birthNum.mulankInfo.sanskrit})`)}</span>
            </div>
            <div class="num-detail-list">
              <div><strong>Core Personality:</strong> ${esc(birthNum.mulankInfo.personalityDetail)}</div>
              <div><strong>Career &amp; Money Rhythm:</strong> ${esc(birthNum.mulankInfo.careerWealth)}</div>
              <div><strong>Relationships:</strong> ${esc(birthNum.mulankInfo.loveStyle)}</div>
              <div><strong>Watch-Out:</strong> ${esc(birthNum.mulankInfo.watchout)}</div>
            </div>
            <div class="num-lucky-row">
              <span class="badge badge-neutral">Colors: ${esc(birthNum.mulankInfo.luckyGuidance.colors)}</span>
              <span class="badge badge-neutral">Best Days: ${esc(birthNum.mulankInfo.luckyGuidance.days)}</span>
            </div>
          </div>

          <div class="step-box">
            <div class="step-box-label">Bhagyank (Life Path / Conductor · ${birthNum.bhagyankOverridden ? 'Selected' : 'Full Date'})</div>
            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
              <strong class="font-mono" style="font-size:1.65rem; color:var(--marigold-bright);">${birthNum.bhagyank}</strong>
              ${birthNum.bhagyankMaster ? `<span class="badge badge-gold">Master ${birthNum.bhagyankMaster}</span>` : ''}
              <span class="badge badge-neutral">${entityLink('planet', birthNum.bhagyankInfo.planet, `${birthNum.bhagyankInfo.planet} (${birthNum.bhagyankInfo.sanskrit})`)}</span>
            </div>
            <div class="num-detail-list">
              <div><strong>Long-Term Destiny:</strong> ${esc(birthNum.bhagyankInfo.personalityDetail)}</div>
              <div><strong>Where Wealth &amp; Career Mature:</strong> ${esc(birthNum.bhagyankInfo.careerWealth)}</div>
              <div><strong>Strengths You Grow Into:</strong> ${esc(birthNum.bhagyankInfo.strengths)}</div>
              <div><strong>Daily Grounding Habit:</strong> ${esc(birthNum.bhagyankInfo.luckyGuidance.habit)}</div>
            </div>
          </div>

          <div class="step-box">
            <div class="step-box-label">Personal Year (${birthNum.currentYear} ${activeCal.toUpperCase()}) &amp; Month</div>
            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
              <strong class="font-mono" style="font-size:1.65rem; color:var(--benefic);">PY ${birthNum.personalYear}</strong>
              <span class="badge badge-saffron font-mono">Personal Month: ${birthNum.personalMonth}</span>
              <span class="badge badge-neutral">${entityLink('planet', birthNum.pyInfo.planet, birthNum.pyInfo.planet)}</span>
            </div>
            <div class="num-detail-list">
              <div><strong>Year ${birthNum.personalYear} Theme:</strong> ${esc(birthNum.pyInfo.yearFocus)}</div>
              <div><strong>How This Year Unfolds:</strong> ${esc(birthNum.pyInfo.yearDeepDetail)}</div>
              <div><strong>Current Month (${birthNum.personalMonth} · ${esc(birthNum.pmInfo.planet)}):</strong> ${esc(birthNum.pmInfo.yearFocus)}</div>
            </div>
          </div>
        </div>

        <!-- QUICK 1-9 NUMBER GUIDE BROWSER (IN PLACE) -->
        <div class="step-box" style="margin-top:14px;">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
            <div class="step-box-label" style="margin-bottom:0;">📖 Browse Any Number Guide (1–9) — Compare Friend, Partner or Any Number</div>
            <span class="muted" style="font-size:0.76rem;">Tap any number 1–9 below to read its complete personality &amp; career guide</span>
          </div>
          <div class="num-guide-pills" role="tablist" aria-label="Browse Numbers 1 to 9">
            ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => {
              const info = NumLK.NUM_PLANET_MAP[n];
              const isSel = browsedDigit === n;
              const isM = birthNum.mulank === n;
              const isB = birthNum.bhagyank === n;
              return `
                <button type="button" class="num-guide-pill ${isSel ? 'active' : ''}" data-browse-birth-num="${n}">
                  <span class="font-mono" style="font-weight:800;">${n}</span>
                  <span>${esc(info.planet)}</span>
                  ${isM ? '<span class="num-role-dot" title="Active Mulank">M</span>' : ''}
                  ${isB ? '<span class="num-role-dot num-role-b" title="Active Bhagyank">B</span>' : ''}
                </button>
              `;
            }).join('')}
          </div>
          <div id="birth-num-guide-card" class="num-guide-detail">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:8px;">
              <div>
                <strong style="font-size:1rem;">Number ${browsedDigit} — ${esc(browsedInfo.planet)} (${esc(browsedInfo.sanskrit)}) · ${esc(browsedInfo.element)}</strong>
                <div class="muted" style="font-size:0.78rem; margin-top:2px;">Core Traits: ${esc(browsedInfo.traits)}</div>
              </div>
              <div style="display:flex; gap:6px; flex-wrap:wrap;">
                ${birthNum.mulank === browsedDigit ? '<span class="badge badge-saffron">Active Mulank</span>' : ''}
                ${birthNum.bhagyank === browsedDigit ? '<span class="badge badge-gold">Active Bhagyank</span>' : ''}
                <span class="badge badge-neutral">Friends: ${browsedInfo.friends.join(', ')}</span>
              </div>
            </div>
            <div class="grid-2" style="gap:10px;">
              <div style="font-size:0.83rem; line-height:1.55;">
                <p style="margin:0 0 6px;"><strong>Personality &amp; Drive:</strong> ${esc(browsedInfo.personalityDetail)}</p>
                <p style="margin:0;"><strong>Career &amp; Wealth:</strong> ${esc(browsedInfo.careerWealth)}</p>
              </div>
              <div style="font-size:0.83rem; line-height:1.55;">
                <p style="margin:0 0 6px;"><strong>Relationships:</strong> ${esc(browsedInfo.loveStyle)}</p>
                <p style="margin:0;"><strong>Watch-Out &amp; Grounding:</strong> ${esc(browsedInfo.watchout)} <em>Habit:</em> ${esc(browsedInfo.luckyGuidance.habit)}</p>
              </div>
            </div>
          </div>
        </div>

        <div class="study-only cancellation-box partial" style="margin-top:12px;">
          <div class="step-box-label">📜 Pandit / Shastra Correspondence &amp; Graha Friendship</div>
          <div>${esc(birthNum.lagnaCompat)}</div>
          <div class="muted" style="margin-top:4px; font-size:0.8rem;">
            <strong>Mulank (${birthNum.mulank})</strong> Friends: ${birthNum.mulankInfo.friends.join(', ')} · Enemies: ${birthNum.mulankInfo.enemies.join(', ') || 'None'} |
            <strong>Bhagyank (${birthNum.bhagyank})</strong> Friends: ${birthNum.bhagyankInfo.friends.join(', ')} · Enemies: ${birthNum.bhagyankInfo.enemies.join(', ') || 'None'}
          </div>
        </div>
      </div>
      ` : ''}

      ${showLoShu ? `
      <!-- 2. LO SHU GRID (3x3 MAGIC SQUARE) -->
      <div class="card" style="margin-bottom:18px;">
        <div class="card-title">
          <span>⊞ Lo Shu Grid (${activeCal.toUpperCase()} Digits: ${esc(loShu.rawDigitsSource)}${loShu.extraDigitsStr ? ` + Extra "${esc(loShu.extraDigitsStr)}"` : ''}) — 3×3 Magic Square &amp; Planes</span>
          <div style="display:flex; gap:10px; flex-wrap:wrap; align-items:center;">
            <label style="display:inline-flex; align-items:center; gap:6px; font-size:0.82rem; font-weight:600; cursor:pointer;">
              <input type="checkbox" id="chk-loshu-drivers" ${loShu.includeDrivers ? 'checked' : ''} />
              Include Mulank (${birthNum.mulank}) &amp; Bhagyank (${birthNum.bhagyank})
            </label>
            ${readDetailBtn('loshu', '📖 Read in Detail →')}
          </div>
        </div>

        ${loShu.bonusDigitsFilled && loShu.bonusDigitsFilled.length ? `
          <div class="cancellation-box cancelled" style="margin:8px 0 4px;">
            <strong>✨ Extra Digits Effect:</strong> Adding <strong>${esc(loShu.extraDigitsStr)}</strong> fills previously empty grid ${loShu.bonusDigitsFilled.length === 1 ? 'box' : 'boxes'} <strong>${loShu.bonusDigitsFilled.join(', ')}</strong>${loShu.unlockedPlanesCount ? ` and unlocks <strong>${loShu.unlockedPlanesCount}</strong> complete Lo Shu plane(s)!` : '.'}
          </div>
        ` : ''}

        <div class="grid-2" style="align-items:start; margin-top:10px;">
          <div>
            <div class="loshu-grid" aria-label="3x3 Lo Shu Grid">
              ${loShu.cells.map((c) => `
                <button type="button" class="loshu-cell clickable ${c.status} ${c.fromExtraOnly ? 'bonus-filled' : ''} ${c.digit === selectedDigit ? 'active-selected' : ''}" data-loshu-digit="${c.digit}" title="Click to inspect Position ${c.digit}: ${esc(c.meaning.name)}">
                  <div class="loshu-digits">${esc(c.repeatedText)}</div>
                  <div class="loshu-pos-label">Pos ${c.digit} (${c.count}×)${c.extraCount ? ` +${c.extraCount}` : ''}</div>
                </button>
              `).join('')}
            </div>
            <div class="muted" style="text-align:center; font-size:0.78rem;">Tap any box above to read its full meaning · Layout: Top 4-9-2 · Mid 3-5-7 · Bottom 8-1-6</div>

            <div class="loshu-focus-box">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:6px;">
                <strong>🔍 Box ${selectedCell.digit}: ${esc(selectedCell.meaning.name)}</strong>
                <span class="badge ${selectedCell.status === 'missing' ? 'badge-caution' : (selectedCell.fromExtraOnly ? 'badge-benefic' : (selectedCell.status === 'repeating' ? 'badge-saffron' : 'badge-benefic'))}">
                  ${selectedCell.count === 0 ? 'Missing (0×)' : (selectedCell.fromExtraOnly ? `Filled by Extra (${selectedCell.count}×)` : (selectedCell.count === 1 ? 'Balanced (1×)' : `Amplified (${selectedCell.count}×)`))}
                </span>
              </div>
              <div class="muted" style="font-size:0.76rem; margin-bottom:6px;">${esc(selectedCell.meaning.element)}</div>
              <p style="margin:0 0 8px; font-size:0.84rem; line-height:1.55;"><strong>What This Position Governs:</strong> ${esc(selectedCell.meaning.coreMeaning)}</p>
              <p style="margin:0; font-size:0.84rem; line-height:1.55;"><strong>In This ${activeCal.toUpperCase()} Grid:</strong> ${esc(selectedCell.detailText)}</p>
            </div>

            <div class="step-box-label" style="margin-top:14px;">Balanced Single Numbers (${loShu.presentBalanced.length})</div>
            ${loShu.presentBalanced.length
              ? loShu.presentBalanced.map((p) => `
                  <div class="drishti-item benefic">
                    <strong>Digit ${p.digit} (1× — ${esc(p.name)}):</strong>
                    <div style="margin-top:4px; line-height:1.55;">${esc(p.presentOnce)}</div>
                  </div>`).join('')
              : `<div class="muted" style="margin-bottom:10px; font-size:0.84rem;">Active numbers appear in repeating clusters rather than single 1× counts.</div>`}
          </div>

          <div>
            <div class="step-box-label">Repeating / Amplified Numbers (${loShu.repeating.length})</div>
            ${loShu.repeating.length
              ? loShu.repeating.map((r) => `
                  <div class="drishti-item" style="border-left-color:var(--saffron);">
                    <strong>${esc(r.text)} (${r.count}× — ${esc(r.name)}):</strong>
                    <div style="margin-top:4px; line-height:1.55;">${esc(r.repeat)}</div>
                  </div>`).join('')
              : `<div class="muted" style="margin-bottom:10px; font-size:0.84rem; line-height:1.5;">No digits repeat multiple times in this ${activeCal.toUpperCase()} grid—each active number flows evenly without excess intensity.</div>`}

            <div class="step-box-label" style="margin-top:14px;">Missing Numbers (${loShu.missing.length ? loShu.missingDigitsList.join(', ') : 'None — Complete Grid!'})</div>
            ${loShu.missing.length
              ? loShu.missing.map((m) => `
                  <div class="drishti-item malefic">
                    <strong>Missing ${m.digit} (${esc(m.name)}):</strong>
                    <div style="margin-top:4px; line-height:1.55;">${esc(m.missing)}</div>
                  </div>`).join('')
              : `<div class="cancellation-box cancelled">All 9 Lo Shu digits are naturally active in this grid!</div>`}
          </div>
        </div>

        <div class="step-box-label" style="margin-top:16px;">All 6 Rows/Columns &amp; 2 Prosperity/Stability Diagonals</div>
        <div class="grid-4" style="margin-top:8px;">
          ${loShu.planes.map((pl) => `
            <div class="step-box">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
                <strong>${esc(pl.name)}</strong>
                <span class="badge ${pl.presentCount === 3 ? 'badge-benefic' : (pl.presentCount >= 2 ? 'badge-gold' : 'badge-caution')}">${esc(pl.status)}</span>
              </div>
              <div class="font-mono muted" style="font-size:0.75rem; margin:4px 0 6px;">
                Digits: ${pl.digits.join(' – ')}${pl.newlyUnlocked ? ' · <strong style="color:var(--benefic);">Unlocked!</strong>' : ''}
              </div>
              <div style="font-size:0.82rem; line-height:1.55;">${esc(pl.desc)}</div>
            </div>
          `).join('')}
        </div>
      </div>
      ` : ''}

      ${showName ? `
      <!-- 3. NAME NUMEROLOGY (CHALDEAN & PYTHAGOREAN + SPELLING OPTIMIZER) -->
      <div class="card">
        <div class="card-title">
          <span>✍️ Name Numerology — Chaldean (1–8), Pythagorean (1–9) &amp; Growth Spellings</span>
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
            <span class="badge badge-saffron">Aligned to ${activeCal.toUpperCase()} (${birthNum.mulank} &amp; ${birthNum.bhagyank})</span>
            ${readDetailBtn('name-numerology', '📖 Read in Detail →')}
          </div>
        </div>
        <p class="muted" style="margin:4px 0 12px; line-height:1.55;">Explore your full name’s vibration in detail, compare any nickname or brand spelling side-by-side, and review curated spelling adjustments tailored for career, wealth, and alignment.</p>

        <div class="grid-2">
          <div class="field">
            <label for="inp-num-name">Full / Preferred Name</label>
            <input id="inp-num-name" type="text" value="${esc(primaryNameVal)}" placeholder="e.g. Nirajan Dahal" />
          </div>
          <div class="field">
            <label for="inp-num-variant">Test Nickname / Brand / Spelling Variant (Optional)</label>
            <input id="inp-num-variant" type="text" value="${esc(variantNameVal)}" placeholder="Click 'Test in Variant Box' below or type here" />
          </div>
        </div>

        <div id="name-numerology-results">
          ${renderNameBlockHtml(nameNum.primary, 'Primary Name')}
          ${nameNum.variant ? renderNameBlockHtml(nameNum.variant, 'Variant / Brand Comparison') : ''}
          ${renderNameSuggestionsHtml(state)}
        </div>
      </div>
      ` : ''}
    `;
  }

  function updateNumerologyDynamicViews(state) {
    const statusWrap = document.getElementById('num-browser-status-wrap');
    if (statusWrap) statusWrap.innerHTML = renderNumBrowserStatusHtml(state);
    const dyn = document.getElementById('numerology-dynamic-views');
    if (dyn) dyn.innerHTML = renderNumerologyDynamicViewsHtml(state);
  }

  /**
   * 3C. NUMEROLOGY (SUB-TABS: BIRTH, LO SHU, NAME & VIEW ALL + INLINE BROWSER FORM)
   */
  function renderNumerologyLoShuPanel(state) {
    const container = document.getElementById('numerology-loshu-container');
    const eff = getEffectiveNumerology(state);
    if (!container || !eff) return;
    const { birthNum } = eff;

    const activeCal = birthNum.activeCal || 'ad';
    const subTab = state.numerologySubTab || 'birth';

    const subTabs = [
      { id: 'birth', label: '🔢 Birth Numerology' },
      { id: 'loshu', label: '⊞ Lo Shu Grid' },
      { id: 'name', label: '✍️ Name Numerology' },
      { id: 'all', label: '▤ View All' }
    ];

    container.innerHTML = `
      <!-- NUMEROLOGY SUB-TABS FIRST -->
      <div class="num-subtabs-bar" role="tablist" aria-label="Numerology Sections">
        ${subTabs.map((t) => `
          <button type="button" class="num-subtab-btn ${subTab === t.id ? 'active' : ''}" data-num-subtab="${t.id}" role="tab" aria-selected="${subTab === t.id ? 'true' : 'false'}">${t.label}</button>
        `).join('')}
      </div>

      <!-- COMPACT COLLAPSIBLE DATE & CALENDAR BAR -->
      ${renderNumerologyBrowserBarHtml(state)}

      <!-- IMMEDIATE NUMEROLOGY RESULTS -->
      <div id="numerology-dynamic-views">
        ${renderNumerologyDynamicViewsHtml(state)}
      </div>

      ${renderAboutSectionStrip('numerology')}
    `;
  }

  /**
   * 3D. LAL KITAB MODULE (DETAILED HOUSES, PAKKA GHAR/SLEEPING, RIN & UPAY)
   */
  function renderLalKitabPanel(state) {
    const container = document.getElementById('lalkitab-container');
    if (!container || !state.lalKitab) return;
    const lk = state.lalKitab;
    const pk = lk.pakkaAndSleepingOverview || {};

    container.innerHTML = `
      ${renderAboutSectionStrip('lalkitab')}
      <div class="card-elevated" style="margin-bottom:18px;">
        <div class="card-title">
          <span>📕 Lal Kitab — House-Centric Kundali, Karmic Debts (Rin) &amp; Upay</span>
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
            <span class="badge ${lk.activeDebts.length ? 'badge-caution' : 'badge-benefic'}">${lk.activeDebts.length} Active Rin Indicator${lk.activeDebts.length === 1 ? '' : 's'}</span>
            <span class="badge badge-gold">${pk.pakkaCount || 0} Pakka Ghar</span>
            ${readDetailBtn('lalkitab', '📖 Read in Detail →')}
          </div>
        </div>
        <p style="margin:6px 0 6px; line-height:1.58;"><strong>What Lal Kitab is in plain words:</strong> A practical North Indian system famous for gentle, everyday, low-cost remedies (like kindness, feeding birds, keeping spaces clean, and fixing daily habits) instead of scary predictions. Unlike standard Vedic charts that move signs, Lal Kitab reads planets strictly by their fixed house number (1–12).</p>

        <div class="grid-2" style="margin-top:12px;">
          <div class="step-box">
            <div class="step-box-label">🏠 Pakka Ghar ("Permanent Home") vs. Upay Seats</div>
            <div style="font-size:0.84rem; line-height:1.55;">${esc(pk.pakkaExplanation || '')}</div>
            <div class="muted" style="font-size:0.79rem; margin-top:6px;">
              <strong>In Your Chart:</strong> ${pk.pakkaPlanets && pk.pakkaPlanets.length ? esc(pk.pakkaPlanets.join(', ')) + ' sit directly in their own Pakka Ghar.' : 'Planets sit outside their Pakka Ghar seats, meaning simple conscious habits keep energy flowing smoothly.'}
            </div>
          </div>
          <div class="step-box">
            <div class="step-box-label">✨ Awakened vs. Quiet ("Sleeping") Planets</div>
            <div style="font-size:0.84rem; line-height:1.55;">${esc(pk.sleepingExplanation || '')}</div>
            <div class="muted" style="font-size:0.79rem; margin-top:6px;">
              <strong>Chart Status:</strong> ${pk.awakenedCount || 0} Awakened · ${pk.quietCount || 0} Quiet${pk.quietPlanets && pk.quietPlanets.length ? ` (${esc(pk.quietPlanets.join(', '))})` : ''}.
            </div>
          </div>
        </div>

        <div class="muted" style="font-size:0.8rem; margin-top:10px;">⚠️ <strong>Guidance Note:</strong> ${esc(lk.disclaimer)}</div>
      </div>

      <!-- Expanded Karmic Debts (Rin) -->
      <div class="card" style="margin-bottom:18px;">
        <div class="card-title">
          <span>⚖️ Lal Kitab Karmic Debts (Expanded Rin Breakdown)</span>
          <span class="badge badge-saffron">${lk.rinList.length} Classical Checks</span>
        </div>
        <div class="grid-2 rin-grid-2" style="margin-top:10px;">
          ${lk.rinList.map((r) => `
            <div class="step-box" style="${r.active ? 'border-left:3.5px solid var(--caution);' : 'border-left:3.5px solid var(--benefic);'}">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
                <strong style="font-size:0.95rem;">${esc(r.name)}</strong>
                <span class="badge ${r.active ? 'badge-caution' : 'badge-benefic'}">${r.active ? 'Active Indicator' : 'Clear'}</span>
              </div>
              <div style="margin-top:8px; font-size:0.84rem; line-height:1.55;">
                <strong>Why This Is Checked:</strong> ${esc(r.whyTriggered || r.meaning)}
              </div>
              <div class="muted" style="margin-top:6px; font-size:0.82rem; line-height:1.52;">
                <strong>How It Shows Up in Daily Life:</strong> ${esc(r.dailyLifeSigns || r.meaning)}
              </div>
              <div class="study-only muted font-mono" style="font-size:0.73rem; margin-top:6px;">${esc(r.trigger)}</div>
              ${r.active && r.stepByStepUpay ? `
                <div class="drishti-item" style="border-left-color:var(--saffron); margin-top:10px;">
                  <strong>Step-by-Step Practical Upay:</strong>
                  <ul style="margin:6px 0 0 18px; padding:0; display:grid; gap:4px; font-size:0.82rem;">
                    ${r.stepByStepUpay.map((st) => `<li>${esc(st)}</li>`).join('')}
                  </ul>
                </div>` : ''}
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Detailed Per-Planet / Per-House Lal Kitab Analysis -->
      <div class="card" style="margin-bottom:18px;">
        <div class="card-title">
          <span>🪐 Planet-by-House Detailed Readings (All 9 Grahas)</span>
          <span class="badge badge-gold">Positive, Caution &amp; Upay</span>
        </div>
        <div class="lk-detail-grid" style="margin-top:10px;">
          ${lk.placements.map((pl) => `
            <div class="step-box">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:6px;">
                <strong>${entityLink('planet', pl.planet, `${pl.planet} (${pl.sanskrit})`)} in ${entityLink('house', pl.house, `House ${pl.house}`)}</strong>
                <span class="badge ${pl.isPakka ? 'badge-gold' : (pl.isFavorableHouse ? 'badge-benefic' : 'badge-caution')}">${esc(pl.status)}</span>
              </div>
              <div class="muted" style="font-size:0.76rem; margin-bottom:8px;">
                ${esc(pl.houseDomain)} · ${esc(pl.awakeningState)} · Pakka Ghar: House ${pl.pakkaHouses.join(' / ')}
              </div>
              <div style="display:grid; gap:6px; font-size:0.83rem; line-height:1.55;">
                <div><strong style="color:var(--benefic);">✓ Positive Expression:</strong> ${esc(pl.beneficExpression)}</div>
                <div><strong style="color:var(--caution);">⚠ Watchout / Caution:</strong> ${esc(pl.shadowCaution)}</div>
                <div><strong style="color:var(--saffron);">✨ Practical Upay:</strong> ${esc(pl.specificUpay)}</div>
                <div class="muted" style="font-size:0.79rem;"><strong>Awakening Note:</strong> ${esc(pl.awakeningNote)}</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Quick Summary Table + Practical Everyday Remedies -->
      <div class="card">
        <div class="card-title">
          <span>✨ Summary Table &amp; Consolidated Upay Plan</span>
          <span class="badge badge-benefic">Non-Alarmist &amp; Grounded</span>
        </div>
        <div class="data-table-wrap" style="margin-top:10px; margin-bottom:14px;">
          <table class="data-table name-compare-table">
            <thead>
              <tr><th>Graha</th><th>Lal Kitab House</th><th>Parashari Sign</th><th>House Status</th><th>Awakening State</th><th>Core Theme</th></tr>
            </thead>
            <tbody>
              ${lk.placements.map((pl) => `
                <tr>
                  <td>${entityLink('planet', pl.planet, `${pl.planet} (${pl.sanskrit})`)}</td>
                  <td><strong>${entityLink('house', pl.house, `House ${pl.house}`)}</strong></td>
                  <td>${esc(pl.parashariSign)}</td>
                  <td><span class="badge ${pl.isPakka ? 'badge-gold' : (pl.isFavorableHouse ? 'badge-benefic' : 'badge-caution')}">${esc(pl.status)}</span></td>
                  <td style="font-size:0.78rem;">${esc(pl.awakeningState)}</td>
                  <td style="font-size:0.8rem;">${esc(pl.note)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        <div class="grid-2">
          ${lk.remedies.map((rem) => `
            <div class="drishti-item" style="border-left-color:var(--marigold-bright); margin-top:0;">
              <div class="step-box-label">${esc(rem.title)}</div>
              <div style="font-size:0.84rem; line-height:1.55;">${esc(rem.action)}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  /**
   * 3E. DREAM ANALYSIS (SWAPNA SHASTRA)
   */
  function renderDreamPanel(state) {
    const container = document.getElementById('dream-container');
    if (!container) return;
    const Swapna = global.JyotishSwapnaShastra;
    const df = state.dreamForm;
    const res = state.dreamResult;

    const chipsHtml = Swapna.QUICK_CHIPS.map((chip) => {
      const isSelected = df.selectedSymbols.includes(chip);
      return `<button type="button" class="pill-btn ${isSelected ? 'active' : ''}" data-dream-chip="${esc(chip)}" aria-pressed="${isSelected ? 'true' : 'false'}">${esc(chip)}</button>`;
    }).join('');

    const isStudy = state.mode === 'study';
    const praharOptionsHtml = Swapna.PRAHAR_OPTIONS.map((p) => {
      const label = isStudy ? p.value : (p.simpleLabel || p.value);
      return `<option value="${esc(p.value)}" ${df.prahar === p.value ? 'selected' : ''}>${esc(label)}</option>`;
    }).join('');

    const tonePillsHtml = Swapna.TONE_OPTIONS.map((t) => {
      const active = df.tone === t;
      return `<button type="button" class="pill-btn ${active ? 'active' : ''}" data-dream-tone="${esc(t)}" aria-pressed="${active ? 'true' : 'false'}">${esc(t)}</button>`;
    }).join('');

    const dreamerName = df.name || state.birthInput.name || 'Dreamer';
    const exploreSymbols = [
      ...Swapna.SYMBOL_DICT.filter((s) => Boolean(s.chip)),
      ...Swapna.SYMBOL_DICT.filter((s) => !s.chip).slice(0, 3)
    ];
    const resultsHtml = res ? `
      <div id="dream-results" class="card-elevated">
        <!-- Simple Mode View (Layman-Friendly, Deep, Everyday English) -->
        <div class="simple-only">
          <div class="card-title">
            <span>🌙 What Your Dream Means — ${esc(dreamerName)}</span>
            <span class="badge badge-saffron">${esc(res.tone)}</span>
          </div>

          <p class="prose-block" style="margin:8px 0 10px; font-size:0.96rem; line-height:1.6;">
            <strong>In Simple Words:</strong> ${esc(res.simpleVerdict || res.verdictSummary)}
          </p>

          ${res.deepPsychology ? `
            <div class="step-box" style="margin-bottom:12px; border-left:3.5px solid var(--saffron);">
              <div class="step-box-label">🧠 Emotional &amp; Subconscious Deep Dive</div>
              <p style="margin:4px 0 6px; font-size:0.86rem; line-height:1.58;">${esc(res.deepPsychology)}</p>
              <p class="muted" style="margin:0; font-size:0.82rem; line-height:1.5;">${esc(res.contrastNote || '')}</p>
            </div>
          ` : ''}

          ${res.simpleChartNote ? `
            <div class="cancellation-box partial" style="margin-bottom:12px;">
              <strong>✨ How This Connects to Your Birth Chart Today:</strong> ${esc(res.simpleChartNote)}
            </div>
          ` : ''}

          <div class="step-box" style="margin-bottom:14px;">
            <div class="step-box-label">🕰️ Time of Dream &amp; Timing Window</div>
            <div style="font-size:0.85rem; line-height:1.55;">${esc(res.simplePraharNote || res.praharTiming)}</div>
          </div>

          ${res.lifeAreaSignals && res.lifeAreaSignals.length ? `
            <div class="step-box-label">🌍 What This Dream Mirrors Across Real Life</div>
            <div class="dasha-highlights-grid" style="margin-bottom:14px;">
              ${res.lifeAreaSignals.map((sig) => `
                <div class="dasha-highlight-item">
                  <div style="font-weight:700; font-size:0.84rem; margin-bottom:4px;">${sig.icon} ${esc(sig.area)}</div>
                  <div style="font-size:0.82rem; line-height:1.52; color:var(--text-secondary);">${esc(sig.text)}</div>
                </div>
              `).join('')}
            </div>
          ` : ''}

          <div class="step-box-label">🔍 Detailed Symbol-by-Symbol Breakdown (${res.simpleReadings.length} Found)</div>
          ${res.simpleReadings.map((sr) => `
            <div class="drishti-item" style="border-left-color:var(--saffron);">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
                <strong>${esc(sr.plainTitle || sr.title)}</strong>
                ${sr.simpleTheme ? `<span class="badge badge-gold">Life Theme: ${esc(sr.simpleTheme)}</span>` : ''}
              </div>
              <div style="margin-top:5px; line-height:1.55;"><strong>Core Meaning for Your Tone:</strong> ${esc(sr.text)}</div>
              ${sr.peacefulMeaning && sr.anxiousMeaning ? `
                <div class="muted" style="margin-top:5px; font-size:0.8rem; line-height:1.48;">
                  <div>• <strong>If calm:</strong> ${esc(sr.peacefulMeaning)}</div>
                  <div>• <strong>If stressful:</strong> ${esc(sr.anxiousMeaning)}</div>
                </div>
              ` : ''}
              ${sr.simpleStep ? `<div class="muted" style="margin-top:5px; font-size:0.83rem;"><strong>Simple step for today:</strong> ${esc(sr.simpleStep)}</div>` : ''}
            </div>
          `).join('')}

          <div class="grid-2" style="margin-top:14px;">
            ${res.reflectionPrompts && res.reflectionPrompts.length ? `
              <div class="step-box">
                <div class="step-box-label">💭 3 Questions to Ask Yourself Today</div>
                <ul style="margin:4px 0 0; padding-left:18px; font-size:0.83rem; line-height:1.55;">
                  ${res.reflectionPrompts.map((q) => `<li style="margin-bottom:5px;">${esc(q)}</li>`).join('')}
                </ul>
              </div>
            ` : ''}
            <div class="step-box">
              <div class="step-box-label">🌿 Practical Grounding Steps</div>
              <ul style="margin:4px 0 0; padding-left:18px; font-size:0.83rem; line-height:1.55;">
                ${(res.simpleRemedies || res.remedies).map((rem) => `<li style="margin-bottom:5px;">${esc(rem)}</li>`).join('')}
              </ul>
            </div>
          </div>
          ${studyCtaButton('Switch to Pandit / Study Mode: See Classical Swapna Shastra, Graha & Upay →')}
        </div>

        <!-- Pandit / Shastra Mode View -->
        <div class="study-only">
          <div class="card-title">
            <span>🌙 Swapna Shastra Interpretation — ${esc(dreamerName)}</span>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <span class="badge badge-saffron">${esc(res.tone)}</span>
              ${res.rulingGrahas.slice(0, 3).map((g) => `<span class="badge badge-gold">${entityLink('planet', g, g)}</span>`).join('')}
            </div>
          </div>

          <p style="margin:6px 0 12px; font-size:0.96rem; line-height:1.6;"><strong>Overview:</strong> ${esc(res.verdictSummary)}</p>

          ${res.deepPsychology ? `
            <div class="step-box" style="margin-bottom:12px;">
              <div class="step-box-label">🧠 Psychological &amp; Contrast Synthesis</div>
              <p style="margin:4px 0 6px; font-size:0.85rem; line-height:1.55;">${esc(res.deepPsychology)}</p>
              <p class="muted" style="margin:0; font-size:0.81rem; line-height:1.5;">${esc(res.contrastNote || '')}</p>
            </div>
          ` : ''}

          ${res.chartContextNote ? `
            <div class="cancellation-box partial" style="margin-bottom:14px;">
              <strong>☸ Kundali &amp; Active Dasha Link:</strong> ${esc(res.chartContextNote)}
            </div>
          ` : ''}

          <div class="grid-2" style="margin-bottom:14px;">
            <div class="step-box">
              <div class="step-box-label">🕰️ Prahar Fruition Timing</div>
              <strong>${esc(res.prahar)}</strong>
              <div style="margin-top:4px; color:var(--marigold-bright); font-weight:600;">${esc(res.praharTiming)}</div>
              <div class="muted" style="font-size:0.8rem; margin-top:4px;">${esc(res.praharClassical)}</div>
            </div>
            <div class="step-box">
              <div class="step-box-label">🪐 Ruling Grahas &amp; Matched Stems</div>
              <div><strong>Grahas:</strong> ${res.rulingGrahas.map((g) => entityLink('planet', g, g)).join(', ')}</div>
              <div class="muted font-mono" style="font-size:0.78rem; margin-top:6px;">
                Matched Keywords: ${res.matchedKeywords.length ? esc(res.matchedKeywords.join(', ')) : 'general dream reflection'}
              </div>
            </div>
          </div>

          <div class="step-box-label">📜 Classical Swapna Shastra Readings</div>
          ${res.panditReadings.map((pr) => `
            <div class="drishti-item" style="border-left-color:var(--marigold-bright);">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
                <strong>${esc(pr.title)}</strong>
                <span class="badge badge-neutral">${esc(pr.dosha)} · ${pr.grahas.map((g) => entityLink('planet', g, g)).join(', ')}</span>
              </div>
              <div style="margin-top:5px; line-height:1.55;">${esc(pr.text)}</div>
              ${pr.peacefulMeaning && pr.anxiousMeaning ? `
                <div class="muted" style="margin-top:4px; font-size:0.79rem;">
                  <strong>Peaceful:</strong> ${esc(pr.peacefulMeaning)} | <strong>Anxious:</strong> ${esc(pr.anxiousMeaning)}
                </div>
              ` : ''}
              <div class="muted" style="margin-top:5px; font-size:0.8rem;"><strong>Upay:</strong> ${esc(pr.upay)}</div>
            </div>
          `).join('')}

          <div class="step-box" style="margin-top:14px;">
            <div class="step-box-label">✨ Swapna Shanti Upay (Calming Traditional Actions)</div>
            <ul style="margin:4px 0 0; padding-left:18px;">
              ${res.remedies.map((rem) => `<li style="margin-bottom:4px;">${esc(rem)}</li>`).join('')}
            </ul>
          </div>
        </div>
      </div>
    ` : `
      <div class="empty-preview-card">
        <div class="badge badge-gold" style="margin-bottom:8px;">Instant Dream Meaning Preview</div>
        <h3 class="font-vedic" style="margin:4px 0 8px; font-size:1.08rem;">What Your Dream Reading Reveals</h3>
        <p class="muted" style="margin:0 0 10px;">Type a few words or tap quick symbols on the left—or tap any motif in the Dream Symbol Explorer below—to uncover:</p>
        <ul class="empty-preview-list">
          <li><strong>Deep Psychological &amp; Symbolic Meaning:</strong> Why your sleeping mind picked that imagery, plus calm vs. anxious contrast.</li>
          <li><strong>Life Area Signals:</strong> How the dream connects to work decisions, close relationships, and emotional rest.</li>
          <li><strong>Personal Chart Context &amp; Reflection Questions:</strong> Links gently to your active Dasha/Moon plus 3 waking questions to reflect on.</li>
        </ul>
        <button type="button" class="btn-primary" id="btn-preview-sample-dream">👁️ Preview Sample Dream</button>
      </div>
    `;

    container.innerHTML = `
      ${renderAboutSectionStrip('dream')}
      <div class="card" style="margin-bottom:16px;">
        <div class="card-title">
          <span>
            <span class="simple-only">🌙 Dream Meaning Finder (Plain &amp; Simple)</span>
            <span class="study-only">🌙 Dream Analysis — Swapna Shastra (स्वप्न शास्त्र)</span>
          </span>
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
            <span class="badge badge-saffron simple-only">Everyday Meanings &amp; Personal Insight</span>
            <span class="badge badge-saffron study-only">40+ Traditional Motifs &amp; Prahar Timing</span>
            ${readDetailBtn('dream', '📖 Read in Detail →')}
          </div>
        </div>
        <p class="muted simple-only" style="margin:4px 0 0;">Tell us what happened in your dream on the left to see an instant, jargon-free explanation on the right.</p>
        <p class="muted study-only" style="margin:4px 0 0;">Describe your dream or tap quick Vedic symbol chips on the left for classical Swapna Shastra, Prahar timing, and Graha linkage.</p>
      </div>

      <div class="split-layout">
        <div class="card split-left">
          <form id="dream-form">
            <div style="display:grid; gap:12px;">
              <div class="field">
                <label for="inp-dream-name">Name (Optional)</label>
                <input id="inp-dream-name" type="text" value="${esc(df.name)}" placeholder="Your Name" />
              </div>
              <div class="field">
                <label for="inp-dream-prahar">
                  <span class="simple-only">When Did You Have This Dream?</span>
                  <span class="study-only">Time of Dream (Prahar)</span>
                </label>
                <select id="inp-dream-prahar">${praharOptionsHtml}</select>
              </div>
              <div class="field">
                <label for="inp-dream-text">Dream Description</label>
                <textarea id="inp-dream-text" placeholder="Describe what you saw, felt, or experienced (e.g., walking near a calm river at sunrise, seeing a temple, or running late to an exam)...">${esc(df.dreamText)}</textarea>
              </div>
              <div>
                <div class="step-box-label" style="margin-bottom:6px;">
                  <span class="simple-only">Quick Symbols (Tap any that appeared)</span>
                  <span class="study-only">Quick Vedic Symbol Chips (Tap all that apply)</span>
                </div>
                <div class="pill-row">${chipsHtml}</div>
              </div>
              <div>
                <div class="step-box-label" style="margin-bottom:6px;">Emotional Tone Upon Waking</div>
                <div class="pill-row">${tonePillsHtml}</div>
              </div>
              <div id="dream-form-error" class="muted" style="color:var(--malefic); display:none;"></div>
              <div style="display:flex; gap:10px; flex-wrap:wrap; align-items:center;">
                <button type="submit" class="btn-primary" id="btn-analyze-dream" style="flex:1;">🌙 Analyze Dream</button>
                <button type="button" class="btn-secondary" id="btn-clear-dream">Clear</button>
              </div>
            </div>
          </form>
        </div>

        <div class="split-right">${resultsHtml}</div>
      </div>

      <!-- Interactive Dream Symbol Explorer Library -->
      <div class="card" style="margin-top:18px;">
        <div class="card-title">
          <span>📚 Explore Popular Dream Symbols (Tap Any Motif for Instant Meaning)</span>
          <span class="badge badge-gold">${exploreSymbols.length} Essential Motifs</span>
        </div>
        <p class="muted" style="margin:4px 0 12px;">Curious about a specific symbol even if you aren't typing a full dream yet? Click any card below to load its full peaceful vs. stressful breakdown and chart context above.</p>
        <div class="dream-explorer-grid">
          ${exploreSymbols.map((sym) => `
            <button type="button" class="dream-symbol-card" data-dream-explore="${esc(sym.id)}">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; width:100%;">
                <strong style="font-size:0.9rem; color:var(--text-primary); text-align:left;">${esc(sym.chip || sym.title.split(' (')[0])}</strong>
                <span class="badge badge-neutral" style="font-size:0.68rem;">${esc((sym.grahas || []).slice(0, 2).join(' · '))}</span>
              </div>
              <div class="muted" style="font-size:0.79rem; line-height:1.45; text-align:left;">${esc(sym.simplePeaceful)}</div>
            </button>
          `).join('')}
        </div>
      </div>
    `;
  }

  /**
   * 0. MY STORY — CALM EDITORIAL READING FEED (SIMPLE MODE DEFAULT)
   */
  function renderStoryPanel(state) {
    const container = document.getElementById('story-container');
    if (!container || !state.kundali || !state.panchang) return;

    const { kundali, panchang, gocharData } = state;
    const isUnk = Boolean(state.birthInput && state.birthInput.unknownTime);
    const nowJD = Eph.toJulianDayUTC(
      new Date().getUTCFullYear(), new Date().getUTCMonth() + 1, new Date().getUTCDate(),
      new Date().getUTCHours(), new Date().getUTCMinutes(), new Date().getUTCSeconds(), 0
    );
    const activeChain = Engine.findActiveDashaChain(kundali.dashaRoot, nowJD);
    const md = activeChain[0] || kundali.dashaRoot.periods[0];
    const ad = activeChain[1] || md;
    const simpleData = Engine.buildSimpleProfileContent(kundali, md, ad);
    const activeBlend = Engine.buildActiveDashaBlend(activeChain, kundali);
    const chapterInterp = Engine.interpretDashaPeriod(ad, kundali);

    const moonP = kundali.planets.Moon;
    const sunP = kundali.planets.Sun;
    const venusP = kundali.planets.Venus;
    const saturnP = kundali.planets.Saturn;
    const jupP = kundali.planets.Jupiter;
    const mercuryP = kundali.planets.Mercury;
    const h10 = kundali.houses[9];
    const h10Lord = kundali.planets[h10.lordId];
    const h7 = kundali.houses[6];
    const h7Lord = kundali.planets[h7.lordId];
    const h4Lord = kundali.planets[kundali.houses[3].lordId];
    const h2Lord = kundali.planets[kundali.houses[1].lordId];
    const h11Lord = kundali.planets[kundali.houses[10].lordId];

    const name = (state.birthInput && state.birthInput.name) || 'Friend';
    const b = state.birthInput;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const cityObj = Eph.CITY_PRESETS.find((c) => c.id === b.cityId);
    const cityLabel = cityObj ? cityObj.name.split(',')[0] : `${b.lat.toFixed(1)}°, ${b.lon.toFixed(1)}°`;
    const birthLine = `${b.day} ${months[b.month - 1]} ${b.year} · ${isUnk ? 'Time unknown' : `${String(b.hour).padStart(2, '0')}:${String(b.minute).padStart(2, '0')}`} · ${cityLabel}`;

    const tNum = panchang.tithi.number || 1;
    const daysToPurnima = tNum <= 15 ? (15 - tNum) : (45 - tNum);
    const daysToAmavasya = 30 - tNum;
    const nextMoonMilestone = daysToPurnima <= daysToAmavasya
      ? (daysToPurnima === 0 ? 'Full Moon (Purnima) today' : `Full Moon in ${daysToPurnima}d`)
      : (daysToAmavasya === 0 ? 'New Moon today' : `New Moon in ${daysToAmavasya}d`);

    const sqKey = state.storyQuestion || 'career';
    const STORY_ANSWERS = {
      career: {
        title: 'Career Forecast & Practical Focus',
        paragraphs: [...(simpleData.careerText || []).slice(0, 2)],
        planTip: `Current Move (${md.planet}–${ad.planet} through ${ad.endLabel}): Focus on ${moonP.nakshatra.careers.split(',').slice(0, 2).join(' or ')} and commit to one measurable milestone this quarter.`
      },
      love: {
        title: 'Relationships Forecast & Practical Focus',
        paragraphs: [...(simpleData.loveText || []).slice(0, 2)],
        planTip: `Current Move: With Venus in ${venusP.rashi.english} and Moon in ${moonP.rashi.english}, prioritize consistent everyday follow-through and honest communication.`
      },
      money: {
        title: 'Money Forecast & Financial Rhythm',
        paragraphs: [
          `In your chart, wealth grows steadily through compounding skills, clear agreements, and ${isUnk ? `${jupP.rashi.english}-style advisory or long-term investing` : `${(Engine.HOUSE_PLAIN_DOMAINS[h2Lord.d1House] || 'steady earning').split(',')[0]} and ${(Engine.HOUSE_PLAIN_DOMAINS[h11Lord.d1House] || 'trusted networks').split(',')[0]}`}.`,
          `Jupiter in ${jupP.rashi.english} rewards patience and structured planning over impulsive bets.`
        ],
        planTip: `Current Move: Automate monthly savings, double-check terms during Rahu Kaal (${panchang.rahuKaalWindow}), and invest in skills that compound.`
      },
      health: {
        title: 'Energy, Mindset & Rhythm',
        paragraphs: [...(simpleData.healthText || []).slice(0, 2)],
        planTip: `Current Move: Protect steady sleep and morning light, and schedule deep work during ${panchang.abhijitWindow}.`
      }
    };
    const activeAns = STORY_ANSWERS[sqKey] || STORY_ANSWERS.career;

    const storyChartVarga = isUnk ? 'Chandra' : 'D1';
    const storyHouse = state.storyLockedHouse || null;
    const storyHouseObj = storyHouse ? kundali.houses[storyHouse - 1] : null;
    const storyHouseNoteHtml = storyHouseObj
      ? `
        <div class="story-house-note">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:4px;">
            <strong>House ${storyHouseObj.house} · ${esc(storyHouseObj.plainDomain.split(',')[0])}</strong>
            <button type="button" class="fd-link-btn" data-switch-tab="kundali" style="font-size:0.78rem;">Open Full Birth Chart →</button>
          </div>
          <p style="margin:0; font-size:0.88rem; line-height:1.58; color:var(--text-secondary);">
            ${storyHouseObj.residents.length
              ? `${storyHouseObj.residents.map((r) => `${r.id} (${(PLANET_PLAIN_SIGNIF[r.id] || '').split(',')[0].toLowerCase()})`).join(' and ')} ${storyHouseObj.residents.length > 1 ? 'bring' : 'brings'} extra energy here—shaping how you experience ${esc(storyHouseObj.plainDomain)}.`
              : `No planets sit directly inside House ${storyHouseObj.house}, which means this area runs quietly through ${esc(storyHouseObj.lordId)} (in House ${storyHouseObj.lordPlacedHouse}) without extra friction.`}
          </p>
        </div>
      `
      : `<div class="story-chart-hint">Tap any house inside the chart to inspect what it represents.</div>`;

    const chartStyle = state.chartStyle || 'north';
    const outlook = state.timeframeOutlook || Engine.buildTimeframeOutlook(kundali, panchang, new Date().getFullYear());
    const sortedByDignity = Lore.PLANET_ORDER.map((pid) => kundali.planets[pid]).sort((a, b) => b.dignityScore - a.dignityScore);
    const strongestP = sortedByDignity[0];
    const challengeP = sortedByDignity[sortedByDignity.length - 1];
    const activeYogini = Engine.findActiveYoginiChain(kundali.yoginiRoot, nowJD);
    const curYogini = activeYogini[0] || kundali.yoginiRoot.periods[0];
    const subPeriods = Engine.generateSubDashas(md, toCalcTz(b));
    const adIdx = subPeriods.findIndex((p) => p.planet === ad.planet && Math.abs(p.startJD - ad.startJD) < 1);
    const nextAd = (adIdx >= 0 && subPeriods[adIdx + 1]) ? subPeriods[adIdx + 1] : null;
    const ak = kundali.jaimini && kundali.jaimini.atmakaraka;
    const amk = kundali.jaimini && kundali.jaimini.karakas && kundali.jaimini.karakas[1];
    const dk = kundali.jaimini && kundali.jaimini.karakas && kundali.jaimini.karakas[kundali.jaimini.karakas.length - 1];
    const activeYogaList = (kundali.yogas || []).slice(0, 3);
    const bn = state.numerology && state.numerology.birthNum;
    const ls = state.numerology && state.numerology.loShu;

    const unknownNoticeHtml = isUnk ? `
      <div class="unknown-time-notice">
        <strong>Birth Time Unknown — Limited Precision Mode:</strong> Because an exact birth time was not provided, your Ascendant (Rising Sign), house cusps, and time-sensitive divisional charts are not treated as exact. Your Moon sign (<strong>${esc(moonP.rashi.english)}</strong>), Janma Nakshatra (<strong>${esc(moonP.nakshatra.id)}</strong>), Sun sign, active Dashas, and Numerology remain reliable.
      </div>
    ` : '';

    // Standardized 9-Step Intent Spotlight when coming from Personality / Career / Love
    const focus = state.storyFocus;
    let spotlightHtml = '';
    if (focus === 'personality' || focus === 'career' || focus === 'love') {
      const cfgMap = {
        personality: {
          kicker: 'My Chart · Personality Overview',
          title: `Personality & Core Wiring for ${name}`,
          oneLiner: 'Understand your natural strengths, emotional habits, communication style, and growth edge from your calculated chart.',
          summaryStat: isUnk
            ? `${sunP.rashi.english} Sun · ${moonP.rashi.english} Moon · ${moonP.nakshatra.id} Nakshatra`
            : `${kundali.lagna.rashi.english} Rising · ${moonP.rashi.english} Moon · ${moonP.nakshatra.id} Nakshatra`,
          findings: [
            `Core Strength: ${simpleData.aboutParagraph1}`,
            `Strongest Supporting Planet: ${strongestP.id} in ${strongestP.rashi.english} (${strongestP.dignity}), amplifying ${(PLANET_PLAIN_SIGNIF[strongestP.id] || 'steadiness').split(',').slice(0, 2).join(' and ').toLowerCase()}.`,
            `Emotional Rhythm: ${moonP.rashi.english} Moon paired with ${mercuryP.rashi.english} Mercury gives a ${mercuryP.rashi.traits.split(',').slice(0, 2).join(' and ').toLowerCase()} voice.`
          ],
          interpretation: `Your watchout area lies around ${challengeP.id} in ${challengeP.rashi.english}: pacing decisions around ${(PLANET_PLAIN_SIGNIF[challengeP.id] || 'balance').split(',')[0].toLowerCase()} turns pressure into lasting wisdom.`,
          factsLine: `${isUnk ? 'Lagna: Unknown birth time' : `Lagna: ${kundali.lagna.rashi.id} (${kundali.lagna.dms})`} · Moon: ${moonP.rashi.id} (${moonP.dms}) · Nakshatra: ${moonP.nakshatra.id} Pada ${moonP.pada} · Atmakaraka: ${ak ? ak.planetId : 'Sun'}`,
          deeper: [
            { label: 'Inspect Full D1 Birth Chart', tab: 'kundali', focus: null },
            { label: `Read ${moonP.nakshatra.id} Nakshatra Guide`, tab: 'encyclopedia', focus: 'nakshatras' }
          ],
          related: [
            { label: 'Career Insights', tab: 'story', focus: 'career' },
            { label: 'Numerology Profile', tab: 'numerology', focus: null }
          ]
        },
        career: {
          kicker: 'My Chart · Career Insights',
          title: `Career & Work Direction for ${name}`,
          oneLiner: 'See your natural work style, key career-supporting placements, and how your current planetary period activates growth.',
          summaryStat: isUnk
            ? `Saturn in ${saturnP.rashi.english} · Active: ${md.planet}–${ad.planet}`
            : `10th Lord ${h10.lordId} in H${h10Lord.d1House} · Active: ${md.planet}–${ad.planet}`,
          findings: [
            `Work Tendencies: ${(simpleData.careerText && simpleData.careerText[0]) || ''}`,
            `Professional Leverage: ${(simpleData.careerText && simpleData.careerText[1]) || `Natural alignment with ${moonP.nakshatra.careers.split(',').slice(0, 3).join(', ')}.`}`,
            `Dasha Timing Impact: Through ${ad.endLabel}, your ${md.planet}–${ad.planet} chapter spotlights ${(Engine.HOUSE_PLAIN_DOMAINS[kundali.planets[ad.planet].d1House] || 'steady skill').split(',')[0]}.`
          ],
          interpretation: activeYogaList.length
            ? `Your chart carries active combinations (${activeYogaList.map((y) => y.name).join(', ')}) alongside Amatyakaraka ${amk ? amk.planetId : 'Mercury'}, rewarding depth and consistent ownership.`
            : `Steady execution through Saturn in ${saturnP.rashi.english} compounds over time—prioritize roles that value long-term trust over quick hype.`,
          factsLine: `10th House: ${h10.rashi.id} (Lord ${h10.lordId} in H${h10Lord.d1House}) · D10 Ascendant: ${kundali.vargas.D10 ? Lore.RASHIS[kundali.vargas.D10.ascSign].id : 'Calculated'} · Saturn H${saturnP.d1House} · Amatyakaraka: ${amk ? amk.planetId : 'Mercury'}`,
          deeper: [
            { label: 'Explore D10 Career Chart (Varga)', tab: 'varga', focus: null },
            { label: 'View Complete Dasha Timeline', tab: 'dasha', focus: null }
          ],
          related: [
            { label: 'My Story & Snapshot', tab: 'story', focus: null },
            { label: 'Active Yogas & House Strength', tab: 'yogas', focus: null }
          ]
        },
        love: {
          kicker: 'My Chart · Relationships & Marriage',
          title: `Love & Relationship Patterns for ${name}`,
          oneLiner: 'Explore emotional resonance, partnership expectations, relationship timing, and two-person compatibility.',
          summaryStat: isUnk
            ? `Venus in ${venusP.rashi.english} · Moon in ${moonP.rashi.english}`
            : `7th Lord ${h7.lordId} in H${h7Lord.d1House} · Venus in ${venusP.rashi.english}`,
          findings: [
            `Relationship Pattern: ${(simpleData.loveText && simpleData.loveText[0]) || ''}`,
            `Emotional Resonance: ${(simpleData.loveText && simpleData.loveText[1]) || `Venus in ${venusP.rashi.english} and Moon in ${moonP.rashi.english} thrive on steady emotional honesty.`}`,
            `Current Relationship Chapter: Active ${md.planet}–${ad.planet} cycle influences patience, priorities, and mutual expectations.`
          ],
          interpretation: 'Healthy compatibility evaluates the whole picture—emotional temperament (Moon & Graha Maitri), communication, and D9 Navamsa harmony—never a single isolated rule.',
          factsLine: `Venus: ${venusP.rashi.id} (H${venusP.d1House}) · Moon: ${moonP.rashi.id} · 7th House: ${h7.rashi.id} (Lord ${h7.lordId} in H${h7Lord.d1House}) · D9 Lagna: ${kundali.vargas.D9 ? Lore.RASHIS[kundali.vargas.D9.ascSign].id : 'Calculated'} · Darakaraka: ${dk ? dk.planetId : 'Venus'}`,
          deeper: [
            { label: 'Open 36-Point Kundali Milan', tab: 'milan', focus: null },
            { label: 'Explore D9 Navamsa Chart', tab: 'varga', focus: null }
          ],
          related: [
            { label: 'Personality Overview', tab: 'story', focus: 'personality' },
            { label: 'Current Planetary Period', tab: 'dasha', focus: 'current' }
          ]
        }
      };
      const c = cfgMap[focus];
      const iconFn = (n, s) => (global.JyotishIcons ? global.JyotishIcons.svg(n, s || 15) : '');
      spotlightHtml = `
        <article class="feature-page card" aria-label="${esc(c.title)}">
          <div class="feature-head">
            <div>
              <div class="feature-kicker">${esc(c.kicker)}</div>
              <h2 class="feature-title">${esc(c.title)}</h2>
              <p class="feature-one-liner">${esc(c.oneLiner)}</p>
            </div>
            <button type="button" class="btn-secondary btn-compact" data-switch-tab="story">← Back to My Chart Overview</button>
          </div>
          ${unknownNoticeHtml}
          <div class="feature-summary-band">
            <div class="step-box-label" style="margin-bottom:4px;">Personalized Summary (Calculated Basis)</div>
            <strong style="font-size:1rem;">${esc(c.summaryStat)}</strong>
          </div>
          <div class="grid-2">
            <div>
              <h3 class="font-vedic" style="margin:0 0 8px; font-size:1.15rem;">Main Findings</h3>
              <ul style="margin:0; padding-left:18px; display:flex; flex-direction:column; gap:8px; font-size:0.9rem; line-height:1.56;">
                ${c.findings.map((f) => `<li>${esc(f)}</li>`).join('')}
              </ul>
            </div>
            <div>
              <h3 class="font-vedic" style="margin:0 0 8px; font-size:1.15rem;">Interpretation &amp; Guidance</h3>
              <p class="prose-block" style="margin:0 0 10px; font-size:0.92rem;">${esc(c.interpretation)}</p>
              <div class="story-facts-bar study-only" style="margin-top:8px;">
                <span class="story-facts-label">Supporting Calculations:</span>
                <span class="font-mono" style="font-size:0.78rem;">${esc(c.factsLine)}</span>
              </div>
              <p class="muted simple-only" style="margin:6px 0 0; font-size:0.8rem;">Switch to <strong>Pandit View</strong> in the header to inspect full planetary degrees, house lordships, and aspects.</p>
            </div>
          </div>
          <div class="feature-deeper-grid">
            <div class="step-box">
              <div class="step-box-label">Explore Deeper</div>
              <div style="display:flex; flex-wrap:wrap; gap:8px; margin-top:6px;">
                ${c.deeper.map((d) => `<button type="button" class="btn-secondary btn-compact" data-switch-tab="${esc(d.tab)}" data-switch-focus="${esc(d.focus || '')}">${esc(d.label)} →</button>`).join('')}
              </div>
            </div>
            <div class="step-box">
              <div class="step-box-label">Related Topics</div>
              <div style="display:flex; flex-wrap:wrap; gap:8px; margin-top:6px;">
                ${c.related.map((r) => `<button type="button" class="btn-secondary btn-compact" data-switch-tab="${esc(r.tab)}" data-switch-focus="${esc(r.focus || '')}">${esc(r.label)} →</button>`).join('')}
              </div>
            </div>
          </div>
          <div class="feature-action-row">
            <span class="muted" style="font-size:0.78rem;">Traditional Vedic interpretive guide paired with calculated sidereal positions.</span>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="btn-secondary btn-compact" data-switch-tab="profile">${iconFn('bookmark', 14)} <span>Save in Profile</span></button>
              <button type="button" class="btn-secondary btn-compact" data-action="share-url-trigger">${iconFn('share2', 14)} <span>Share Link</span></button>
              <button type="button" class="btn-secondary btn-compact" data-action="download-vibe">${iconFn('printer', 14)} <span>Download Card</span></button>
            </div>
          </div>
        </article>
      `;
    }

    const chartCardHtml = `
      <div id="story-chart-dasha-section" class="story-card">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:10px;">
          <h3 class="font-vedic story-section-title" style="margin:0;">${isUnk ? 'Moon Chart (Chandra)' : 'Birth Chart (D1 Lagna)'}</h3>
          <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
            <div class="chart-style-toggle" role="group" aria-label="Chart Style">
              <button type="button" class="cal-btn ${chartStyle === 'north' ? 'active' : ''}" data-chart-style="north">North</button>
              <button type="button" class="cal-btn ${chartStyle === 'south' ? 'active' : ''}" data-chart-style="south">South</button>
            </div>
            <button type="button" class="btn-secondary btn-compact" data-switch-tab="kundali">Open Full Birth Chart →</button>
          </div>
        </div>
        <div id="story-kundali-svg" class="story-chart-compact"></div>
        <div class="story-chart-legend">
          <span><i class="aspect-swatch" style="background:#10B981;"></i> Supportive</span>
          <span><i class="aspect-swatch" style="background:#7C3AED;"></i> Effort</span>
          <span><i class="aspect-swatch" style="background:#DC2626;"></i> Drive</span>
          <span><i class="hkey-swatch hkey-locked"></i> Selected</span>
        </div>
        ${storyHouseNoteHtml}
      </div>
    `;

    const numerologyCardHtml = `
      <section id="story-numerology" class="story-card" style="margin-top:12px;" aria-label="Numerology Snapshot">
        <div class="card-title">
          <span>Your Numerology &amp; Lo Shu</span>
          <button type="button" class="btn-secondary btn-compact" data-switch-tab="numerology">Open Numerology →</button>
        </div>
        ${bn ? `
          <div class="grid-3" style="margin-top:8px;">
            <div class="step-box"><div class="step-box-label">Birth (Mulank)</div><strong>#${bn.mulank} · ${esc(bn.mulankInfo.planet)}</strong></div>
            <div class="step-box"><div class="step-box-label">Destiny (Bhagyank)</div><strong>#${bn.bhagyank} · ${esc(bn.bhagyankInfo.planet)}</strong></div>
            <div class="step-box"><div class="step-box-label">Personal Year</div><strong>Year ${bn.personalYear}</strong></div>
          </div>
          <p class="muted" style="margin:8px 0 0; font-size:0.86rem; line-height:1.55;">
            <strong>Year Focus:</strong> ${esc(bn.pyInfo.yearFocus)}
            ${ls ? `<br/><strong>Lo Shu Balance:</strong> Missing digit(s): <strong>${ls.missingDigitsList.join(', ') || 'None (Full 1–9 Grid)'}</strong>.` : ''}
          </p>
        ` : '<div class="muted">Numerology data updates when birth date is computed.</div>'}
      </section>
    `;

    const deityHtml = `
      <section id="story-deity-affinity" style="margin-top:12px;" aria-label="Personal Deity Affinity">
        ${renderDeityAffinityCardHtml(kundali, state)}
      </section>
    `;

    const ratnaHtml = `
      <section style="margin-top:12px;" aria-label="Gemstones and Remedies">
        ${renderRatnaCardHtml(kundali, state)}
      </section>
    `;

    if (spotlightHtml) {
      container.innerHTML = `
        ${spotlightHtml}
        <section class="story-identity-strip" aria-label="Personal Greeting">
          <div class="story-id-left">
            <div class="story-id-title-row">
              <h2 class="story-id-title font-vedic">Welcome, ${esc(name)}</h2>
              <span class="badge badge-gold font-mono" style="font-size:0.72rem;">${esc(birthLine)}</span>
            </div>
          </div>
          <div class="story-share-actions">
            <button type="button" class="btn-secondary btn-compact" data-open-birth-modal="1">Edit</button>
            <button type="button" class="btn-secondary btn-compact" data-switch-tab="profile">Switch Person</button>
            <button type="button" class="btn-secondary btn-compact" data-switch-tab="story" data-switch-focus="">Full Story Reading →</button>
          </div>
        </section>
        ${chartCardHtml}
      `;
    } else {
      container.innerHTML = `
        <!-- QUIET EDITORIAL HEADER STRIP -->
        <section class="story-identity-strip" aria-label="Personal Reading Header">
          <div class="story-id-left">
            <div class="story-id-title-row">
              <h2 class="story-id-title font-vedic">${esc(name)}’s Reading</h2>
              <span class="badge badge-gold font-mono" style="font-size:0.72rem;">${esc(birthLine)}</span>
            </div>
            <div class="story-id-triad">
              <span>${isUnk ? 'Time unknown (Ascendant approximate)' : `${kundali.lagna.rashi.symbol} ${esc(kundali.lagna.rashi.english)} Rising`}</span>
              <span aria-hidden="true">·</span>
              <span>${moonP.rashi.symbol} ${esc(moonP.rashi.english)} Moon</span>
              <span aria-hidden="true">·</span>
              <span>${esc(moonP.nakshatra.id)} (${esc(simpleData.vibe.namakshar)})</span>
            </div>
          </div>
          <div class="story-share-actions">
            <button type="button" class="btn-secondary btn-compact" data-open-birth-modal="1">Edit</button>
            <button type="button" class="btn-secondary btn-compact" data-switch-tab="profile">Switch Person</button>
            <button type="button" class="btn-secondary btn-compact" id="btn-replay-ig-story">▶ Visual Recap</button>
            <button type="button" class="btn-secondary btn-compact" data-ls-action="share-safe">Share Summary</button>
            <button type="button" class="btn-primary btn-compact" data-ls-action="print-story">PDF</button>
          </div>
        </section>

        <!-- "STARS GET ME" INSPIRED CALM EDITORIAL FIRST READING (STICKY LEFT NAV + 5 SECTIONS) -->
        ${global.JyotishLifeStory ? global.JyotishLifeStory.renderEditorialReadingHtml(state, { chartCardHtml, numerologyCardHtml, ratnaHtml, deityHtml }) : `${chartCardHtml}${numerologyCardHtml}${deityHtml}${ratnaHtml}`}
      `;
    }

    function toCalcTz(inp) { return (inp && Number.isFinite(inp.tz)) ? inp.tz : 5.75; }

    const svgMount = document.getElementById('story-kundali-svg');
    if (svgMount && global.JyotishChartSVG) {
      ChartSVG.renderChart(svgMount, kundali, {
        chartStyle,
        vargaKey: storyChartVarga,
        lockedHouse: storyHouse,
        showGochar: false,
        aspectFilters: { supportive: true, karmic: true, friction: true, shadow: true },
        aspectDisplayMode: 'selected',
        onHouseHover: (hNum, ev, vk) => showHouseTooltip(hNum, ev, vk || storyChartVarga, kundali),
        onHouseMove: (ev) => moveHouseTooltip(ev),
        onHouseLeave: hideHouseTooltip,
        onPlanetHover: (pid, hNum, ev, vk) => showPlanetTooltip(pid, hNum, ev, vk || storyChartVarga, kundali),
        onPlanetMove: (ev) => moveHouseTooltip(ev),
        onHouseClick: (hNum) => {
          const prevY = window.scrollY;
          state.storyLockedHouse = state.storyLockedHouse === hNum ? null : hNum;
          renderStoryPanel(state);
          window.requestAnimationFrame(() => window.scrollTo(0, prevY));
        },
        onPlanetClick: (pid) => openReferenceDrawer('planet', pid, kundali)
      });
    }
  }

  /**
   * 8. EXPLORE HUB (General Exploration & Mobile Explore Navigation)
   */
  function renderExploreHubPanel(state) {
    const mount = document.getElementById('explore-hub-container');
    if (!mount) return;
    const icon = (n, s) => (global.JyotishIcons ? global.JyotishIcons.svg(n, s || 16) : '');
    const groups = [
      {
        title: 'Predictions & Timing',
        icon: 'calendar',
        desc: 'Track current planetary eras, live sky transits, and daily through yearly cycles.',
        links: [
          { label: 'Current Period & Full Dashas (120y / 36y)', tab: 'dasha', focus: 'current' },
          { label: 'Daily, Week, Month & Yearly Varshaphal', tab: 'daily', focus: null },
          { label: 'Live Planetary Transits (Gochar)', tab: 'varga', focus: 'gochar' },
          { label: 'Cosmic Wire & Panchang Wire', tab: 'news', focus: null }
        ]
      },
      {
        title: 'Numerology & Lo Shu Grid',
        icon: 'hash',
        desc: 'Explore Birth Number (Mulank), Destiny Number (Bhagyank), Lo Shu magic square, and name vibrations.',
        links: [
          { label: 'Birth, Destiny & Personal Year Numbers', tab: 'numerology', focus: null },
          { label: 'Browse Any Date Without Changing Your Chart', tab: 'numerology', focus: null }
        ]
      },
      {
        title: 'Compatibility & Life Tools',
        icon: 'heart',
        desc: 'Compare charts for relationship harmony or decode vivid dreams using Swapna Shastra.',
        links: [
          { label: 'Kundali Milan (36-Point Ashta Koota Match)', tab: 'milan', focus: null },
          { label: 'Dream Interpretation (Swapna Shastra)', tab: 'dream', focus: null },
          { label: 'Lal Kitab Houses, Debts & Remedies', tab: 'lalkitab', focus: null }
        ]
      },
      {
        title: 'Learn Vedic Astrology',
        icon: 'bookOpen',
        desc: 'Plain-English educational guides connected directly to planets, houses, Rashis, and Nakshatras.',
        links: [
          { label: 'Vedic Astrology Fundamentals (15 Guides)', tab: 'encyclopedia', focus: 'guides' },
          { label: '9 Planets (Navagraha) Encyclopedia', tab: 'encyclopedia', focus: 'planets' },
          { label: '12 Houses (Bhavas) Reference', tab: 'encyclopedia', focus: 'bhavas' },
          { label: '27 Nakshatras & 12 Rashis Lookup', tab: 'encyclopedia', focus: 'nakshatras' }
        ]
      }
    ];

    mount.innerHTML = `
      <div class="feature-page">
        <div class="feature-head">
          <div>
            <div class="feature-kicker">Explore Jyotish Vidya Peeth</div>
            <h2 class="feature-title">Browse All Astrology, Timing, Numerology &amp; Learning Tools</h2>
            <p class="feature-one-liner">Explore any tool or study guide freely at your own pace—no signup or technical background required.</p>
          </div>
          <button type="button" class="btn-primary btn-compact" data-switch-tab="story">Open My Chart Overview →</button>
        </div>
        <div class="explore-hub-grid">
          ${groups.map((g) => `
            <div class="card">
              <div class="card-title" style="margin-bottom:4px;">
                <span class="icon-label">${icon(g.icon, 18)}<span>${esc(g.title)}</span></span>
              </div>
              <p class="muted" style="margin:0 0 12px; font-size:0.86rem;">${esc(g.desc)}</p>
              <div style="display:flex; flex-direction:column; gap:8px;">
                ${g.links.map((lk) => `
                  <button type="button" class="btn-secondary" style="justify-content:space-between; width:100%; text-align:left;" data-switch-tab="${esc(lk.tab)}" data-switch-focus="${esc(lk.focus || '')}">
                    <span>${esc(lk.label)}</span>
                    ${icon('chevronRight', 15)}
                  </button>
                `).join('')}
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  /**
   * 9. UNIFIED PROFILE DESTINATION (Profiles, Reports, Preferences, Privacy)
   */
  function renderProfilePanel(state) {
    const mount = document.getElementById('profile-container');
    if (!mount) return;
    const icon = (n, s) => (global.JyotishIcons ? global.JyotishIcons.svg(n, s || 15) : '');
    const b = state.birthInput || {};
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const cityObj = Eph.CITY_PRESETS.find((c) => c.id === b.cityId);
    const cityLabel = cityObj ? cityObj.name : `${Number(b.lat || 0).toFixed(2)}, ${Number(b.lon || 0).toFixed(2)}`;
    const pad = (n) => String(n).padStart(2, '0');
    const timeDisp = (b.unknownTime || b.hour == null) ? 'Unknown (Moon Chart reference)' : `${pad(b.hour)}:${pad(b.minute)}`;
    const bs = Eph.adToBs(b.year || 1995, b.month || 5, b.day || 15);

    let savedList = [];
    let pinnedList = [];
    try { savedList = JSON.parse(localStorage.getItem('jyotish_saved_profiles_v1') || '[]'); } catch (_) {}
    try { pinnedList = JSON.parse(localStorage.getItem('jyotish_pinned_insights_v1') || '[]'); } catch (_) {}

    const savedHtml = savedList.length
      ? savedList.map((p) => `
          <div class="step-box" style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
            <div>
              <strong>${esc(p.name)}</strong>
              <div class="muted font-mono" style="font-size:0.75rem;">${esc(p.summary || '')}</div>
            </div>
            <div style="display:flex; gap:6px;">
              <button type="button" class="btn-secondary btn-compact" data-load-profile="${esc(p.id)}">Load</button>
              <button type="button" class="btn-secondary btn-compact" data-delete-profile="${esc(p.id)}" title="Delete saved chart">${icon('trash', 13)}</button>
            </div>
          </div>
        `).join('')
      : '<p class="muted" style="margin:0; font-size:0.85rem;">No additional profiles saved yet. Save up to 5 charts locally in your browser.</p>';

    const pinsHtml = pinnedList.length
      ? pinnedList.slice(0, 6).map((pin) => `
          <div class="step-box" style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
            <div>
              <strong style="font-size:0.86rem;">${esc(pin.title)}</strong>
              <div class="muted" style="font-size:0.8rem;">${esc(pin.summary)}</div>
            </div>
            <button type="button" class="btn-secondary btn-compact" data-delete-pin="${esc(pin.id)}" title="Remove note">${icon('x', 13)}</button>
          </div>
        `).join('')
      : '<p class="muted" style="margin:0; font-size:0.85rem;">You haven’t pinned any chart insights yet. Use Pin buttons in Study Mode to build personal reports.</p>';

    mount.innerHTML = `
      <div class="feature-page">
        <div class="feature-head">
          <div>
            <div class="feature-kicker">Profile &amp; Settings</div>
            <h2 class="feature-title">Birth Profiles, Saved Notes, Preferences &amp; Privacy</h2>
            <p class="feature-one-liner">Manage your saved birth details, view depth, visual theme, calculation methods, and local browser privacy controls.</p>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="btn-primary btn-compact" data-open-birth-modal="1">${icon('edit3', 14)} <span>Edit Birth Details</span></button>
            <button type="button" class="btn-secondary btn-compact" id="btn-profile-print">${icon('printer', 14)} <span>Print A4 Patrika</span></button>
          </div>
        </div>

        <div class="profile-section-grid">
          <section class="card" aria-label="Active Birth Profile">
            <div class="card-title">
              <span class="icon-label">${icon('user', 17)}<span>Active Birth Profile</span></span>
              <span class="badge badge-gold">Local Only</span>
            </div>
            <div class="step-box" style="margin-bottom:12px;">
              <strong style="font-size:1.05rem;">${esc(b.name || 'My Chart')}</strong>
              <div class="muted font-mono" style="font-size:0.8rem; margin-top:4px;">
                Date: ${b.day} ${months[(b.month || 1) - 1]} ${b.year} A.D. (${bs.year} ${bs.monthName} ${bs.day} B.S.)<br/>
                Time: ${esc(timeDisp)}<br/>
                Location: ${esc(cityLabel)}
              </div>
            </div>
            <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:14px;">
              <button type="button" class="btn-secondary btn-compact" id="btn-save-profile-card" data-open-birth-modal="1">Switch / Save Profiles</button>
              <button type="button" class="btn-secondary btn-compact" data-action="share-url-trigger">${icon('share2', 14)} <span>Copy Share Link</span></button>
            </div>
            <h4 style="margin:0 0 8px; font-size:0.9rem;">Saved Browser Profiles (${savedList.length}/5)</h4>
            <div style="display:flex; flex-direction:column; gap:8px;">${savedHtml}</div>
          </section>

          <section class="card" aria-label="Preferences and Calculation Settings">
            <div class="card-title">
              <span class="icon-label">${icon('sliders', 17)}<span>Preferences &amp; Calculations</span></span>
            </div>
            <div style="display:flex; flex-direction:column; gap:14px;">
              <div>
                <div class="step-box-label" style="margin-bottom:6px;">Default Detail Level</div>
                <div style="display:flex; gap:8px;">
                  <button type="button" class="btn-secondary btn-compact ${state.mode === 'simple' ? 'active' : ''}" style="${state.mode === 'simple' ? 'border-color:var(--saffron); background:var(--saffron-soft); font-weight:600;' : ''}" data-profile-mode="simple">Simple View (Plain English)</button>
                  <button type="button" class="btn-secondary btn-compact ${state.mode === 'study' ? 'active' : ''}" style="${state.mode === 'study' ? 'border-color:var(--saffron); background:var(--saffron-soft); font-weight:600;' : ''}" data-profile-mode="study">Pandit View (Technical)</button>
                </div>
              </div>
              <div>
                <div class="step-box-label" style="margin-bottom:6px;">Appearance Theme</div>
                <div style="display:flex; gap:8px;">
                  <button type="button" class="btn-secondary btn-compact" style="${state.theme === 'parchment' ? 'border-color:var(--saffron); background:var(--saffron-soft); font-weight:600;' : ''}" data-profile-theme="parchment">${icon('sun', 14)} <span>Light (Cream)</span></button>
                  <button type="button" class="btn-secondary btn-compact" style="${state.theme === 'night' ? 'border-color:var(--saffron); background:var(--saffron-soft); font-weight:600;' : ''}" data-profile-theme="night">${icon('moon', 14)} <span>Dark (Charcoal)</span></button>
                </div>
              </div>
              <div>
                <div class="step-box-label" style="margin-bottom:6px;">Kundali Chart Geometry</div>
                <div style="display:flex; gap:8px;">
                  <button type="button" class="btn-secondary btn-compact" style="${(state.chartStyle || 'north') === 'north' ? 'border-color:var(--saffron); background:var(--saffron-soft); font-weight:600;' : ''}" data-profile-chartstyle="north">North Indian (Diamond)</button>
                  <button type="button" class="btn-secondary btn-compact" style="${state.chartStyle === 'south' ? 'border-color:var(--saffron); background:var(--saffron-soft); font-weight:600;' : ''}" data-profile-chartstyle="south">South Indian (Square)</button>
                </div>
              </div>
              <div class="grid-2">
                <div class="field" style="margin:0;">
                  <label for="profile-ayanamsa">Ayanamsa</label>
                  <select id="profile-ayanamsa">
                    <option value="lahiri" ${(b.ayanamsaMode || 'lahiri') === 'lahiri' ? 'selected' : ''}>Chitrapaksha (Lahiri)</option>
                    <option value="kp" ${b.ayanamsaMode === 'kp' ? 'selected' : ''}>KP (Krishnamurti)</option>
                    <option value="raman" ${b.ayanamsaMode === 'raman' ? 'selected' : ''}>B.V. Raman</option>
                  </select>
                </div>
                <div class="field" style="margin:0;">
                  <label for="profile-node">Lunar Nodes (Rahu/Ketu)</label>
                  <select id="profile-node">
                    <option value="mean" ${!b.trueNode ? 'selected' : ''}>Mean Node</option>
                    <option value="true" ${b.trueNode ? 'selected' : ''}>True Node</option>
                  </select>
                </div>
              </div>
            </div>
          </section>
        </div>

        <div class="profile-section-grid">
          <section class="card" aria-label="Saved Reports and Notes">
            <div class="card-title">
              <span class="icon-label">${icon('bookmark', 17)}<span>Saved Insights &amp; Study Notes (${pinnedList.length})</span></span>
              <button type="button" class="btn-secondary btn-compact" id="btn-profile-open-notes">Open Full Notebook →</button>
            </div>
            <div style="display:flex; flex-direction:column; gap:8px;">${pinsHtml}</div>
          </section>

          <section class="card" aria-label="Privacy and Data Controls">
            <div class="card-title">
              <span class="icon-label">${icon('shield', 17)}<span>Privacy &amp; Data Controls</span></span>
            </div>
            <p class="muted" style="margin:0 0 12px; font-size:0.86rem; line-height:1.56;">
              No account or login is required. Your saved profiles and study notes live locally inside your browser’s <code>localStorage</code>. Explicit chart, Milan, and Dream form submissions send lightweight usage telemetry to improve calculation clarity.
            </p>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="btn-secondary btn-compact" data-open-detail="privacy">Privacy Policy</button>
              <button type="button" class="btn-secondary btn-compact" data-open-detail="methodology">Calculation Methodology</button>
              <button type="button" class="btn-secondary btn-compact" id="btn-profile-clear-data" style="color:var(--malefic); border-color:var(--malefic);">${icon('trash', 13)} <span>Clear Local Data &amp; Reset</span></button>
            </div>
          </section>
        </div>
      </div>
    `;
  }

  /**
   * 0B. FRONT DOOR LIVE SKY, NUMBER SPARK & INTERACTIVE VISUAL SHOWCASE
   */
  function renderFrontDoorLiveNumber(birthNum) {
    const el = document.getElementById('fd-live-num-pill');
    if (!el || !birthNum) return;
    const mInfo = birthNum.mulankInfo || {};
    el.innerHTML = `✨ Birth #<strong>${birthNum.mulank}</strong> (${esc(mInfo.planet)}) · Path #<strong>${birthNum.bhagyank}</strong>`;
  }

  function renderFrontDoorShowcase(state) {
    const pk = state.fdPreviewKundali || state.kundali;
    if (!pk) return;
    const isCustomPreview = Boolean(state.fdPreviewIsCustom);
    const pName = (state.fdPreviewName && state.fdPreviewName.trim()) || '';
    const isUnk = Boolean(state.fdPreviewUnknownTime);
    const b = pk.birthInput || {};
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const cityObj = Eph.CITY_PRESETS.find((c) => c.id === b.cityId);
    const cityLabel = cityObj ? cityObj.name.split(',')[0] : `${(b.lat || 27.72).toFixed(1)}°, ${(b.lon || 85.32).toFixed(1)}°`;
    const dateLabel = b.year ? `${b.day} ${months[(b.month || 1) - 1]} ${b.year}` : '';

    const wheelMount = document.getElementById('fd-sky-wheel-mount');
    if (wheelMount && global.JyotishChartSVG && typeof ChartSVG.renderBirthSkyWheel === 'function') {
      ChartSVG.renderBirthSkyWheel(wheelMount, pk, {
        year: b.year || 1995,
        unknownTime: isUnk
      });
    }

    const statusBadge = document.getElementById('fd-preview-status-badge');
    if (statusBadge) {
      statusBadge.textContent = pName
        ? `LIVE SKY · ${pName.toUpperCase()} (${b.year || ''})`
        : (isCustomPreview ? `LIVE BIRTH SKY · ${b.year || ''}` : `SAMPLE BIRTH SKY · ${b.year || 1995}`);
    }

    const metaEl = document.getElementById('fd-wheel-meta');
    if (metaEl) {
      const moonP = pk.planets.Moon;
      const ascPart = isUnk ? 'Time unknown (horizon approximate)' : `${pk.lagna.rashi.english} Rising`;
      metaEl.textContent = `${dateLabel} · ${cityLabel} · ${moonP.rashi.english} Moon (${moonP.nakshatra.id}) · ${ascPart}`;
    }
  }

  function renderFrontDoorSampleSection(state) {
    const grid = document.getElementById('fd-sample-reading-grid');
    if (!grid) return;
    const sampleInput = {
      name: 'Sample Scholar Chart',
      year: 1990,
      month: 11,
      day: 12,
      hour: 9,
      minute: 15,
      second: 0,
      unknownTime: false,
      lat: 28.6139,
      lon: 77.2090,
      tz: 5.5,
      ayanamsaMode: 'lahiri',
      trueNode: false,
      cityId: 'new_delhi'
    };
    const sk = state._cachedLandingSampleKundali || (state._cachedLandingSampleKundali = Engine.analyzeKundali(sampleInput));
    const nowJD = Eph.toJulianDayUTC(
      new Date().getUTCFullYear(), new Date().getUTCMonth() + 1, new Date().getUTCDate(),
      new Date().getUTCHours(), new Date().getUTCMinutes(), new Date().getUTCSeconds(), 0
    );
    const chain = Engine.findActiveDashaChain(sk.dashaRoot, nowJD);
    const md = chain[0] || sk.dashaRoot.periods[0];
    const ad = chain[1] || md;
    const simple = Engine.buildSimpleProfileContent(sk, md, ad);
    const moonP = sk.planets.Moon;
    const sunP = sk.planets.Sun;

    grid.innerHTML = `
      <div class="landing-sample-grid">
        <div class="landing-card">
          <div class="story-kicker">CALCULATED FACTS (12 NOV 1990 · NEW DELHI)</div>
          <div class="landing-sample-facts">
            <div><span>Ascendant (Lagna)</span><strong>${sk.lagna.rashi.symbol} ${esc(sk.lagna.rashi.english)} (${esc(sk.lagna.rashi.id)})</strong></div>
            <div><span>Moon Sign (Rashi)</span><strong>${moonP.rashi.symbol} ${esc(moonP.rashi.english)} · ${esc(moonP.nakshatra.id)}</strong></div>
            <div><span>Sun Sign</span><strong>${sunP.rashi.symbol} ${esc(sunP.rashi.english)} (H${sunP.d1House})</strong></div>
            <div><span>Active Dasha Chapter</span><strong>⏳ ${esc(md.planet)} – ${esc(ad.planet)} (until ${esc(ad.endLabel)})</strong></div>
          </div>
        </div>
        <div class="landing-card">
          <div class="story-kicker">PLAIN-ENGLISH INTERPRETATION EXCERPT</div>
          <p style="margin:6px 0 8px; line-height:1.6;">${esc(simple.aboutParagraph1)}</p>
          <p class="muted" style="margin:0; font-size:0.86rem; line-height:1.58;"><strong>Career Direction:</strong> ${esc((simple.careerText && simple.careerText[0]) || '')}</p>
        </div>
      </div>
    `;
  }

  /**
   * 0C. INSTAGRAM-STYLE VERTICAL STORY RECAP OVERLAY (5 SLIDES)
   */
  function buildIgStorySlides(state) {
    const { kundali, panchang, gocharData, numerology } = state;
    if (!kundali || !panchang) return [];

    const name = (state.birthInput && state.birthInput.name) || 'Friend';
    const isUnk = Boolean(state.birthInput && state.birthInput.unknownTime);
    const nowJD = Eph.toJulianDayUTC(
      new Date().getUTCFullYear(), new Date().getUTCMonth() + 1, new Date().getUTCDate(),
      new Date().getUTCHours(), new Date().getUTCMinutes(), new Date().getUTCSeconds(), 0
    );
    const activeChain = Engine.findActiveDashaChain(kundali.dashaRoot, nowJD);
    const md = activeChain[0] || kundali.dashaRoot.periods[0];
    const ad = activeChain[1] || md;
    const simpleData = Engine.buildSimpleProfileContent(kundali, md, ad);
    const activeBlend = Engine.buildActiveDashaBlend(activeChain, kundali);
    const chapterInterp = Engine.interpretDashaPeriod(ad, kundali);

    const moonP = kundali.planets.Moon;
    const sunP = kundali.planets.Sun;
    const saturnP = kundali.planets.Saturn;
    const sorted = Lore.PLANET_ORDER.map((pid) => kundali.planets[pid]).sort((a, b) => b.dignityScore - a.dignityScore);
    const giftP = sorted[0];
    const struggleP = sorted[sorted.length - 1];
    const dailyScore = Engine.getDailyHoroscopeForRashi(moonP.rashiIndex, panchang, kundali);
    const bn = numerology && numerology.birthNum;

    const saturnArea = (Engine.HOUSE_PLAIN_DOMAINS[saturnP.d1House] || 'long-term responsibility').split(',')[0];
    const struggleDomain = (PLANET_PLAIN_SIGNIF[struggleP.id] || 'inner pressure').split(',')[0].toLowerCase();
    const sadeSatiLine = gocharData && gocharData.sadeSati && gocharData.sadeSati.active
      ? 'Lately, Saturn’s transit near your Moon has quietly tested your patience—pushing you to shed things you’ve outgrown.'
      : `Saturn sitting in your ${saturnP.rashi.english} zone means you rarely get shortcuts—what you earn comes through real grit around ${saturnArea}.`;

    const lagnaLord = kundali.planets[kundali.lagna.lordId];
    const lagnaLordArea = (Engine.HOUSE_PLAIN_DOMAINS[lagnaLord.d1House] || 'personal growth').split(',')[0];
    const vargottamaNames = Lore.PLANET_ORDER.filter((pid) => kundali.planets[pid].isVargottama);
    const activeYogini = Engine.findActiveYoginiChain(
      Engine.buildYoginiDashaRoot(kundali.positions.planets.Moon.siderealLon, kundali.positions.jd, (state.birthInput && Number.isFinite(state.birthInput.tz)) ? state.birthInput.tz : 5.75),
      nowJD
    )[0];
    const d10AscR = Lore.RASHIS[kundali.vargas.D10.ascSign];
    const d9H7R = Lore.RASHIS[(kundali.vargas.D9.ascSign + 6) % 12];
    const d2SunCnt = Lore.PLANET_ORDER.filter((pid) => kundali.vargas.D2.planets[pid].signIdx === 4).length;
    const d2MoonCnt = 9 - d2SunCnt;
    const topYoga = (kundali.yogas && kundali.yogas[0]) ? kundali.yogas[0] : null;
    const nextAd = activeChain[1] && activeChain[0] && activeChain[0].subPeriods
      ? activeChain[0].subPeriods.find((sp) => sp.startJD > activeChain[1].startJD)
      : null;

    return [
      {
        kicker: '01 / 06 · WHO YOU REALLY ARE',
        emoji: '✨',
        title: `Hey ${name}, here’s your core cosmic wiring`,
        lead: isUnk
          ? `Even without an exact clock time, your ${sunP.rashi.english} Sun (${sunP.nakshatra.id}) and ${moonP.rashi.english} Moon (${moonP.nakshatra.id}) define a clear personal rhythm.`
          : `How people first experience you and what moves you privately work as a distinct pair shaped by ${kundali.lagna.rashi.english} Rising and ${moonP.rashi.english} Moon.`,
        blocks: [
          {
            label: 'Outer Personality & Life Direction',
            text: isUnk
              ? `${sunP.rashi.symbol} ${sunP.rashi.english} Sun — Your core confidence leans toward ${sunP.rashi.traits.split(',').slice(0, 3).join(', ').toLowerCase()}.`
              : `${kundali.lagna.rashi.symbol} ${kundali.lagna.rashi.english} Rising — You lead naturally with ${kundali.lagna.rashi.traits.split(',').slice(0, 3).join(', ').toLowerCase()}. Chart ruler ${lagnaLord.id} works from House ${lagnaLord.d1House} (${lagnaLordArea}), steering your daily focus there.`
          },
          {
            label: `Emotional Mind (${moonP.nakshatra.id} · Syllable "${simpleData.vibe.namakshar}")`,
            text: `${moonP.rashi.symbol} ${moonP.rashi.english} Moon (House ${moonP.d1House}, ${moonP.dignity.split('(')[0].trim()}) — ${(moonP.nakshatra.phal || '')}`
          },
          {
            label: 'Core Purpose (Sun Sign)',
            text: `${sunP.rashi.symbol} ${sunP.rashi.english} Sun in House ${sunP.d1House} (${sunP.dms}) fuels pride in ${(Engine.HOUSE_PLAIN_DOMAINS[sunP.d1House] || 'purposeful creation').split(',')[0]}.`
          }
        ],
        footNote: `${simpleData.aboutParagraph1} ${simpleData.aboutParagraph2}`
      },
      {
        kicker: '02 / 06 · HIDDEN GIFTS & NATURAL EDGE',
        emoji: '💎',
        title: 'Where your chart gives you an unfair natural advantage',
        lead: `Every chart carries signature strengths that pull you forward even during busy seasons:`,
        blocks: [
          {
            label: `Strongest Natural Ally: ${giftP.info.symbol} ${giftP.id} (${giftP.rashi.english})`,
            text: `Holding ${giftP.dignity} in House ${giftP.d1House} (${(Engine.HOUSE_PLAIN_DOMAINS[giftP.d1House] || '').split(',')[0]}), ${giftP.id} supports ${(PLANET_PLAIN_SIGNIF[giftP.id] || 'clarity').toLowerCase()}.`
          },
          topYoga ? {
            label: `Signature Combination: ${topYoga.name}`,
            text: `${topYoga.plainDesc || topYoga.desc || topYoga.rule}`
          } : null,
          vargottamaNames.length ? {
            label: 'Deep Staying Power (Vargottama)',
            text: `${vargottamaNames.join(', ')} sit in the exact same sign in both your main D1 chart and D9 soul chart—meaning those strengths stay reliable across age.`
          } : {
            label: 'Balanced Elemental Backing',
            text: `Your ${moonP.rashi.element} Moon and ${kundali.lagna.rashi.element} Rising create an organic balance between intuition and visible follow-through.`
          }
        ].filter(Boolean),
        footNote: simpleData.overviewSummary || 'Lean consciously into your strongest planetary themes whenever you need momentum.'
      },
      {
        kicker: '03 / 06 · QUIET STRUGGLES & PRACTICAL BALANCE',
        emoji: '🧭',
        title: 'Why certain areas feel heavier—and how to steady them',
        lead: `Friction in Jyotish is never random punishment; it points directly to where patience turns pressure into lasting mastery:`,
        blocks: [
          {
            label: `Sensitive Pressure Point: ${struggleP.info.symbol} ${struggleP.id} (House ${struggleP.d1House})`,
            text: `${struggleP.id} in ${struggleP.rashi.english} (${struggleP.dignity.split('(')[0].trim()}) can occasionally bring self-criticism, delays, or extra lessons around ${struggleDomain}.`
          },
          {
            label: `Saturn’s Long-Game School (House ${saturnP.d1House})`,
            text: sadeSatiLine
          },
          {
            label: 'Grounded Daily Adjustment (Upaya)',
            text: `${struggleP.info.upaya}`
          }
        ],
        footNote: 'Understanding your pressure points takes away anxiety—you know which themes need steady pace rather than forced urgency.'
      },
      {
        kicker: '04 / 06 · WHAT YOUR TIMING SAYS NOW',
        emoji: '⏳',
        title: `Active Season: ${md.planet} – ${ad.planet} Chapter`,
        lead: `Running until ${ad.endLabel} (alongside ${activeYogini ? `${activeYogini.yogini} Yogini · ${activeYogini.planet}` : '36-year Yogini'} phase). Planetary clocks explain why focus shifts year to year:`,
        meter: { label: `Today’s Moon Alignment (${dailyScore.moodLabel})`, pct: dailyScore.energyScore },
        blocks: [
          {
            label: 'What This Chapter Asks of You',
            text: chapterInterp.plainMeaning || (activeBlend && activeBlend.seasonNarrative) || ''
          },
          {
            label: 'Current Highlights & Momentum',
            text: (chapterInterp.highlights && chapterInterp.highlights.length ? chapterInterp.highlights.slice(0, 2).join(' ') : (activeBlend && activeBlend.shortTermPulse)) || ''
          },
          {
            label: 'Upcoming Chapter Shift',
            text: nextAd ? `${md.planet}–${nextAd.planet} Antardasha begins ${nextAd.startLabel}, gradually shifting daily focus toward ${nextAd.planet}'s houses.` : `Next Mahadasha transition arrives after ${md.endLabel}.`
          }
        ],
        footNote: chapterInterp.growthHabit || ''
      },
      {
        kicker: '05 / 06 · WORK, HEART, WEALTH & NUMBERS',
        emoji: '🌟',
        title: 'Four practical patterns shaping everyday decisions',
        lead: 'Drawn across your D1 houses, divisional charts (D10 / D9 / D2), and Numerology:',
        blocks: [
          {
            label: `💼 Career & Reputation (D10 Rising: ${d10AscR.english})`,
            text: (simpleData.careerText && simpleData.careerText[0]) || ''
          },
          {
            label: `💛 Love & Partnerships (D9 H7: ${d9H7R.english})`,
            text: (simpleData.loveText && simpleData.loveText[0]) || ''
          },
          {
            label: `💰 D2 Wealth Leaning (${d2SunCnt} Sun Hora · ${d2MoonCnt} Moon Hora)`,
            text: d2SunCnt > d2MoonCnt
              ? 'Your D2 Hora leans toward self-started initiative and visible leadership—pair active earning with automated long-term saving.'
              : 'Your D2 Hora leans toward trust, client loyalty, advisory value, and steady wealth compounding over quick risks.'
          },
          bn ? {
            label: `🔢 Mulank ${bn.mulank} (${bn.mulankInfo.planet}) · Bhagyank ${bn.bhagyank} · Personal Year ${bn.personalYear}`,
            text: `${bn.pyInfo.yearFocus} Lucky colors: ${bn.mulankInfo.luckyGuidance.colors} · Best days: ${bn.mulankInfo.luckyGuidance.days}.`
          } : null
        ].filter(Boolean),
        footNote: (simpleData.healthText && simpleData.healthText[0]) || ''
      },
      {
        kicker: '06 / 06 · GO DEEPER INTO YOUR CHART',
        emoji: '☸',
        title: `${name}, your full map is ready`,
        lead: 'Every insight above connects to live interactive tools across the site—jump straight to what you want to explore next:',
        isFinale: true,
        blocks: [],
        footNote: 'No signup needed — your chart and notes remain saved privately in this browser.'
      }
    ];
  }

  function renderIgStoryOverlay(state) {
    const overlay = document.getElementById('ig-story-overlay');
    const card = document.getElementById('ig-story-card');
    if (!overlay || !card) return;

    const slides = buildIgStorySlides(state);
    if (!slides.length) return;
    const total = slides.length;
    const idx = Math.max(0, Math.min(total - 1, Number(state.igStoryIndex) || 0));
    state.igStoryIndex = idx;
    const slide = slides[idx];
    const name = (state.birthInput && state.birthInput.name) || 'Friend';
    const isPaused = Boolean(state.igStoryPaused);

    const progressHtml = slides.map((_, i) => `
      <button type="button" class="ig-prog-seg ${i < idx ? 'done' : (i === idx ? (isPaused ? 'current paused' : 'current') : '')}" data-ig-slide="${i}" aria-label="Story slide ${i + 1} of ${total}">
        <span class="ig-prog-fill"></span>
      </button>
    `).join('');

    const finaleHtml = slide.isFinale ? `
      <div class="ig-explore-actions">
        <button type="button" class="btn-primary ig-explore-btn" data-ig-explore="story">✨ Read My Full Story</button>
        <button type="button" class="ig-explore-tile" data-ig-explore="kundali">☸ Explore My Diamond Chart</button>
        <button type="button" class="ig-explore-tile" data-ig-explore="dasha">⏳ See My 120-Year Timeline</button>
        <button type="button" class="ig-explore-tile" data-ig-explore="numerology">🔢 Check Lo Shu &amp; Name Numerology</button>
        <button type="button" class="ig-explore-tile" data-ig-explore="dream">🌙 Decode a Dream</button>
        <button type="button" class="ig-explore-tile" data-ig-explore="pandit">📜 Switch to Pandit View (11 Tools)</button>
      </div>
    ` : '';

    card.innerHTML = `
      <div class="ig-story-top">
        <div class="ig-prog-row" role="tablist" aria-label="Story Progress">${progressHtml}</div>
        <div class="ig-story-bar">
          <div class="ig-story-brand">
            <span class="ig-story-avatar font-devanagari" aria-hidden="true">ॐ</span>
            <div>
              <strong>${esc(name)}</strong>
              <span class="ig-story-sub">Your Cosmic Story</span>
            </div>
          </div>
          <div class="ig-story-top-btns">
            <button type="button" class="ig-icon-btn" id="btn-ig-pause" title="${isPaused ? 'Resume auto-advance' : 'Pause auto-advance'}" aria-label="${isPaused ? 'Play' : 'Pause'}">${isPaused ? '▶' : '⏸'}</button>
            <button type="button" class="ig-skip-btn" id="btn-ig-skip-site">Explore Site →</button>
            <button type="button" class="ig-icon-btn" id="btn-ig-close" aria-label="Close Story">✕</button>
          </div>
        </div>
      </div>

      <div class="ig-story-body">
        <div class="ig-slide-kicker">${esc(slide.kicker)}</div>
        <div class="ig-slide-emoji" aria-hidden="true">${slide.emoji}</div>
        <h2 class="ig-slide-title font-vedic">${esc(slide.title)}</h2>
        <p class="ig-slide-lead">${esc(slide.lead)}</p>

        ${slide.meter ? `
          <div class="ig-meter-box">
            <div style="display:flex; justify-content:space-between; font-size:0.78rem; margin-bottom:5px;">
              <span>${esc(slide.meter.label)}</span>
              <strong class="font-mono" style="color:var(--marigold-bright);">${slide.meter.pct}%</strong>
            </div>
            <div class="ig-meter-track"><div class="ig-meter-fill" style="width:${slide.meter.pct}%;"></div></div>
          </div>
        ` : ''}

        ${slide.blocks && slide.blocks.length ? `
          <div class="ig-blocks-stack">
            ${slide.blocks.map((b) => `
              <div class="ig-info-block">
                <div class="ig-info-label">${esc(b.label)}</div>
                <div class="ig-info-text">${esc(b.text)}</div>
              </div>
            `).join('')}
          </div>
        ` : ''}

        ${finaleHtml}

        ${slide.footNote ? `<div class="ig-footnote">${esc(slide.footNote)}</div>` : ''}
      </div>

      <div class="ig-story-footer">
        <button type="button" class="ig-nav-btn" id="btn-ig-prev" ${idx === 0 ? 'disabled' : ''}>← Back</button>
        <span class="ig-counter font-mono">${idx + 1} / ${total}</span>
        ${idx < total - 1
          ? `<button type="button" class="ig-nav-btn ig-nav-next" id="btn-ig-next">Next →</button>`
          : `<button type="button" class="ig-nav-btn ig-nav-next" data-ig-explore="story">Explore Site →</button>`}
      </div>
    `;
  }

  function openIgStoryOverlay(state) {
    const overlay = document.getElementById('ig-story-overlay');
    if (!overlay) return;
    renderIgStoryOverlay(state);
    overlay.classList.add('open');
    syncBodyDrawerLock();
  }

  function closeIgStoryOverlay() {
    const overlay = document.getElementById('ig-story-overlay');
    if (overlay) overlay.classList.remove('open');
    syncBodyDrawerLock();
  }

  global.JyotishUI = {
    renderFrontDoorLiveNumber,
    renderFrontDoorShowcase,
    renderIgStoryOverlay,
    openIgStoryOverlay,
    closeIgStoryOverlay,
    renderStoryPanel,
    renderExploreHubPanel,
    renderProfilePanel,
    renderDailyPanel,
    renderKundaliPanel,
    renderDashaPanel,
    renderNumerologyLoShuPanel,
    updateNameNumerologyResults,
    updateNumerologyDynamicViews,
    renderLalKitabPanel,
    renderDreamPanel,
    renderMilanPanel,
    renderPrintPatrika,
    renderVargaGocharPanel,
    renderSavHouseInsightHtml,
    renderYogasSavJaiminiPanel,
    renderEncyclopediaPanel,
    renderNewsAndApiPanel,
    downloadVibeCardPNG,
    openReferenceDrawer,
    openGuideDrawer,
    openDetailDrawer,
    drawerBack,
    closeReferenceDrawer,
    openMobileHouseSheet,
    closeMobileHouseSheet,
    showGlossaryPopover,
    hideGlossaryPopover,
    renderBirthEditorPreview,
    renderPinnedDrawer,
    openPinnedDrawer,
    closePinnedDrawer
  };
})(window);
