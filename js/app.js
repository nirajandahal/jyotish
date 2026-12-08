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

  const DEFAULT_BIRTH_INPUT = {
    name: 'Nirajan Dahal',
    year: 1990,
    month: 12,
    day: 15,
    hour: 14,
    minute: 7,
    second: 0,
    lat: 27.7172,
    lon: 85.3240,
    tz: 5.75,
    ayanamsaMode: 'lahiri',
    trueNode: false,
    cityId: 'kathmandu'
  };

  function saveProfileToStorage() {
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify({
        birthInput: state.birthInput,
        mode: state.mode,
        theme: state.theme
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
    theme: 'night',
    activeTab: 'daily',
    selectedDailyRashi: 0,
    activeChartVarga: 'D1',
    lockedHouse: null,
    showGochar: false,
    dashaPath: [],
    inspectedDashaKey: null,
    encyclopediaTab: 'nakshatras',
    birthInput: { ...DEFAULT_BIRTH_INPUT },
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
    const sel = document.getElementById('inp-city');
    sel.innerHTML = Eph.CITY_PRESETS.map((c) =>
      `<option value="${c.id}">${c.name} (${c.tzLabel})</option>`
    ).join('') + '<option value="custom">Custom Coordinates</option>';
    sel.value = 'kathmandu';
  }

  function readFormIntoState() {
    const dateVal = document.getElementById('inp-date').value || '1990-12-15';
    const timeVal = document.getElementById('inp-time').value || '14:07:00';
    const [y, m, d] = dateVal.split('-').map(Number);
    const tParts = timeVal.split(':').map(Number);
    const latNum = parseFloat(document.getElementById('inp-lat').value);
    const lonNum = parseFloat(document.getElementById('inp-lon').value);
    state.birthInput = {
      name: document.getElementById('inp-name').value.trim() || 'Native',
      year: y || 1990,
      month: m || 12,
      day: d || 15,
      hour: Number.isFinite(tParts[0]) ? tParts[0] : 0,
      minute: Number.isFinite(tParts[1]) ? tParts[1] : 0,
      second: Number.isFinite(tParts[2]) ? tParts[2] : 0,
      lat: Number.isFinite(latNum) ? latNum : 27.7172,
      lon: Number.isFinite(lonNum) ? lonNum : 85.3240,
      tz: parseTzOffset(document.getElementById('inp-tz').value),
      ayanamsaMode: document.getElementById('inp-ayanamsa').value || 'lahiri',
      trueNode: document.getElementById('inp-node').value === 'true',
      cityId: document.getElementById('inp-city').value || 'custom'
    };
  }

  function writeStateIntoForm() {
    const b = state.birthInput;
    const pad = (n) => String(n).padStart(2, '0');
    document.getElementById('inp-name').value = b.name;
    document.getElementById('inp-date').value = `${b.year}-${pad(b.month)}-${pad(b.day)}`;
    document.getElementById('inp-time').value = `${pad(b.hour)}:${pad(b.minute)}:${pad(b.second || 0)}`;
    document.getElementById('inp-lat').value = b.lat;
    document.getElementById('inp-lon').value = b.lon;
    document.getElementById('inp-tz').value = formatTzOffset(b.tz);
    document.getElementById('inp-ayanamsa').value = b.ayanamsaMode;
    document.getElementById('inp-node').value = b.trueNode ? 'true' : 'mean';
    const citySel = document.getElementById('inp-city');
    if (b.cityId && Array.from(citySel.options).some((o) => o.value === b.cityId)) {
      citySel.value = b.cityId;
    } else {
      citySel.value = 'custom';
    }
  }

  function recomputeAll(syncDailyToMoon) {
    state.kundali = Engine.analyzeKundali(state.birthInput);
    const nowJD = getNowJD();
    state.panchang = Eph.calculatePanchang(
      nowJD,
      state.birthInput.lat,
      state.birthInput.lon,
      state.birthInput.tz,
      state.birthInput.ayanamsaMode
    );
    state.gocharData = Engine.evaluateGocharStatus(state.kundali, state.panchang.positions);

    if (syncDailyToMoon) {
      state.selectedDailyRashi = state.kundali.planets.Moon.rashiIndex;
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
    document.getElementById('active-profile-meta').textContent =
      `${b.day} ${months[b.month - 1]} ${b.year} · ${pad(b.hour)}:${pad(b.minute)} · ${cityLabel} · ${state.kundali.lagna.rashi.id} Lagna (Rising) · ${state.kundali.planets.Moon.rashi.id} Rashi (${state.kundali.planets.Moon.nakshatra.id})`;

    renderAllPanels();
  }

  function renderAllPanels() {
    UI.renderDailyPanel(state);
    UI.renderKundaliPanel(state);
    UI.renderDashaPanel(state);
    UI.renderVargaGocharPanel(state);
    UI.renderYogasSavJaiminiPanel(state);
    UI.renderEncyclopediaPanel(state);
    UI.renderNewsAndApiPanel(state);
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
    if (newMode === 'simple' && ['varga', 'yogas', 'encyclopedia'].includes(state.activeTab)) {
      setActiveTab('kundali');
    }
    saveProfileToStorage();
  }

  function setBirthEditorOpen(isOpen) {
    const panel = document.getElementById('birth-editor-panel');
    const btn = document.getElementById('btn-toggle-birth-editor');
    if (!panel || !btn) return;
    panel.hidden = !isOpen;
    btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    btn.textContent = isOpen ? '▲ Hide Birth Form' : '✏️ Edit Birth Details';
  }

  function setTheme(newTheme) {
    state.theme = newTheme;
    document.documentElement.setAttribute('data-theme', newTheme);
    document.body.setAttribute('data-theme', newTheme);
    const icon = document.getElementById('theme-toggle-icon');
    const label = document.getElementById('theme-toggle-label');
    if (newTheme === 'parchment') {
      icon.textContent = '🌙';
      label.textContent = 'Temple Night';
    } else {
      icon.textContent = '☀️';
      label.textContent = 'Bhojpatra Light';
    }
    saveProfileToStorage();
  }

  function setActiveTab(tabId) {
    state.activeTab = tabId;
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-tab') === tabId);
    });
    document.querySelectorAll('.section-panel').forEach((sec) => {
      sec.classList.toggle('active', sec.id === `panel-${tabId}`);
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

  function bindEvents() {
    // Mode Switcher
    document.getElementById('btn-mode-simple').addEventListener('click', () => setMode('simple'));
    document.getElementById('btn-mode-study').addEventListener('click', () => setMode('study'));

    // Theme Switcher
    document.getElementById('btn-theme-toggle').addEventListener('click', () => {
      setTheme(state.theme === 'night' ? 'parchment' : 'night');
    });

    // Primary Nav Tabs
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.addEventListener('click', () => setActiveTab(btn.getAttribute('data-tab')));
    });

    // Collapsible Birth Details Toggle
    document.getElementById('btn-toggle-birth-editor').addEventListener('click', () => {
      const panel = document.getElementById('birth-editor-panel');
      setBirthEditorOpen(panel.hidden);
    });

    // City Preset Selector
    document.getElementById('inp-city').addEventListener('change', (e) => {
      const city = Eph.CITY_PRESETS.find((c) => c.id === e.target.value);
      if (city) {
        document.getElementById('inp-lat').value = city.lat;
        document.getElementById('inp-lon').value = city.lon;
        document.getElementById('inp-tz').value = city.tzLabel;
      } else if (e.target.value === 'custom') {
        document.getElementById('advanced-coords-details').open = true;
      }
      readFormIntoState();
      saveProfileToStorage();
    });

    // Auto-save any birth detail edits immediately (catches both main form and advanced details inputs)
    const birthBar = document.querySelector('.birth-bar');
    const birthForm = document.getElementById('birth-form');
    birthBar.addEventListener('input', (e) => {
      if (e.target && (e.target.id === 'inp-lat' || e.target.id === 'inp-lon' || e.target.id === 'inp-tz')) {
        document.getElementById('inp-city').value = 'custom';
      }
      if (e.target && e.target.closest('input, select')) {
        readFormIntoState();
        saveProfileToStorage();
      }
    });
    birthBar.addEventListener('change', (e) => {
      if (e.target && e.target.closest('input, select')) {
        readFormIntoState();
        saveProfileToStorage();
      }
    });

    // Birth Form Submit
    birthForm.addEventListener('submit', (e) => {
      e.preventDefault();
      readFormIntoState();
      saveProfileToStorage();
      state.dashaPath = [];
      state.inspectedDashaKey = null;
      state.lockedHouse = null;
      recomputeAll(true);
      refreshCosmicNews();
      setBirthEditorOpen(false);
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

    // Load Classic Sample Chart (Karkataka/Simha Example with rich Yogas & Conjunctions)
    document.getElementById('btn-sample-chart').addEventListener('click', () => {
      state.birthInput = {
        name: 'Sample Scholar Chart',
        year: 1990,
        month: 11,
        day: 12,
        hour: 9,
        minute: 15,
        second: 0,
        lat: 28.6139,
        lon: 77.2090,
        tz: 5.5,
        ayanamsaMode: document.getElementById('inp-ayanamsa').value || 'lahiri',
        trueNode: false,
        cityId: 'new_delhi'
      };
      writeStateIntoForm();
      saveProfileToStorage();
      state.dashaPath = [];
      state.inspectedDashaKey = null;
      recomputeAll(true);
    });

    // Reset to Default Profile
    document.getElementById('btn-reset-default').addEventListener('click', () => {
      state.birthInput = { ...DEFAULT_BIRTH_INPUT };
      try { localStorage.removeItem(PROFILE_STORAGE_KEY); } catch (_) { /* ignore */ }
      writeStateIntoForm();
      state.dashaPath = [];
      state.inspectedDashaKey = null;
      state.lockedHouse = null;
      recomputeAll(true);
    });

    // Sync Daily Rashi to Natal Moon
    document.getElementById('btn-sync-natal-moon').addEventListener('click', () => {
      state.selectedDailyRashi = state.kundali.planets.Moon.rashiIndex;
      UI.renderDailyPanel(state);
    });

    document.getElementById('btn-open-news-tab').addEventListener('click', () => setActiveTab('news'));

    // Toggle Gochar & Clear Lock in Kundali panel
    document.getElementById('btn-toggle-gochar').addEventListener('click', () => {
      state.showGochar = !state.showGochar;
      UI.renderKundaliPanel(state);
      UI.renderVargaGocharPanel(state);
    });

    document.getElementById('btn-clear-lock').addEventListener('click', () => {
      state.lockedHouse = null;
      UI.renderKundaliPanel(state);
    });

    // Drawer close
    document.getElementById('btn-close-drawer').addEventListener('click', UI.closeReferenceDrawer);
    document.getElementById('drawer-backdrop').addEventListener('click', UI.closeReferenceDrawer);

    // Global Click Delegation for Dynamic UI Elements
    document.addEventListener('click', async (ev) => {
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

      // 4. Chart Varga Quickbar
      const vargaPick = ev.target.closest('[data-varga-pick]');
      if (vargaPick) {
        state.activeChartVarga = vargaPick.getAttribute('data-varga-pick');
        UI.renderKundaliPanel(state);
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

      // 6. Dasha Decoupled Inspection (Click card -> highlight in place)
      const dashaCard = ev.target.closest('[data-dasha-inspect]');
      if (dashaCard) {
        state.inspectedDashaKey = dashaCard.getAttribute('data-dasha-inspect');
        UI.renderDashaPanel(state);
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

      // 9. Encyclopedia Sub-Tabs
      const encBtn = ev.target.closest('[data-enc-tab]');
      if (encBtn) {
        state.encyclopediaTab = encBtn.getAttribute('data-enc-tab');
        UI.renderEncyclopediaPanel(state);
        return;
      }

      // 10. Manual News Refresh
      if (ev.target.id === 'btn-refresh-news') {
        refreshCosmicNews();
        return;
      }

      // 11. FreeAstrologyAPI Cross-Check
      if (ev.target.id === 'btn-run-crosscheck') {
        state.apiSettings.customEndpoint = document.getElementById('api-endpoint').value.trim();
        state.apiSettings.apiKey = document.getElementById('api-key').value.trim();
        state.apiCrossCheckResult = { ok: false, error: 'Querying external API…' };
        UI.renderNewsAndApiPanel(state);
        state.apiCrossCheckResult = await ApiNews.crossCheckWithFreeAstroApi(state.birthInput, state.apiSettings);
        UI.renderNewsAndApiPanel(state);
      }
    });

    // Save API Settings Form
    document.addEventListener('submit', (ev) => {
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
  }

  function init() {
    populateCities();
    const saved = loadProfileFromStorage();
    if (saved) {
      state.birthInput = { ...DEFAULT_BIRTH_INPUT, ...saved.birthInput };
      if (saved.mode === 'simple' || saved.mode === 'study') setMode(saved.mode);
      if (saved.theme === 'night' || saved.theme === 'parchment') setTheme(saved.theme);
    }
    writeStateIntoForm();
    bindEvents();
    recomputeAll(true);
    refreshCosmicNews();
    startNewsAutoRefreshTimer();
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
