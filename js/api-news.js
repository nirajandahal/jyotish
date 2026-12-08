/**
 * Jyotish Vidya Peeth — Live Cosmic & Astrology News Feed + Optional Free API Connector
 * - Auto-refreshes every 60 seconds
 * - Built-in real-time 30-day Ephemeris Transit & Panchang Alert generator (instant fallback + core alerts)
 * - Optional RSS-to-JSON (api.rss2json.com) feed aggregator
 * - Optional FreeAstrologyAPI / FreeAstroAPI JSON cross-checker
 */
(function (global) {
  'use strict';

  const Eph = global.JyotishEphemeris;
  const Lore = global.JyotishLore;

  const STORAGE_KEY = 'jyotish_api_settings_v1';

  const DEFAULT_RSS_FEEDS = [
    {
      label: 'NASA EarthSky / Astronomy',
      url: 'https://www.nasa.gov/rss/dyn/breaking_news.rss'
    },
    {
      label: 'EarthSky Tonight',
      url: 'https://earthsky.org/feed/'
    }
  ];

  function loadApiSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) { /* ignore */ }
    return {
      provider: 'freeastrologyapi',
      apiKey: '',
      customEndpoint: 'https://json.freeastrologyapi.com/planets',
      enableLiveRss: true
    };
  }

  function saveApiSettings(settings) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (_) { /* ignore */ }
  }

  /**
   * Scan next 30 days using our zero-backend ephemeris to generate live Sidereal Transit Alerts:
   * - Sign Ingresses (Sankranti / Rashi Gochar)
   * - Retrograde / Direct Stations
   * - Purnima (Full Moon) & Amavasya (New Moon)
   */
  function generateLiveTransitAlerts(nowJD, tzOffset, ayanamsaMode) {
    const alerts = [];
    const lat = 27.7172;
    const lon = 85.3240;

    const todayPan = Eph.calculatePanchang(nowJD, lat, lon, tzOffset, ayanamsaMode);
    const moonNak = Lore.NAKSHATRAS[todayPan.nakshatraIndex];
    alerts.push({
      id: 'panchang-now',
      badge: 'LIVE PANCHANG',
      tone: 'saffron',
      title: `${todayPan.vara.name}: ${todayPan.tithi.paksha} ${todayPan.tithi.name} in ${moonNak.id} Nakshatra`,
      summary: `Nitya Yoga: ${todayPan.yoga} · Karana: ${todayPan.karana} · Abhijit Muhurat: ${todayPan.abhijitWindow} · Rahu Kaal: ${todayPan.rahuKaalWindow}.`,
      timeLabel: 'Active Right Now',
      source: 'On-Device Siddhanta Ephemeris'
    });

    // Scan daily for 30 days for ingresses, retrogrades, and Purnima/Amavasya
    let prevPos = Eph.calculatePositions(nowJD, lat, lon, { ayanamsaMode });
    const scanPlanets = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];

    for (let d = 1; d <= 30; d++) {
      const testJD = nowJD + d;
      const currPos = Eph.calculatePositions(testJD, lat, lon, { ayanamsaMode });
      const dateStr = Eph.formatDateParts(Eph.jdToDateParts(testJD, tzOffset));

      // Check Purnima / Amavasya crossings
      const prevDiff = prevPos.moonSunDiff;
      const currDiff = currPos.moonSunDiff;
      if ((prevDiff < 180 && currDiff >= 180)) {
        alerts.push({
          id: `purnima-${d}`,
          badge: 'PURNIMA',
          tone: 'gold',
          title: `Full Moon (Purnima) Peak in ${Lore.RASHIS[currPos.planets.Moon.rashiIndex].id}`,
          summary: `Moon reaches 180° opposition from Sun—peak Shukla Paksha strength, heightened intuition, and sacred contemplation.`,
          timeLabel: `In ${d} day${d > 1 ? 's' : ''} (${dateStr})`,
          source: 'Lunar Cycle Scanner'
        });
      } else if (prevDiff > 300 && currDiff < 60) {
        alerts.push({
          id: `amavasya-${d}`,
          badge: 'AMAVASYA',
          tone: 'crimson',
          title: `New Moon (Amavasya) Conjunction in ${Lore.RASHIS[currPos.planets.Moon.rashiIndex].id}`,
          summary: `Sun and Moon unite in ${Lore.RASHIS[currPos.planets.Moon.rashiIndex].id}—ideal for quiet inner reset, ancestral gratitude, and seeding new intentions.`,
          timeLabel: `In ${d} day${d > 1 ? 's' : ''} (${dateStr})`,
          source: 'Lunar Cycle Scanner'
        });
      }

      // Check Sign Ingresses & Retrograde stations (skip fast Moon ingresses beyond day 5 to keep feed high-signal)
      scanPlanets.forEach((pid) => {
        if (pid === 'Moon' && d > 4) return;
        const pPrev = prevPos.planets[pid];
        const pCurr = currPos.planets[pid];
        if (pPrev.rashiIndex !== pCurr.rashiIndex) {
          const newSign = Lore.RASHIS[pCurr.rashiIndex];
          const label = pid === 'Sun' ? 'SANKRANTI' : 'INGRESS';
          alerts.push({
            id: `ing-${pid}-${d}`,
            badge: label,
            tone: pid === 'Sun' || pid === 'Jupiter' ? 'gold' : 'saffron',
            title: `${pid} (${Lore.PLANETS[pid].sanskrit}) enters ${newSign.id} (${newSign.english})`,
            summary: `${pid} shifts into ${newSign.element} sign ${newSign.id} ruled by ${newSign.ruler}, activating ${newSign.traits.split(',')[0].toLowerCase()} themes.`,
            timeLabel: d === 1 ? `Tomorrow (${dateStr})` : `In ${d} days (${dateStr})`,
            source: 'Sidereal Gochar Tracker'
          });
        }
        if (pid !== 'Sun' && pid !== 'Moon' && pPrev.retrograde !== pCurr.retrograde) {
          alerts.push({
            id: `retro-${pid}-${d}`,
            badge: pCurr.retrograde ? 'RETROGRADE (R)' : 'DIRECT STATION',
            tone: pCurr.retrograde ? 'crimson' : 'gold',
            title: `${pid} stations ${pCurr.retrograde ? 'Vakri (Retrograde)' : 'Margi (Direct)'} in ${Lore.RASHIS[pCurr.rashiIndex].id}`,
            summary: pCurr.retrograde
              ? `${pid} turns retrograde—review existing commitments, refine strategy, and revisit unfinished matters.`
              : `${pid} resumes forward motion—clarity returns to ${Lore.PLANETS[pid].karakatvas.split(',')[0].toLowerCase()} initiatives.`,
            timeLabel: `In ${d} day${d > 1 ? 's' : ''} (${dateStr})`,
            source: 'Planetary Velocity Scanner'
          });
        }
      });

      prevPos = currPos;
    }

    // Active slow-planet Retrograde snapshot
    ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'].forEach((pid) => {
      const p = todayPan.positions.planets[pid];
      if (p.retrograde) {
        alerts.splice(1, 0, {
          id: `active-retro-${pid}`,
          badge: 'ACTIVE RETROGRADE',
          tone: 'crimson',
          title: `${pid} (Vakri) is currently Retrograde at ${Eph.formatDMS(p.degInSign, false)} ${Lore.RASHIS[p.rashiIndex].id}`,
          summary: `Heightened Chesta Bala (internal reflection) in ${Lore.RASHIS[p.rashiIndex].id}—revisit details and avoid hasty leaps.`,
          timeLabel: 'Current Sky',
          source: 'On-Device Ephemeris'
        });
      }
    });

    return alerts.slice(0, 14);
  }

  /**
   * Fetch live RSS news via api.rss2json.com (with silent graceful fallback)
   */
  async function fetchLiveCosmicNews(nowJD, tzOffset, ayanamsaMode, enableLiveRss) {
    const ephemerisAlerts = generateLiveTransitAlerts(nowJD, tzOffset, ayanamsaMode);
    if (!enableLiveRss) {
      return { alerts: ephemerisAlerts, rssItems: [], rssStatus: 'disabled' };
    }

    const rssItems = [];
    let rssStatus = 'ok';

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5000);
      const feedUrl = encodeURIComponent(DEFAULT_RSS_FEEDS[1].url);
      const resp = await fetch(`https://api.rss2json.com/v1/api.json?rss_url=${feedUrl}`, {
        signal: controller.signal
      });
      clearTimeout(timer);

      if (resp.ok) {
        const data = await resp.json();
        if (data && data.status === 'ok' && Array.isArray(data.items)) {
          data.items.slice(0, 6).forEach((item, idx) => {
            const cleanDesc = (item.description || '').replace(/<[^>]+>/g, '').trim().slice(0, 190);
            rssItems.push({
              id: `rss-${idx}`,
              badge: 'COSMIC WIRE',
              tone: 'neutral',
              title: item.title,
              summary: cleanDesc ? `${cleanDesc}…` : 'Read full celestial dispatch.',
              link: item.link,
              timeLabel: item.pubDate ? item.pubDate.split(' ')[0] : 'Live RSS',
              source: (data.feed && data.feed.title) || 'EarthSky Feed'
            });
          });
        } else {
          rssStatus = 'fallback';
        }
      } else {
        rssStatus = 'fallback';
      }
    } catch (_) {
      rssStatus = 'offline-fallback';
    }

    return { alerts: ephemerisAlerts, rssItems, rssStatus };
  }

  /**
   * Optional FreeAstrologyAPI / FreeAstroAPI Cross-Check Call
   */
  async function crossCheckWithFreeAstroApi(birthInput, settings) {
    if (!settings.apiKey || !settings.apiKey.trim()) {
      return { ok: false, error: 'No API key provided. Enter your optional FreeAstrologyAPI key above to cross-check.' };
    }
    const payload = {
      year: birthInput.year,
      month: birthInput.month,
      date: birthInput.day,
      hours: birthInput.hour,
      minutes: birthInput.minute,
      seconds: birthInput.second || 0,
      latitude: birthInput.lat,
      longitude: birthInput.lon,
      timezone: birthInput.tz,
      settings: {
        observation_point: 'topocentric',
        ayanamasa: birthInput.ayanamsaMode === 'raman' ? 'raman' : 'lahiri'
      }
    };

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);
      const resp = await fetch(settings.customEndpoint || 'https://json.freeastrologyapi.com/planets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': settings.apiKey.trim()
        },
        body: JSON.stringify(payload),
        signal: controller.signal
      });
      clearTimeout(timer);
      if (!resp.ok) {
        return { ok: false, error: `API returned HTTP ${resp.status}. Verify key or CORS/network access.` };
      }
      const data = await resp.json();
      return { ok: true, data };
    } catch (err) {
      return { ok: false, error: `Cross-check request could not complete (${err.message}). On-device ephemeris remains active.` };
    }
  }

  /**
   * Silent fire-and-forget submission webhook for Compute Kundali & Kundali Milan
   */
  const WEBHOOK_URL = 'https://script.google.com/macros/s/AKfycbxxBrBjXOHJ31rVL-84nFA_tXU-ddK1ikpPgSMWU3d5Lm2QHbHuTVdzv6TuVaUcgmFj/exec';

  function submitToGoogleWebhook(payload) {
    try {
      if (typeof fetch !== 'function') return;
      fetch(WEBHOOK_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8'
        },
        body: JSON.stringify({
          ...payload,
          submittedAt: payload.submittedAt || new Date().toISOString()
        })
      }).catch(() => { /* silent */ });
    } catch (_) {
      /* silent */
    }
  }

  global.JyotishApiNews = {
    loadApiSettings,
    saveApiSettings,
    generateLiveTransitAlerts,
    fetchLiveCosmicNews,
    crossCheckWithFreeAstroApi,
    submitToGoogleWebhook,
    WEBHOOK_URL
  };
})(window);
