/**
 * Jyotish Vidya Peeth — Lightweight i18n Dictionary (EN | नेपाली | हिन्दी)
 * Translates navigation, Front Door, Big Three headings, core buttons, 12 Rashis & 9 Navagrahas.
 * Gracefully falls back to English for long-form prose or unmapped keys.
 */
(function (global) {
  'use strict';

  const LANGS = {
    en: {
      brandName: 'Jyotish',
      modeSimple: '✨ Simple',
      modeStudy: '📜 Pandit View',
      modeFdPandit: '📜 Pandit Mode',
      btnShare: '🔗 Share',
      btnEdit: '· Edit',
      tabStory: '✨ My Story',
      tabChartNav: '☸ Birth Chart',
      tabTimingNav: '⏳ Predictions & Timing',
      tabNumbersNav: '🔢 Numerology',
      tabExploreNav: '📚 Explore & Learn',
      fdKicker: 'VEDIC ASTROLOGY & NUMEROLOGY · PLAIN ENGLISH',
      fdTitle: 'Your birth chart has a story. Discover yours.',
      fdSub: 'Explore your personality, career, relationships and life journey through Vedic astrology.',
      fdGoalLabel: 'What would you like to explore first?',
      fdLabelDob: '2. Birth date',
      fdUnknownTime: "Don't know exact time (use Moon Chart)",
      fdAdvanced: '⚙️ Advanced coordinates & calculation settings',
      fdCta: 'Discover My Birth Chart →',
      fdSample: 'Explore a Sample Reading',
      fdSkip: 'Open Full Workspace',
      fdPreviewKicker: 'INSTANT CHART SNAPSHOT',
      fdPreviewHeading: 'Understand yourself. Navigate life with clarity.',
      welcomeLabel: 'Welcome',
      risingLabel: 'Rising',
      moonLabel: 'Moon',
      birthStarLabel: 'Birth Star',
      storyRecapBtn: '🎬 Story Recap',
      chartNorth: 'North',
      chartSouth: 'South',
      tfToday: 'Today',
      tfWeek: 'This Week',
      tfMonth: 'This Month',
      tfYear: 'This Year (Varshaphal)',
      gemCardTitle: '💎 Lucky Gemstones, Colors & Rudraksha (Ratna)',
      vimshottariLabel: 'Vimshottari (120 Yr)',
      yoginiLabel: 'Yogini (36 Yr)'
    },
    ne: {
      brandName: 'ज्योतिष',
      modeSimple: '✨ सरल',
      modeStudy: '📜 पण्डित दृष्टि',
      modeFdPandit: '📜 पण्डित मोड',
      btnShare: '🔗 सेयर',
      btnEdit: '· सच्याउनुहोस्',
      tabStory: '✨ मेरो कथा',
      tabChartNav: '☸ जन्म कुण्डली',
      tabTimingNav: '⏳ फलादेश र दशा',
      tabNumbersNav: '🔢 अंकशास्त्र',
      tabExploreNav: '📚 सिक्नुहोस् र थप',
      fdKicker: 'सरल नेपाली र वैदिक ज्योतिष · जन्म कुण्डली र अंकशास्त्र',
      fdTitle: 'तपाईंको जन्म कुण्डलीको आफ्नै कथा छ। आफ्नो पहिचान खोज्नुहोस्।',
      fdSub: 'वैदिक ज्योतिषमार्फत आफ्नो स्वभाव, करियर, सम्बन्ध र जीवनको समय सहज रूपमा बुझ्नुहोस्।',
      fdGoalLabel: 'तपाईं पहिले के हेर्न चाहनुहुन्छ?',
      fdLabelDob: '२. जन्म मिति',
      fdUnknownTime: 'समय थाहा छैन (चन्द्र कुण्डली प्रयोग गर्नुहोस्)',
      fdAdvanced: '⚙️ उन्नत अक्षांश, देशान्तर र अयनांश सेटिङ',
      fdCta: 'मेरो जन्म कुण्डली हेर्नुहोस् →',
      fdSample: 'नमूना फलादेश हेर्नुहोस्',
      fdSkip: 'सीधै पूर्ण ड्यासबोर्डमा जानुहोस्',
      fdPreviewKicker: 'तत्काल कुण्डली झलक',
      fdPreviewHeading: 'आफूलाई बुझ्नुहोस्, स्पष्टताका साथ अगाडि बढ्नुहोस्।',
      welcomeLabel: 'स्वागत छ',
      risingLabel: 'लग्न',
      moonLabel: 'चन्द्र राशि',
      birthStarLabel: 'जन्म नक्षत्र',
      storyRecapBtn: '🎬 स्टोरी संक्षेप',
      chartNorth: 'उत्तर भारतीय',
      chartSouth: 'दक्षिण भारतीय',
      tfToday: 'आज',
      tfWeek: 'यो हप्ता',
      tfMonth: 'यो महिना',
      tfYear: 'यो वर्ष (वर्षफल)',
      gemCardTitle: '💎 शुभ रत्न, रङ्ग र रुद्राक्ष सुझाव',
      vimshottariLabel: 'विंशोत्तरी (१२० वर्ष)',
      yoginiLabel: 'योगिनी (३६ वर्ष)'
    },
    hi: {
      brandName: 'ज्योतिष',
      modeSimple: '✨ सरल',
      modeStudy: '📜 पंडित दृष्टि',
      modeFdPandit: '📜 पंडित मोड',
      btnShare: '🔗 शेयर',
      btnEdit: '· बदलें',
      tabStory: '✨ मेरी कहानी',
      tabChartSimple: '☸ कुंडली',
      tabChartStudy: '☸ जन्म कुंडली',
      tabHoroscope: '🌅 राशिफल',
      tabTimingSimple: '⏳ समय / दशा',
      tabTimingStudy: '⏳ दशा',
      tabNumbersSimple: '🔢 अंक ज्योतिष',
      tabNumbersStudy: '🔢 अंक व लो शु',
      tabLalKitab: '📕 लाल किताब',
      tabDreams: '🌙 स्वप्न फल',
      tabMilan: '💞 गुण मिलान',
      tabVarga: '◈ वर्ग कुंडली',
      tabYogas: '✦ योग व बल',
      tabLearn: '📚 सीखें',
      tabNews: '📡 पंचांग समाचार',
      fdKicker: 'सरल वैदिक ज्योतिष व अंकशास्त्र — बिना साइनअप',
      fdTitle: 'आप वास्तव में कौन हैं?',
      fdSub: 'अपना व्यक्तित्व, सक्रिय जीवन अध्याय और शुभ अंक 15 सेकंड में देखें।',
      fdGoalLabel: 'आप किस बारे में जानने के लिए उत्सुक हैं?',
      fdLabelName: '1. हम आपको किस नाम से बुलाएँ?',
      fdLabelDob: '2. जन्म तिथि',
      fdLabelTime: '3. जन्म समय',
      fdLabelCity: '4. जन्म शहर',
      fdUnknownTime: 'मुझे सटीक जन्म समय नहीं पता (दोपहर व चंद्र कुंडली)',
      fdAdvanced: 'उन्नत अक्षांश, देशांतर व अयनांश सेटिंग्स',
      fdCta: 'मेरा फलादेश देखें →',
      fdSample: 'नमूना कुंडली देखें',
      fdSkip: 'सीधे मुख्य कार्यक्षेत्र में जाएँ',
      fdPreviewKicker: 'यह आपके जीवन के बारे में क्या दिखाता है',
      fdPreviewHeading: 'आपका फलादेश व जीवन योजना—सरल भाषा में',
      welcomeLabel: 'स्वागत है',
      risingLabel: 'लग्न',
      moonLabel: 'चंद्र राशि',
      birthStarLabel: 'जन्म नक्षत्र',
      storyRecapBtn: '🎬 स्टोरी सारांश',
      chartNorth: 'उत्तर भारतीय',
      chartSouth: 'दक्षिण भारतीय',
      tfToday: 'आज',
      tfWeek: 'इस सप्ताह',
      tfMonth: 'इस माह',
      tfYear: 'इस वर्ष (वर्षफल)',
      gemCardTitle: '💎 शुभ रत्न, रंग व रुद्राक्ष सुझाव',
      vimshottariLabel: 'विंशोत्तरी (120 वर्ष)',
      yoginiLabel: 'योगिनी (36 वर्ष)'
    }
  };

  function t(lang, key, fallback) {
    const dict = LANGS[lang] || LANGS.en;
    return dict[key] || LANGS.en[key] || fallback || key;
  }

  function rashiName(rashi, lang) {
    if (!rashi) return '';
    if (lang === 'ne' || lang === 'hi') return `${rashi.devanagari} (${rashi.id})`;
    return rashi.english || rashi.id;
  }

  function planetName(planetId, Lore, lang) {
    const p = Lore && Lore.PLANETS && Lore.PLANETS[planetId];
    if (!p) return planetId;
    if (lang === 'ne' || lang === 'hi') return `${p.devanagari} (${planetId})`;
    return planetId;
  }

  function applyStaticTranslations(lang) {
    const l = LANGS[lang] ? lang : 'en';
    const setText = (sel, key) => {
      const el = document.querySelector(sel);
      if (el) el.textContent = t(l, key, el.textContent);
    };
    setText('#btn-mode-simple', 'modeSimple');
    setText('#btn-mode-study', 'modeStudy');
    setText('#btn-fd-pandit', 'modeFdPandit');
    setText('#btn-header-share', 'btnShare');
    setText('#btn-header-edit-profile .pill-edit-tag', 'btnEdit');
    setText('.nav-tab[data-nav-group="story"]', 'tabStory');
    setText('.nav-tab[data-nav-group="chart"]', 'tabChartNav');
    setText('.nav-tab[data-nav-group="timing"]', 'tabTimingNav');
    setText('.nav-tab[data-nav-group="numerology"]', 'tabNumbersNav');
    setText('.nav-tab[data-nav-group="explore"]', 'tabExploreNav');
    setText('.front-door-kicker', 'fdKicker');
    setText('.front-door-title', 'fdTitle');
    setText('.front-door-sub', 'fdSub');
    setText('.fd-goal-label', 'fdGoalLabel');
    setText('label[for="fd-unknown-time"] span', 'fdUnknownTime');
    setText('.fd-advanced-details > summary', 'fdAdvanced');
    setText('#btn-fd-submit', 'fdCta');
    setText('#btn-fd-sample-hero', 'fdSample');
    setText('#btn-fd-skip', 'fdSkip');
    setText('#fd-visual-showcase .story-kicker', 'fdPreviewKicker');
    setText('#fd-visual-showcase .fd-showcase-top strong', 'fdPreviewHeading');
  }

  global.JyotishI18n = {
    LANGS,
    t,
    rashiName,
    planetName,
    applyStaticTranslations
  };
})(window);
