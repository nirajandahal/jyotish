/**
 * Jyotish Vidya Peeth — Main Application Controller
 * Coordinates Ephemeris, Kundali Analysis, Progressive Mode Switcher,
 * Theme Toggle, Event Delegation, and 60s Auto-Refreshing Cosmic Feed.
 */
(function (global) {
  'use strict';

  const Eph = global.JyotishEphemeris;
  const Lore = global.JyotishLore;
  const Engine = global.JyotishEngine;
  const NumLK = global.JyotishNumerologyLalKitab;
  const Swapna = global.JyotishSwapnaShastra;
  const ApiNews = global.JyotishApiNews;
  const UI = global.JyotishUI;

  function parseTzOffset(val) {
    const str = String(val || '').trim();
    if (!str) return 0;
    if (str.includes(':')) {
      const sign = str.startsWith('-') ? -1 : 1;
      const clean = str.replace(/^[+-]/, '');
      const parts = clean.split(':');
      const hrs = Number(parts[0]) || 0;
      const mins = Number(parts[1]) || 0;
      return sign * (hrs + mins / 60);
    }
    const num = Number(str);
    return Number.isFinite(num) ? num : 0;
  }

  function formatTzOffset(num) {
    const sign = num >= 0 ? '+' : '-';
    const abs = Math.abs(num);
    const hrs = Math.floor(abs);
    const mins = Math.round((abs - hrs) * 60);
    return `${sign}${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
  }

  const PROFILE_STORAGE_KEY = 'jyotish_user_profile_v1';
  const SAVED_PROFILES_KEY = 'jyotish_saved_profiles_v1';
  const FEEDBACK_STORAGE_KEY = 'jyotish_beta_feedback_v1';
  const PINNED_STORAGE_KEY = 'jyotish_pinned_insights_v1';
  const CHART_STYLE_KEY = 'jyotish_chart_style_v1';

  const DEFAULT_BIRTH_INPUT = {
    name: 'Sample Chart',
    year: 1995,
    month: 5,
    day: 15,
    hour: 8,
    minute: 30,
    second: 0,
    unknownTime: false,
    lat: 27.7172,
    lon: 85.3240,
    tz: 5.75,
    ayanamsaMode: 'lahiri',
    trueNode: false,
    cityId: 'kathmandu'
  };

  function loadPinnedInsights() {
    try {
      const raw = localStorage.getItem(PINNED_STORAGE_KEY);
      const list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list : [];
    } catch (_) { return []; }
  }

  function savePinnedInsights(list) {
    try {
      localStorage.setItem(PINNED_STORAGE_KEY, JSON.stringify(list.slice(0, 30)));
    } catch (_) { /* ignore */ }
  }

  function loadSavedProfiles() {
    try {
      const raw = localStorage.getItem(SAVED_PROFILES_KEY);
      const list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list : [];
    } catch (_) { return []; }
  }

  function saveProfilesList(list) {
    try {
      localStorage.setItem(SAVED_PROFILES_KEY, JSON.stringify(list.slice(0, 5)));
    } catch (_) { /* ignore */ }
  }

  function loadFeedbackStore() {
    try {
      const raw = localStorage.getItem(FEEDBACK_STORAGE_KEY);
      return raw ? JSON.parse(raw) : { votes: {}, notes: [] };
    } catch (_) { return { votes: {}, notes: [] }; }
  }

  function saveFeedbackStore(store) {
    try {
      localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(store));
    } catch (_) { /* ignore */ }
  }

  const RECENT_CHARTS_KEY = 'jyotish_recent_charts_v1';

  function loadRecentCharts() {
    try {
      const raw = localStorage.getItem(RECENT_CHARTS_KEY);
      const list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list : [];
    } catch (_) { return []; }
  }

  function saveRecentChartsList(list) {
    try {
      localStorage.setItem(RECENT_CHARTS_KEY, JSON.stringify(list.slice(0, 5)));
    } catch (_) { /* ignore */ }
  }

  function addChartToRecent(b) {
    if (!b || !b.year) return;
    const pad = (n) => String(n).padStart(2, '0');
    const label = `${b.name || 'Native'} (${b.year}-${pad(b.month)}-${pad(b.day)})`;
    const list = loadRecentCharts().filter((item) => item.label !== label);
    list.unshift({ id: `rec_${Date.now()}`, label, birthInput: { ...b } });
    saveRecentChartsList(list.slice(0, 5));
    renderRecentChipsUI();
  }

  function renderRecentChipsUI() {
    const row = document.getElementById('recent-charts-row');
    if (!row) return;
    const list = loadRecentCharts();
    row.innerHTML = `<span class="muted" style="font-size:0.74rem; font-weight:700;">Recent:</span>` +
      (list.length
        ? list.map((r) => `<button type="button" class="recent-chip" data-recent-pick="${r.id}">${r.label}</button>`).join('')
        : `<button type="button" class="recent-chip" id="btn-recent-sample">${DEFAULT_BIRTH_INPUT.name} (1995-05-15)</button>`) +
      `<button type="button" class="recent-chip" id="btn-add-chart-chip" style="border-color:var(--saffron); color:var(--saffron);">+ Add Chart</button>` +
      (list.length ? `<button type="button" class="recent-chip" id="btn-clear-recent" style="color:var(--text-muted);" title="Clear recent list">✕ Clear</button>` : '');
  }

  function syncLandingVsProfileVisibility() {
    const bar = document.getElementById('janma-profile-bar');
    if (bar) bar.hidden = false;
  }

  function saveProfileToStorage() {
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify({
        birthInput: state.birthInput,
        mode: state.mode,
        theme: state.theme,
        hasSubmittedChart: state.hasSubmittedChart
      }));
    } catch (_) { /* ignore storage restrictions */ }
  }

  function loadProfileFromStorage() {
    try {
      const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.birthInput && typeof parsed.birthInput === 'object') {
        return parsed;
      }
    } catch (_) { /* ignore */ }
    return null;
  }

  const state = {
    mode: 'simple',
    theme: 'parchment',
    chartStyle: 'north',
    dashaSystem: 'vimshottari',
    yoginiPath: [],
    inspectedYoginiKey: null,
    horoscopeTimeframe: 'today',
    timeframeOutlook: null,
    hasSubmittedChart: false,
    milanSubmitted: false,
    selectedLifeQuestion: 'career',
    selectedLookup: { nakshatras: 0, planets: 'Sun', rashis: 0, bhavas: 1 },
    aspectFilters: { supportive: true, karmic: true, friction: true, shadow: true },
    aspectDisplayMode: 'selected',
    houseNavHistory: [],
    activeTab: 'story',
    storyFocus: null,
    storyTimelineKey: null,
    storyExplainOpen: {},
    storyFaqId: 'current-dasha',
    entryMode: 'workspace',
    fdStage: 'landing',
    fdOnboardStep: 1,
    fdNumCalMode: 'ad',
    storyQuestion: 'career',
    storyLockedHouse: null,
    fdCalMode: 'ad',
    fdGoal: 'personality',
    fdShowcaseTab: 'chart',
    fdShowcaseRashi: null,
    fdShowcaseDream: 'snake',
    fdPreviewKundali: null,
    fdPreviewBirthNum: null,
    fdPreviewName: '',
    fdPreviewIsCustom: false,
    fdPreviewUnknownTime: false,
    igStoryOpen: false,
    igStoryIndex: 0,
    igStoryPaused: false,
    simpleTopicTab: 'overview',
    selectedDailyRashi: 0,
    activeChartVarga: 'D1',
    lockedHouse: null,
    showGochar: false,
    dashaPath: [],
    inspectedDashaKey: null,
    storyDashaKey: null,
    encyclopediaTab: 'guides',
    learnTopic: 'kundali',
    learnSandbox: {
      lagnaSign: 0,
      chartStyle: 'north',
      lockedHouse: 1,
      placements: {
        Sun: { house: 0, retro: false, combust: false },
        Moon: { house: 0, retro: false, combust: false },
        Mars: { house: 0, retro: false, combust: false },
        Mercury: { house: 0, retro: false, combust: false },
        Jupiter: { house: 0, retro: false, combust: false },
        Venus: { house: 0, retro: false, combust: false },
        Saturn: { house: 0, retro: false, combust: false },
        Rahu: { house: 0, retro: false, combust: false },
        Ketu: { house: 0, retro: false, combust: false }
      }
    },
    calendarMode: 'ad',
    milanCal: { p1: 'ad', p2: 'ad' },
    birthInput: { ...DEFAULT_BIRTH_INPUT },
    milanPerson1: { ...DEFAULT_BIRTH_INPUT },
    milanPerson2: {
      name: 'Partner B',
      year: 1992,
      month: 5,
      day: 20,
      hour: 10,
      minute: 30,
      second: 0,
      lat: 27.7172,
      lon: 85.3240,
      tz: 5.75,
      ayanamsaMode: 'lahiri',
      trueNode: false,
      cityId: 'kathmandu'
    },
    milanResult: null,
    loShuIncludeDrivers: false,
    numerologyCal: 'ad',
    numerologySubTab: 'birth',
    nameNumGoal: 'all',
    selectedLoShuDigit: null,
    browsedBirthNumDigit: null,
    numBrowserOpen: false,
    nameNumInput: undefined,
    nameNumVariant: '',
    numBrowser: {
      name: DEFAULT_BIRTH_INPUT.name,
      year: DEFAULT_BIRTH_INPUT.year,
      month: DEFAULT_BIRTH_INPUT.month,
      day: DEFAULT_BIRTH_INPUT.day,
      mulankOverride: 'auto',
      bhagyankOverride: 'auto',
      extraDigits: ''
    },
    _lastNumChartKey: '',
    numerology: null,
    browsedNumerology: null,
    lalKitab: null,
    dreamForm: {
      name: DEFAULT_BIRTH_INPUT.name,
      nameEdited: false,
      dreamText: '',
      selectedSymbols: [],
      prahar: 'Brahma Muhurta (3 AM – Sunrise)',
      tone: 'Peaceful / Auspicious'
    },
    dreamResult: null,
    kundali: null,
    panchang: null,
    gocharData: null,
    apiSettings: ApiNews.loadApiSettings(),
    newsData: { alerts: [], rssItems: [], rssStatus: 'init' },
    newsCountdown: 60,
    apiCrossCheckResult: null
  };

  function getNowJD() {
    const now = new Date();
    return Eph.toJulianDayUTC(
      now.getUTCFullYear(),
      now.getUTCMonth() + 1,
      now.getUTCDate(),
      now.getUTCHours(),
      now.getUTCMinutes(),
      now.getUTCSeconds(),
      0
    );
  }

  function populateCities() {
    const b = state.birthInput;
    const city = Eph.CITY_PRESETS.find((c) => c.id === b.cityId);
    const searchEl = document.getElementById('inp-city-search');
    const hidEl = document.getElementById('inp-city');
    if (searchEl) searchEl.value = city ? `${city.name} (${city.tzLabel})` : `${b.lat.toFixed(2)}, ${b.lon.toFixed(2)}`;
    if (hidEl) hidEl.value = city ? city.id : 'custom';
  }

  function renderCitySuggestions(query) {
    const box = document.getElementById('city-suggestions');
    if (!box) return;
    const q = String(query || '').trim().toLowerCase();
    const matches = q
      ? Eph.CITY_PRESETS.filter((c) => c.name.toLowerCase().includes(q) || c.tzLabel.includes(q))
      : Eph.CITY_PRESETS.slice(0, 10);
    if (!matches.length) {
      box.innerHTML = `<div class="muted" style="padding:10px 12px; font-size:0.8rem;">No matching preset city — open <strong>Advanced Coordinates</strong> below to enter custom Lat/Lon.</div>`;
    } else {
      box.innerHTML = matches.slice(0, 10).map((c) => `
        <button type="button" class="city-option" data-city-pick="${c.id}" role="option">
          <span>${c.name}</span>
          <span class="font-mono muted" style="font-size:0.75rem;">${c.tzLabel}</span>
        </button>
      `).join('');
    }
    box.classList.add('open');
  }

  function applyCitySelection(cityId) {
    const city = Eph.CITY_PRESETS.find((c) => c.id === cityId);
    const box = document.getElementById('city-suggestions');
    if (box) box.classList.remove('open');
    if (!city) return;
    document.getElementById('inp-city').value = city.id;
    document.getElementById('inp-city-search').value = `${city.name} (${city.tzLabel})`;
    document.getElementById('inp-lat').value = city.lat;
    document.getElementById('inp-lon').value = city.lon;
    document.getElementById('inp-tz').value = city.tzLabel;
    readFormIntoState();
    saveProfileToStorage();
  }

  function renderSavedProfilesUI() {
    const profiles = loadSavedProfiles();
    const sel = document.getElementById('header-saved-profiles');
    if (sel) {
      const opts = [
        `<option value="">Saved Charts (${profiles.length}/5)</option>`,
        ...profiles.map((p) => `<option value="${p.id}">${p.label}</option>`)
      ];
      sel.innerHTML = opts.join('');
    }
    const bar = document.getElementById('saved-profiles-bar');
    if (bar) {
      if (!profiles.length) {
        bar.innerHTML = `<span class="muted" style="font-size:0.78rem;">💡 Tip: Click <strong>🔖 Save</strong> anytime to bookmark up to 5 birth charts locally on this device.</span>`;
      } else {
        bar.innerHTML = `<span class="muted" style="font-size:0.76rem; font-weight:700;">BOOKMARKED CHARTS:</span>` +
          profiles.map((p) => `
            <span class="pill-btn" style="display:inline-flex; align-items:center; gap:6px; padding:4px 10px;">
              <span data-load-profile="${p.id}" style="cursor:pointer;">${p.label}</span>
              <button type="button" data-delete-profile="${p.id}" title="Delete saved chart" style="border:none; background:transparent; color:var(--text-muted); cursor:pointer; padding:0 2px; font-weight:700;">✕</button>
            </span>
          `).join('');
      }
    }
    const saveBtn = document.getElementById('btn-save-profile');
    if (saveBtn && state.birthInput) {
      const b = state.birthInput;
      const isBookmarked = profiles.some((p) => p.birthInput && p.birthInput.name === b.name && p.birthInput.year === b.year && p.birthInput.month === b.month && p.birthInput.day === b.day);
      saveBtn.textContent = isBookmarked ? '🔖 Saved' : '🔖 Save';
    }
  }

  function saveCurrentProfileToList() {
    readFormIntoState();
    const b = state.birthInput;
    const list = loadSavedProfiles();
    const matchFn = (p) => p.birthInput && p.birthInput.name === b.name && p.birthInput.year === b.year && p.birthInput.month === b.month && p.birthInput.day === b.day;
    const alreadySaved = list.some(matchFn);
    if (alreadySaved) {
      saveProfilesList(list.filter((p) => !matchFn(p)));
    } else {
      const id = `prof_${Date.now()}`;
      const label = `${b.name} (${b.year}-${String(b.month).padStart(2, '0')}-${String(b.day).padStart(2, '0')})`;
      const next = [{ id, label, birthInput: { ...b } }, ...list];
      saveProfilesList(next.slice(0, 5));
    }
    renderSavedProfilesUI();
  }

  const AD_MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function populateTimePickers(hr24, min) {
    const pad = (n) => String(n).padStart(2, '0');
    const hSel = document.getElementById('inp-tob-hour');
    const mSel = document.getElementById('inp-tob-min');
    const aSel = document.getElementById('inp-tob-ampm');
    if (!hSel || !mSel || !aSel) return;
    hSel.innerHTML = Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}">${pad(i + 1)}</option>`).join('');
    mSel.innerHTML = Array.from({ length: 60 }, (_, i) => `<option value="${i}">${pad(i)}</option>`).join('');
    const ampm = hr24 >= 12 ? 'PM' : 'AM';
    const hr12 = (hr24 % 12) === 0 ? 12 : (hr24 % 12);
    hSel.value = String(hr12);
    mSel.value = String(min || 0);
    aSel.value = ampm;
  }

  function populateDatePickers(calMode, dispYear, dispMonth, dispDay) {
    const ySel = document.getElementById('inp-dob-year');
    const mSel = document.getElementById('inp-dob-month');
    const dSel = document.getElementById('inp-dob-day');
    if (!ySel || !mSel || !dSel) return;

    const minY = calMode === 'bs' ? 1980 : 1923;
    const maxY = calMode === 'bs' ? 2092 : 2035;
    let yOpts = '';
    for (let y = maxY; y >= minY; y--) yOpts += `<option value="${y}">${y}</option>`;
    ySel.innerHTML = yOpts;

    mSel.innerHTML = calMode === 'bs'
      ? Eph.BS_MONTHS.map((bm, i) => `<option value="${i + 1}">${bm.name} (${bm.devanagari})</option>`).join('')
      : AD_MONTH_NAMES.map((nm, i) => `<option value="${i + 1}">${nm} (${i + 1})</option>`).join('');

    const safeY = Math.max(minY, Math.min(maxY, dispYear));
    const safeM = Math.max(1, Math.min(12, dispMonth));
    ySel.value = String(safeY);
    mSel.value = String(safeM);

    const maxDays = calMode === 'bs' ? Eph.getBsMonthDays(safeY, safeM) : new Date(safeY, safeM, 0).getDate();
    let dOpts = '';
    for (let d = 1; d <= maxDays; d++) dOpts += `<option value="${d}">${d}</option>`;
    dSel.innerHTML = dOpts;
    dSel.value = String(Math.max(1, Math.min(maxDays, dispDay)));
    updateDobConvertedHint();
  }

  function refreshDaysForCurrentPickerMonth() {
    const calMode = state.calendarMode;
    const y = Number(document.getElementById('inp-dob-year').value);
    const m = Number(document.getElementById('inp-dob-month').value);
    const dSel = document.getElementById('inp-dob-day');
    const curD = Number(dSel.value) || 1;
    const maxDays = calMode === 'bs' ? Eph.getBsMonthDays(y, m) : new Date(y, m, 0).getDate();
    let dOpts = '';
    for (let d = 1; d <= maxDays; d++) dOpts += `<option value="${d}">${d}</option>`;
    dSel.innerHTML = dOpts;
    dSel.value = String(Math.max(1, Math.min(maxDays, curD)));
  }

  function updateDobConvertedHint() {
    const hint = document.getElementById('dob-converted-hint');
    if (!hint) return;
    const y = Number(document.getElementById('inp-dob-year').value);
    const m = Number(document.getElementById('inp-dob-month').value);
    const d = Number(document.getElementById('inp-dob-day').value);
    if (state.calendarMode === 'bs') {
      const ad = Eph.bsToAd(y, m, d);
      const pad = (n) => String(n).padStart(2, '0');
      hint.textContent = `= ${ad.year}-${pad(ad.month)}-${pad(ad.day)} A.D. · Astronomical Sankranti (±1 day vs. printed Patro on month borders)`;
    } else {
      const bs = Eph.adToBs(y, m, d);
      hint.textContent = `= ${bs.year} ${bs.monthName} ${bs.day} B.S. (${bs.monthDevanagari})`;
    }
  }

  function readFormIntoState() {
    const rawY = Number(document.getElementById('inp-dob-year').value) || 1990;
    const rawM = Number(document.getElementById('inp-dob-month').value) || 12;
    const rawD = Number(document.getElementById('inp-dob-day').value) || 15;
    let adYear = rawY, adMonth = rawM, adDay = rawD;
    if (state.calendarMode === 'bs') {
      const conv = Eph.bsToAd(rawY, rawM, rawD);
      adYear = conv.year;
      adMonth = conv.month;
      adDay = conv.day;
    }
    const unkEl = document.getElementById('chk-unknown-time');
    const isUnknown = unkEl ? unkEl.checked : false;
    let hr24 = null;
    let min = null;
    if (!isUnknown) {
      const h12 = Number(document.getElementById('inp-tob-hour').value) || 12;
      min = Number(document.getElementById('inp-tob-min').value) || 0;
      const ampm = document.getElementById('inp-tob-ampm').value || 'PM';
      hr24 = h12 % 12;
      if (ampm === 'PM') hr24 += 12;
    }

    const latNum = parseFloat(document.getElementById('inp-lat').value);
    const lonNum = parseFloat(document.getElementById('inp-lon').value);
    state.birthInput = {
      name: document.getElementById('inp-name').value.trim() || 'Native',
      year: adYear,
      month: adMonth,
      day: adDay,
      hour: hr24,
      minute: min,
      second: 0,
      unknownTime: isUnknown,
      lat: Number.isFinite(latNum) ? latNum : 27.7172,
      lon: Number.isFinite(lonNum) ? lonNum : 85.3240,
      tz: parseTzOffset(document.getElementById('inp-tz').value),
      ayanamsaMode: document.getElementById('inp-ayanamsa').value || 'lahiri',
      trueNode: document.getElementById('inp-node').value === 'true',
      cityId: document.getElementById('inp-city').value || 'custom'
    };
    updateDobConvertedHint();
  }

  function writeStateIntoForm() {
    const b = state.birthInput;
    document.getElementById('inp-name').value = b.name;
    if (state.calendarMode === 'bs') {
      const bs = Eph.adToBs(b.year, b.month, b.day);
      populateDatePickers('bs', bs.year, bs.month, bs.day);
    } else {
      populateDatePickers('ad', b.year, b.month, b.day);
    }
    populateTimePickers(b.unknownTime || b.hour == null ? 12 : b.hour, b.unknownTime || b.minute == null ? 0 : b.minute);
    const unkEl = document.getElementById('chk-unknown-time');
    const tobWrap = document.getElementById('tob-selects-wrap');
    if (unkEl) unkEl.checked = Boolean(b.unknownTime);
    if (tobWrap) tobWrap.classList.toggle('tob-selects-dimmed', Boolean(b.unknownTime));
    document.getElementById('btn-cal-ad').classList.toggle('active', state.calendarMode === 'ad');
    document.getElementById('btn-cal-bs').classList.toggle('active', state.calendarMode === 'bs');

    document.getElementById('inp-lat').value = b.lat;
    document.getElementById('inp-lon').value = b.lon;
    document.getElementById('inp-tz').value = formatTzOffset(b.tz);
    document.getElementById('inp-ayanamsa').value = b.ayanamsaMode;
    document.getElementById('inp-node').value = b.trueNode ? 'true' : 'mean';
    const cityObj = Eph.CITY_PRESETS.find((c) => c.id === b.cityId);
    const cityInput = document.getElementById('inp-city');
    const citySearch = document.getElementById('inp-city-search');
    if (cityObj) {
      if (cityInput) cityInput.value = cityObj.id;
      if (citySearch) citySearch.value = `${cityObj.name} (${cityObj.tzLabel})`;
    } else {
      if (cityInput) cityInput.value = 'custom';
      if (citySearch) citySearch.value = `${b.lat.toFixed(2)}, ${b.lon.toFixed(2)}`;
    }
  }

  function refreshMilanDays(pk) {
    const yEl = document.getElementById(`milan-${pk}-year`);
    const mEl = document.getElementById(`milan-${pk}-month`);
    const dEl = document.getElementById(`milan-${pk}-day`);
    if (!yEl || !mEl || !dEl) return;
    const cal = (state.milanCal && state.milanCal[pk]) || 'ad';
    const y = parseInt(yEl.value, 10) || (cal === 'bs' ? 2047 : 1990);
    const m = parseInt(mEl.value, 10) || 1;
    const prevD = parseInt(dEl.value, 10) || 1;
    const maxDays = cal === 'bs' ? Eph.getBsMonthDays(y, m) : new Date(y, m, 0).getDate();
    dEl.innerHTML = Array.from({ length: maxDays }, (_, idx) => {
      const dd = idx + 1;
      return `<option value="${dd}">${dd}</option>`;
    }).join('');
    dEl.value = String(Math.min(prevD, maxDays));
  }

  function readMilanPersonFromDom(pk) {
    const cal = (state.milanCal && state.milanCal[pk]) || 'ad';
    const rawY = parseInt(document.getElementById(`milan-${pk}-year`).value, 10) || (cal === 'bs' ? 2047 : 1990);
    const rawM = parseInt(document.getElementById(`milan-${pk}-month`).value, 10) || 1;
    const rawD = parseInt(document.getElementById(`milan-${pk}-day`).value, 10) || 1;
    let adYear = rawY;
    let adMonth = rawM;
    let adDay = rawD;
    if (cal === 'bs') {
      const ad = Eph.bsToAd(rawY, rawM, rawD);
      adYear = ad.year;
      adMonth = ad.month;
      adDay = ad.day;
    }

    const h12 = parseInt(document.getElementById(`milan-${pk}-hour`).value, 10) || 12;
    const min = parseInt(document.getElementById(`milan-${pk}-min`).value, 10) || 0;
    const ampm = document.getElementById(`milan-${pk}-ampm`).value || 'PM';
    let hr24 = h12 % 12;
    if (ampm === 'PM') hr24 += 12;

    const citySel = document.getElementById(`milan-${pk}-city`);
    const lat = parseFloat(document.getElementById(`milan-${pk}-lat`).value);
    const lon = parseFloat(document.getElementById(`milan-${pk}-lon`).value);
    const tzStr = document.getElementById(`milan-${pk}-tz`).value;
    return {
      name: (document.getElementById(`milan-${pk}-name`).value || '').trim() || (pk === 'p1' ? 'Partner A' : 'Partner B'),
      year: adYear,
      month: adMonth,
      day: adDay,
      hour: hr24,
      minute: min,
      second: 0,
      lat: Number.isFinite(lat) ? lat : 27.7172,
      lon: Number.isFinite(lon) ? lon : 85.3240,
      tz: parseTzOffset(tzStr),
      ayanamsaMode: state.birthInput.ayanamsaMode || 'lahiri',
      trueNode: Boolean(state.birthInput.trueNode),
      cityId: citySel ? citySel.value : 'kathmandu'
    };
  }

  function resetNumBrowserToChart() {
    const b = state.birthInput;
    const calMode = state.numerologyCal === 'bs' ? 'bs' : 'ad';
    const bsDate = state.kundali ? state.kundali.bsDate : Eph.adToBs(b.year, b.month, b.day);
    state.numBrowser = {
      name: b.name,
      year: calMode === 'bs' && bsDate ? bsDate.year : b.year,
      month: calMode === 'bs' && bsDate ? bsDate.month : b.month,
      day: calMode === 'bs' && bsDate ? bsDate.day : b.day,
      mulankOverride: 'auto',
      bhagyankOverride: 'auto',
      extraDigits: ''
    };
    state.nameNumInput = b.name;
    state.browsedBirthNumDigit = null;
  }

  function recomputeBrowsedNumerology() {
    if (!state.numBrowser || !state.numBrowser.year) {
      resetNumBrowserToChart();
    }
    state.browsedNumerology = NumLK.buildBrowsedNumerology(
      state.numBrowser,
      state.birthInput,
      state.kundali,
      {
        calMode: state.numerologyCal === 'bs' ? 'bs' : 'ad',
        includeDrivers: state.loShuIncludeDrivers,
        goalKey: state.nameNumGoal || 'all',
        variantName: state.nameNumVariant || '',
        bsConverter: { adToBs: Eph.adToBs, bsToAd: Eph.bsToAd, BS_MONTHS: Eph.BS_MONTHS }
      }
    );
  }

  function computeNumerologyAndLalKitab() {
    const b = state.birthInput;
    const bsDate = state.kundali ? state.kundali.bsDate : Eph.adToBs(b.year, b.month, b.day);
    const now = new Date();
    const bsNow = Eph.adToBs(now.getFullYear(), now.getMonth() + 1, now.getDate());
    const calMode = state.numerologyCal === 'bs' ? 'bs' : 'ad';

    const birthNum = NumLK.calculateBirthNumerology(b.year, b.month, b.day, state.kundali, {
      calMode,
      bsDate,
      bsNow
    });

    const activeY = calMode === 'bs' && bsDate ? bsDate.year : b.year;
    const activeM = calMode === 'bs' && bsDate ? bsDate.month : b.month;
    const activeD = calMode === 'bs' && bsDate ? bsDate.day : b.day;
    const loShu = NumLK.calculateLoShuGrid(
      activeY,
      activeM,
      activeD,
      birthNum.mulank,
      birthNum.bhagyank,
      state.loShuIncludeDrivers,
      { calMode, dateLabel: birthNum.activeDateLabel }
    );

    const primaryName = state.nameNumInput !== undefined ? state.nameNumInput : b.name;
    const nameNum = NumLK.calculateNameNumerology(
      primaryName,
      state.nameNumVariant,
      birthNum.mulank,
      birthNum.bhagyank,
      state.nameNumGoal || 'all'
    );
    state.numerology = { birthNum, loShu, nameNum };
    state.lalKitab = NumLK.analyzeLalKitab(state.kundali);

    const chartKey = `${b.name}|${b.year}|${b.month}|${b.day}`;
    if (state._lastNumChartKey !== chartKey) {
      state._lastNumChartKey = chartKey;
      resetNumBrowserToChart();
    }
    recomputeBrowsedNumerology();
  }

  function toCalcBirthInput(b) {
    if (!b) return { ...DEFAULT_BIRTH_INPUT };
    return (b.unknownTime || b.hour == null || b.minute == null)
      ? { ...b, hour: 12, minute: 0, second: 0 }
      : b;
  }

  function recomputeAll(syncDailyToMoon) {
    const calcInput = toCalcBirthInput(state.birthInput);
    state.kundali = Engine.analyzeKundali(calcInput);
    const nowJD = getNowJD();
    state.panchang = Eph.calculatePanchang(
      nowJD,
      calcInput.lat,
      calcInput.lon,
      calcInput.tz,
      calcInput.ayanamsaMode
    );
    state.gocharData = Engine.evaluateGocharStatus(state.kundali, state.panchang.positions);
    state.timeframeOutlook = Engine.buildTimeframeOutlook(state.kundali, state.panchang, new Date().getFullYear());
    computeNumerologyAndLalKitab();

    if (syncDailyToMoon) {
      state.selectedDailyRashi = state.kundali.planets.Moon.rashiIndex;
      state.storyDashaKey = null;
    }

    // Update header telemetry & compact profile summary bar
    document.getElementById('header-ayanamsa-pill').textContent =
      `Ayanamsa (${state.birthInput.ayanamsaMode.toUpperCase()}): ${state.kundali.positions.ayanamsaDMS}`;
    const b = state.birthInput;
    const pad = (n) => String(n).padStart(2, '0');
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const cityObj = Eph.CITY_PRESETS.find((c) => c.id === b.cityId);
    const cityLabel = cityObj ? cityObj.name.split(',')[0] : `${b.lat.toFixed(2)}, ${b.lon.toFixed(2)}`;
    document.getElementById('profile-summary-name').textContent = b.name;
    const hdrProfileName = document.getElementById('header-profile-name');
    if (hdrProfileName) hdrProfileName.textContent = b.name;
    const timeLabel = (b.unknownTime || b.hour == null) ? 'Time unknown' : `${pad(b.hour)}:${pad(b.minute)}`;
    const lagnaLabel = b.unknownTime
      ? `Moon Sign: ${state.kundali.planets.Moon.rashi.id}`
      : `${state.kundali.lagna.rashi.id} Lagna / ${state.kundali.planets.Moon.rashi.id} Moon`;
    document.getElementById('active-profile-meta').textContent =
      `${b.day} ${months[b.month - 1]} ${b.year} · ${timeLabel} · ${cityLabel} · ${lagnaLabel}`;

    renderAllPanels();
  }

  function renderAllPanels() {
    UI.renderStoryPanel(state);
    UI.renderDailyPanel(state);
    UI.renderKundaliPanel(state);
    UI.renderDashaPanel(state);
    UI.renderNumerologyLoShuPanel(state);
    UI.renderLalKitabPanel(state);
    UI.renderDreamPanel(state);
    UI.renderMilanPanel(state);
    UI.renderVargaGocharPanel(state);
    UI.renderYogasSavJaiminiPanel(state);
    UI.renderEncyclopediaPanel(state);
    UI.renderNewsAndApiPanel(state);
    if (typeof UI.renderExploreHubPanel === 'function') UI.renderExploreHubPanel(state);
    if (typeof UI.renderProfilePanel === 'function') UI.renderProfilePanel(state);
    UI.renderBirthEditorPreview(state);
    const editorPanel = document.getElementById('birth-editor-panel');
    if (editorPanel && !editorPanel.hidden) {
      pulseSmoothCard(document.getElementById('birth-editor-live-preview'));
    }
    UI.renderFrontDoorShowcase(state);
    syncLandingChartBanner();
  }

  function syncLandingChartBanner() {
    const banner = document.getElementById('fd-active-chart-banner');
    const contLbl = document.getElementById('btn-fd-continue-label');
    if (contLbl) contLbl.textContent = state.hasSubmittedChart ? 'Open My Life Story' : 'Discover My Life Journey';
    if (!banner) return;
    if (!state.hasSubmittedChart) {
      banner.hidden = true;
      banner.innerHTML = '';
      return;
    }
    const b = state.birthInput || DEFAULT_BIRTH_INPUT;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const timeDisp = b.unknownTime || b.hour == null ? 'Time unknown' : `${String(b.hour).padStart(2, '0')}:${String(b.minute).padStart(2, '0')}`;
    banner.hidden = false;
    banner.innerHTML = `
      <span>Using saved chart for <strong>${b.name}</strong> (${b.day} ${months[b.month - 1]} ${b.year} · ${timeDisp})</span>
      <button type="button" class="fd-link-btn" id="btn-fd-edit-existing">Change / edit birth details</button>
    `;
  }

  function buildKundaliSummaryPayload() {
    if (!state.kundali) return {};
    const nowJD = getNowJD();
    const chain = Engine.findActiveDashaChain(state.kundali.dashaRoot, nowJD);
    const { birthNum, loShu, nameNum } = state.numerology || {};
    return {
      bsDate: state.kundali.bsDate.formatted,
      lagna: state.kundali.lagna.rashi.id,
      lagnaDMS: state.kundali.lagna.dms,
      moonRashi: state.kundali.planets.Moon.rashi.id,
      nakshatra: state.kundali.planets.Moon.nakshatra.id,
      pada: state.kundali.planets.Moon.pada,
      namakshar: state.kundali.avakahada.namakshar.label,
      sunRashi: state.kundali.planets.Sun.rashi.id,
      activeMahadasha: chain[0] ? chain[0].planet : '',
      activeAntardasha: chain[1] ? chain[1].planet : '',
      mulank: birthNum ? birthNum.mulank : '',
      bhagyank: birthNum ? birthNum.bhagyank : '',
      personalYear: birthNum ? birthNum.personalYear : '',
      numerologyCalendar: birthNum ? birthNum.activeCal.toUpperCase() : 'AD',
      bsMulank: birthNum && birthNum.bsSummary ? birthNum.bsSummary.mulank : '',
      bsBhagyank: birthNum && birthNum.bsSummary ? birthNum.bsSummary.bhagyank : '',
      loShuMissing: loShu ? loShu.missingDigitsList.join(',') : '',
      nameNumerologyChaldean: nameNum && nameNum.primary ? `${nameNum.primary.chaldean.compound}->${nameNum.primary.chaldean.root}` : '',
      nameNumerologyPythagorean: nameNum && nameNum.primary ? `${nameNum.primary.pythagorean.expression}` : '',
      lalKitabDebts: state.lalKitab ? (state.lalKitab.activeDebtNames.join(', ') || 'Clear') : ''
    };
  }

  function buildShareUrl() {
    const b = state.birthInput;
    const pad = (n) => String(n).padStart(2, '0');
    const params = new URLSearchParams();
    params.set('name', b.name);
    params.set('date', `${b.year}-${pad(b.month)}-${pad(b.day)}`);
    params.set('time', b.unknownTime || b.hour == null ? 'unknown' : `${pad(b.hour)}:${pad(b.minute)}:${pad(b.second || 0)}`);
    params.set('lat', String(b.lat));
    params.set('lon', String(b.lon));
    params.set('tz', String(b.tz));
    params.set('aya', b.ayanamsaMode || 'lahiri');
    if (b.unknownTime) params.set('unk', '1');
    if (b.trueNode) params.set('tn', '1');
    params.set('mode', state.mode);
    params.set('tab', state.activeTab);
    return `${window.location.origin}${window.location.pathname}?${params.toString()}`;
  }

  function applyUrlParamsIfPresent() {
    try {
      const params = new URLSearchParams(window.location.search);
      if (!params.has('date')) return false;
      const [y, m, d] = (params.get('date') || '').split('-').map(Number);
      const tParts = (params.get('time') || '12:00:00').split(':').map(Number);
      const lat = parseFloat(params.get('lat'));
      const lon = parseFloat(params.get('lon'));
      const tz = parseTzOffset(params.get('tz'));
      const unkFlag = params.get('unk') === '1' || params.get('time') === 'unknown';
      const tnFlag = params.get('tn') === '1';
      state.birthInput = {
        ...DEFAULT_BIRTH_INPUT,
        name: params.get('name') || 'Shared Kundali',
        year: y || DEFAULT_BIRTH_INPUT.year,
        month: m || DEFAULT_BIRTH_INPUT.month,
        day: d || DEFAULT_BIRTH_INPUT.day,
        hour: unkFlag ? null : (Number.isFinite(tParts[0]) ? tParts[0] : 12),
        minute: unkFlag ? null : (Number.isFinite(tParts[1]) ? tParts[1] : 0),
        second: unkFlag ? 0 : (Number.isFinite(tParts[2]) ? tParts[2] : 0),
        unknownTime: unkFlag,
        lat: Number.isFinite(lat) ? lat : DEFAULT_BIRTH_INPUT.lat,
        lon: Number.isFinite(lon) ? lon : DEFAULT_BIRTH_INPUT.lon,
        tz: Number.isFinite(tz) ? tz : DEFAULT_BIRTH_INPUT.tz,
        ayanamsaMode: params.get('aya') || 'lahiri',
        trueNode: tnFlag,
        cityId: 'custom'
      };
      if (unkFlag) state.activeChartVarga = 'Chandra';
      if (params.get('mode') === 'study' || params.get('mode') === 'simple') {
        setMode(params.get('mode'));
      }
      if (params.get('tab')) {
        setActiveTab(params.get('tab'));
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  async function copyShareUrl(triggerBtn) {
    const url = buildShareUrl();
    try {
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, '', url);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(url);
      }
    } catch (_) { /* ignore clipboard permission */ }
    if (triggerBtn) {
      const orig = triggerBtn.textContent;
      triggerBtn.textContent = '✓ Link Copied!';
      setTimeout(() => { triggerBtn.textContent = orig; }, 2000);
    }
  }

  function setEntryMode(entry) {
    state.entryMode = entry === 'frontdoor' ? 'frontdoor' : 'workspace';
    document.body.setAttribute('data-entry', state.entryMode);
    syncMobileBottomNav();
  }

  function setFdStage(stage, subMode) {
    state.fdStage = stage === 'onboard' ? 'onboard' : 'landing';
    const landEl = document.getElementById('fd-landing-stage');
    const obEl = document.getElementById('fd-onboard-stage');
    const birthWrap = document.getElementById('fd-onboard-birth-wrap');
    const numWrap = document.getElementById('fd-onboard-numerology-wrap');
    if (landEl) landEl.hidden = state.fdStage !== 'landing';
    if (obEl) obEl.hidden = state.fdStage !== 'onboard';
    if (state.fdStage === 'onboard') {
      const isNum = subMode === 'numerology';
      if (birthWrap) birthWrap.hidden = isNum;
      if (numWrap) numWrap.hidden = !isNum;
    } else {
      syncLandingChartBanner();
    }
  }

  function setOnboardStep(stepNum) {
    const s = Math.max(1, Math.min(3, Number(stepNum) || 1));
    state.fdOnboardStep = s;
    const counter = document.getElementById('ob-step-counter');
    if (counter) counter.textContent = `Step ${s} of 3`;
    document.querySelectorAll('[data-ob-bar]').forEach((bar) => {
      const bIdx = Number(bar.getAttribute('data-ob-bar'));
      bar.classList.toggle('active', bIdx === s);
      bar.classList.toggle('done', bIdx < s);
    });
    document.querySelectorAll('[data-ob-pane]').forEach((pane) => {
      pane.hidden = Number(pane.getAttribute('data-ob-pane')) !== s;
    });
    const loveShortcut = document.getElementById('ob-love-milan-shortcut');
    if (loveShortcut) {
      loveShortcut.style.display = (s === 1 && state.fdGoal === 'love') ? 'block' : 'none';
    }
    const ctxEl = document.getElementById('ob-intent-context');
    if (ctxEl && s === 1) {
      const ctxMap = {
        personality: 'For your personality overview, your birth date anchors your Moon sign, Nakshatra, and planetary temperament.',
        career: 'For career insights, your birth date anchors planetary strengths, career Dashas, and growth cycles.',
        love: 'For love & relationship insights, your birth date sets emotional compatibility, Venus balance, and marriage timing.',
        timing: 'For life timing & predictions, your birth date sets your Vimshottari and Yogini planetary periods.'
      };
      ctxEl.textContent = ctxMap[state.fdGoal] || ctxMap.personality;
    }
  }

  function syncMobileBottomNav() {
    document.querySelectorAll('[data-mobile-nav]').forEach((btn) => {
      const target = btn.getAttribute('data-mobile-nav');
      let isActive = false;
      if (state.entryMode === 'frontdoor') {
        isActive = target === 'home';
      } else if (state.activeTab === 'profile') {
        isActive = target === 'profile';
      } else if (state.activeTab === 'explore') {
        isActive = target === 'explore';
      } else {
        const grp = getNavGroupForTab(state.activeTab, state.activeSubFocus);
        if (target === 'chart') isActive = grp === 'chart';
        else if (target === 'explore') isActive = grp !== 'chart' && grp !== 'profile';
      }
      btn.classList.toggle('active', isActive);
    });
  }

  function updateFrontDoorDobHint() {
    const hint = document.getElementById('fd-dob-hint');
    const yEl = document.getElementById('fd-dob-year');
    const mEl = document.getElementById('fd-dob-month');
    const dEl = document.getElementById('fd-dob-day');
    if (!hint || !yEl || !mEl || !dEl) return;
    const y = Number(yEl.value);
    const m = Number(mEl.value);
    const d = Number(dEl.value);
    if (state.fdCalMode === 'bs') {
      const ad = Eph.bsToAd(y, m, d);
      const pad = (n) => String(n).padStart(2, '0');
      hint.textContent = `= ${ad.year}-${pad(ad.month)}-${pad(ad.day)} A.D. · Astronomical Sankranti`;
    } else {
      const bs = Eph.adToBs(y, m, d);
      hint.textContent = `= ${bs.year} ${bs.monthName} ${bs.day} B.S. (${bs.monthDevanagari})`;
    }
  }

  function populateFrontDoorPickers(overrideInput) {
    const b = overrideInput || state.birthInput || DEFAULT_BIRTH_INPUT;
    const pad = (n) => String(n).padStart(2, '0');
    const fdName = document.getElementById('fd-name');
    if (fdName) fdName.value = (b.name && b.name !== 'Sample Chart') ? b.name : '';

    const ySel = document.getElementById('fd-dob-year');
    const mSel = document.getElementById('fd-dob-month');
    const dSel = document.getElementById('fd-dob-day');
    if (ySel && mSel && dSel) {
      const cal = state.fdCalMode === 'bs' ? 'bs' : 'ad';
      const disp = cal === 'bs' ? Eph.adToBs(b.year, b.month, b.day) : { year: b.year, month: b.month, day: b.day };
      const minY = cal === 'bs' ? 1980 : 1923;
      const maxY = cal === 'bs' ? 2092 : 2035;
      let yOpts = '';
      for (let y = maxY; y >= minY; y--) yOpts += `<option value="${y}">${y}</option>`;
      ySel.innerHTML = yOpts;
      mSel.innerHTML = cal === 'bs'
        ? Eph.BS_MONTHS.map((bm, i) => `<option value="${i + 1}">${bm.name} (${bm.devanagari})</option>`).join('')
        : AD_MONTH_NAMES.map((nm, i) => `<option value="${i + 1}">${nm} (${i + 1})</option>`).join('');
      const safeY = Math.max(minY, Math.min(maxY, disp.year));
      const safeM = Math.max(1, Math.min(12, disp.month));
      ySel.value = String(safeY);
      mSel.value = String(safeM);
      const maxDays = cal === 'bs' ? Eph.getBsMonthDays(safeY, safeM) : new Date(safeY, safeM, 0).getDate();
      let dOpts = '';
      for (let d = 1; d <= maxDays; d++) dOpts += `<option value="${d}">${d}</option>`;
      dSel.innerHTML = dOpts;
      dSel.value = String(Math.max(1, Math.min(maxDays, disp.day)));
      updateFrontDoorDobHint();
    }

    const hSel = document.getElementById('fd-tob-hour');
    const minSel = document.getElementById('fd-tob-min');
    const aSel = document.getElementById('fd-tob-ampm');
    if (hSel && minSel && aSel) {
      hSel.innerHTML = Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}">${pad(i + 1)}</option>`).join('');
      minSel.innerHTML = Array.from({ length: 60 }, (_, i) => `<option value="${i}">${pad(i)}</option>`).join('');
      const hr24 = b.hour != null ? b.hour : 8;
      hSel.value = String((hr24 % 12) === 0 ? 12 : (hr24 % 12));
      minSel.value = String(b.minute != null ? b.minute : 0);
      aSel.value = hr24 >= 12 ? 'PM' : 'AM';
    }
    const unkFd = document.getElementById('fd-unknown-time');
    const unkNote = document.getElementById('fd-unknown-time-note');
    const tobWrap = document.getElementById('fd-tob-wrap');
    if (unkFd) unkFd.checked = Boolean(b.unknownTime);
    if (unkNote) unkNote.hidden = !Boolean(b.unknownTime);
    if (tobWrap) tobWrap.classList.toggle('tob-selects-dimmed', Boolean(b.unknownTime));

    const numName = document.getElementById('fd-num-name');
    if (numName) numName.value = (b.name && b.name !== 'Sample Chart') ? b.name : '';
    populateFdNumPickers(b);

    const city = Eph.CITY_PRESETS.find((c) => c.id === b.cityId);
    const fdCitySearch = document.getElementById('fd-city-search');
    const fdCityHid = document.getElementById('fd-city');
    if (fdCitySearch) fdCitySearch.value = city ? `${city.name} (${city.tzLabel})` : `${b.lat.toFixed(2)}, ${b.lon.toFixed(2)}`;
    if (fdCityHid) fdCityHid.value = city ? city.id : 'custom';
    const fdLat = document.getElementById('fd-lat');
    const fdLon = document.getElementById('fd-lon');
    const fdTz = document.getElementById('fd-tz');
    const tzStr = city ? city.tzLabel : formatTzOffset(b.tz);
    if (fdLat) fdLat.value = b.lat;
    if (fdLon) fdLon.value = b.lon;
    if (fdTz) fdTz.value = tzStr;
    const fdConf = document.getElementById('fd-city-confirmed');
    if (fdConf) {
      fdConf.textContent = city
        ? `Confirmed: ${city.name} (UTC ${city.tzLabel} · ${city.lat.toFixed(2)}°, ${city.lon.toFixed(2)}°)`
        : `Confirmed: Custom (${Number(b.lat).toFixed(2)}°, ${Number(b.lon).toFixed(2)}° · UTC ${tzStr})`;
    }

    const adBtn = document.getElementById('fd-cal-ad');
    const bsBtn = document.getElementById('fd-cal-bs');
    if (adBtn) adBtn.classList.toggle('active', state.fdCalMode === 'ad');
    if (bsBtn) bsBtn.classList.toggle('active', state.fdCalMode === 'bs');
  }

  function refreshFrontDoorDays() {
    const yEl = document.getElementById('fd-dob-year');
    const mEl = document.getElementById('fd-dob-month');
    const dSel = document.getElementById('fd-dob-day');
    if (!yEl || !mEl || !dSel) return;
    const y = Number(yEl.value);
    const m = Number(mEl.value);
    const curD = Number(dSel.value) || 1;
    const maxDays = state.fdCalMode === 'bs' ? Eph.getBsMonthDays(y, m) : new Date(y, m, 0).getDate();
    let dOpts = '';
    for (let d = 1; d <= maxDays; d++) dOpts += `<option value="${d}">${d}</option>`;
    dSel.innerHTML = dOpts;
    dSel.value = String(Math.max(1, Math.min(maxDays, curD)));
    updateFrontDoorDobHint();
  }

  function renderFdCitySuggestions(query) {
    const box = document.getElementById('fd-city-suggestions');
    if (!box) return;
    const q = String(query || '').trim().toLowerCase();
    const matches = q
      ? Eph.CITY_PRESETS.filter((c) => c.name.toLowerCase().includes(q) || c.tzLabel.includes(q))
      : Eph.CITY_PRESETS.slice(0, 10);
    if (!matches.length) {
      box.innerHTML = `<div class="muted" style="padding:10px 12px; font-size:0.8rem;">No matching city — open <strong>Advanced coordinates</strong> below to enter Lat/Lon.</div>`;
    } else {
      box.innerHTML = matches.slice(0, 10).map((c) => `
        <button type="button" class="city-option" data-fd-city-pick="${c.id}" role="option">
          <span>${c.name}</span>
          <span class="font-mono muted" style="font-size:0.75rem;">${c.tzLabel}</span>
        </button>
      `).join('');
    }
    box.classList.add('open');
  }

  function applyFdCitySelection(cityId) {
    const city = Eph.CITY_PRESETS.find((c) => c.id === cityId);
    const box = document.getElementById('fd-city-suggestions');
    if (box) box.classList.remove('open');
    if (!city) return;
    document.getElementById('fd-city').value = city.id;
    document.getElementById('fd-city-search').value = `${city.name} (${city.tzLabel})`;
    document.getElementById('fd-lat').value = city.lat;
    document.getElementById('fd-lon').value = city.lon;
    document.getElementById('fd-tz').value = city.tzLabel;
    const conf = document.getElementById('fd-city-confirmed');
    if (conf) conf.textContent = `Confirmed: ${city.name} (UTC ${city.tzLabel} · ${city.lat.toFixed(2)}°, ${city.lon.toFixed(2)}°)`;
  }

  function updateFdNumDobHint() {
    const hint = document.getElementById('fd-num-dob-hint');
    const yEl = document.getElementById('fd-num-year');
    const mEl = document.getElementById('fd-num-month');
    const dEl = document.getElementById('fd-num-day');
    if (!hint || !yEl || !mEl || !dEl) return;
    const y = Number(yEl.value);
    const m = Number(mEl.value);
    const d = Number(dEl.value);
    const pad = (n) => String(n).padStart(2, '0');
    if (state.fdNumCalMode === 'bs') {
      const ad = Eph.bsToAd(y, m, d);
      hint.textContent = `= ${ad.year}-${pad(ad.month)}-${pad(ad.day)} A.D. (B.S. & A.D. numbers both supported)`;
    } else {
      const bs = Eph.adToBs(y, m, d);
      hint.textContent = `= ${bs.year} ${bs.monthName} ${bs.day} B.S. (${bs.monthDevanagari})`;
    }
  }

  function populateFdNumPickers(overrideInput) {
    const b = overrideInput || state.birthInput || DEFAULT_BIRTH_INPUT;
    const ySel = document.getElementById('fd-num-year');
    const mSel = document.getElementById('fd-num-month');
    const dSel = document.getElementById('fd-num-day');
    if (!ySel || !mSel || !dSel) return;
    const cal = state.fdNumCalMode === 'bs' ? 'bs' : 'ad';
    const disp = cal === 'bs' ? Eph.adToBs(b.year, b.month, b.day) : { year: b.year, month: b.month, day: b.day };
    const minY = cal === 'bs' ? 1980 : 1923;
    const maxY = cal === 'bs' ? 2092 : 2035;
    let yOpts = '';
    for (let y = maxY; y >= minY; y--) yOpts += `<option value="${y}">${y}</option>`;
    ySel.innerHTML = yOpts;
    mSel.innerHTML = cal === 'bs'
      ? Eph.BS_MONTHS.map((bm, i) => `<option value="${i + 1}">${bm.name} (${bm.devanagari})</option>`).join('')
      : AD_MONTH_NAMES.map((nm, i) => `<option value="${i + 1}">${nm} (${i + 1})</option>`).join('');
    const safeY = Math.max(minY, Math.min(maxY, disp.year));
    const safeM = Math.max(1, Math.min(12, disp.month));
    ySel.value = String(safeY);
    mSel.value = String(safeM);
    const maxDays = cal === 'bs' ? Eph.getBsMonthDays(safeY, safeM) : new Date(safeY, safeM, 0).getDate();
    let dOpts = '';
    for (let d = 1; d <= maxDays; d++) dOpts += `<option value="${d}">${d}</option>`;
    dSel.innerHTML = dOpts;
    dSel.value = String(Math.max(1, Math.min(maxDays, disp.day)));
    const adBtn = document.getElementById('fd-num-cal-ad');
    const bsBtn = document.getElementById('fd-num-cal-bs');
    if (adBtn) adBtn.classList.toggle('active', state.fdNumCalMode === 'ad');
    if (bsBtn) bsBtn.classList.toggle('active', state.fdNumCalMode === 'bs');
    updateFdNumDobHint();
  }

  function refreshFdNumDays() {
    const yEl = document.getElementById('fd-num-year');
    const mEl = document.getElementById('fd-num-month');
    const dSel = document.getElementById('fd-num-day');
    if (!yEl || !mEl || !dSel) return;
    const y = Number(yEl.value);
    const m = Number(mEl.value);
    const curD = Number(dSel.value) || 1;
    const maxDays = state.fdNumCalMode === 'bs' ? Eph.getBsMonthDays(y, m) : new Date(y, m, 0).getDate();
    let dOpts = '';
    for (let d = 1; d <= maxDays; d++) dOpts += `<option value="${d}">${d}</option>`;
    dSel.innerHTML = dOpts;
    dSel.value = String(Math.max(1, Math.min(maxDays, curD)));
    updateFdNumDobHint();
  }

  function readFrontDoorSnapshot() {
    const yEl = document.getElementById('fd-dob-year');
    const mEl = document.getElementById('fd-dob-month');
    const dEl = document.getElementById('fd-dob-day');
    if (!yEl || !mEl || !dEl) return { ...DEFAULT_BIRTH_INPUT };
    const rawY = Number(yEl.value) || 1995;
    const rawM = Number(mEl.value) || 5;
    const rawD = Number(dEl.value) || 15;
    let adYear = rawY, adMonth = rawM, adDay = rawD;
    if (state.fdCalMode === 'bs') {
      const conv = Eph.bsToAd(rawY, rawM, rawD);
      adYear = conv.year; adMonth = conv.month; adDay = conv.day;
    }
    const unkEl = document.getElementById('fd-unknown-time');
    const isUnknown = unkEl ? unkEl.checked : false;
    let hr24 = null, min = null;
    if (!isUnknown) {
      const hEl = document.getElementById('fd-tob-hour');
      const minEl = document.getElementById('fd-tob-min');
      const aEl = document.getElementById('fd-tob-ampm');
      const h12 = hEl ? (Number(hEl.value) || 8) : 8;
      min = minEl ? (Number(minEl.value) || 0) : 30;
      const ampm = aEl ? (aEl.value || 'AM') : 'AM';
      hr24 = h12 % 12;
      if (ampm === 'PM') hr24 += 12;
    }
    const latEl = document.getElementById('fd-lat');
    const lonEl = document.getElementById('fd-lon');
    const tzEl = document.getElementById('fd-tz');
    const ayEl = document.getElementById('fd-ayanamsa');
    const cityEl = document.getElementById('fd-city');
    const nameEl = document.getElementById('fd-name');
    const latNum = latEl ? parseFloat(latEl.value) : 27.7172;
    const lonNum = lonEl ? parseFloat(lonEl.value) : 85.3240;
    return {
      rawName: nameEl ? nameEl.value.trim() : '',
      input: {
        name: (nameEl && nameEl.value.trim()) || 'My Reading',
        year: adYear,
        month: adMonth,
        day: adDay,
        hour: hr24,
        minute: min,
        second: 0,
        unknownTime: isUnknown,
        lat: Number.isFinite(latNum) ? latNum : 27.7172,
        lon: Number.isFinite(lonNum) ? lonNum : 85.3240,
        tz: tzEl ? parseTzOffset(tzEl.value) : 5.75,
        ayanamsaMode: (ayEl && ayEl.value) || 'lahiri',
        trueNode: false,
        cityId: (cityEl && cityEl.value) || 'kathmandu'
      }
    };
  }

  function pulseSmoothCard(el) {
    if (!el) return;
    el.classList.remove('fd-live-updated');
    void el.offsetWidth;
    el.classList.add('fd-live-updated');
  }

  function refreshFrontDoorLivePreview(skipPulse) {
    const snap = readFrontDoorSnapshot();
    const inp = snap.input;
    const now = new Date();
    const bsDate = Eph.adToBs(inp.year, inp.month, inp.day);
    const bsNow = Eph.adToBs(now.getFullYear(), now.getMonth() + 1, now.getDate());
    const birthNum = NumLK.calculateBirthNumerology(inp.year, inp.month, inp.day, null, {
      calMode: state.fdCalMode === 'bs' ? 'bs' : 'ad',
      bsDate,
      bsNow
    });
    UI.renderFrontDoorLiveNumber(birthNum);

    state.fdPreviewBirthNum = birthNum;
    state.fdPreviewName = snap.rawName;
    state.fdPreviewUnknownTime = Boolean(inp.unknownTime);
    state.fdPreviewIsCustom = Boolean(
      snap.rawName.length > 0 ||
      inp.year !== DEFAULT_BIRTH_INPUT.year ||
      inp.month !== DEFAULT_BIRTH_INPUT.month ||
      inp.day !== DEFAULT_BIRTH_INPUT.day ||
      inp.unknownTime
    );
    state.fdPreviewKundali = Engine.analyzeKundali(toCalcBirthInput(inp));
    UI.renderFrontDoorShowcase(state);
    if (!skipPulse) {
      pulseSmoothCard(document.querySelector('.fd-sky-wheel-card'));
    }

    const nameDone = Boolean(snap.rawName.length > 0);
    const cityDone = Boolean(document.getElementById('fd-city-search') && document.getElementById('fd-city-search').value.trim().length > 0);
    const progSteps = document.querySelectorAll('#fd-step-progress [data-prog]');
    progSteps.forEach((el) => {
      const idx = Number(el.getAttribute('data-prog'));
      const done = idx === 1 ? nameDone : (idx === 4 ? cityDone : true);
      el.classList.toggle('active', done);
    });
    const fill = document.getElementById('fd-progress-fill');
    if (fill) {
      const pct = ((nameDone ? 1 : 0) + 2 + (cityDone ? 1 : 0)) * 25;
      fill.style.width = `${pct}%`;
    }
  }

  function readFrontDoorIntoState() {
    const snap = readFrontDoorSnapshot();
    state.calendarMode = state.fdCalMode;
    state.numerologyCal = state.fdCalMode;
    state.birthInput = snap.input;
  }

  function setMode(newMode) {
    state.mode = newMode;
    document.body.setAttribute('data-mode', newMode);
    document.getElementById('btn-mode-simple').classList.toggle('active', newMode === 'simple');
    document.getElementById('btn-mode-study').classList.toggle('active', newMode === 'study');
    const advDetails = document.getElementById('advanced-coords-details');
    if (advDetails && newMode === 'study') {
      advDetails.open = true;
    }
    if (newMode === 'simple' && state.activeTab === 'kundali' && state.activeSubFocus === 'advanced') {
      setActiveTab('kundali', null);
    }
    syncLandingVsProfileVisibility();
    if (state.kundali) {
      UI.renderStoryPanel(state);
      UI.renderDreamPanel(state);
      if (typeof UI.renderProfilePanel === 'function') UI.renderProfilePanel(state);
    }
    saveProfileToStorage();
  }

  function setBirthEditorOpen(isOpen) {
    const panel = document.getElementById('birth-editor-panel');
    const backdrop = document.getElementById('birth-modal-backdrop');
    const btn = document.getElementById('btn-toggle-birth-editor');
    if (!panel || !btn) return;
    panel.hidden = !isOpen;
    panel.classList.toggle('open', isOpen);
    if (backdrop) backdrop.classList.toggle('open', isOpen);
    document.body.classList.toggle('modal-open', isOpen);
    btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    btn.textContent = isOpen ? 'Close Form' : 'Edit Details';
  }

  function setTheme(newTheme) {
    state.theme = newTheme;
    document.documentElement.setAttribute('data-theme', newTheme);
    document.body.setAttribute('data-theme', newTheme);
    const icon = document.getElementById('theme-toggle-icon');
    const label = document.getElementById('theme-toggle-label');
    if (icon) {
      icon.innerHTML = global.JyotishIcons
        ? global.JyotishIcons.svg(newTheme === 'parchment' ? 'moon' : 'sun', 16)
        : (newTheme === 'parchment' ? 'Dark' : 'Light');
    }
    if (label) label.textContent = newTheme === 'parchment' ? 'Dark Mode' : 'Light Mode';
    if (state.kundali && typeof UI.renderProfilePanel === 'function') UI.renderProfilePanel(state);
    saveProfileToStorage();
  }

  const NAV_GROUP_SUBPILLS = {
    chart: [
      { tab: 'story', focus: null, label: 'My Story' },
      { tab: 'story', focus: 'personality', label: 'Personality' },
      { tab: 'story', focus: 'career', label: 'Career' },
      { tab: 'story', focus: 'love', label: 'Relationships' },
      { tab: 'milan', focus: null, label: 'Compatibility (Milan)' },
      { tab: 'kundali', focus: null, varga: 'D1', label: 'Birth Chart (D1)' },
      { tab: 'yogas', focus: null, label: 'Yogas & House Strength' },
      { tab: 'varga', focus: null, label: 'Divisional Charts' },
      { tab: 'kundali', focus: 'advanced', label: 'Advanced (Pandit)' }
    ],
    timing: [
      { tab: 'dasha', focus: 'current', label: 'Current Period' },
      { tab: 'dasha', focus: null, label: 'Dashas (Vimshottari & Yogini)' },
      { tab: 'varga', focus: 'gochar', label: 'Transits (Gochar)' },
      { tab: 'daily', focus: null, label: 'Daily, Week, Month & Year' }
    ],
    learn: [
      { tab: 'encyclopedia', focus: 'guides', label: 'Fundamentals' },
      { tab: 'encyclopedia', focus: 'sandbox', label: '🧪 Kundali Lab (Tester)' },
      { tab: 'encyclopedia', focus: 'planets', label: 'Planets' },
      { tab: 'encyclopedia', focus: 'bhavas', label: 'Houses' },
      { tab: 'encyclopedia', focus: 'nakshatras', label: 'Rashis & Nakshatras' },
      { tab: 'lalkitab', focus: null, label: 'Lal Kitab' },
      { tab: 'dream', focus: null, label: 'Dreams (Swapna)' },
      { tab: 'news', focus: null, label: 'Cosmic Wire' }
    ]
  };

  function getNavGroupForTab(tabId, subFocus) {
    if (tabId === 'profile') return 'profile';
    if (tabId === 'explore') return 'explore';
    if (tabId === 'numerology') return 'numerology';
    if (subFocus === 'gochar' || tabId === 'daily' || tabId === 'dasha') return 'timing';
    if (tabId === 'encyclopedia' || tabId === 'lalkitab' || tabId === 'dream' || tabId === 'news') return 'learn';
    return 'chart';
  }

  function renderWorkspaceSubnav(group, tabId, subFocus) {
    const bar = document.getElementById('workspace-subnav');
    if (!bar) return;
    const pills = NAV_GROUP_SUBPILLS[group];
    if (!pills) {
      bar.hidden = true;
      bar.innerHTML = '';
      return;
    }
    bar.hidden = false;
    bar.innerHTML = `
      <div class="workspace-subnav-inner">
        ${pills.map((p) => {
          const isAct = p.varga
            ? (tabId === 'kundali' && !subFocus && (state.activeChartVarga || 'D1') === p.varga)
            : (p.tab === tabId && (p.focus || null) === (subFocus || null));
          const vargaAttr = p.varga ? ` data-subnav-varga="${p.varga}"` : '';
          return `<button type="button" class="pill-btn ${isAct ? 'active' : ''}" data-subnav-tab="${p.tab}" data-subnav-focus="${p.focus || ''}"${vargaAttr}>${p.label}</button>`;
        }).join('')}
      </div>
    `;
  }

  function setActiveTab(tabId, subFocus) {
    const resolvedTab = tabId || 'story';
    const resolvedFocus = subFocus || null;
    state.activeTab = resolvedTab;
    state.activeSubFocus = resolvedFocus;
    const group = getNavGroupForTab(resolvedTab, resolvedFocus);
    state.groupLastSelection = state.groupLastSelection || {};
    state.groupLastSelection[group] = { tab: resolvedTab, focus: resolvedFocus };

    if (resolvedTab === 'story') {
      state.storyFocus = (resolvedFocus === 'personality' || resolvedFocus === 'career' || resolvedFocus === 'love')
        ? resolvedFocus
        : null;
      if (state.storyFocus === 'career' || state.storyFocus === 'love') {
        state.storyQuestion = state.storyFocus;
      }
      if (state.kundali) UI.renderStoryPanel(state);
      scheduleStoryScrollSync();
    } else if (resolvedTab === 'encyclopedia' && (resolvedFocus === 'guides' || resolvedFocus === 'sandbox' || resolvedFocus === 'planets' || resolvedFocus === 'bhavas' || resolvedFocus === 'nakshatras')) {
      state.encyclopediaTab = resolvedFocus;
      if (state.kundali) UI.renderEncyclopediaPanel(state);
    } else if (resolvedTab === 'kundali' && resolvedFocus === 'advanced') {
      if (state.mode !== 'study') setMode('study');
    } else if (resolvedTab === 'profile' && state.kundali && typeof UI.renderProfilePanel === 'function') {
      UI.renderProfilePanel(state);
    } else if (resolvedTab === 'explore' && state.kundali && typeof UI.renderExploreHubPanel === 'function') {
      UI.renderExploreHubPanel(state);
    }

    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-nav-group') === group);
    });
    const profHdrBtn = document.getElementById('btn-header-profile');
    if (profHdrBtn) profHdrBtn.classList.toggle('active', resolvedTab === 'profile');

    document.querySelectorAll('.section-panel').forEach((sec) => {
      sec.classList.toggle('active', sec.id === `panel-${resolvedTab}`);
    });
    renderWorkspaceSubnav(group, resolvedTab, resolvedFocus);
    syncLandingVsProfileVisibility();
    syncMobileBottomNav();

    if (resolvedFocus === 'positions' || resolvedFocus === 'advanced') {
      const anchorId = state.mode === 'study' ? 'kundali-study-positions-anchor' : 'kundali-positions-anchor';
      requestAnimationFrame(() => setTimeout(() => {
        const el = document.getElementById(anchorId);
        if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120));
    } else if (resolvedFocus === 'gochar') {
      requestAnimationFrame(() => setTimeout(() => {
        const el = document.getElementById('varga-gochar-anchor');
        if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120));
    }
  }

  let storyScrollRaf = 0;

  function applyStoryActiveJump(targetId) {
    if (!targetId) return;
    state.sgmActiveJump = targetId;
    const links = document.querySelectorAll('.sgm-jump-link');
    let activeLink = null;
    links.forEach((lk) => {
      const isAct = lk.getAttribute('data-sgm-jump') === targetId;
      lk.classList.toggle('active', isAct);
      if (isAct) {
        lk.setAttribute('aria-current', 'location');
        activeLink = lk;
      } else {
        lk.removeAttribute('aria-current');
      }
    });
    if (activeLink) {
      const navEl = activeLink.closest('.sgm-jump-nav');
      if (navEl && navEl.scrollWidth > navEl.clientWidth + 4) {
        const targetLeft = activeLink.offsetLeft - Math.max(8, (navEl.clientWidth - activeLink.offsetWidth) / 2);
        navEl.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
      }
    }
  }

  function syncStoryScrollHighlight() {
    if (state.entryMode !== 'workspace' || state.activeTab !== 'story') return;
    if (state._sgmClickLockUntil && Date.now() < state._sgmClickLockUntil) return;
    const article = document.getElementById('your-life-story-article');
    if (!article) return;
    const sections = Array.from(article.querySelectorAll('.sgm-section[id]'));
    if (!sections.length) return;

    const navCol = article.querySelector('.sgm-nav-col');
    let triggerY = 175;
    if (window.innerWidth <= 960 && navCol) {
      const navRect = navCol.getBoundingClientRect();
      triggerY = Math.max(90, Math.round(navRect.bottom) + 34);
    }

    let matchedId = sections[0].id;
    for (let i = 0; i < sections.length; i += 1) {
      const rect = sections[i].getBoundingClientRect();
      if (rect.top <= triggerY) {
        matchedId = sections[i].id;
      }
    }

    const docEl = document.documentElement;
    if ((window.innerHeight + window.scrollY) >= (docEl.scrollHeight - 28)) {
      matchedId = sections[sections.length - 1].id;
    }

    const currentDomActive = document.querySelector('.sgm-jump-link.active');
    const domId = currentDomActive ? currentDomActive.getAttribute('data-sgm-jump') : '';
    if (matchedId !== state.sgmActiveJump || domId !== matchedId) {
      applyStoryActiveJump(matchedId);
    }
  }

  function scheduleStoryScrollSync() {
    if (storyScrollRaf) return;
    storyScrollRaf = window.requestAnimationFrame(() => {
      storyScrollRaf = 0;
      syncStoryScrollHighlight();
    });
  }

  async function refreshCosmicNews() {
    const nowJD = getNowJD();
    state.newsCountdown = 60;
    state.newsData = await ApiNews.fetchLiveCosmicNews(
      nowJD,
      state.birthInput.tz,
      state.birthInput.ayanamsaMode,
      state.apiSettings.enableLiveRss
    );
    UI.renderNewsAndApiPanel(state);
  }

  function startNewsAutoRefreshTimer() {
    setInterval(() => {
      state.newsCountdown -= 1;
      if (state.newsCountdown <= 0) {
        refreshCosmicNews();
      }
      const inlineEl = document.getElementById('news-countdown-inline');
      const panelEl = document.getElementById('news-countdown-panel');
      if (inlineEl) inlineEl.textContent = `Auto-refresh: ${state.newsCountdown}s`;
      if (panelEl) panelEl.textContent = `Refresh: ${state.newsCountdown}s`;
    }, 1000);
  }

  let igStoryTimer = null;

  function stopIgStoryTimer() {
    if (igStoryTimer) {
      clearTimeout(igStoryTimer);
      igStoryTimer = null;
    }
  }

  function scheduleIgStoryAutoAdvance() {
    stopIgStoryTimer();
    if (!state.igStoryOpen || state.igStoryPaused || state.igStoryIndex >= 5) return;
    igStoryTimer = setTimeout(() => {
      if (!state.igStoryOpen || state.igStoryPaused) return;
      if (state.igStoryIndex < 5) {
        state.igStoryIndex += 1;
        UI.renderIgStoryOverlay(state);
        scheduleIgStoryAutoAdvance();
      }
    }, 8000);
  }

  function openIgStoryRecap(startIdx) {
    state.igStoryIndex = Number.isInteger(startIdx) ? startIdx : 0;
    state.igStoryOpen = true;
    state.igStoryPaused = false;
    UI.openIgStoryOverlay(state);
    scheduleIgStoryAutoAdvance();
  }

  function closeIgStoryRecap() {
    state.igStoryOpen = false;
    stopIgStoryTimer();
    UI.closeIgStoryOverlay();
  }

  function bindEvents() {
    // Brand Logo Click -> Return to Welcome / First Page
    const brandHome = document.getElementById('btn-brand-home');
    if (brandHome) {
      const goHome = () => {
        if (state.igStoryOpen) closeIgStoryRecap();
        setBirthEditorOpen(false);
        UI.closeReferenceDrawer();
        UI.closeMobileHouseSheet();
        state.fdCalMode = state.calendarMode === 'bs' ? 'bs' : 'ad';
        populateFrontDoorPickers(state.birthInput);
        setFdStage('landing');
        setEntryMode('frontdoor');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      };
      brandHome.addEventListener('click', goHome);
      brandHome.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          goHome();
        }
      });
    }

    // Mode Switcher
    document.getElementById('btn-mode-simple').addEventListener('click', () => setMode('simple'));
    document.getElementById('btn-mode-study').addEventListener('click', () => setMode('study'));

    // Theme Switcher
    document.getElementById('btn-theme-toggle').addEventListener('click', () => {
      setTheme(state.theme === 'night' ? 'parchment' : 'night');
    });

    // Primary 4-Pillar Nav Tabs + Header Profile + Mobile 4-Item Bottom Nav
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        const group = btn.getAttribute('data-nav-group');
        const defaultTab = btn.getAttribute('data-tab');
        const remembered = (state.groupLastSelection && state.groupLastSelection[group]) || null;
        if (remembered && remembered.tab) {
          setActiveTab(remembered.tab, remembered.focus);
        } else {
          setActiveTab(defaultTab, null);
        }
      });
    });

    const btnHeaderProfile = document.getElementById('btn-header-profile');
    if (btnHeaderProfile) {
      btnHeaderProfile.addEventListener('click', () => {
        state.hasSubmittedChart = true;
        setEntryMode('workspace');
        setActiveTab('profile');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    document.querySelectorAll('[data-mobile-nav]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-mobile-nav');
        if (target === 'home') {
          setFdStage('landing');
          setEntryMode('frontdoor');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else if (target === 'chart') {
          state.hasSubmittedChart = true;
          setEntryMode('workspace');
          setActiveTab('story', null);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else if (target === 'explore') {
          state.hasSubmittedChart = true;
          setEntryMode('workspace');
          setActiveTab('explore');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else if (target === 'profile') {
          state.hasSubmittedChart = true;
          setEntryMode('workspace');
          setActiveTab('profile');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    });

    // Birth Details Modal Toggle & Close Listeners
    document.getElementById('btn-toggle-birth-editor').addEventListener('click', () => {
      const panel = document.getElementById('birth-editor-panel');
      setBirthEditorOpen(panel.hidden);
    });
    const btnCloseBirthModal = document.getElementById('btn-close-birth-modal');
    if (btnCloseBirthModal) btnCloseBirthModal.addEventListener('click', () => setBirthEditorOpen(false));
    const birthBackdrop = document.getElementById('birth-modal-backdrop');
    if (birthBackdrop) birthBackdrop.addEventListener('click', () => setBirthEditorOpen(false));
    document.addEventListener('keydown', (e) => {
      if (state.igStoryOpen) {
        if (e.key === 'Escape') {
          closeIgStoryRecap();
          return;
        }
        if (e.key === 'ArrowRight' && state.igStoryIndex < 5) {
          state.igStoryIndex += 1;
          UI.renderIgStoryOverlay(state);
          scheduleIgStoryAutoAdvance();
          return;
        }
        if (e.key === 'ArrowLeft' && state.igStoryIndex > 0) {
          state.igStoryIndex -= 1;
          UI.renderIgStoryOverlay(state);
          scheduleIgStoryAutoAdvance();
          return;
        }
      }
      if (e.key === 'Escape') {
        const panel = document.getElementById('birth-editor-panel');
        if (panel && !panel.hidden) setBirthEditorOpen(false);
      }
    });

    // City Search Autocomplete
    const citySearchInput = document.getElementById('inp-city-search');
    if (citySearchInput) {
      citySearchInput.addEventListener('focus', () => {
        citySearchInput.select();
        renderCitySuggestions('');
      });
      citySearchInput.addEventListener('input', (e) => {
        renderCitySuggestions(e.target.value);
      });
      citySearchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          const first = document.querySelector('#city-suggestions [data-city-pick]');
          if (first && document.getElementById('city-suggestions').classList.contains('open')) {
            e.preventDefault();
            applyCitySelection(first.getAttribute('data-city-pick'));
          }
        }
      });
    }

    // Unknown Birth Time ("Use noon & Moon chart") toggle
    const chkUnknownTime = document.getElementById('chk-unknown-time');
    if (chkUnknownTime) {
      chkUnknownTime.addEventListener('change', (e) => {
        const isUnknown = e.target.checked;
        if (isUnknown) {
          populateTimePickers(12, 0);
          state.activeChartVarga = 'Chandra';
        } else {
          state.activeChartVarga = 'D1';
        }
        const wrap = document.getElementById('tob-selects-wrap');
        if (wrap) wrap.classList.toggle('tob-selects-dimmed', isUnknown);
        readFormIntoState();
        saveProfileToStorage();
        recomputeAll(false);
      });
    }

    // Saved Profiles: Save Button + Header Dropdown Switcher
    const btnSaveProf = document.getElementById('btn-save-profile');
    if (btnSaveProf) {
      btnSaveProf.addEventListener('click', saveCurrentProfileToList);
    }
    const headerProfSel = document.getElementById('header-saved-profiles');
    if (headerProfSel) {
      headerProfSel.addEventListener('change', (e) => {
        const id = e.target.value;
        if (!id) return;
        const found = loadSavedProfiles().find((p) => p.id === id);
        if (found && found.birthInput) {
          state.birthInput = { ...DEFAULT_BIRTH_INPUT, ...found.birthInput };
          state.hasSubmittedChart = true;
          state.activeChartVarga = state.birthInput.unknownTime ? 'Chandra' : 'D1';
          state.nameNumInput = undefined;
          state.dashaPath = [];
          state.inspectedDashaKey = null;
          state.lockedHouse = null;
          writeStateIntoForm();
          saveProfileToStorage();
          renderSavedProfilesUI();
          syncLandingVsProfileVisibility();
          recomputeAll(true);
          setActiveTab('story', null);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        e.target.value = '';
      });
    }

    // A.D. / B.S. Calendar Mode Toggle on Birth Form (also syncs Numerology calendar)
    document.querySelectorAll('.cal-toggle [data-cal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextCal = btn.getAttribute('data-cal');
        if (nextCal === state.calendarMode) return;
        readFormIntoState();
        state.calendarMode = nextCal;
        state.numerologyCal = nextCal;
        writeStateIntoForm();
        if (state.kundali) {
          computeNumerologyAndLalKitab();
          UI.renderNumerologyLoShuPanel(state);
        }
      });
    });

    // Auto-save any birth detail edits immediately (attached to #birth-form-shell so it works in landing or editor slot)
    const formShell = document.getElementById('birth-form-shell');
    const birthForm = document.getElementById('birth-form');
    formShell.addEventListener('input', (e) => {
      if (e.target && (e.target.id === 'inp-lat' || e.target.id === 'inp-lon' || e.target.id === 'inp-tz')) {
        document.getElementById('inp-city').value = 'custom';
        const cs = document.getElementById('inp-city-search');
        if (cs) cs.value = 'Custom Coordinates';
      }
      if (e.target && e.target.id !== 'inp-city-search' && e.target.closest('input, select')) {
        readFormIntoState();
        saveProfileToStorage();
      }
    });
    formShell.addEventListener('change', (e) => {
      if (e.target && (e.target.id === 'inp-dob-year' || e.target.id === 'inp-dob-month')) {
        refreshDaysForCurrentPickerMonth();
      }
      if (e.target && e.target.closest('input, select')) {
        readFormIntoState();
        saveProfileToStorage();
      }
    });

    // Birth Form Submit (+ silent Google Apps Script auto-POST + reveal Janma Profile & 4-Card Walk)
    birthForm.addEventListener('submit', (e) => {
      e.preventDefault();
      readFormIntoState();
      state.hasSubmittedChart = true;
      addChartToRecent(state.birthInput);
      state.nameNumInput = state.birthInput.name;
      if (!state.dreamForm.nameEdited) state.dreamForm.name = state.birthInput.name;
      saveProfileToStorage();
      state.dashaPath = [];
      state.inspectedDashaKey = null;
      state.lockedHouse = null;
      state.storyLockedHouse = null;
      state.storyTimelineKey = null;
      state.storyExplainOpen = {};
      setEntryMode('workspace');
      recomputeAll(true);
      renderSavedProfilesUI();
      refreshCosmicNews();
      setBirthEditorOpen(false);
      setActiveTab('story', null);
      window.scrollTo({ top: 0, behavior: 'smooth' });

      ApiNews.submitToGoogleWebhook({
        action: 'compute_kundali',
        birthInput: state.birthInput,
        summary: buildKundaliSummaryPayload()
      });
    });

    // Share URL & Print A4 Patrika Buttons
    document.getElementById('btn-share-url').addEventListener('click', (e) => copyShareUrl(e.currentTarget));
    document.getElementById('btn-print-patrika').addEventListener('click', () => {
      UI.renderPrintPatrika(state);
      window.print();
    });

    // Use Current Moment (Prashna)
    document.getElementById('btn-use-now').addEventListener('click', () => {
      const now = new Date();
      const tzHours = parseTzOffset(document.getElementById('inp-tz').value);
      const localMs = now.getTime() + (now.getTimezoneOffset() * 60000) + (tzHours * 3600000);
      const localD = new Date(localMs);
      state.birthInput.name = 'Prashna (Current Sky)';
      state.birthInput.year = localD.getFullYear();
      state.birthInput.month = localD.getMonth() + 1;
      state.birthInput.day = localD.getDate();
      state.birthInput.hour = localD.getHours();
      state.birthInput.minute = localD.getMinutes();
      state.birthInput.second = localD.getSeconds();
      writeStateIntoForm();
      saveProfileToStorage();
      state.dashaPath = [];
      state.inspectedDashaKey = null;
      recomputeAll(true);
    });

    // Load Classic Sample Chart (used by Try Sample Chart inline, Landing Preview CTA & Advanced Coords button)
    function loadSampleChartAndRender() {
      state.birthInput = {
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
        ayanamsaMode: document.getElementById('inp-ayanamsa').value || 'lahiri',
        trueNode: false,
        cityId: 'new_delhi'
      };
      state.hasSubmittedChart = true;
      state.activeChartVarga = 'D1';
      setEntryMode('workspace');
      addChartToRecent(state.birthInput);
      writeStateIntoForm();
      saveProfileToStorage();
      state.nameNumInput = undefined;
      state.dashaPath = [];
      state.inspectedDashaKey = null;
      state.lockedHouse = null;
      state.storyLockedHouse = null;
      state.storyTimelineKey = null;
      state.storyExplainOpen = {};
      recomputeAll(true);
      setBirthEditorOpen(false);
      setActiveTab('story');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    document.getElementById('btn-sample-chart').addEventListener('click', loadSampleChartAndRender);
    const btnSampleInline = document.getElementById('btn-sample-chart-inline');
    if (btnSampleInline) btnSampleInline.addEventListener('click', loadSampleChartAndRender);
    const btnFdSample = document.getElementById('btn-fd-sample');
    if (btnFdSample) btnFdSample.addEventListener('click', loadSampleChartAndRender);
    const btnFdSampleHero = document.getElementById('btn-fd-sample-hero');
    if (btnFdSampleHero) {
      btnFdSampleHero.addEventListener('click', () => {
        loadSampleChartAndRender();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
    const btnFdSampleReading = document.getElementById('btn-fd-sample-reading');
    if (btnFdSampleReading) {
      btnFdSampleReading.addEventListener('click', () => {
        loadSampleChartAndRender();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    const btnFdHeroFocus = document.getElementById('btn-fd-hero-focus');
    if (btnFdHeroFocus) {
      btnFdHeroFocus.addEventListener('click', () => {
        const inp = document.getElementById('fd-name');
        if (inp) {
          inp.scrollIntoView({ behavior: 'smooth', block: 'center' });
          inp.focus();
        }
      });
    }

    document.querySelectorAll('[data-fd-open-tool]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const t = btn.getAttribute('data-fd-open-tool') || 'story';
        state.hasSubmittedChart = true;
        setEntryMode('workspace');
        saveProfileToStorage();
        setActiveTab(t);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    document.querySelectorAll('[data-fd-jump-learn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const topic = btn.getAttribute('data-fd-jump-learn') || 'kundali';
        state.hasSubmittedChart = true;
        state.learnTopic = topic;
        state.encyclopediaTab = 'guides';
        setEntryMode('workspace');
        saveProfileToStorage();
        setActiveTab('encyclopedia');
        UI.renderEncyclopediaPanel(state);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    const btnFdSkip = document.getElementById('btn-fd-skip');
    if (btnFdSkip) {
      btnFdSkip.addEventListener('click', () => {
        state.hasSubmittedChart = true;
        setEntryMode('workspace');
        saveProfileToStorage();
        setActiveTab('story', null);
      });
    }

    const btnFdPandit = document.getElementById('btn-fd-pandit');
    if (btnFdPandit) {
      btnFdPandit.addEventListener('click', () => {
        state.hasSubmittedChart = true;
        setEntryMode('workspace');
        setMode('study');
        setActiveTab('kundali');
      });
    }

    // Phase 3 Intent Landing & Contextual Onboarding Controller
    document.querySelectorAll('[data-fd-goal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.fdGoal = btn.getAttribute('data-fd-goal') || 'personality';
        document.querySelectorAll('[data-fd-goal]').forEach((b) => {
          const isSel = b === btn;
          b.classList.toggle('selected', isSel);
          b.classList.toggle('active', isSel);
          b.setAttribute('aria-pressed', isSel ? 'true' : 'false');
        });
      });
    });

    function routeToSelectedGoal(goal) {
      const g = goal || 'personality';
      setEntryMode('workspace');
      if (g === 'learn') {
        state.encyclopediaTab = 'guides';
        setActiveTab('encyclopedia', 'guides');
      } else if (g === 'numerology') {
        setActiveTab('numerology');
      } else if (g === 'personality') {
        setActiveTab('story', 'personality');
      } else if (g === 'career') {
        setActiveTab('story', 'career');
      } else if (g === 'love') {
        setActiveTab('story', 'love');
      } else if (g === 'timing') {
        setActiveTab('dasha', 'current');
      } else {
        setActiveTab('story', null);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    const btnFdContinue = document.getElementById('btn-fd-continue');
    if (btnFdContinue) {
      btnFdContinue.addEventListener('click', () => {
        const g = state.fdGoal || 'personality';
        if (g === 'learn') {
          routeToSelectedGoal('learn');
          return;
        }
        // If user already entered birth details (or loaded saved/sample chart), switch seamlessly without re-entering!
        if (state.hasSubmittedChart) {
          routeToSelectedGoal(g);
          return;
        }
        if (g === 'numerology') {
          populateFdNumPickers(state.birthInput);
          setFdStage('onboard', 'numerology');
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
        populateFrontDoorPickers(state.birthInput);
        setFdStage('onboard', 'birth');
        setOnboardStep(1);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    const btnFdJustExploring = document.getElementById('btn-fd-just-exploring');
    if (btnFdJustExploring) {
      btnFdJustExploring.addEventListener('click', () => {
        setEntryMode('workspace');
        setActiveTab('explore');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    const backToLanding = () => {
      setFdStage('landing');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    const btnObBack = document.getElementById('btn-ob-back-landing');
    if (btnObBack) btnObBack.addEventListener('click', backToLanding);
    const btnObNumBack = document.getElementById('btn-ob-num-back');
    if (btnObNumBack) btnObNumBack.addEventListener('click', backToLanding);

    const btnStep1Next = document.getElementById('btn-ob-step1-next');
    if (btnStep1Next) btnStep1Next.addEventListener('click', () => setOnboardStep(2));
    const btnStep2Prev = document.getElementById('btn-ob-step2-prev');
    if (btnStep2Prev) btnStep2Prev.addEventListener('click', () => setOnboardStep(1));
    const btnStep2Next = document.getElementById('btn-ob-step2-next');
    if (btnStep2Next) btnStep2Next.addEventListener('click', () => setOnboardStep(3));
    const btnStep3Prev = document.getElementById('btn-ob-step3-prev');
    if (btnStep3Prev) btnStep3Prev.addEventListener('click', () => setOnboardStep(2));

    const btnObDirectMilan = document.getElementById('btn-ob-direct-milan');
    if (btnObDirectMilan) {
      btnObDirectMilan.addEventListener('click', () => {
        state.hasSubmittedChart = true;
        setEntryMode('workspace');
        setActiveTab('milan');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    document.querySelectorAll('[data-fd-num-cal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextCal = btn.getAttribute('data-fd-num-cal');
        if (nextCal === state.fdNumCalMode) return;
        const y = Number(document.getElementById('fd-num-year').value) || 1995;
        const m = Number(document.getElementById('fd-num-month').value) || 5;
        const d = Number(document.getElementById('fd-num-day').value) || 15;
        const conv = nextCal === 'bs' ? Eph.adToBs(y, m, d) : Eph.bsToAd(y, m, d);
        const adDate = nextCal === 'bs' ? Eph.bsToAd(conv.year, conv.month, conv.day) : conv;
        state.fdNumCalMode = nextCal;
        populateFdNumPickers({ ...state.birthInput, year: adDate.year, month: adDate.month, day: adDate.day });
      });
    });
    const fdNumY = document.getElementById('fd-num-year');
    const fdNumM = document.getElementById('fd-num-month');
    const fdNumD = document.getElementById('fd-num-day');
    if (fdNumY) fdNumY.addEventListener('change', refreshFdNumDays);
    if (fdNumM) fdNumM.addEventListener('change', refreshFdNumDays);
    if (fdNumD) fdNumD.addEventListener('change', updateFdNumDobHint);

    const fdNumSkip = document.getElementById('btn-fd-num-skip');
    if (fdNumSkip) {
      fdNumSkip.addEventListener('click', () => {
        state.hasSubmittedChart = true;
        setEntryMode('workspace');
        saveProfileToStorage();
        setActiveTab('numerology');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    const fdNumForm = document.getElementById('fd-numerology-form');
    if (fdNumForm) {
      fdNumForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const rawY = Number(document.getElementById('fd-num-year').value) || 1995;
        const rawM = Number(document.getElementById('fd-num-month').value) || 5;
        const rawD = Number(document.getElementById('fd-num-day').value) || 15;
        const ad = state.fdNumCalMode === 'bs' ? Eph.bsToAd(rawY, rawM, rawD) : { year: rawY, month: rawM, day: rawD };
        const nVal = (document.getElementById('fd-num-name') && document.getElementById('fd-num-name').value.trim()) || state.birthInput.name || 'My Reading';
        state.birthInput = {
          ...state.birthInput,
          name: nVal,
          year: ad.year,
          month: ad.month,
          day: ad.day
        };
        state.numerologyCal = state.fdNumCalMode;
        state.calendarMode = state.fdNumCalMode;
        state.nameNumInput = nVal;
        state.hasSubmittedChart = true;
        setEntryMode('workspace');
        writeStateIntoForm();
        saveProfileToStorage();
        recomputeAll(false);
        setActiveTab('numerology');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    document.querySelectorAll('[data-fd-cal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextCal = btn.getAttribute('data-fd-cal');
        if (nextCal === state.fdCalMode) return;
        const y = Number(document.getElementById('fd-dob-year').value) || 1995;
        const m = Number(document.getElementById('fd-dob-month').value) || 5;
        const d = Number(document.getElementById('fd-dob-day').value) || 15;
        const conv = nextCal === 'bs' ? Eph.adToBs(y, m, d) : Eph.bsToAd(y, m, d);
        state.fdCalMode = nextCal;
        populateFrontDoorPickers({
          ...state.birthInput,
          year: nextCal === 'bs' ? Eph.bsToAd(conv.year, conv.month, conv.day).year : conv.year,
          month: nextCal === 'bs' ? Eph.bsToAd(conv.year, conv.month, conv.day).month : conv.month,
          day: nextCal === 'bs' ? Eph.bsToAd(conv.year, conv.month, conv.day).day : conv.day
        });
        refreshFrontDoorLivePreview();
      });
    });

    const fdYear = document.getElementById('fd-dob-year');
    const fdMonth = document.getElementById('fd-dob-month');
    const fdDay = document.getElementById('fd-dob-day');
    if (fdYear) fdYear.addEventListener('change', refreshFrontDoorDays);
    if (fdMonth) fdMonth.addEventListener('change', refreshFrontDoorDays);
    if (fdDay) fdDay.addEventListener('change', updateFrontDoorDobHint);

    const fdUnknown = document.getElementById('fd-unknown-time');
    if (fdUnknown) {
      fdUnknown.addEventListener('change', (e) => {
        const checked = e.target.checked;
        const wrap = document.getElementById('fd-tob-wrap');
        const note = document.getElementById('fd-unknown-time-note');
        if (wrap) wrap.classList.toggle('tob-selects-dimmed', checked);
        if (note) note.hidden = !checked;
        refreshFrontDoorLivePreview();
      });
    }

    const fdCitySearch = document.getElementById('fd-city-search');
    if (fdCitySearch) {
      fdCitySearch.addEventListener('focus', () => {
        fdCitySearch.select();
        renderFdCitySuggestions('');
      });
      fdCitySearch.addEventListener('input', (e) => renderFdCitySuggestions(e.target.value));
      fdCitySearch.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          const first = document.querySelector('#fd-city-suggestions [data-fd-city-pick]');
          if (first && document.getElementById('fd-city-suggestions').classList.contains('open')) {
            e.preventDefault();
            applyFdCitySelection(first.getAttribute('data-fd-city-pick'));
            refreshFrontDoorLivePreview();
          }
        }
      });
    }

    const fdForm = document.getElementById('front-door-form');
    if (fdForm) {
      fdForm.addEventListener('input', (ev) => {
        if (ev.target && ev.target.id === 'fd-city-search') return;
        refreshFrontDoorLivePreview();
      });
      fdForm.addEventListener('change', (ev) => {
        if (ev.target && ev.target.id === 'fd-city-search') return;
        refreshFrontDoorLivePreview();
      });
      fdForm.addEventListener('submit', (e) => {
        e.preventDefault();
        readFrontDoorIntoState();
        state.hasSubmittedChart = true;
        state.activeChartVarga = state.birthInput.unknownTime ? 'Chandra' : 'D1';
        state.nameNumInput = state.birthInput.name;
        if (!state.dreamForm.nameEdited) state.dreamForm.name = state.birthInput.name;
        state.dashaPath = [];
        state.inspectedDashaKey = null;
        state.lockedHouse = null;
        state.storyLockedHouse = null;
        state.storyTimelineKey = null;
        state.storyExplainOpen = {};
        state.sgmActiveJump = 'sgm-overview';
        setEntryMode('workspace');
        writeStateIntoForm();
        saveProfileToStorage();
        addChartToRecent(state.birthInput);
        renderSavedProfilesUI();
        recomputeAll(true);

        setActiveTab('story', null);
        window.scrollTo({ top: 0, behavior: 'smooth' });

        ApiNews.submitToGoogleWebhook({
          action: 'compute_kundali',
          birthInput: state.birthInput,
          summary: buildKundaliSummaryPayload()
        });
      });
    }

    // Reset to Default Profile
    document.getElementById('btn-reset-default').addEventListener('click', () => {
      state.birthInput = { ...DEFAULT_BIRTH_INPUT };
      state.calendarMode = 'ad';
      state.numerologyCal = 'ad';
      state.nameNumGoal = 'all';
      state.selectedLoShuDigit = null;
      state.nameNumInput = undefined;
      state.nameNumVariant = '';
      state.activeChartVarga = 'D1';
      try { localStorage.removeItem(PROFILE_STORAGE_KEY); } catch (_) { /* ignore */ }
      writeStateIntoForm();
      state.dashaPath = [];
      state.inspectedDashaKey = null;
      state.lockedHouse = null;
      state.houseNavHistory = [];
      recomputeAll(true);
    });

    // Sync Daily Rashi to Natal Moon
    document.getElementById('btn-sync-natal-moon').addEventListener('click', () => {
      state.selectedDailyRashi = state.kundali.planets.Moon.rashiIndex;
      UI.renderDailyPanel(state);
    });

    const btnOpenNewsTab = document.getElementById('btn-open-news-tab');
    if (btnOpenNewsTab) btnOpenNewsTab.addEventListener('click', () => setActiveTab('news'));

    // Toggle Gochar & Clear Lock in Kundali panel
    document.getElementById('btn-toggle-gochar').addEventListener('click', () => {
      state.showGochar = !state.showGochar;
      UI.renderKundaliPanel(state);
      UI.renderVargaGocharPanel(state);
    });

    document.getElementById('btn-clear-lock').addEventListener('click', () => {
      state.lockedHouse = null;
      state.houseNavHistory = [];
      UI.closeMobileHouseSheet();
      UI.renderKundaliPanel(state);
    });

    // Pinned Insights Drawer Controls
    const btnOpenPinned = document.getElementById('btn-open-pinned');
    const btnClosePinned = document.getElementById('btn-close-pinned');
    const pinnedBd = document.getElementById('pinned-backdrop');
    const btnClearPins = document.getElementById('btn-clear-pins');
    if (btnOpenPinned) btnOpenPinned.addEventListener('click', () => UI.openPinnedDrawer(state));
    if (btnClosePinned) btnClosePinned.addEventListener('click', UI.closePinnedDrawer);
    if (pinnedBd) pinnedBd.addEventListener('click', UI.closePinnedDrawer);
    if (btnClearPins) {
      btnClearPins.addEventListener('click', () => {
        savePinnedInsights([]);
        UI.renderPinnedDrawer(state);
        UI.renderKundaliPanel(state);
        UI.renderDashaPanel(state);
      });
    }

    // Drawer close & back + Mobile Bottom Sheet + Feedback Modal
    document.getElementById('btn-close-drawer').addEventListener('click', UI.closeReferenceDrawer);
    document.getElementById('drawer-backdrop').addEventListener('click', UI.closeReferenceDrawer);
    document.getElementById('btn-drawer-back').addEventListener('click', () => UI.drawerBack(state));
    const sheetBackdrop = document.getElementById('mobile-sheet-backdrop');
    if (sheetBackdrop) sheetBackdrop.addEventListener('click', UI.closeMobileHouseSheet);

    let pendingFeedbackCardKey = '';
    const closeFbModal = () => {
      const m = document.getElementById('feedback-note-modal');
      if (m) m.classList.remove('open');
    };
    const btnCloseFb = document.getElementById('btn-close-feedback-modal');
    const btnCancelFb = document.getElementById('btn-cancel-feedback-modal');
    const btnSubmitFb = document.getElementById('btn-submit-feedback-modal');
    if (btnCloseFb) btnCloseFb.addEventListener('click', closeFbModal);
    if (btnCancelFb) btnCancelFb.addEventListener('click', closeFbModal);
    if (btnSubmitFb) {
      btnSubmitFb.addEventListener('click', () => {
        const noteEl = document.getElementById('inp-feedback-note');
        const noteText = (noteEl && noteEl.value || '').trim();
        const store = loadFeedbackStore();
        store.notes = store.notes || [];
        if (noteText) {
          store.notes.unshift({ card: pendingFeedbackCardKey, note: noteText, at: new Date().toISOString() });
          store.notes = store.notes.slice(0, 40);
          saveFeedbackStore(store);
        }
        ApiNews.submitToGoogleWebhook({
          action: 'card_feedback',
          card: pendingFeedbackCardKey,
          vote: 'unclear',
          note: noteText,
          mode: state.mode,
          activeTab: state.activeTab
        });
        if (noteEl) noteEl.value = '';
        closeFbModal();
      });
    }

    // Inline Jargon Glossary Popover & Sarvashtakavarga House Hover Inspector
    function updateSavHoverInspector(savEl) {
      if (!savEl || !state.kundali) return;
      const hNum = Number(savEl.getAttribute('data-sav-house'));
      if (!hNum || state.activeSavHouse === hNum) return;
      state.activeSavHouse = hNum;
      document.querySelectorAll('[data-sav-house]').forEach((el) => {
        el.classList.toggle('active', Number(el.getAttribute('data-sav-house')) === hNum);
      });
      const box = document.getElementById('sav-hover-inspector');
      if (box && typeof UI.renderSavHouseInsightHtml === 'function') {
        box.innerHTML = UI.renderSavHouseInsightHtml(state.kundali, hNum);
      }
    }

    document.addEventListener('mouseover', (ev) => {
      const term = ev.target && ev.target.closest && ev.target.closest('.jargon-term');
      if (term) UI.showGlossaryPopover(term, ev);
      const savEl = ev.target && ev.target.closest && ev.target.closest('[data-sav-house]');
      if (savEl) updateSavHoverInspector(savEl);
    });
    document.addEventListener('mouseout', (ev) => {
      const term = ev.target && ev.target.closest && ev.target.closest('.jargon-term');
      if (term) UI.hideGlossaryPopover();
    });
    document.addEventListener('focusin', (ev) => {
      const term = ev.target && ev.target.closest && ev.target.closest('.jargon-term');
      if (term) UI.showGlossaryPopover(term, ev);
      const savEl = ev.target && ev.target.closest && ev.target.closest('[data-sav-house]');
      if (savEl) updateSavHoverInspector(savEl);
    });
    document.addEventListener('focusout', (ev) => {
      const term = ev.target && ev.target.closest && ev.target.closest('.jargon-term');
      if (term) UI.hideGlossaryPopover();
    });

    // Global Click Delegation for Dynamic UI Elements
    document.addEventListener('click', async (ev) => {
      // Instagram-Style Story Recap Overlay Controls & Deep-Link Exploration
      if (ev.target.id === 'btn-replay-ig-story') {
        openIgStoryRecap(0);
        return;
      }
      if (ev.target.closest('#btn-fd-edit-existing')) {
        const g = state.fdGoal || 'personality';
        if (g === 'numerology') {
          populateFdNumPickers(state.birthInput);
          setFdStage('onboard', 'numerology');
        } else {
          populateFrontDoorPickers(state.birthInput);
          setFdStage('onboard', 'birth');
          setOnboardStep(1);
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const openDailyTools = ev.target.closest('[data-open-daily-tools]');
      if (openDailyTools) {
        const det = document.getElementById('daily-extra-tools');
        if (det) {
          det.open = true;
          if (det.scrollIntoView) det.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        return;
      }
      const igOpenSlide = ev.target.closest('[data-ig-open-slide]');
      if (igOpenSlide) {
        const sIdx = Number(igOpenSlide.getAttribute('data-ig-open-slide')) || 0;
        openIgStoryRecap(sIdx);
        return;
      }
      if (ev.target.id === 'ig-story-overlay' || ev.target.id === 'btn-ig-close' || ev.target.id === 'btn-ig-skip-site') {
        closeIgStoryRecap();
        return;
      }
      if (ev.target.id === 'btn-ig-pause') {
        state.igStoryPaused = !state.igStoryPaused;
        UI.renderIgStoryOverlay(state);
        scheduleIgStoryAutoAdvance();
        return;
      }
      if (ev.target.id === 'btn-ig-prev') {
        if (state.igStoryIndex > 0) {
          state.igStoryIndex -= 1;
          UI.renderIgStoryOverlay(state);
          scheduleIgStoryAutoAdvance();
        }
        return;
      }
      if (ev.target.id === 'btn-ig-next') {
        if (state.igStoryIndex < 5) {
          state.igStoryIndex += 1;
          UI.renderIgStoryOverlay(state);
          scheduleIgStoryAutoAdvance();
        }
        return;
      }
      const igSlideBtn = ev.target.closest('[data-ig-slide]');
      if (igSlideBtn) {
        state.igStoryIndex = Number(igSlideBtn.getAttribute('data-ig-slide')) || 0;
        UI.renderIgStoryOverlay(state);
        scheduleIgStoryAutoAdvance();
        return;
      }
      const igExploreBtn = ev.target.closest('[data-ig-explore]');
      if (igExploreBtn) {
        const dest = igExploreBtn.getAttribute('data-ig-explore');
        closeIgStoryRecap();
        if (dest === 'pandit') {
          setMode('study');
          setActiveTab('kundali');
        } else if (dest) {
          setActiveTab(dest);
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      // Front Door Interactive Showcase Tabs, Rashi Mini-Picker, Dream Preview & City Pick
      const fdShowTab = ev.target.closest('[data-fd-showcase-tab]');
      if (fdShowTab) {
        state.fdShowcaseTab = fdShowTab.getAttribute('data-fd-showcase-tab') || 'chart';
        UI.renderFrontDoorShowcase(state);
        return;
      }
      const fdRashiPick = ev.target.closest('[data-fd-rashi]');
      if (fdRashiPick) {
        state.fdShowcaseRashi = Number(fdRashiPick.getAttribute('data-fd-rashi'));
        UI.renderFrontDoorShowcase(state);
        return;
      }
      const fdDreamPick = ev.target.closest('[data-fd-dream]');
      if (fdDreamPick) {
        state.fdShowcaseDream = fdDreamPick.getAttribute('data-fd-dream') || 'snake';
        UI.renderFrontDoorShowcase(state);
        return;
      }
      if (ev.target.id === 'btn-fd-open-dream') {
        const sym = Swapna.SYMBOL_DICT.find((s) => s.id === (state.fdShowcaseDream || 'snake'));
        if (sym && sym.chip) {
          state.dreamForm.selectedSymbols = [sym.chip];
          state.dreamForm.dreamText = sym.stems && sym.stems[0] ? `Saw ${sym.stems[0]} in my dream` : '';
          const nowJD = getNowJD();
          const chain = state.kundali ? Engine.findActiveDashaChain(state.kundali.dashaRoot, nowJD) : [];
          state.dreamResult = Swapna.analyzeDream(state.dreamForm, state.kundali, chain);
        }
        state.hasSubmittedChart = true;
        setEntryMode('workspace');
        UI.renderDreamPanel(state);
        setActiveTab('dream');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      // City autocomplete pick / outside click dismissal
      const openModalTrigger = ev.target.closest('[data-open-birth-modal]');
      if (openModalTrigger) {
        setBirthEditorOpen(true);
        return;
      }
      const fdCityPick = ev.target.closest('[data-fd-city-pick]');
      if (fdCityPick) {
        applyFdCitySelection(fdCityPick.getAttribute('data-fd-city-pick'));
        refreshFrontDoorLivePreview();
        return;
      }
      const cityPick = ev.target.closest('[data-city-pick]');
      if (cityPick) {
        applyCitySelection(cityPick.getAttribute('data-city-pick'));
        return;
      }
      if (!ev.target.closest('.city-autocomplete-wrap')) {
        const sugBox = document.getElementById('city-suggestions');
        if (sugBox) sugBox.classList.remove('open');
        const fdSugBox = document.getElementById('fd-city-suggestions');
        if (fdSugBox) fdSugBox.classList.remove('open');
      }

      // Glossary popover tap for mobile/touch users
      const glossaryTerm = ev.target.closest('.jargon-term');
      if (glossaryTerm) {
        ev.stopPropagation();
        UI.showGlossaryPopover(glossaryTerm, ev);
        return;
      } else {
        UI.hideGlossaryPopover();
      }

      // Close mobile bottom sheet button
      if (ev.target.closest('[data-close-sheet]')) {
        UI.closeMobileHouseSheet();
        return;
      }

      // Saved Profile pill click / delete
      const loadProfBtn = ev.target.closest('[data-load-profile]');
      if (loadProfBtn) {
        const id = loadProfBtn.getAttribute('data-load-profile');
        const found = loadSavedProfiles().find((p) => p.id === id);
        if (found && found.birthInput) {
          state.birthInput = { ...DEFAULT_BIRTH_INPUT, ...found.birthInput };
          state.hasSubmittedChart = true;
          state.activeChartVarga = state.birthInput.unknownTime ? 'Chandra' : 'D1';
          state.nameNumInput = undefined;
          state.dashaPath = [];
          state.inspectedDashaKey = null;
          state.lockedHouse = null;
          writeStateIntoForm();
          saveProfileToStorage();
          renderSavedProfilesUI();
          syncLandingVsProfileVisibility();
          recomputeAll(true);
          setActiveTab('story', null);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        return;
      }
      const delProfBtn = ev.target.closest('[data-delete-profile]');
      if (delProfBtn) {
        const id = delProfBtn.getAttribute('data-delete-profile');
        const nextList = loadSavedProfiles().filter((p) => p.id !== id);
        saveProfilesList(nextList);
        renderSavedProfilesUI();
        return;
      }

      // Per-Card Micro-Feedback Bar
      const fbBtn = ev.target.closest('[data-feedback-vote]');
      if (fbBtn) {
        const vote = fbBtn.getAttribute('data-feedback-vote');
        const cardKey = fbBtn.getAttribute('data-feedback-card') || 'general';
        const store = loadFeedbackStore();
        store.votes = store.votes || {};
        store.votes[cardKey] = vote;
        saveFeedbackStore(store);
        const bar = fbBtn.closest('.feedback-bar');
        if (bar) {
          bar.querySelectorAll('[data-feedback-vote]').forEach((b) => {
            b.classList.toggle('voted', b === fbBtn);
          });
          const status = bar.querySelector('.feedback-status');
          if (status) status.textContent = vote === 'up' ? 'Thanks for confirming!' : 'Noted — feedback recorded.';
        }
        if (vote === 'unclear') {
          pendingFeedbackCardKey = cardKey;
          const modal = document.getElementById('feedback-note-modal');
          if (modal) modal.classList.add('open');
        } else if (vote === 'up') {
          ApiNews.submitToGoogleWebhook({
            action: 'card_feedback',
            card: cardKey,
            vote: 'up',
            note: '',
            mode: state.mode,
            activeTab: state.activeTab
          });
        }
        return;
      }
      // 0. Open In-Context "Read in Detail ->" Guide Drawer, Custom Detail Drawer, or Switch Guide Topic
      const openDetailBtn = ev.target.closest('[data-open-detail]');
      if (openDetailBtn) {
        const detailKey = openDetailBtn.getAttribute('data-open-detail');
        UI.openDetailDrawer(detailKey, state);
        return;
      }

      const openGuideBtn = ev.target.closest('[data-open-guide]');
      if (openGuideBtn) {
        const topic = openGuideBtn.getAttribute('data-open-guide');
        state.learnTopic = topic;
        UI.openGuideDrawer(topic, state);
        return;
      }

      const guideTopicBtn = ev.target.closest('[data-guide-topic]');
      if (guideTopicBtn) {
        const topic = guideTopicBtn.getAttribute('data-guide-topic');
        const inDrawer = guideTopicBtn.getAttribute('data-in-drawer') === '1';
        state.learnTopic = topic;
        if (inDrawer) {
          UI.openGuideDrawer(topic, state);
        } else {
          state.encyclopediaTab = 'guides';
          UI.renderEncyclopediaPanel(state);
        }
        return;
      }

      const jumpLearnBtn = ev.target.closest('[data-jump-learn]');
      if (jumpLearnBtn) {
        state.learnTopic = jumpLearnBtn.getAttribute('data-jump-learn');
        state.encyclopediaTab = 'guides';
        UI.closeReferenceDrawer();
        setActiveTab('encyclopedia');
        UI.renderEncyclopediaPanel(state);
        return;
      }

      if (ev.target.id === 'btn-drawer-done') {
        UI.closeReferenceDrawer();
        return;
      }

      // Milan A.D. / B.S. calendar toggle
      const milanCalBtn = ev.target.closest('[data-milan-cal]');
      if (milanCalBtn) {
        const [pk, nextCal] = milanCalBtn.getAttribute('data-milan-cal').split(':');
        if (state.milanCal[pk] !== nextCal) {
          // Read both partners' current fields into state before re-rendering
          state.milanPerson1 = readMilanPersonFromDom('p1');
          state.milanPerson2 = readMilanPersonFromDom('p2');
          state.milanCal[pk] = nextCal;
          UI.renderMilanPanel(state);
        }
        return;
      }
      // 1. Switch to Study Mode CTA inside any card
      const studyBtn = ev.target.closest('[data-action="switch-study"]');
      if (studyBtn) {
        setMode('study');
        return;
      }

      // 2. Clickable Vedic Entity -> Open Reference Drawer
      const ent = ev.target.closest('[data-entity-type]');
      if (ent) {
        const type = ent.getAttribute('data-entity-type');
        const id = ent.getAttribute('data-entity-id');
        UI.openReferenceDrawer(type, id, state.kundali);
        return;
      }

      // 3. Daily Rashi Picker
      const rashiCard = ev.target.closest('[data-rashi-pick]');
      if (rashiCard) {
        state.selectedDailyRashi = Number(rashiCard.getAttribute('data-rashi-pick'));
        UI.renderDailyPanel(state);
        return;
      }

      // 4. Chart Varga Quickbar & Sticky Chart Bar + SAV House Tile Tap
      const savTap = ev.target.closest('[data-sav-house]');
      if (savTap) {
        updateSavHoverInspector(savTap);
        return;
      }
      const vargaPick = ev.target.closest('[data-varga-pick]');
      if (vargaPick) {
        if (vargaPick.closest('#ref-drawer')) {
          UI.closeReferenceDrawer();
          if (state.activeTab !== 'kundali') setActiveTab('kundali');
        }
        state.activeChartVarga = vargaPick.getAttribute('data-varga-pick');
        UI.renderKundaliPanel(state);
        if (state.activeTab === 'kundali') renderWorkspaceSubnav('chart', state.activeTab, state.activeSubFocus);
        return;
      }

      // 5. Dasha Drill-Down ("Explore Sub-Periods ->")
      const drillBtn = ev.target.closest('[data-dasha-drill]');
      if (drillBtn) {
        ev.stopPropagation();
        const idx = Number(drillBtn.getAttribute('data-dasha-drill'));
        state.dashaPath = [...state.dashaPath, idx];
        state.inspectedDashaKey = null;
        UI.renderDashaPanel(state);
        return;
      }

      // 6. Dasha Decoupled Inspection (Click card or Prev/Next -> highlight in place)
      const dashaCard = ev.target.closest('[data-dasha-inspect]');
      if (dashaCard) {
        const dKey = dashaCard.getAttribute('data-dasha-inspect');
        if (dKey) {
          state.inspectedDashaKey = dKey;
          UI.renderDashaPanel(state);
        }
        return;
      }
      const dashaJumpSub = ev.target.closest('[data-dasha-jump-sub]');
      if (dashaJumpSub) {
        const parts = (dashaJumpSub.getAttribute('data-dasha-jump-sub') || '').split(':');
        const pIdx = Number(parts[0]);
        const cIdx = Number(parts[1]);
        if (Number.isInteger(pIdx) && Number.isInteger(cIdx)) {
          state.dashaPath = [...state.dashaPath, pIdx];
          let targetList = state.kundali.dashaRoot.periods;
          state.dashaPath.forEach((step) => {
            const chosen = targetList[step] || targetList[0];
            if (chosen && chosen.level < 4) targetList = Engine.generateSubDashas(chosen, state.kundali.dashaRoot.tzOffset);
          });
          const subItem = targetList[cIdx];
          state.inspectedDashaKey = subItem ? subItem.lineage.join('>') : null;
          UI.renderDashaPanel(state);
        }
        return;
      }

      // 7. Dasha Breadcrumbs
      const crumb = ev.target.closest('[data-dasha-crumb]');
      if (crumb) {
        state.dashaPath = JSON.parse(crumb.getAttribute('data-dasha-crumb'));
        state.inspectedDashaKey = null;
        UI.renderDashaPanel(state);
        return;
      }

      // 8. Jump to Active Sookshma/Prana
      if (ev.target.id === 'btn-jump-active-dasha') {
        const nowJD = getNowJD();
        let list = state.kundali.dashaRoot.periods;
        const path = [];
        for (let lvl = 0; lvl < 3; lvl++) {
          const idx = Math.max(0, list.findIndex((p) => nowJD >= p.startJD && nowJD < p.endJD));
          path.push(idx);
          list = Engine.generateSubDashas(list[idx], state.kundali.dashaRoot.tzOffset);
        }
        state.dashaPath = path;
        const activeSookshma = list.find((p) => nowJD >= p.startJD && nowJD < p.endJD);
        state.inspectedDashaKey = activeSookshma ? activeSookshma.lineage.join('>') : null;
        UI.renderDashaPanel(state);
        return;
      }

      // 9. Encyclopedia Sub-Tabs & Side-by-Side Lookup Item Picker + Kundali Lab Tester
      const encBtn = ev.target.closest('[data-enc-tab]');
      if (encBtn) {
        const yPos = window.scrollY;
        state.encyclopediaTab = encBtn.getAttribute('data-enc-tab');
        UI.renderEncyclopediaPanel(state);
        renderWorkspaceSubnav(getNavGroupForTab(state.activeTab, state.activeSubFocus), state.activeTab, state.encyclopediaTab);
        window.requestAnimationFrame(() => window.scrollTo(0, yPos));
        return;
      }

      const labChartBtn = ev.target.closest('[data-lab-chartstyle]');
      if (labChartBtn) {
        const yPos = window.scrollY;
        state.learnSandbox.chartStyle = labChartBtn.getAttribute('data-lab-chartstyle') === 'south' ? 'south' : 'north';
        UI.renderEncyclopediaPanel(state);
        window.requestAnimationFrame(() => window.scrollTo(0, yPos));
        return;
      }

      const labPresetBtn = ev.target.closest('[data-lab-preset]');
      if (labPresetBtn) {
        const yPos = window.scrollY;
        const pKey = labPresetBtn.getAttribute('data-lab-preset');
        const emptySlots = () => Lore.PLANET_ORDER.reduce((acc, pid) => ({ ...acc, [pid]: { house: 0, retro: false, combust: false } }), {});
        const nextP = emptySlots();
        if (pKey === 'gajakesari') {
          state.learnSandbox.lagnaSign = 0; // Aries
          nextP.Moon = { house: 10, retro: false, combust: false };
          nextP.Jupiter = { house: 10, retro: false, combust: false };
          state.learnSandbox.lockedHouse = 10;
        } else if (pKey === 'shani_rahu_10') {
          state.learnSandbox.lagnaSign = 0;
          nextP.Saturn = { house: 10, retro: false, combust: false };
          nextP.Rahu = { house: 10, retro: false, combust: false };
          state.learnSandbox.lockedHouse = 10;
        } else if (pKey === 'budhaditya') {
          state.learnSandbox.lagnaSign = 4; // Leo
          nextP.Sun = { house: 1, retro: false, combust: false };
          nextP.Mercury = { house: 1, retro: false, combust: false };
          state.learnSandbox.lockedHouse = 1;
        } else if (pKey === 'mahapurusha') {
          state.learnSandbox.lagnaSign = 6; // Libra
          nextP.Venus = { house: 1, retro: false, combust: false };
          nextP.Saturn = { house: 1, retro: false, combust: false };
          nextP.Mars = { house: 4, retro: false, combust: false };
          state.learnSandbox.lockedHouse = 1;
        }
        state.learnSandbox.placements = nextP;
        UI.renderEncyclopediaPanel(state);
        window.requestAnimationFrame(() => window.scrollTo(0, yPos));
        return;
      }

      if (ev.target.closest('[data-lab-copy-chart]') && state.kundali) {
        const yPos = window.scrollY;
        state.learnSandbox.lagnaSign = state.kundali.lagna.signIdx;
        const copied = {};
        Lore.PLANET_ORDER.forEach((pid) => {
          const ep = state.kundali.planets[pid];
          copied[pid] = { house: ep.d1House, retro: Boolean(ep.retrograde), combust: Boolean(ep.combust) };
        });
        state.learnSandbox.placements = copied;
        state.learnSandbox.lockedHouse = 1;
        UI.renderEncyclopediaPanel(state);
        window.requestAnimationFrame(() => window.scrollTo(0, yPos));
        return;
      }

      if (ev.target.closest('[data-lab-clear]')) {
        const yPos = window.scrollY;
        const cleared = {};
        Lore.PLANET_ORDER.forEach((pid) => {
          cleared[pid] = { house: 0, retro: false, combust: false };
        });
        state.learnSandbox.placements = cleared;
        UI.renderEncyclopediaPanel(state);
        window.requestAnimationFrame(() => window.scrollTo(0, yPos));
        return;
      }

      const labCopyPostBtn = ev.target.closest('[data-lab-copy-post]');
      if (labCopyPostBtn) {
        const txt = state._lastLabCaption || '';
        try {
          if (txt && navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(txt);
          }
        } catch (_) { /* ignore */ }
        const orig = labCopyPostBtn.textContent;
        labCopyPostBtn.textContent = '✓ Copied Post Text!';
        setTimeout(() => { labCopyPostBtn.textContent = orig; }, 1800);
        return;
      }

      const lookupPick = ev.target.closest('[data-lookup-pick]');
      if (lookupPick) {
        const [tabKey, idVal] = lookupPick.getAttribute('data-lookup-pick').split(':');
        state.selectedLookup[tabKey] = (tabKey === 'planets') ? idVal : Number(idVal);
        UI.renderEncyclopediaPanel(state);
        return;
      }

      // One-Tap Life Question Chips (Simple Mode)
      const lifeQBtn = ev.target.closest('[data-life-q]');
      if (lifeQBtn) {
        state.selectedLifeQuestion = lifeQBtn.getAttribute('data-life-q');
        UI.renderKundaliPanel(state);
        return;
      }

      // Recent Chart Chips & Clear
      const recentPick = ev.target.closest('[data-recent-pick]');
      if (recentPick) {
        const id = recentPick.getAttribute('data-recent-pick');
        const found = loadRecentCharts().find((r) => r.id === id);
        if (found && found.birthInput) {
          state.birthInput = { ...DEFAULT_BIRTH_INPUT, ...found.birthInput };
          state.hasSubmittedChart = true;
          state.activeChartVarga = state.birthInput.unknownTime ? 'Chandra' : 'D1';
          state.nameNumInput = undefined;
          state.dashaPath = [];
          state.inspectedDashaKey = null;
          state.lockedHouse = null;
          writeStateIntoForm();
          saveProfileToStorage();
          recomputeAll(true);
          setActiveTab('story', null);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        return;
      }
      if (ev.target.id === 'btn-clear-recent') {
        saveRecentChartsList([]);
        renderRecentChipsUI();
        return;
      }
      if (ev.target.id === 'btn-add-chart-chip') {
        setBirthEditorOpen(true);
        const nameInp = document.getElementById('inp-name');
        if (nameInp) { nameInp.value = ''; nameInp.focus(); }
        return;
      }
      if (ev.target.id === 'btn-recent-sample') {
        state.birthInput = { ...DEFAULT_BIRTH_INPUT };
        state.activeChartVarga = 'D1';
        writeStateIntoForm();
        saveProfileToStorage();
        recomputeAll(true);
        setBirthEditorOpen(false);
        setActiveTab('story', null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      // 4-Color Aspect Legend Filters & Selected/All Mode
      const aspectFilterBtn = ev.target.closest('[data-aspect-filter]');
      if (aspectFilterBtn) {
        const key = aspectFilterBtn.getAttribute('data-aspect-filter');
        state.aspectFilters[key] = state.aspectFilters[key] === false ? true : false;
        UI.renderKundaliPanel(state);
        return;
      }
      const aspectModeBtn = ev.target.closest('[data-aspect-mode]');
      if (aspectModeBtn) {
        state.aspectDisplayMode = aspectModeBtn.getAttribute('data-aspect-mode');
        UI.renderKundaliPanel(state);
        return;
      }

      // North / South Chart Style Toggle (Persisted in localStorage)
      const styleBtn = ev.target.closest('[data-chart-style]');
      if (styleBtn) {
        const nextStyle = styleBtn.getAttribute('data-chart-style') === 'south' ? 'south' : 'north';
        state.chartStyle = nextStyle;
        try { localStorage.setItem(CHART_STYLE_KEY, nextStyle); } catch (_) { /* ignore */ }
        UI.renderKundaliPanel(state);
        UI.renderStoryPanel(state);
        UI.renderDailyPanel(state);
        UI.renderVargaGocharPanel(state);
        return;
      }

      // Timeframe Outlook Tabs (Today | This Week | This Month | This Year)
      const tfBtn = ev.target.closest('[data-horoscope-tf]');
      if (tfBtn) {
        state.horoscopeTimeframe = tfBtn.getAttribute('data-horoscope-tf') || 'today';
        UI.renderDailyPanel(state);
        return;
      }
      const openTfBtn = ev.target.closest('[data-open-timeframe]');
      if (openTfBtn) {
        state.horoscopeTimeframe = openTfBtn.getAttribute('data-open-timeframe') || 'today';
        setActiveTab('daily');
        UI.renderDailyPanel(state);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      // Dasha System Switcher (Vimshottari 120 Yr | Yogini 36 Yr), My Story & Dasha Explorer Switchers
      const dSysBtn = ev.target.closest('[data-dasha-system]');
      if (dSysBtn) {
        const yPos = window.scrollY;
        state.dashaSystem = dSysBtn.getAttribute('data-dasha-system') === 'yogini' ? 'yogini' : 'vimshottari';
        state.storyDashaKey = null;
        UI.renderDashaPanel(state);
        if (state.activeTab === 'story') {
          UI.renderStoryPanel(state);
          window.requestAnimationFrame(() => window.scrollTo(0, yPos));
        }
        return;
      }
      const storyDashaNav = ev.target.closest('[data-story-dasha-nav]');
      if (storyDashaNav) {
        const yPos = window.scrollY;
        const dir = storyDashaNav.getAttribute('data-story-dasha-nav');
        const sel = document.querySelector('[data-story-dasha-select]');
        if (dir === 'current') {
          state.storyDashaKey = null;
        } else if (sel && sel.options.length) {
          const curIdx = sel.selectedIndex;
          const nextIdx = dir === 'prev' ? Math.max(0, curIdx - 1) : Math.min(sel.options.length - 1, curIdx + 1);
          state.storyDashaKey = sel.options[nextIdx].value;
        }
        UI.renderStoryPanel(state);
        window.requestAnimationFrame(() => window.scrollTo(0, yPos));
        return;
      }
      const storySubBtn = ev.target.closest('[data-story-subdasha]');
      if (storySubBtn) {
        const yPos = window.scrollY;
        state.storyDashaKey = storySubBtn.getAttribute('data-story-subdasha') || null;
        UI.renderStoryPanel(state);
        window.requestAnimationFrame(() => window.scrollTo(0, yPos));
        return;
      }
      const dashaNowBtn = ev.target.closest('[data-dasha-active-now]');
      if (dashaNowBtn) {
        if (dashaNowBtn.getAttribute('data-dasha-active-now') === 'yogini') {
          state.yoginiPath = [];
          state.inspectedYoginiKey = null;
        } else {
          state.dashaPath = [];
          state.inspectedDashaKey = null;
        }
        UI.renderDashaPanel(state);
        return;
      }
      if (ev.target.id === 'btn-jump-deity-story') {
        const target = document.getElementById('story-deity-affinity');
        if (target && target.scrollIntoView) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      const yDrillBtn = ev.target.closest('[data-yogini-drill]');
      if (yDrillBtn) {
        ev.stopPropagation();
        state.yoginiPath = [Number(yDrillBtn.getAttribute('data-yogini-drill'))];
        state.inspectedYoginiKey = null;
        UI.renderDashaPanel(state);
        return;
      }
      const yCrumbBtn = ev.target.closest('[data-yogini-crumb]');
      if (yCrumbBtn) {
        state.yoginiPath = [];
        state.inspectedYoginiKey = null;
        UI.renderDashaPanel(state);
        return;
      }
      const yInspBtn = ev.target.closest('[data-yogini-inspect]');
      if (yInspBtn) {
        const key = yInspBtn.getAttribute('data-yogini-inspect');
        if (key) {
          state.inspectedYoginiKey = key;
          UI.renderDashaPanel(state);
        }
        return;
      }

      // Jump to House (from Top 3 Takeaways or Empty House "Jump to House Lord ->") & House Back Breadcrumb
      const jumpHouseBtn = ev.target.closest('[data-jump-house]');
      if (jumpHouseBtn) {
        const targetH = Number(jumpHouseBtn.getAttribute('data-jump-house'));
        if (targetH >= 1 && targetH <= 12) {
          if (state.lockedHouse && state.lockedHouse !== targetH) {
            state.houseNavHistory = [...(state.houseNavHistory || []).slice(-5), state.lockedHouse];
          }
          state.lockedHouse = targetH;
          setActiveTab('kundali');
          UI.renderKundaliPanel(state);
          if (window.innerWidth < 1025) {
            const lockEl = document.getElementById('house-lock-inspector');
            if (lockEl) lockEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        }
        return;
      }
      if (ev.target.id === 'btn-house-back') {
        const hist = state.houseNavHistory || [];
        if (hist.length) {
          state.lockedHouse = hist.pop();
          state.houseNavHistory = hist;
          UI.renderKundaliPanel(state);
        }
        return;
      }

      // Pin / Unpin Insights & Delete Pin
      const pinBtn = ev.target.closest('[data-pin-insight]');
      if (pinBtn) {
        const id = pinBtn.getAttribute('data-pin-insight');
        const title = pinBtn.getAttribute('data-pin-title') || 'Saved Insight';
        const summary = pinBtn.getAttribute('data-pin-summary') || '';
        const list = loadPinnedInsights();
        const exists = list.some((p) => p.id === id);
        const next = exists ? list.filter((p) => p.id !== id) : [{ id, title, summary, note: '' }, ...list];
        savePinnedInsights(next);
        UI.renderPinnedDrawer(state);
        UI.renderKundaliPanel(state);
        UI.renderDashaPanel(state);
        return;
      }
      const delPinBtn = ev.target.closest('[data-delete-pin]');
      if (delPinBtn) {
        const id = delPinBtn.getAttribute('data-delete-pin');
        savePinnedInsights(loadPinnedInsights().filter((p) => p.id !== id));
        UI.renderPinnedDrawer(state);
        UI.renderKundaliPanel(state);
        UI.renderDashaPanel(state);
        return;
      }

      // Empty-State Sample Preview Buttons (Dream & Milan Splits)
      if (ev.target.id === 'btn-preview-sample-dream') {
        state.dreamForm.dreamText = 'Walking peacefully near a clear flowing river toward a quiet white temple at sunrise';
        state.dreamForm.selectedSymbols = ['Water / River / Ocean', 'Temple / Deity'];
        state.dreamForm.prahar = 'Brahma Muhurta (3 AM – Sunrise)';
        state.dreamForm.tone = 'Peaceful / Auspicious';
        const nowJD = getNowJD();
        const chain = state.kundali ? Engine.findActiveDashaChain(state.kundali.dashaRoot, nowJD) : [];
        state.dreamResult = Swapna.analyzeDream(state.dreamForm, state.kundali, chain);
        UI.renderDreamPanel(state);
        return;
      }
      if (ev.target.id === 'btn-preview-sample-milan') {
        state.milanSubmitted = true;
        state.milanResult = Engine.calculateKundaliMilan(state.milanPerson1, state.milanPerson2);
        UI.renderMilanPanel(state);
        return;
      }

      // 10. Manual News Refresh
      if (ev.target.id === 'btn-refresh-news') {
        refreshCosmicNews();
        return;
      }

      // 11. Simple Mode Topic Tabs
      const topicBtn = ev.target.closest('[data-topic-tab]');
      if (topicBtn) {
        state.simpleTopicTab = topicBtn.getAttribute('data-topic-tab');
        UI.renderKundaliPanel(state);
        return;
      }

      // My Story One-Tap Questions, Pulse Jump & Tab Switching
      // Editorial Reading Jump-Nav Active Pill + Bridge CTAs
      const sgmJump = ev.target.closest('[data-sgm-jump]');
      if (sgmJump) {
        const targetId = sgmJump.getAttribute('data-sgm-jump');
        state._sgmClickLockUntil = Date.now() + 750;
        applyStoryActiveJump(targetId);
        return;
      }

      if (ev.target.closest('[data-open-pandit-chart]')) {
        setMode('study');
        setActiveTab('kundali', null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      if (ev.target.closest('[data-open-kundali-lab]')) {
        state.encyclopediaTab = 'sandbox';
        setActiveTab('encyclopedia', 'sandbox');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      // Personalised Life Story Interactions (Why toggle, Timeline, Q&A, Local Reflections, Print, Privacy-Safe Share)
      const lsWhyBtn = ev.target.closest('[data-ls-why-toggle]');
      if (lsWhyBtn) {
        const yPos = window.scrollY;
        const key = lsWhyBtn.getAttribute('data-ls-why-toggle');
        state.storyExplainOpen = state.storyExplainOpen || {};
        state.storyExplainOpen[key] = !state.storyExplainOpen[key];
        UI.renderStoryPanel(state);
        window.requestAnimationFrame(() => window.scrollTo(0, yPos));
        return;
      }

      const lsTlBtn = ev.target.closest('[data-ls-tl-key]');
      if (lsTlBtn) {
        const yPos = window.scrollY;
        state.storyTimelineKey = lsTlBtn.getAttribute('data-ls-tl-key');
        UI.renderStoryPanel(state);
        window.requestAnimationFrame(() => window.scrollTo(0, yPos));
        return;
      }

      const lsQaBtn = ev.target.closest('[data-ls-qa-id]');
      if (lsQaBtn) {
        const yPos = window.scrollY;
        const qId = lsQaBtn.getAttribute('data-ls-qa-id');
        state.storyFaqId = state.storyFaqId === qId ? '' : qId;
        UI.renderStoryPanel(state);
        window.requestAnimationFrame(() => window.scrollTo(0, yPos));
        return;
      }

      const lsRefBtn = ev.target.closest('[data-ls-reflect-status]');
      if (lsRefBtn && global.JyotishLifeStory) {
        const yPos = window.scrollY;
        const rKey = lsRefBtn.getAttribute('data-ls-reflect-key');
        const rStatus = lsRefBtn.getAttribute('data-ls-reflect-status');
        const noteInput = document.querySelector(`[data-ls-reflect-note="${rKey}"]`);
        const noteVal = noteInput ? noteInput.value : '';
        global.JyotishLifeStory.saveReflection(rKey, rStatus, noteVal);
        UI.renderStoryPanel(state);
        window.requestAnimationFrame(() => window.scrollTo(0, yPos));
        return;
      }

      const lsSaveNoteBtn = ev.target.closest('[data-ls-reflect-save]');
      if (lsSaveNoteBtn && global.JyotishLifeStory) {
        const rKey = lsSaveNoteBtn.getAttribute('data-ls-reflect-save');
        const box = lsSaveNoteBtn.closest('[data-ls-reflect-box]');
        const activePill = box ? box.querySelector('[data-ls-reflect-status].active') : null;
        const curStatus = activePill ? activePill.getAttribute('data-ls-reflect-status') : 'unsure';
        const noteInput = box ? box.querySelector(`[data-ls-reflect-note="${rKey}"]`) : null;
        global.JyotishLifeStory.saveReflection(rKey, curStatus, noteInput ? noteInput.value : '');
        const orig = lsSaveNoteBtn.textContent;
        lsSaveNoteBtn.textContent = '✓ Saved';
        setTimeout(() => { lsSaveNoteBtn.textContent = orig; }, 1600);
        return;
      }

      const lsActionBtn = ev.target.closest('[data-ls-action]');
      if (lsActionBtn) {
        const act = lsActionBtn.getAttribute('data-ls-action');
        if (act === 'print-story') {
          UI.renderPrintPatrika(state);
          window.print();
        } else if (act === 'share-safe' && global.JyotishLifeStory) {
          const safeText = global.JyotishLifeStory.buildPrivacySafeShareSummary(state);
          try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
              navigator.clipboard.writeText(safeText);
            }
          } catch (_) { /* ignore */ }
          const orig = lsActionBtn.textContent;
          lsActionBtn.textContent = '✓ Privacy-Safe Summary Copied';
          setTimeout(() => { lsActionBtn.textContent = orig; }, 2200);
        }
        return;
      }

      const storyQBtn = ev.target.closest('[data-story-q]');
      if (storyQBtn) {
        const yPos = window.scrollY;
        state.storyQuestion = storyQBtn.getAttribute('data-story-q');
        UI.renderStoryPanel(state);
        window.requestAnimationFrame(() => window.scrollTo(0, yPos));
        return;
      }
      const storyQJump = ev.target.closest('[data-story-q-jump]');
      if (storyQJump) {
        state.storyQuestion = storyQJump.getAttribute('data-story-q-jump');
        UI.renderStoryPanel(state);
        const qSec = document.getElementById('story-questions-section');
        if (qSec && qSec.scrollIntoView) qSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      const storyJump = ev.target.closest('[data-story-jump]');
      if (storyJump) {
        const target = storyJump.getAttribute('data-story-jump');
        if (target === 'chart') {
          const sec = document.getElementById('story-chart-dasha-section');
          if (sec && sec.scrollIntoView) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        return;
      }
      const subnavBtn = ev.target.closest('[data-subnav-tab]');
      if (subnavBtn) {
        const sTab = subnavBtn.getAttribute('data-subnav-tab');
        const sFocus = subnavBtn.getAttribute('data-subnav-focus') || null;
        const sVarga = subnavBtn.getAttribute('data-subnav-varga');
        if (sVarga) {
          state.activeChartVarga = sVarga;
          setActiveTab('kundali', null);
          UI.renderKundaliPanel(state);
          return;
        }
        if (sTab) setActiveTab(sTab, sFocus);
        return;
      }

      const switchTabBtn = ev.target.closest('[data-switch-tab]');
      if (switchTabBtn) {
        if (switchTabBtn.closest('#ref-drawer')) UI.closeReferenceDrawer();
        const targetTab = switchTabBtn.getAttribute('data-switch-tab');
        const targetFocus = switchTabBtn.getAttribute('data-switch-focus') || null;
        if (targetTab) {
          setActiveTab(targetTab, targetFocus);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        return;
      }

      const profileModeBtn = ev.target.closest('[data-profile-mode]');
      if (profileModeBtn) {
        setMode(profileModeBtn.getAttribute('data-profile-mode'));
        return;
      }
      const profileThemeBtn = ev.target.closest('[data-profile-theme]');
      if (profileThemeBtn) {
        setTheme(profileThemeBtn.getAttribute('data-profile-theme'));
        return;
      }
      const profileChartBtn = ev.target.closest('[data-profile-chartstyle]');
      if (profileChartBtn) {
        state.chartStyle = profileChartBtn.getAttribute('data-profile-chartstyle') === 'south' ? 'south' : 'north';
        try { localStorage.setItem(CHART_STYLE_KEY, state.chartStyle); } catch (_) { /* ignore */ }
        renderAllPanels();
        return;
      }
      if (ev.target.closest('#btn-profile-print')) {
        if (state.kundali) UI.renderPrintPatrika(state);
        window.print();
        return;
      }
      if (ev.target.closest('#btn-profile-open-notes')) {
        UI.openPinnedDrawer(state);
        return;
      }
      if (ev.target.closest('#btn-profile-clear-data')) {
        try {
          localStorage.removeItem(PROFILE_STORAGE_KEY);
          localStorage.removeItem(SAVED_PROFILES_KEY);
          localStorage.removeItem(RECENT_CHARTS_KEY);
          localStorage.removeItem(PINNED_STORAGE_KEY);
        } catch (_) { /* ignore */ }
        state.birthInput = { ...DEFAULT_BIRTH_INPUT };
        state.hasSubmittedChart = false;
        renderSavedProfilesUI();
        renderRecentChipsUI();
        UI.renderPinnedDrawer(state);
        writeStateIntoForm();
        recomputeAll(true);
        setFdStage('landing');
        setEntryMode('frontdoor');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      // 12. Shareable Triad Card Actions & URL Share Trigger
      const copyWaBtn = ev.target.id === 'btn-copy-whatsapp' ? ev.target : ev.target.closest('[data-action="copy-whatsapp"]');
      if (copyWaBtn) {
        const nowJD = getNowJD();
        const chain = Engine.findActiveDashaChain(state.kundali.dashaRoot, nowJD);
        const v = Engine.buildSimpleProfileContent(state.kundali, chain[0], chain[1] || chain[0]).vibe;
        const waText = `✨ *${v.name} — My Vedic Triad*\n• *Outer Vibe:* ${v.rising}\n• *Inner Mind:* ${v.moon}\n• *Janma Nakshatra:* ${v.star} (Syllable: ${v.namakshar})\n• *Current Chapter:* ${v.chapter}\n• *Key Theme:* ${v.tagline}\n\nExplore your Kundali:\n${buildShareUrl()}`;
        try { if (navigator.clipboard) await navigator.clipboard.writeText(waText); } catch (_) {}
        const origText = copyWaBtn.textContent;
        copyWaBtn.textContent = '✓ Summary Copied!';
        setTimeout(() => { copyWaBtn.textContent = origText; }, 2000);
        return;
      }

      if (ev.target.id === 'btn-copy-vibe') {
        const nowJD = getNowJD();
        const chain = Engine.findActiveDashaChain(state.kundali.dashaRoot, nowJD);
        const v = Engine.buildSimpleProfileContent(state.kundali, chain[0], chain[1] || chain[0]).vibe;
        const text = `${v.name} — ${v.tagline}\nLagna: ${v.rising} | Rashi: ${v.moon} | Nakshatra: ${v.star} (${v.namakshar})\nChapter: ${v.chapter}\n${buildShareUrl()}`;
        try { if (navigator.clipboard) await navigator.clipboard.writeText(text); } catch (_) {}
        ev.target.textContent = '✓ Vibe Copied!';
        setTimeout(() => { ev.target.textContent = '📋 Copy Vibe Text'; }, 2000);
        return;
      }

      if (ev.target.id === 'btn-download-vibe' || ev.target.closest('[data-action="download-vibe"]')) {
        UI.downloadVibeCardPNG(state.kundali);
        return;
      }

      const shareTrigger = ev.target.closest('[data-action="share-url-trigger"]');
      if (shareTrigger) {
        copyShareUrl(shareTrigger);
        return;
      }

      // 13. Dream Analysis Symbol Chips, Tone Pills & Clear
      const dreamChip = ev.target.closest('[data-dream-chip]');
      if (dreamChip) {
        const chip = dreamChip.getAttribute('data-dream-chip');
        const list = state.dreamForm.selectedSymbols;
        const idx = list.indexOf(chip);
        if (idx >= 0) list.splice(idx, 1);
        else list.push(chip);
        dreamChip.classList.toggle('active', idx < 0);
        dreamChip.setAttribute('aria-pressed', idx < 0 ? 'true' : 'false');
        return;
      }

      const dreamTone = ev.target.closest('[data-dream-tone]');
      if (dreamTone) {
        state.dreamForm.tone = dreamTone.getAttribute('data-dream-tone');
        document.querySelectorAll('[data-dream-tone]').forEach((btn) => {
          const on = btn.getAttribute('data-dream-tone') === state.dreamForm.tone;
          btn.classList.toggle('active', on);
          btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        return;
      }

      if (ev.target.id === 'btn-clear-dream') {
        state.dreamForm.dreamText = '';
        state.dreamForm.selectedSymbols = [];
        state.dreamResult = null;
        UI.renderDreamPanel(state);
        return;
      }

      const dreamExploreBtn = ev.target.closest('[data-dream-explore]');
      if (dreamExploreBtn) {
        const entryId = dreamExploreBtn.getAttribute('data-dream-explore');
        const entry = Swapna.SYMBOL_DICT.find((s) => s.id === entryId);
        if (entry) {
          state.dreamForm.selectedSymbols = entry.chip ? [entry.chip] : [];
          state.dreamForm.dreamText = entry.stems && entry.stems[0] ? `Saw ${entry.stems[0]} in my dream` : entry.title;
          const nowJD = getNowJD();
          const chain = state.kundali ? Engine.findActiveDashaChain(state.kundali.dashaRoot, nowJD) : [];
          state.dreamResult = Swapna.analyzeDream(state.dreamForm, state.kundali, chain);
          UI.renderDreamPanel(state);
          const resEl = document.getElementById('dream-results');
          if (resEl && resEl.scrollIntoView) resEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
        return;
      }

      // 14. Numerology Sub-Tabs, Calendar Mode, Inline Browser Form, 1-9 Guide, Lo Shu Tile & Name Goal Tabs
      const numSubBtn = ev.target.closest('[data-num-subtab]');
      if (numSubBtn) {
        state.numerologySubTab = numSubBtn.getAttribute('data-num-subtab') || 'birth';
        UI.renderNumerologyLoShuPanel(state);
        return;
      }

      if (ev.target.id === 'btn-nb-toggle') {
        state.numBrowserOpen = !(state.numBrowserOpen !== false);
        const body = document.getElementById('num-browser-body');
        if (body) body.style.display = state.numBrowserOpen ? '' : 'none';
        ev.target.textContent = state.numBrowserOpen ? '▴ Minimize Form' : '▾ Edit Date / Browse Options';
        return;
      }

      if (ev.target.id === 'btn-nb-focus-date') {
        state.numBrowserOpen = true;
        const body = document.getElementById('num-browser-body');
        if (body) body.style.display = '';
        const toggleBtn = document.getElementById('btn-nb-toggle');
        if (toggleBtn) toggleBtn.textContent = '▴ Minimize Form';
        const yrSel = document.getElementById('nb-year');
        if (yrSel) {
          if (yrSel.scrollIntoView) yrSel.scrollIntoView({ behavior: 'smooth', block: 'center' });
          yrSel.focus();
        }
        return;
      }

      if (ev.target.id === 'btn-nb-apply-kundali') {
        const eff = state.browsedNumerology;
        if (eff && eff.adDate) {
          state.birthInput.year = eff.adDate.year;
          state.birthInput.month = eff.adDate.month;
          state.birthInput.day = eff.adDate.day;
        }
        if (state.numBrowser && state.numBrowser.name && state.numBrowser.name.trim()) {
          state.birthInput.name = state.numBrowser.name.trim();
        }
        state.hasSubmittedChart = true;
        writeStateIntoForm();
        saveProfileToStorage();
        addChartToRecent(state.birthInput);
        recomputeAll(true);
        if (typeof ApiNews.submitToGoogleWebhook === 'function') {
          ApiNews.submitToGoogleWebhook({
            action: 'compute_kundali',
            mode: state.mode,
            birthInput: state.birthInput,
            summary: buildKundaliSummaryPayload()
          });
        }
        return;
      }

      if (ev.target.id === 'btn-nb-reset') {
        resetNumBrowserToChart();
        recomputeBrowsedNumerology();
        UI.renderNumerologyLoShuPanel(state);
        return;
      }

      const nbPresetBtn = ev.target.closest('[data-nb-preset]');
      if (nbPresetBtn) {
        const preset = nbPresetBtn.getAttribute('data-nb-preset');
        const b = state.birthInput;
        if (preset === 'reset') {
          resetNumBrowserToChart();
        } else if (preset === 'leader') {
          state.numBrowser.mulankOverride = '1';
          state.numBrowser.bhagyankOverride = '5';
          state.numBrowser.extraDigits = '159';
          state.browsedBirthNumDigit = 1;
        } else if (preset === 'prosperity') {
          state.numBrowser.mulankOverride = '6';
          state.numBrowser.bhagyankOverride = '3';
          state.numBrowser.extraDigits = '456';
          state.browsedBirthNumDigit = 6;
        } else if (preset === 'master') {
          const cal = state.numerologyCal === 'bs' ? 'bs' : 'ad';
          const sampleAd = { year: 1994, month: 11, day: 11 };
          const conv = cal === 'bs' ? Eph.adToBs(sampleAd.year, sampleAd.month, sampleAd.day) : sampleAd;
          state.numBrowser.year = conv.year;
          state.numBrowser.month = conv.month;
          state.numBrowser.day = conv.day;
          state.numBrowser.mulankOverride = 'auto';
          state.numBrowser.bhagyankOverride = 'auto';
          state.numBrowser.extraDigits = '';
          state.browsedBirthNumDigit = 2;
        } else if (preset === 'fillMissing') {
          resetNumBrowserToChart();
          const missing = (state.numerology && state.numerology.loShu && state.numerology.loShu.missingDigitsList) || [];
          state.numBrowser.name = b.name;
          state.numBrowser.extraDigits = missing.join('');
        }
        recomputeBrowsedNumerology();
        UI.renderNumerologyLoShuPanel(state);
        return;
      }

      const browseBirthBtn = ev.target.closest('[data-browse-birth-num]');
      if (browseBirthBtn) {
        state.browsedBirthNumDigit = Number(browseBirthBtn.getAttribute('data-browse-birth-num')) || 1;
        UI.updateNumerologyDynamicViews(state);
        return;
      }

      const numCalBtn = ev.target.closest('[data-num-cal]');
      if (numCalBtn) {
        const nextNumCal = numCalBtn.getAttribute('data-num-cal') === 'bs' ? 'bs' : 'ad';
        if (nextNumCal !== state.numerologyCal) {
          const cur = state.numBrowser;
          if (cur && cur.year) {
            if (nextNumCal === 'bs') {
              const bs = Eph.adToBs(Number(cur.year) || 1995, Number(cur.month) || 5, Number(cur.day) || 15);
              cur.year = bs.year; cur.month = bs.month; cur.day = bs.day;
            } else {
              const ad = Eph.bsToAd(Number(cur.year) || 2052, Number(cur.month) || 2, Number(cur.day) || 1);
              cur.year = ad.year; cur.month = ad.month; cur.day = ad.day;
            }
          }
          state.numerologyCal = nextNumCal;
          state.selectedLoShuDigit = null;
          computeNumerologyAndLalKitab();
          UI.renderNumerologyLoShuPanel(state);
        }
        return;
      }

      const loShuBtn = ev.target.closest('[data-loshu-digit]');
      if (loShuBtn) {
        state.selectedLoShuDigit = Number(loShuBtn.getAttribute('data-loshu-digit')) || 5;
        UI.updateNumerologyDynamicViews(state);
        return;
      }

      const numGoalBtn = ev.target.closest('[data-num-goal]');
      if (numGoalBtn) {
        state.nameNumGoal = numGoalBtn.getAttribute('data-num-goal') || 'all';
        recomputeBrowsedNumerology();
        UI.updateNameNumerologyResults(state);
        return;
      }

      const applyVariantBtn = ev.target.closest('[data-apply-name-variant]');
      if (applyVariantBtn) {
        const chosen = applyVariantBtn.getAttribute('data-apply-name-variant') || '';
        state.nameNumVariant = chosen;
        const varInput = document.getElementById('inp-num-variant');
        if (varInput) varInput.value = chosen;
        recomputeBrowsedNumerology();
        UI.updateNameNumerologyResults(state);
        return;
      }

      // 15. Kundali Milan Sync Partner A
      if (ev.target.id === 'btn-milan-sync-p1') {
        state.milanPerson1 = { ...state.birthInput };
        UI.renderMilanPanel(state);
        return;
      }

      // 15. FreeAstrologyAPI Cross-Check
      if (ev.target.id === 'btn-run-crosscheck') {
        state.apiSettings.customEndpoint = document.getElementById('api-endpoint').value.trim();
        state.apiSettings.apiKey = document.getElementById('api-key').value.trim();
        state.apiCrossCheckResult = { ok: false, error: 'Querying external API…' };
        UI.renderNewsAndApiPanel(state);
        state.apiCrossCheckResult = await ApiNews.crossCheckWithFreeAstroApi(state.birthInput, state.apiSettings);
        UI.renderNewsAndApiPanel(state);
      }
    });

    // Live Name Numerology Tester + Dream Form Field Sync + Lo Shu Drivers Toggle + Milan City Auto-Fill
    document.addEventListener('input', (ev) => {
      if (ev.target && ev.target.hasAttribute('data-pin-note')) {
        const id = ev.target.getAttribute('data-pin-note');
        const list = loadPinnedInsights().map((p) => p.id === id ? { ...p, note: ev.target.value } : p);
        savePinnedInsights(list);
        return;
      }
      if (ev.target && (ev.target.id === 'inp-num-name' || ev.target.id === 'inp-num-variant')) {
        if (ev.target.id === 'inp-num-name') {
          state.nameNumInput = ev.target.value;
          state.numBrowser.name = ev.target.value;
          const nbName = document.getElementById('nb-name');
          if (nbName && nbName !== document.activeElement) nbName.value = ev.target.value;
        } else {
          state.nameNumVariant = ev.target.value;
        }
        recomputeBrowsedNumerology();
        UI.updateNameNumerologyResults(state);
        return;
      }
      if (ev.target && (ev.target.id === 'nb-name' || ev.target.id === 'nb-extra-digits')) {
        if (ev.target.id === 'nb-name') {
          state.numBrowser.name = ev.target.value;
          state.nameNumInput = ev.target.value;
        } else {
          state.numBrowser.extraDigits = ev.target.value;
        }
        recomputeBrowsedNumerology();
        UI.updateNumerologyDynamicViews(state);
        return;
      }
      if (ev.target && ev.target.id === 'inp-dream-name') {
        state.dreamForm.name = ev.target.value;
        state.dreamForm.nameEdited = true;
      } else if (ev.target && ev.target.id === 'inp-dream-text') {
        state.dreamForm.dreamText = ev.target.value;
        const errEl = document.getElementById('dream-form-error');
        if (errEl) errEl.style.display = 'none';
      }
    });

    document.addEventListener('change', (ev) => {
      if (ev.target && ev.target.hasAttribute('data-story-dasha-select')) {
        const yPos = window.scrollY;
        state.storyDashaKey = ev.target.value || null;
        UI.renderStoryPanel(state);
        window.requestAnimationFrame(() => window.scrollTo(0, yPos));
        return;
      }
      if (ev.target && ev.target.hasAttribute('data-dasha-select')) {
        const sys = ev.target.getAttribute('data-dasha-select');
        if (sys === 'yogini') {
          state.inspectedYoginiKey = ev.target.value || null;
        } else {
          state.inspectedDashaKey = ev.target.value || null;
        }
        UI.renderDashaPanel(state);
        return;
      }
      if (ev.target && ev.target.hasAttribute('data-lab-lagna')) {
        const yPos = window.scrollY;
        state.learnSandbox.lagnaSign = Number(ev.target.value) || 0;
        UI.renderEncyclopediaPanel(state);
        window.requestAnimationFrame(() => window.scrollTo(0, yPos));
        return;
      }
      if (ev.target && ev.target.hasAttribute('data-lab-planet-house')) {
        const yPos = window.scrollY;
        const pid = ev.target.getAttribute('data-lab-planet-house');
        const hVal = Number(ev.target.value) || 0;
        state.learnSandbox.placements[pid] = state.learnSandbox.placements[pid] || { house: 0, retro: false, combust: false };
        state.learnSandbox.placements[pid].house = hVal;
        if (hVal >= 1 && hVal <= 12) state.learnSandbox.lockedHouse = hVal;
        UI.renderEncyclopediaPanel(state);
        window.requestAnimationFrame(() => window.scrollTo(0, yPos));
        return;
      }
      if (ev.target && ev.target.hasAttribute('data-lab-planet-retro')) {
        const yPos = window.scrollY;
        const pid = ev.target.getAttribute('data-lab-planet-retro');
        state.learnSandbox.placements[pid] = state.learnSandbox.placements[pid] || { house: 0, retro: false, combust: false };
        state.learnSandbox.placements[pid].retro = Boolean(ev.target.checked);
        UI.renderEncyclopediaPanel(state);
        window.requestAnimationFrame(() => window.scrollTo(0, yPos));
        return;
      }
      if (ev.target && ev.target.hasAttribute('data-lab-planet-combust')) {
        const yPos = window.scrollY;
        const pid = ev.target.getAttribute('data-lab-planet-combust');
        state.learnSandbox.placements[pid] = state.learnSandbox.placements[pid] || { house: 0, retro: false, combust: false };
        state.learnSandbox.placements[pid].combust = Boolean(ev.target.checked);
        UI.renderEncyclopediaPanel(state);
        window.requestAnimationFrame(() => window.scrollTo(0, yPos));
        return;
      }
      if (ev.target && ev.target.id === 'profile-ayanamsa') {
        state.birthInput.ayanamsaMode = ev.target.value || 'lahiri';
        const inpAya = document.getElementById('inp-ayanamsa');
        if (inpAya) inpAya.value = state.birthInput.ayanamsaMode;
        saveProfileToStorage();
        recomputeAll(false);
        return;
      }
      if (ev.target && ev.target.id === 'profile-node') {
        state.birthInput.trueNode = ev.target.value === 'true';
        const inpNode = document.getElementById('inp-node');
        if (inpNode) inpNode.value = state.birthInput.trueNode ? 'true' : 'mean';
        saveProfileToStorage();
        recomputeAll(false);
        return;
      }
      if (ev.target && ev.target.id === 'inp-dream-prahar') {
        state.dreamForm.prahar = ev.target.value;
        return;
      }
      if (ev.target && ev.target.id === 'chk-loshu-drivers') {
        state.loShuIncludeDrivers = ev.target.checked;
        computeNumerologyAndLalKitab();
        UI.updateNumerologyDynamicViews(state);
        return;
      }
      if (ev.target && ['nb-year', 'nb-month', 'nb-day', 'nb-mulank', 'nb-bhagyank'].includes(ev.target.id)) {
        const nb = state.numBrowser;
        const calMode = state.numerologyCal === 'bs' ? 'bs' : 'ad';
        if (ev.target.id === 'nb-year' || ev.target.id === 'nb-month') {
          nb.year = Number(document.getElementById('nb-year').value) || nb.year;
          nb.month = Number(document.getElementById('nb-month').value) || nb.month;
          const dSel = document.getElementById('nb-day');
          const curD = Number(dSel.value) || nb.day;
          const maxD = calMode === 'bs' ? Eph.getBsMonthDays(nb.year, nb.month) : new Date(nb.year, nb.month, 0).getDate();
          let opts = '';
          for (let d = 1; d <= maxD; d++) opts += `<option value="${d}">${d}</option>`;
          dSel.innerHTML = opts;
          nb.day = Math.min(curD, maxD);
          dSel.value = String(nb.day);
        } else if (ev.target.id === 'nb-day') {
          nb.day = Number(ev.target.value) || nb.day;
        } else if (ev.target.id === 'nb-mulank') {
          nb.mulankOverride = ev.target.value;
          state.browsedBirthNumDigit = ev.target.value !== 'auto' ? Number(ev.target.value) : null;
        } else if (ev.target.id === 'nb-bhagyank') {
          nb.bhagyankOverride = ev.target.value;
          state.browsedBirthNumDigit = ev.target.value !== 'auto' ? Number(ev.target.value) : null;
        }
        recomputeBrowsedNumerology();
        UI.updateNumerologyDynamicViews(state);
        return;
      }
      if (ev.target && (ev.target.id === 'milan-p1-year' || ev.target.id === 'milan-p1-month')) {
        refreshMilanDays('p1');
        return;
      }
      if (ev.target && (ev.target.id === 'milan-p2-year' || ev.target.id === 'milan-p2-month')) {
        refreshMilanDays('p2');
        return;
      }
      if (ev.target && (ev.target.id === 'milan-p1-city' || ev.target.id === 'milan-p2-city')) {
        const prefix = ev.target.id === 'milan-p1-city' ? 'milan-p1' : 'milan-p2';
        const city = Eph.CITY_PRESETS.find((c) => c.id === ev.target.value);
        if (city) {
          document.getElementById(`${prefix}-lat`).value = city.lat;
          document.getElementById(`${prefix}-lon`).value = city.lon;
          document.getElementById(`${prefix}-tz`).value = city.tzLabel;
        }
      }
    });

    // Save API Settings Form, Kundali Milan Form & Dream Analysis Form
    document.addEventListener('submit', (ev) => {
      if (ev.target && ev.target.id === 'dream-form') {
        ev.preventDefault();
        state.dreamForm.name = (document.getElementById('inp-dream-name').value || '').trim();
        state.dreamForm.dreamText = (document.getElementById('inp-dream-text').value || '').trim();
        state.dreamForm.prahar = document.getElementById('inp-dream-prahar').value;

        if (!state.dreamForm.dreamText && state.dreamForm.selectedSymbols.length === 0) {
          const errEl = document.getElementById('dream-form-error');
          if (errEl) {
            errEl.textContent = 'Please describe your dream or tap at least one symbol chip above.';
            errEl.style.display = 'block';
          }
          return;
        }

        const nowJD = getNowJD();
        const chain = state.kundali ? Engine.findActiveDashaChain(state.kundali.dashaRoot, nowJD) : [];
        state.dreamResult = Swapna.analyzeDream(state.dreamForm, state.kundali, chain);
        UI.renderDreamPanel(state);

        const enteredName = state.dreamForm.name || (state.birthInput && state.birthInput.name) || 'Guest';
        ApiNews.submitToGoogleWebhook({
          action: 'dream_analysis',
          mode: 'dream',
          submittedAt: new Date().toISOString(),
          birthInput: state.birthInput ? { ...state.birthInput, name: enteredName } : { name: enteredName },
          summary: state.kundali ? buildKundaliSummaryPayload() : {},
          dreamInput: {
            name: enteredName,
            dreamText: state.dreamForm.dreamText,
            selectedSymbols: [...state.dreamForm.selectedSymbols],
            matchedKeywords: state.dreamResult.matchedKeywords,
            prahar: state.dreamForm.prahar,
            tone: state.dreamForm.tone
          },
          dreamAnalysis: {
            rulingGrahas: state.dreamResult.rulingGrahas,
            praharTiming: state.dreamResult.praharTiming,
            verdictSummary: state.dreamResult.verdictSummary
          }
        });
        return;
      }
      if (ev.target && ev.target.id === 'milan-form') {
        ev.preventDefault();
        state.milanSubmitted = true;
        state.milanPerson1 = readMilanPersonFromDom('p1');
        state.milanPerson2 = readMilanPersonFromDom('p2');
        state.milanResult = Engine.calculateKundaliMilan(state.milanPerson1, state.milanPerson2);
        UI.renderMilanPanel(state);

        ApiNews.submitToGoogleWebhook({
          action: 'kundali_milan',
          person1: state.milanPerson1,
          person2: state.milanPerson2,
          milanSummary: {
            totalPoints: state.milanResult.totalPoints,
            maxPoints: 36,
            verdict: state.milanResult.verdict,
            manglikBalance: state.milanResult.manglikBalance,
            kootas: state.milanResult.kootas.map((k) => ({ name: k.name, score: k.score, max: k.max }))
          }
        });
        return;
      }
      if (ev.target && ev.target.id === 'api-settings-form') {
        ev.preventDefault();
        state.apiSettings = {
          provider: 'freeastrologyapi',
          customEndpoint: document.getElementById('api-endpoint').value.trim(),
          apiKey: document.getElementById('api-key').value.trim(),
          enableLiveRss: document.getElementById('api-rss-toggle').checked
        };
        ApiNews.saveApiSettings(state.apiSettings);
        refreshCosmicNews();
      }
    });

    const clearStoryClickLock = () => { state._sgmClickLockUntil = 0; };
    window.addEventListener('wheel', clearStoryClickLock, { passive: true });
    window.addEventListener('touchstart', clearStoryClickLock, { passive: true });
    window.addEventListener('scroll', scheduleStoryScrollSync, { passive: true });
    window.addEventListener('resize', scheduleStoryScrollSync, { passive: true });
  }

  function init() {
    try {
      const savedStyle = localStorage.getItem(CHART_STYLE_KEY);
      if (savedStyle === 'north' || savedStyle === 'south') state.chartStyle = savedStyle;
    } catch (_) { /* ignore */ }
    populateCities();
    const fromUrl = applyUrlParamsIfPresent();
    let isFirstTimeVisitor = false;
    if (fromUrl) {
      state.hasSubmittedChart = true;
    } else {
      const saved = loadProfileFromStorage();
      if (saved) {
        state.birthInput = { ...DEFAULT_BIRTH_INPUT, ...saved.birthInput };
        state.hasSubmittedChart = Boolean(saved.hasSubmittedChart);
        if (saved.mode === 'simple' || saved.mode === 'study') setMode(saved.mode);
        if (saved.theme === 'night' || saved.theme === 'parchment') setTheme(saved.theme);
      } else {
        isFirstTimeVisitor = true;
      }
    }
    if (global.JyotishIcons && typeof global.JyotishIcons.hydrateIcons === 'function') {
      global.JyotishIcons.hydrateIcons(document);
    }
    setTheme(state.theme || 'parchment');
    if (isFirstTimeVisitor) {
      setFdStage('landing');
      setEntryMode('frontdoor');
      state.activeTab = 'story';
    } else {
      setEntryMode('workspace');
    }
    state.dreamForm.name = state.birthInput.name || '';
    resetNumBrowserToChart();
    state.milanPerson1 = toCalcBirthInput({ ...state.birthInput });
    state.milanResult = Engine.calculateKundaliMilan(state.milanPerson1, state.milanPerson2);
    if (state.birthInput.unknownTime) state.activeChartVarga = 'Chandra';
    writeStateIntoForm();
    populateFrontDoorPickers();
    renderSavedProfilesUI();
    renderRecentChipsUI();
    UI.renderPinnedDrawer(state);
    syncLandingVsProfileVisibility();
    bindEvents();
    recomputeAll(true);
    refreshFrontDoorLivePreview(true);
    if (!isFirstTimeVisitor) {
      const initialTab = state.activeTab || 'story';
      setActiveTab(initialTab);
    }
    refreshCosmicNews();
    startNewsAutoRefreshTimer();
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
