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
    document.body.classList.toggle('drawer-open', Boolean(pinnedOpen || refOpen || sheetOpen));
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

    // Panchang Banner (Plain-English Alignment in Simple Mode; Full Technical in Study Mode)
    const banner = document.getElementById('daily-panchang-banner');
    banner.innerHTML = `
      <div class="card-title">
        <span>
          <span class="simple-only">🌅 Today's Personal Alignment &amp; Auspicious Window — <span class="font-mono">${esc(panchang.dateStr)}</span></span>
          <span class="study-only">🌅 Today's Panchang (Daily Almanac) — <span class="font-mono">${esc(panchang.dateStr)}</span></span>
        </span>
        <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
          <span class="badge badge-saffron">${esc(panchang.vara.name)}</span>
          ${readDetailBtn('panchang', '📖 Read in Detail →')}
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
            <span class="study-only">Chandra Rashi &amp; Nakshatra (Star)</span>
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
            <strong style="font-size:0.82rem;">${isNatalMatch ? '🪷 Matched to Your Birth Moon Sign' : `🪷 Your Birth Moon: ${esc(natalMoonR.id)} (${esc(natalMoonR.english)})`}</strong>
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

    const out = document.getElementById('daily-reading-container');
    out.innerHTML = `
      <div class="card">
        <div class="card-title">
          <span>${h.rashi.symbol} ${entityLink('rashi', h.rashi.index, `${h.rashi.id} (${h.rashi.english})`)} <span class="font-devanagari" style="color:var(--marigold-bright); font-weight:400;">${h.rashi.devanagari}</span> — Daily Horoscope</span>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <span class="badge ${h.chandraFavorable ? 'badge-benefic' : 'badge-caution'}">${esc(h.moodLabel)} · ${h.energyScore}%</span>
            <span class="badge badge-gold">Graha Lord (Ruler): ${entityLink('planet', h.rashi.ruler, h.rashi.ruler)}</span>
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
          <div class="step-box">
            <div class="step-box-label">💼 Career &amp; Purpose</div>
            <div>${esc(h.careerText)}</div>
          </div>
          <div class="step-box">
            <div class="step-box-label">💛 Love &amp; Relationships</div>
            <div>${esc(h.loveText)}</div>
          </div>
          <div class="step-box">
            <div class="step-box-label">🪙 Finances &amp; Decisions</div>
            <div>${esc(h.financeText)}</div>
          </div>
          <div class="step-box">
            <div class="step-box-label">🌿 Health &amp; Balance</div>
            <div>${esc(h.healthText)}</div>
          </div>
        </div>

        <div class="grid-3" style="margin-top:12px;">
          <div class="step-box">
            <div class="step-box-label">Lucky Color</div>
            <strong>${esc(h.luckyColor)}</strong>
          </div>
          <div class="step-box">
            <div class="step-box-label">Lucky Numbers</div>
            <strong class="font-mono">${esc(h.luckyNumber)}</strong>
          </div>
          <div class="step-box">
            <div class="step-box-label">Auspicious Muhurat Window</div>
            <strong style="color:var(--benefic);">${esc(h.muhurat)}</strong>
          </div>
        </div>

        ${studyCtaButton('Switch to Study Mode: See Chandra Bala & Tarabala Proof →')}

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
      takeawaysEl.innerHTML = tks.map((tk) => `
        <button type="button" class="takeaway-pill" style="border-left-color:${tk.color};" ${tk.actionAttr}>
          <div class="tk-kicker">${esc(tk.kicker)}</div>
          <div class="tk-main">${esc(tk.main)}</div>
          <div class="muted" style="font-size:0.74rem; margin-top:2px;">${esc(tk.sub)}</div>
        </button>
      `).join('');
    }

    const vargaLabels = {
      D1: 'D1 Lagna', Chandra: 'Chandra', D9: 'D9 Navamsa', D10: 'D10 Dasamsa',
      D2: 'D2 Hora', D7: 'D7 Saptamsa', D4: 'D4 Chaturthamsa', D12: 'D12 Dwadasamsa'
    };

    document.getElementById('chart-heading').textContent = `${vargaLabels[activeChartVarga]} Kundali`;
    const ascSignIdx = kundali.vargas[activeChartVarga].ascSign;
    document.getElementById('chart-lagna-badge').textContent = `${Lore.RASHIS[ascSignIdx].id} Asc`;

    const quickbar = document.getElementById('chart-varga-quickbar');
    quickbar.innerHTML = Object.keys(vargaLabels).map((vk) => `
      <button type="button" class="pill-btn ${vk === activeChartVarga ? 'active' : ''}" data-varga-pick="${vk}">${esc(vargaLabels[vk])}</button>
    `).join('');

    const gocharBtn = document.getElementById('btn-toggle-gochar');
    gocharBtn.classList.toggle('active', showGochar);

    const aspectFilters = state.aspectFilters || { supportive: true, karmic: true, friction: true, shadow: true };
    const aspectDisplayMode = state.aspectDisplayMode || 'selected';

    // Interactive 4-Color Aspect Legend Bar
    const legendBar = document.getElementById('aspect-legend-bar');
    if (legendBar) {
      legendBar.innerHTML = `
        <div class="aspect-legend-pills">
          <button type="button" class="aspect-filter-pill ${aspectFilters.supportive !== false ? 'active' : ''}" data-aspect-filter="supportive">
            <span class="aspect-swatch" style="background:#10B981;"></span> Supportive (Ju/Ve/Me/Mo+)
          </button>
          <button type="button" class="aspect-filter-pill ${aspectFilters.karmic !== false ? 'active' : ''}" data-aspect-filter="karmic">
            <span class="aspect-swatch" style="background:#7C3AED;"></span> Karmic (Sa/Mo-)
          </button>
          <button type="button" class="aspect-filter-pill ${aspectFilters.friction !== false ? 'active' : ''}" data-aspect-filter="friction">
            <span class="aspect-swatch" style="background:#DC2626;"></span> Friction (Ma/Su)
          </button>
          <button type="button" class="aspect-filter-pill ${aspectFilters.shadow !== false ? 'active' : ''}" data-aspect-filter="shadow">
            <span class="aspect-swatch dashed"></span> Shadow (Ra/Ke)
          </button>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
          <div class="pill-row">
            <button type="button" class="pill-btn ${aspectDisplayMode === 'selected' ? 'active' : ''}" data-aspect-mode="selected">Selected House Only</button>
            <button type="button" class="pill-btn ${aspectDisplayMode === 'all' ? 'active' : ''}" data-aspect-mode="all">Show All Aspects</button>
          </div>
          <span class="muted" style="font-size:0.74rem;">Tap any house to trace aspects · Tap planet for details</span>
        </div>
      `;
    }

    ChartSVG.renderNorthIndianChart(document.getElementById('kundali-svg-container'), kundali, {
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
        renderKundaliPanel(state);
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

    // House Click-Lock Inspector (Plain-English Structure + "See Why & How" Accordion + Empty House Reassurance + Jump/Back)
    const lockEl = document.getElementById('house-lock-inspector');
    if (lockedHouse) {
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
            <div><strong>Sign &amp; House Lord (${annotateStudyGlossary('Bhavat Bhavam')}):</strong> ${esc(hObj.rashi.id)} (${esc(hObj.rashi.english)}) sits on House ${hObj.house}; ruler ${entityLink('planet', hObj.lordId, hObj.lordId)} is placed in House ${hObj.lordPlacedHouse} (${hObj.bhavatBhavamDist}th from its home) with dignity <em>${esc(hObj.lordPlanet.dignity)}</em>.</div>
            <div><strong>SAV Support Strength:</strong> <span class="font-mono">${kundali.sav.savByHouse[hObj.house - 1].bindus} Bindus</span> (28+ is naturally abundant).</div>
            ${hObj.residents.map((r) => {
              const ded = kundali.deductions[r.id];
              return `<div><strong>${esc(r.id)} Modifier:</strong> ${esc(ded.modifierReasons.join(' '))}</div>`;
            }).join('')}
          </div>
        </details>
      `;

      lockEl.innerHTML = `
        ${backBtnHtml}
        <div class="card-title">
          <span>🔒 House ${hObj.house} — ${entityLink('house', hObj.house, hObj.bhava.name)}</span>
          <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
            ${signalPillHtml(houseSignalTone)}
            ${pinBtnHtml(`house-${hObj.house}`, `House ${hObj.house}: ${hObj.bhava.name}`, housePlainMeaning)}
          </div>
        </div>
        <div class="prose-block" style="margin:6px 0 8px;"><strong>What This Means for You:</strong> ${esc(housePlainMeaning)}</div>
        <div class="muted prose-block" style="margin:0 0 10px; font-size:0.84rem;"><strong>Practical Takeaway:</strong> ${esc(practicalTakeaway)}</div>

        <div class="step-box">
          <div><strong>Inside This House (${hObj.residents.length}):</strong> ${hObj.residents.length ? hObj.residents.map((r) => entityLink('planet', r.id, `${r.id} (${r.dms})`)).join(', ') : 'Empty House'}</div>
          ${residentsBreakdownHtml}
        </div>
        ${yutiBlock}
        <div style="margin-top:12px;">
          <div class="step-box-label">👁️ Aspects RECEIVED by House ${hObj.house} (Incoming Gazes)</div>
          ${incomingHtml}
        </div>
        ${outgoingHtml}
        ${whyProofDetails}
        ${feedbackBarHtml(`house-${hObj.house}`)}
      `;
    } else {
      lockEl.innerHTML = `<div class="muted">👆 <strong>Hover over any house or planet</strong> in the chart to preview what it signifies (including empty houses), or <strong>click/tap a house</strong> to trace its 4-color aspects and plain-English takeaway.</div>`;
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
        <div class="step-box-label">🪷 Upaya (Practical Daily Alignment)</div>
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
          Using noon (12:00 PM) as a standard reference. <strong>Fully accurate for you:</strong> Emotional Moon Sign, Birth Star personality, Life Chapters (Dasha), planetary connections, Numerology, and Lo Shu Grid. <strong>Requires exact clock time:</strong> Rising Sign (Lagna) and exact house positions.
        </div>
      </div>
    ` : '';

    // Prepare 4-Card Guided Walk + One-Tap Life Question dynamic answers
    const isUnk = Boolean(state.birthInput && state.birthInput.unknownTime);
    const giftPlanet = Lore.PLANET_ORDER.map((pid) => kundali.planets[pid]).sort((a, b) => b.dignityScore - a.dignityScore)[0];
    const blindSpotPlanet = Lore.PLANET_ORDER.map((pid) => kundali.planets[pid]).sort((a, b) => a.dignityScore - b.dignityScore)[0];
    const h10Lord = kundali.planets[kundali.houses[9].lordId];
    const h7Lord = kundali.planets[kundali.houses[6].lordId];
    const h2Lord = kundali.planets[kundali.houses[1].lordId];
    const h11Lord = kundali.planets[kundali.houses[10].lordId];
    const qKey = state.selectedLifeQuestion || 'career';
    const LIFE_QUESTIONS = {
      career: {
        q: 'When does career momentum pick up?',
        a: `Momentum compounds cleanly when you lean into ${kundali.planets.Saturn.rashi.english}-style patience paired with your active ${md.planet}–${ad.planet} phase (now through ${ad.endLabel}). Practically, work tied to ${moonP.nakshatra.careers.split(',').slice(0, 2).join(' or ')} accelerates once you specialize instead of spreading thin.`,
        why: `Based on your ${isUnk ? 'Moon & Saturn alignment' : `career ruler ${h10Lord.id} and active ${md.planet} chapter`}.`
      },
      partner: {
        q: 'What kind of partner suits me?',
        a: `You thrive with someone emotionally steady, loyal, and authentic—who respects both your sensitive ${moonP.rashi.english} side and your active drive (${kundali.planets.Mars.rashi.english}). Look for shared everyday values rather than surface excitement alone.`,
        why: `Based on Venus in ${kundali.planets.Venus.rashi.english}${isUnk ? '' : ` and your partnership ruler ${h7Lord.id}`}.`
      },
      finance: {
        q: 'Where does financial growth come from?',
        a: `Steady, repeatable income beats sudden gambles in your chart. Financial gains open naturally through ${isUnk ? `${kundali.planets.Jupiter.rashi.english} advisory, education, or long-term compounding` : `${Engine.HOUSE_PLAIN_DOMAINS[h2Lord.d1House].split(',')[0]} and ${Engine.HOUSE_PLAIN_DOMAINS[h11Lord.d1House].split(',')[0]}`}, especially when paired with clear contracts and patience.`,
        why: `Based on Jupiter in ${kundali.planets.Jupiter.rashi.english}${isUnk ? '' : ` and your wealth/income rulers`}.`
      },
      transit: {
        q: 'What transit is affecting me now?',
        a: `${gocharData && gocharData.sadeSati && gocharData.sadeSati.active ? `Saturn is currently in a major maturity cycle relative to your Moon (${gocharData.sadeSati.phase.split('—')[0].trim()}), asking for structured habits and patience.` : `Today's sky is relatively calm over your birth Moon—giving you green light to build steady routines.`} ${gocharData && gocharData.doubleTransitHouses && gocharData.doubleTransitHouses.length ? `Right now, major momentum gathers around life area(s) #${gocharData.doubleTransitHouses.join(' & #')}.` : ''}`,
        why: `Calculated live against today's planetary sky.`
      }
    };
    const activeQ = LIFE_QUESTIONS[qKey] || LIFE_QUESTIONS.career;

    document.getElementById('kundali-simple-view').innerHTML = `
      ${unknownTimeBannerHtml}
      <!-- 4-Card Guided Walk -->
      <div class="triad-hero-card">
        <div class="card-title">
          <span>✨ Your 4-Card Guided Walk</span>
          <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
            <span class="badge badge-gold">Syllable: ${esc(simpleData.vibe.namakshar)}</span>
            ${readDetailBtn('kundali', '📖 Read in Detail →')}
          </div>
        </div>
        <div class="walk-grid">
          <div class="walk-card">
            <div>
              <div class="step-box-label">1. Your Outer Vibe</div>
              <strong>${isUnk ? `${sunP.rashi.symbol} ${sunP.rashi.english} Core Drive` : `${kundali.lagna.rashi.symbol} ${kundali.lagna.rashi.english} Rising`}</strong>
              <div class="muted" style="font-size:0.82rem; margin-top:4px;">${esc(isUnk ? `Even without an exact clock time, your ${sunP.rashi.english} Sun shines through as ${sunP.rashi.traits.split(',').slice(0, 3).join(', ').toLowerCase()}.` : `People immediately sense ${kundali.lagna.rashi.traits.split(',').slice(0, 3).join(', ').toLowerCase()}—shaped by ${kundali.lagna.rashi.english} at the start of your chart.`)}</div>
            </div>
            <button type="button" class="walk-card-study-link" data-action="switch-study">Inspect in Study Mode →</button>
          </div>

          <div class="walk-card">
            <div>
              <div class="step-box-label">2. Your Inner Mind</div>
              <strong>${moonP.rashi.symbol} ${moonP.rashi.english} Moon · ${esc(moonP.nakshatra.id)}</strong>
              <div class="muted" style="font-size:0.82rem; margin-top:4px;">Your emotional nature is ${esc(moonP.rashi.traits.split(',').slice(0, 2).join(' and ').toLowerCase())}, shaped by the Moon resting in ${esc(moonP.rashi.english)} at birth.</div>
            </div>
            <button type="button" class="walk-card-study-link" data-action="switch-study">Inspect in Study Mode →</button>
          </div>

          <div class="walk-card">
            <div>
              <div class="step-box-label">3. Your Current Life Chapter</div>
              <strong>⏳ ${esc(md.planet)} – ${esc(ad.planet)} Phase</strong>
              <div class="muted" style="font-size:0.82rem; margin-top:4px;">Right now (${esc(ad.startLabel)} – ${esc(ad.endLabel)}), focus leans toward ${(PLANET_PLAIN_SIGNIF[ad.planet] || 'steady growth').toLowerCase()}, driven by your active ${esc(md.planet)}–${esc(ad.planet)} cycle.</div>
            </div>
            <button type="button" class="walk-card-study-link" data-action="switch-study">Inspect in Study Mode →</button>
          </div>

          <div class="walk-card">
            <div>
              <div class="step-box-label">4. Your Standout Gift &amp; Blind Spot</div>
              <strong>${giftPlanet.info.symbol} Gift: ${esc((PLANET_PLAIN_SIGNIF[giftPlanet.id] || '').split(',')[0])}</strong>
              <div class="muted" style="font-size:0.82rem; margin-top:4px;">Your strongest flow comes from well-supported ${esc(giftPlanet.id)} (${esc(giftPlanet.rashi.english)}), while ${esc(blindSpotPlanet.id)} in ${esc(blindSpotPlanet.rashi.english)} asks for gentle patience around ${(PLANET_PLAIN_SIGNIF[blindSpotPlanet.id] || '').split(',')[0].toLowerCase()}.</div>
            </div>
            <button type="button" class="walk-card-study-link" data-action="switch-study">Inspect in Study Mode →</button>
          </div>
        </div>
      </div>

      <!-- One-Tap Life Question Chips -->
      <div class="card" style="margin-bottom:16px;">
        <div class="card-title">
          <span>💬 Quick Answers to Everyday Questions</span>
          <span class="badge badge-saffron">Zero Jargon</span>
        </div>
        <div class="question-chips-row">
          ${Object.keys(LIFE_QUESTIONS).map((k) => `
            <button type="button" class="pill-btn ${qKey === k ? 'active' : ''}" data-life-q="${k}">${esc(LIFE_QUESTIONS[k].q)}</button>
          `).join('')}
        </div>
        <div id="life-question-answer" class="question-answer-box">
          <strong>${esc(activeQ.q)}</strong>
          <div style="margin-top:4px;">${esc(activeQ.a)}</div>
          <div class="muted" style="font-size:0.76rem; margin-top:6px;">${esc(activeQ.why)}</div>
        </div>
      </div>

      <!-- About You Everyday Summary -->
      <div class="card" style="margin-bottom:16px;">
        <div class="card-title">
          <span>🪶 About You — Everyday Summary</span>
          <span class="badge badge-saffron">${esc(kundali.bsDate.formatted)}</span>
        </div>
        <p class="prose-block" style="margin:6px 0 10px;">${esc(simpleData.aboutParagraph1)}</p>
        <p class="prose-block" style="margin:0;">${esc(simpleData.aboutParagraph2)}</p>
      </div>

      <!-- Interactive Topic Tabs -->
      <div class="card" style="margin-bottom:16px;">
        <div class="card-title">
          <span>🧭 Explore Practical Life Areas</span>
          <span class="active-pulse">${esc(md.planet)} – ${esc(ad.planet)} Chapter</span>
        </div>
        <div class="topic-tabs-row" style="margin-top:8px;">
          <button type="button" class="pill-btn ${topicTab === 'overview' ? 'active' : ''}" data-topic-tab="overview">✨ Key Highlights</button>
          <button type="button" class="pill-btn ${topicTab === 'career' ? 'active' : ''}" data-topic-tab="career">💼 Career &amp; Money</button>
          <button type="button" class="pill-btn ${topicTab === 'love' ? 'active' : ''}" data-topic-tab="love">💛 Love &amp; Relationships</button>
          <button type="button" class="pill-btn ${topicTab === 'health' ? 'active' : ''}" data-topic-tab="health">🌿 Mind &amp; Health</button>
          <button type="button" class="pill-btn ${topicTab === 'upaya' ? 'active' : ''}" data-topic-tab="upaya">🪷 Practical Tips</button>
        </div>
        <div>${topicBodyHtml}</div>
        <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; margin-top:10px;">
          ${readDetailBtn('yuti-drishti', '📖 How Planet Pairings Work →')}
          ${studyCtaButton('Switch to Study Mode: See Full Proofs & Sanskrit →')}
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
          <div class="vibe-pill"><span>Birth Star &amp; Sound</span><strong>${esc(simpleData.vibe.star)} · ${esc(simpleData.vibe.namakshar)}</strong></div>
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

      <div class="card" style="margin-bottom:18px;">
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
    const nowJD = Eph.toJulianDayUTC(
      new Date().getUTCFullYear(), new Date().getUTCMonth() + 1, new Date().getUTCDate(),
      new Date().getUTCHours(), new Date().getUTCMinutes(), new Date().getUTCSeconds(), 0
    );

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

    const cardsHtml = list.map((p, idx) => {
      const key = p.lineage.join('>');
      const isInspected = inspectedPeriod && (inspectedPeriod.lineage.join('>') === key);
      const isActiveNow = nowJD >= p.startJD && nowJD < p.endJD;
      const canDrill = p.level < 4;
      const planetColor = semanticPlanetDot(p.planet);
      const arch = archetypes[p.planet] || {};
      const pHouse = kundali.planets[p.planet].d1House;
      const pDomain = (Engine.HOUSE_PLAIN_DOMAINS[pHouse] || '').split(',').slice(0, 2).join(',');
      return `
        <div class="dasha-card ${isInspected ? 'inspected' : ''} ${isActiveNow ? 'active-now' : ''}" data-dasha-inspect="${esc(key)}">
          <div>
            <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
              <strong style="font-size:1rem; color:${planetColor};">${Lore.PLANETS[p.planet].symbol} ${esc(p.planet)} ${esc(p.levelName)}</strong>
              ${isActiveNow ? '<span class="active-pulse">ACTIVE NOW</span>' : ''}
            </div>
            <div class="font-mono muted" style="font-size:0.76rem; margin-top:4px;">${esc(p.startLabel)} → ${esc(p.endLabel)}</div>
            <p class="dasha-card-blurb">${esc(arch.shortChapterBlurb || '')}</p>
            <div class="muted" style="font-size:0.76rem; margin-top:4px;">In your chart: <strong>H${pHouse}</strong> (${esc(pDomain)}) · ${esc(kundali.planets[p.planet].rashi.id)}</div>
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-top:8px;">
            <span class="badge badge-neutral">${esc(p.lineage.join(' / '))}</span>
            ${canDrill ? `<button type="button" class="btn-secondary" style="padding:5px 10px; font-size:0.76rem;" data-dasha-drill="${idx}">Explore Sub-Periods →</button>` : `<span class="badge badge-gold">Prana (Level 5)</span>`}
          </div>
        </div>
      `;
    }).join('');

    const container = document.getElementById('dasha-explorer-container');
    container.innerHTML = `
      ${activeBlend ? `
        <div class="card-elevated" style="margin-bottom:18px; border-left:4px solid var(--saffron);">
          <div class="card-title">
            <span>⏳ Your Active Time Chapter Right Now: ${esc(activeBlend.headline)}</span>
            <span class="active-pulse">HAPPENING NOW</span>
          </div>
          <div class="font-mono muted" style="font-size:0.78rem; margin-bottom:8px;">${esc(activeBlend.subline)}</div>
          <p style="margin:0 0 8px; font-size:0.92rem; line-height:1.6;">${esc(activeBlend.seasonNarrative)}</p>
          <p class="muted" style="margin:0; font-size:0.84rem; line-height:1.55;"><strong>Short-Term Focus:</strong> ${esc(activeBlend.shortTermPulse)}</p>
        </div>
      ` : ''}

      <div class="card" style="margin-bottom:18px;">
        <div class="card-title">
          <span>⏳ 5-Level Vimshottari Dasha Explorer — ${esc(currentLevelName)}</span>
          <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
            <span class="badge badge-saffron font-mono">Moon Nakshatra: ${entityLink('nakshatra', kundali.planets.Moon.nakshatraIndex, kundali.dashaRoot.nakshatra.id)} (${kundali.dashaRoot.fracRemainingPct}% balance)</span>
            ${readDetailBtn('dasha', '📖 Read in Detail →')}
          </div>
        </div>
        <p class="muted" style="margin:4px 0 12px;">Every life cycle blends a major multi-year era (<strong>Mahadasha</strong>) with faster sub-chapters (<strong>Antardasha → Pratyantardasha</strong>). Click any card below to inspect what it brings in your chart, or click <strong>"Explore Sub-Periods →"</strong> to zoom into shorter timelines.</p>

        <div class="dasha-breadcrumbs">
          ${crumbs.map((c, idx) => `
            <button type="button" class="crumb-btn ${idx === crumbs.length - 1 ? 'active' : ''}" data-dasha-crumb='${JSON.stringify(c.path)}'>${esc(c.label)}</button>
          `).join('<span class="muted">›</span>')}
          <button type="button" class="btn-secondary" id="btn-jump-active-dasha" style="margin-left:auto; padding:5px 11px; font-size:0.78rem;">Jump to Active Sookshma/Prana</button>
        </div>

        <div class="dasha-grid">${cardsHtml}</div>
      </div>

      <div class="card-elevated" style="margin-bottom:18px;">
        <div class="card-title">
          <span>🔍 ${inspectedPeriod && nowJD >= inspectedPeriod.startJD && nowJD < inspectedPeriod.endJD ? 'Active Chapter' : 'Inspected Period'}: ${entityLink('planet', interp.planet, `${interp.planet} (${interp.sanskrit})`)} — ${esc(interp.lineageStr)}</span>
          <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
            ${signalPillHtml(kundali.deductions[interp.planet] ? kundali.deductions[interp.planet].statusTone : 'effort')}
            ${pinBtnHtml(`dasha-${interp.planet}`, `Dasha Period: ${interp.lineageStr}`, interp.plainMeaning)}
          </div>
        </div>

        <div class="step-box" style="margin-top:10px; border-left:3.5px solid var(--saffron);">
          <div class="step-box-label">1. What This Dasha Means (Plain English)</div>
          <p style="margin:4px 0 0; font-size:0.9rem; line-height:1.6;">${esc(interp.plainMeaning)}</p>
          <div class="muted" style="font-size:0.79rem; margin-top:8px;">
            Natal Seat: House <strong>${entityLink('house', interp.d1House, `H${interp.d1House}`)}</strong> in <strong>${entityLink('rashi', kundali.planets[interp.planet].rashiIndex, interp.rashi)}</strong> ·
            Nakshatra: ${entityLink('nakshatra', kundali.planets[interp.planet].nakshatraIndex, interp.nakshatra)} (Lord ${entityLink('planet', interp.nakLord, interp.nakLord)})
          </div>
        </div>

        <div style="margin-top:14px;">
          <div class="step-box-label">2. Key Life Highlights During This Period</div>
          <div class="dasha-highlights-grid">
            ${(interp.lifeHighlights || []).map((hl) => `
              <div class="dasha-highlight-item">
                <div style="font-weight:700; font-size:0.86rem; margin-bottom:4px; color:var(--text-primary);">${hl.icon} ${esc(hl.area)}</div>
                <div style="font-size:0.83rem; line-height:1.55; color:var(--text-secondary);">${esc(hl.text)}</div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="grid-2" style="margin-top:14px;">
          <div class="step-box" style="border-left:3px solid var(--caution);">
            <div class="step-box-label">3. Watchouts &amp; Mindful Boundaries</div>
            <div style="font-size:0.84rem; line-height:1.55;">${esc(interp.watchoutTip)}</div>
          </div>
          <div class="step-box" style="border-left:3px solid var(--benefic);">
            <div class="step-box-label">Practical Growth Tip &amp; Grounded Habit</div>
            <div style="font-size:0.84rem; line-height:1.55;">${esc(interp.growthHabit)}</div>
            <div class="font-devanagari" style="margin-top:5px; font-size:0.86rem; color:var(--marigold-bright);">${esc(interp.mantra)}</div>
          </div>
        </div>

        <details class="why-accordion">
          <summary>🔍 See Why &amp; How (Dignity, Lordship &amp; Classical Dasha Result)</summary>
          <div class="why-accordion-body">
            <div><strong>Dignity &amp; Role:</strong> ${esc(interp.dignity)} · ${esc(interp.funcNature.label)}</div>
            <div><strong>Classical Spectrum:</strong> ${annotateStudyGlossary(esc(interp.classicalSpectrum))}</div>
            <div style="color:var(--text-secondary);"><strong>Balanced Observation:</strong> ${annotateStudyGlossary(esc(interp.caution))}</div>
          </div>
        </details>
        ${feedbackBarHtml(`dasha-${interp.planet}`)}
      </div>

      <div class="card">
        <div class="card-title">
          <span>🗺️ How Each of the 9 Dashas Shapes Life Chapters (120-Year Vimshottari Cycle)</span>
          <span class="badge badge-gold">Quick Life Guide</span>
        </div>
        <div class="grid-3" style="margin-top:10px;">
          ${Object.keys(archetypes).map((pl) => {
            const a = archetypes[pl];
            return `
              <div class="step-box">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:4px;">
                  <strong style="color:${semanticPlanetDot(pl)};">${Lore.PLANETS[pl].symbol} ${esc(pl)} Dasha</strong>
                  <span class="badge badge-neutral font-mono">${a.years} yrs</span>
                </div>
                <div style="font-size:0.82rem; line-height:1.52; color:var(--text-secondary);">${esc(a.shortChapterBlurb)}</div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  /**
   * 4. SHODASHVARGA (8 CHARTS) & LIVE GOCHAR OVERLAY
   */
  function renderVargaGocharPanel(state) {
    const { kundali, gocharData } = state;
    const vargaMeta = [
      { key: 'D1', title: 'D1 — Rashi (Root Physical & Destiny)', desc: 'Primary body, mind, life direction, and overall planetary houses.' },
      { key: 'Chandra', title: 'Chandra — Moon Chart (Mental Lens)', desc: 'Evaluates emotional perception, public rapport, and transit Chandra Bala.' },
      { key: 'D9', title: 'D9 — Navamsa (Dharma, Soul & Marriage)', desc: 'True inner planetary strength (Vargottama), spouse character, and later-life flowering.' },
      { key: 'D10', title: 'D10 — Dasamsa (Career & Karma)', desc: 'Professional authority, public rank, achievements, and vocation.' },
      { key: 'D2', title: 'D2 — Hora (Wealth & Sustenance)', desc: 'Balance between self-earned solar drive (Leo) and lunar preservation (Cancer).' },
      { key: 'D7', title: 'D7 — Saptamsa (Creativity & Progeny)', desc: 'Creative lineage, children, and enduring joyful legacy.' },
      { key: 'D4', title: 'D4 — Chaturthamsa (Property & Fortune)', desc: 'Fixed assets, real estate, homeland comfort, and inner contentment.' },
      { key: 'D12', title: 'D12 — Dwadasamsa (Lineage & Parents)', desc: 'Ancestral roots, maternal/paternal heritage, and karmic inheritance.' }
    ];

    const vargaCards = vargaMeta.map((vm, idx) => {
      const v = kundali.vargas[vm.key];
      const ascR = Lore.RASHIS[v.ascSign];
      return `
        <div class="card">
          <div class="card-title">
            <span>${esc(vm.title)}</span>
            <span class="badge badge-gold">Asc: ${entityLink('rashi', ascR.index, ascR.id)}</span>
          </div>
          <p class="muted" style="margin:4px 0 10px;">${esc(vm.desc)}</p>
          <div id="mini-varga-svg-${vm.key}" style="max-width:340px; margin:0 auto;"></div>
          <div class="muted font-mono" style="font-size:0.75rem; margin-top:8px;">
            ${Lore.PLANET_ORDER.map((pid) => `${Lore.PLANETS[pid].abbr}:H${v.planets[pid].house}(${Lore.RASHIS[v.planets[pid].signIdx].id.slice(0, 3)})`).join(' · ')}
          </div>
        </div>
      `;
    }).join('');

    const container = document.getElementById('varga-gochar-container');
    container.innerHTML = `
      <div class="card-elevated" style="margin-bottom:18px;">
        <div class="card-title">
          <span>🛰️ Live Gochar (Planetary Transits) vs. Your Natal Chart</span>
          <span class="badge ${gocharData.sadeSati.active ? 'badge-caution' : 'badge-benefic'}">${esc(gocharData.sadeSati.phase)}</span>
        </div>
        <p style="margin:6px 0;">${esc(gocharData.sadeSati.desc)}</p>
        <div class="grid-2" style="margin-top:10px;">
          <div class="step-box">
            <div class="step-box-label">Jupiter–Saturn Double Transit Activation</div>
            <div>Gochar Jupiter in <strong>H${gocharData.trJupH}</strong> &amp; Gochar Saturn in <strong>H${gocharData.trSatH}</strong> jointly activate Natal House(s):
              <strong>${gocharData.doubleTransitHouses.length ? gocharData.doubleTransitHouses.map((h) => entityLink('house', h, `H${h} (${kundali.houses[h - 1].bhava.name.split(' ')[0]})`)).join(', ') : 'Separate focus tracks'}</strong>.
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

      <h3 class="font-vedic" style="margin:0 0 12px; color:var(--marigold-bright);">◈ 8 Shodashvarga Divisional Charts</h3>
      <div class="grid-2">${vargaCards}</div>
    `;

    // Render SVG inside each of the 8 Varga cards
    vargaMeta.forEach((vm) => {
      const el = document.getElementById(`mini-varga-svg-${vm.key}`);
      if (el) {
        ChartSVG.renderNorthIndianChart(el, kundali, {
          vargaKey: vm.key,
          showGochar: (vm.key === 'D1' || vm.key === 'Chandra') && state.showGochar,
          gocharData,
          onPlanetClick: (pid) => openReferenceDrawer('planet', pid, kundali)
        });
      }
    });
  }

  /**
   * 5. YOGAS, DOSHAS, SARVASHTAKAVARGA (337 BINDUS) & JAIMINI KARAKAS
   */
  function renderYogasSavJaiminiPanel(state) {
    const { kundali } = state;
    const { yogas, sav, jaimini } = kundali;

    const yogaHtml = yogas.length ? yogas.map((y) => `
      <div class="step-box">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
          <strong>${esc(y.name)}</strong>
          <span class="badge ${y.tone === 'benefic' ? 'badge-benefic' : (y.tone === 'cancelled' ? 'badge-gold' : 'badge-caution')}">${esc(y.status)}</span>
        </div>
        <div class="muted" style="font-size:0.78rem; margin:4px 0;">${esc(y.category)} · ${esc(y.rule)}</div>
        <div>${esc(y.meaning)}</div>
      </div>
    `).join('') : '<div class="muted">No major classical exceptions triggered; chart expresses steady baseline planetary dignity.</div>';

    const savCells = sav.savByHouse.map((cell) => {
      const color = cell.bindus >= 30 ? 'var(--benefic)' : (cell.bindus >= 25 ? 'var(--marigold-bright)' : 'var(--malefic)');
      return `
        <div class="sav-cell">
          <div class="muted" style="font-size:0.75rem;">House ${cell.house} (${cell.rashi.id.slice(0, 3)})</div>
          <div class="sav-score" style="color:${color};">${cell.bindus}</div>
          <div class="muted" style="font-size:0.72rem;">${esc(cell.strength)}</div>
        </div>
      `;
    }).join('');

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
      <div class="card" style="margin-bottom:18px;">
        <div class="card-title">
          <span>✦ Automated Yoga &amp; Dosha Scanner</span>
          <span class="badge badge-saffron">${yogas.length} Combinations Evaluated</span>
        </div>
        <div class="grid-2" style="margin-top:10px;">${yogaHtml}</div>
      </div>

      <div class="card" style="margin-bottom:18px;">
        <div class="card-title">
          <span>📊 Sarvashtakavarga (SAV) — 12-House Bindu Strength</span>
          <span class="badge badge-gold font-mono">Total: ${sav.totalBindus} / 337 Bindus</span>
        </div>
        <p class="muted" style="margin:4px 0 12px;">Houses with 30+ Bindus act as natural reservoirs of fortune and smooth transit support; 25–29 is balanced; under 25 calls for conscious effort.</p>
        <div class="sav-grid">${savCells}</div>
      </div>

      <div class="card">
        <div class="card-title">
          <span>🪷 Jaimini Chara Karakas &amp; Karakamsa</span>
          <span class="badge badge-saffron">Karakamsa (AK in D9): ${entityLink('rashi', jaimini.karakamsa.signIdx, jaimini.karakamsa.rashi.id)}</span>
        </div>
        <p class="muted" style="margin:4px 0 10px;">Ranked by degrees traversed within sign: <strong>${entityLink('planet', jaimini.atmakaraka.planetId, jaimini.atmakaraka.planetId)}</strong> at <span class="font-mono">${esc(kundali.planets[jaimini.atmakaraka.planetId].dms)}</span> serves as your <strong>Atmakaraka (Soul Significator)</strong>.</p>
        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>Karaka</th><th>Graha</th><th>Deg in Sign</th><th>Rashi</th><th>D1 House</th><th>Jaimini Domain</th></tr>
            </thead>
            <tbody>${jaiminiRows}</tbody>
          </table>
        </div>
      </div>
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
    if (sub === 'guides') {
      const topic = state.learnTopic || 'kundali';
      bodyHtml = Learn ? Learn.renderGuideHtml(topic, state, false) : '';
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
              <strong>${r.symbol} ${esc(r.id)} (${esc(r.english)}) <span class="font-devanagari" style="color:var(--marigold-bright);">${r.devanagari}</span></strong>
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

    document.getElementById('encyclopedia-container').innerHTML = `
      <div class="card">
        <div class="card-title">
          <span>📚 Learn Jyotish, Numerology &amp; Sacred Systems</span>
          <div class="pill-row">
            <button type="button" class="pill-btn ${sub === 'guides' ? 'active' : ''}" data-enc-tab="guides">🧭 Interactive Guides</button>
            <button type="button" class="pill-btn ${sub === 'nakshatras' ? 'active' : ''} study-only" data-enc-tab="nakshatras">27 Nakshatras &amp; 108 Padas</button>
            <button type="button" class="pill-btn ${sub === 'planets' ? 'active' : ''} study-only" data-enc-tab="planets">Navagraha (9 Planets)</button>
            <button type="button" class="pill-btn ${sub === 'rashis' ? 'active' : ''} study-only" data-enc-tab="rashis">12 Rashis</button>
            <button type="button" class="pill-btn ${sub === 'bhavas' ? 'active' : ''} study-only" data-enc-tab="bhavas">12 Bhavas</button>
          </div>
        </div>
        <p class="muted" style="margin:4px 0 14px;">Plain-English guides showing how every chart, grid, and number system works—with live examples directly from your profile.</p>
        ${bodyHtml}
      </div>
    `;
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
            <div style="display:flex; gap:8px; align-items:center;">
              <span class="font-mono muted" id="news-countdown-panel" style="font-size:0.78rem;">Refresh: ${state.newsCountdown}s</span>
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
      const exSign = p.exaltation ? `${Lore.RASHIS[p.exaltation.sign].id} (${p.exaltation.deg}°)` : 'N/A';
      const debSign = p.debilitation ? `${Lore.RASHIS[p.debilitation.sign].id} (${p.debilitation.deg}°)` : 'N/A';
      kicker = `Navagraha Reference · ${p.sanskrit}`;
      title = `${p.symbol} ${esc(id)} <span class="font-devanagari" style="color:var(--marigold-bright);">${p.devanagari}</span>`;
      body = `
        <div class="card-elevated" style="margin-bottom:14px;">
          <div class="step-box-label">In Your Kundali</div>
          <p style="margin:4px 0;"><strong>Position:</strong> <span class="font-mono">${esc(ep.dms)}</span> in ${entityLink('rashi', ep.rashiIndex, ep.rashi.id)} · House ${entityLink('house', ep.d1House, `H${ep.d1House}`)} · ${entityLink('nakshatra', ep.nakshatraIndex, `${ep.nakshatra.id} Pada ${ep.pada}`)}</p>
          <p style="margin:4px 0;"><strong>Dignity &amp; Functional Role:</strong> ${esc(ep.dignity)} · <strong>${esc(ep.funcNature.label)}</strong></p>
          <p style="margin:4px 0;">${esc(ep.funcNature.explanation)}</p>
        </div>
        <div class="step-box" style="margin-bottom:12px;">
          <div class="step-box-label">Classical Astronomy &amp; Rulerships</div>
          <div><strong>Own Signs:</strong> ${p.ownSigns.map((s) => Lore.RASHIS[s].id).join(', ')}</div>
          <div><strong>Exaltation:</strong> ${esc(exSign)} · <strong>Debilitation:</strong> ${esc(debSign)}</div>
          <div><strong>Digbala House:</strong> ${p.digbalaHouse ? `House ${p.digbalaHouse}` : 'None'} · <strong>Maturity Age:</strong> ${p.maturityAge}</div>
          <div><strong>Natural Friends:</strong> ${p.friends.join(', ')} · <strong>Enemies:</strong> ${p.enemies.join(', ') || 'None'}</div>
        </div>
        <div class="step-box" style="margin-bottom:12px;">
          <div class="step-box-label">Karakatvas (Significations)</div>
          <div>${esc(p.karakatvas)}</div>
        </div>
        <div class="step-box">
          <div class="step-box-label">Mantra, Gemstone &amp; Upaya</div>
          <div class="font-devanagari" style="color:var(--marigold-bright); margin-bottom:6px;">${esc(p.mantra)}</div>
          <div><strong>Gemstone Caution:</strong> ${esc(p.gemstone)}</div>
          <div style="margin-top:6px;"><strong>Practical Upaya:</strong> ${esc(p.upaya)}</div>
        </div>
      `;
    } else if (type === 'rashi') {
      const r = Lore.RASHIS[Number(id)];
      const lord = r.ruler;
      const natalLord = kundali.planets[lord];
      const hNum = Engine.houseOf(r.index, kundali.lagna.signIdx);
      kicker = `Rashi (Zodiac Sign) Reference · #${r.index + 1}`;
      title = `${r.symbol} ${esc(r.id)} (${esc(r.english)}) <span class="font-devanagari" style="color:var(--marigold-bright);">${r.devanagari}</span>`;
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
          <div><strong>Tarabala vs. Your Birth Star (${Lore.NAKSHATRAS[birthNakIdx].id}):</strong> #${dist} → <strong>${esc(tara.name)}</strong> (${esc(tara.quality)})</div>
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
      kicker = `Bhava Reference · House ${hNum}`;
      title = `${esc(b.name)} <span class="font-devanagari" style="color:var(--marigold-bright);">${b.devanagari}</span>`;
      body = `
        <div class="card-elevated" style="margin-bottom:12px;">
          <div class="step-box-label">In Your Kundali</div>
          <div><strong>Sign on Cusp:</strong> ${entityLink('rashi', hObj.rashi.index, hObj.rashi.id)} · <strong>Lord:</strong> ${entityLink('planet', hObj.lordId, hObj.lordId)} (in House ${hObj.lordPlacedHouse})</div>
          <div style="margin-top:4px;"><strong>Residents:</strong> ${hObj.residents.length ? hObj.residents.map((r) => entityLink('planet', r.id, r.id)).join(', ') : 'Empty'}</div>
          <div style="margin-top:4px;"><strong>SAV Strength:</strong> <span class="font-mono">${kundali.sav.savByHouse[hNum - 1].bindus} Bindus</span></div>
        </div>
        <div class="step-box" style="margin-bottom:12px;">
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
  function showHouseTooltip(hNum, ev, vargaKey, kundali) {
    const tip = document.getElementById('chart-tooltip');
    const v = kundali.vargas[vargaKey];
    const signIdx = (v.ascSign + hNum - 1) % 12;
    const rashi = Lore.RASHIS[signIdx];
    const bhava = Lore.BHAVAS[hNum - 1];
    const resIds = Lore.PLANET_ORDER.filter((pid) => v.planets[pid].house === hNum);
    const hObj = kundali.houses[hNum - 1];
    const houseAbout = Engine.HOUSE_PLAIN_DOMAINS[hNum] || bhava.significations;
    const lordPlacedInVarga = v.planets[rashi.ruler] ? v.planets[rashi.ruler].house : hObj.lordPlacedHouse;
    const lordDomain = (Engine.HOUSE_PLAIN_DOMAINS[lordPlacedInVarga] || '').split(',')[0];

    let residentsHtml = '';
    if (resIds.length) {
      residentsHtml = resIds.map((pid) => {
        const p = kundali.planets[pid];
        const ded = kundali.deductions && kundali.deductions[pid];
        const sig = PLANET_PLAIN_SIGNIF[pid] || '';
        const meaning = (vargaKey === 'D1' && ded && ded.matrixEntry)
          ? ded.matrixEntry.simpleSummary
          : `${sig} expressed in ${vargaKey} House ${hNum}.`;
        return `
          <div style="margin-top:5px; padding-top:4px; border-top:1px dashed var(--border-subtle);">
            <div><strong style="color:${p.info.color};">${p.info.symbol} ${esc(pid)}</strong> <span class="muted">(${esc(sig.split(',')[0])})</span></div>
            <div style="font-size:0.75rem; color:var(--text-primary);">${esc(meaning)}</div>
          </div>
        `;
      }).join('');
    } else {
      const incoming = vargaKey === 'D1' && hObj.incomingAspects.length
        ? ` Also influenced by ${hObj.incomingAspects.map((a) => a.fromPlanet).join(', ')}'s aspect.`
        : '';
      residentsHtml = `
        <div style="margin-top:6px; padding:6px 8px; border-radius:8px; background:rgba(245,158,11,0.09); border-left:2px solid var(--marigold);">
          <div style="font-weight:700; color:var(--marigold-bright); font-size:0.75rem;">Empty House (No planets seated here)</div>
          <div style="font-size:0.74rem; color:var(--text-secondary);">Not weak—just uncrowded! Its results flow through its ruler <strong>${esc(rashi.ruler)}</strong> (sitting in House ${lordPlacedInVarga}: ${esc(lordDomain)}).${esc(incoming)}</div>
        </div>
      `;
    }

    tip.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
        <strong style="color:var(--marigold-bright);">House ${hNum} · ${esc(bhava.name)}</strong>
        <span class="badge badge-saffron">${esc(rashi.id)} (#${rashi.index + 1})</span>
      </div>
      <div style="margin-top:3px; font-size:0.76rem;"><strong>What this house is about:</strong> ${esc(houseAbout.charAt(0).toUpperCase() + houseAbout.slice(1))}.</div>
      <div class="muted" style="margin-top:2px; font-size:0.74rem;"><strong>Sign &amp; Ruler:</strong> ${esc(rashi.id)} (${esc(rashi.english)}) · Ruled by <strong>${esc(rashi.ruler)}</strong> → House ${lordPlacedInVarga} (${esc(lordDomain)})</div>
      ${residentsHtml}
      <div class="muted" style="font-size:0.7rem; margin-top:6px;">💡 Click house for full reading &amp; arrows · Hover a planet for Graha details</div>
    `;
    tip.style.display = 'block';
    moveHouseTooltip(ev);
  }

  function showPlanetTooltip(pid, hNum, ev, vargaKey, kundali) {
    const tip = document.getElementById('chart-tooltip');
    const p = kundali.planets[pid];
    if (!p) return;
    const ded = kundali.deductions && kundali.deductions[pid];
    const bhava = Lore.BHAVAS[hNum - 1];
    const sig = PLANET_PLAIN_SIGNIF[pid] || p.info.karakatvas;
    const meaning = (vargaKey === 'D1' && ded && ded.matrixEntry)
      ? ded.matrixEntry.simpleSummary
      : `${p.id} brings ${sig.toLowerCase()} into House ${hNum} (${bhava.name.split(' ')[0]}) in your ${vargaKey} chart.`;
    const flags = [];
    if (p.retrograde && pid !== 'Rahu' && pid !== 'Ketu') flags.push('Retrograde (R)');
    if (p.combust) flags.push('Combust (C)');

    tip.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
        <strong style="color:${p.info.color};">${p.info.symbol} ${esc(p.id)} (${esc(p.info.sanskrit)}) · House ${hNum}</strong>
        <span class="badge badge-gold">${esc(p.dignity.split('(')[0].trim())}</span>
      </div>
      <div style="margin-top:4px; font-size:0.76rem;"><strong>What ${esc(p.id)} signifies:</strong> ${esc(sig)}${flags.length ? ` · <em>${esc(flags.join(', '))}</em>` : ''}</div>
      <div style="margin-top:4px; font-size:0.77rem;"><strong>In House ${hNum} (${esc(bhava.name.split(' ')[0])}):</strong> ${esc(meaning)}</div>
      <div class="muted" style="font-size:0.7rem; margin-top:6px;">💡 Click ${esc(p.id)} to open full planetary guide &amp; remedies</div>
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
      <div class="card" style="margin-bottom:16px;">
        <div class="card-title">
          <span>💞 Two-Person 36-Point Kundali Milan (Ashta Koota Matching)</span>
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
            ${readDetailBtn('milan', '📖 Read in Detail →')}
            <button type="button" class="btn-secondary" id="btn-milan-sync-p1">Copy Active Profile into Partner A</button>
          </div>
        </div>
        <p class="muted" style="margin:4px 0 0;">Enter both birth profiles on the left to inspect complete Ashta Koota and Manglik balance live on the right.</p>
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
            <strong>Moon Sign &amp; Star:</strong> ${esc(kundali.planets.Moon.rashi.id)} (${esc(kundali.planets.Moon.rashi.english)}) · ${esc(kundali.planets.Moon.nakshatra.id)} (P${kundali.planets.Moon.pada})<br/>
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
            <strong style="font-size:0.95rem;">📅 Edit Birth Date, Name or Browse Other Combinations</strong>
            <div id="num-browser-status-wrap" style="margin-top:4px;">
              ${renderNumBrowserStatusHtml(state)}
            </div>
          </div>
          <button type="button" class="btn-secondary" id="btn-nb-toggle" style="padding:6px 12px; font-size:0.78rem; white-space:nowrap;">
            ${isOpen ? '▴ Minimize Form' : '▾ Edit Date / Browse Options'}
          </button>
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
      <!-- CALENDAR SYSTEM SELECTOR (A.D. vs B.S.) -->
      <div class="num-cal-bar">
        <div>
          <strong style="font-size:0.95rem;">📅 Choose Numerology Birth Calendar</strong>
          <div class="muted" style="font-size:0.8rem; margin-top:2px;">
            Active Calculation Date: <strong class="font-mono" style="color:var(--text-primary);">${esc(birthNum.activeDateLabel)}</strong>
          </div>
        </div>
        <div class="num-cal-pills" role="group" aria-label="Numerology Calendar Mode">
          <button type="button" class="num-cal-btn ${activeCal === 'ad' ? 'active' : ''}" data-num-cal="ad">
            📅 A.D. (Gregorian)
          </button>
          <button type="button" class="num-cal-btn ${activeCal === 'bs' ? 'active' : ''}" data-num-cal="bs">
            🇳🇵 B.S. (Bikram Sambat)
          </button>
        </div>
      </div>

      <!-- NUMEROLOGY SUB-TABS -->
      <div class="num-subtabs-bar" role="tablist" aria-label="Numerology Sections">
        ${subTabs.map((t) => `
          <button type="button" class="num-subtab-btn ${subTab === t.id ? 'active' : ''}" data-num-subtab="${t.id}" role="tab" aria-selected="${subTab === t.id ? 'true' : 'false'}">${t.label}</button>
        `).join('')}
      </div>

      ${renderNumerologyBrowserBarHtml(state)}

      <div id="numerology-dynamic-views">
        ${renderNumerologyDynamicViewsHtml(state)}
      </div>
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
      <div class="card-elevated" style="margin-bottom:18px;">
        <div class="card-title">
          <span>📕 Lal Kitab — House-Centric Kundali, Karmic Debts (Rin) &amp; Upay</span>
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
            <span class="badge ${lk.activeDebts.length ? 'badge-caution' : 'badge-benefic'}">${lk.activeDebts.length} Active Rin Indicator${lk.activeDebts.length === 1 ? '' : 's'}</span>
            <span class="badge badge-gold">${pk.pakkaCount || 0} Pakka Ghar</span>
            ${readDetailBtn('lalkitab', '📖 Read in Detail →')}
          </div>
        </div>
        <p style="margin:6px 0; line-height:1.58;">Unlike classical Parashari Jyotish (which emphasizes movable zodiac sign rulers and planetary degrees), <strong>Lal Kitab</strong> treats the 12 houses as fixed natural seats (<em>Kalpurush</em>: House 1 = Aries through House 12 = Pisces) and reads each planet directly by the <strong>house it occupies</strong>, its <em>Pakka Ghar</em>, and everyday behavioral harmony.</p>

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
                <div><strong style="color:var(--saffron);">🪷 Practical Upay:</strong> ${esc(pl.specificUpay)}</div>
                <div class="muted" style="font-size:0.79rem;"><strong>Awakening Note:</strong> ${esc(pl.awakeningNote)}</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Quick Summary Table + Practical Everyday Remedies -->
      <div class="card">
        <div class="card-title">
          <span>🪷 Summary Table &amp; Consolidated Upay Plan</span>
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
    const exploreSymbols = Swapna.SYMBOL_DICT.slice(0, 16);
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
            <div class="step-box-label">🪷 Swapna Shanti Upay (Calming Traditional Actions)</div>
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

  global.JyotishUI = {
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
    renderYogasSavJaiminiPanel,
    renderEncyclopediaPanel,
    renderNewsAndApiPanel,
    downloadVibeCardPNG,
    openReferenceDrawer,
    openGuideDrawer,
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
