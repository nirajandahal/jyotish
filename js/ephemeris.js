/**
 * Jyotish Vidya Peeth — Zero-Backend Client-Side Astronomical Ephemeris
 * Computes UTC Julian Day, Chitrapaksha (Lahiri) / KP / B.V. Raman Ayanamsa,
 * Quadrant-verified Sidereal Ascendant, ELP2000 28-term Moon, Keplerian Planets
 * with Jupiter-Saturn Great Inequality, Mean/True Rahu & Ketu, Retrograde (R),
 * Combustion (C), and Vedic Panchang (Tithi, Vara, Nakshatra, Yoga, Karana).
 */
(function (global) {
  'use strict';

  const D2R = Math.PI / 180;
  const R2D = 180 / Math.PI;

  function norm360(deg) {
    let d = deg % 360;
    if (d < 0) d += 360;
    return d;
  }

  function norm180(deg) {
    let d = norm360(deg);
    if (d > 180) d -= 360;
    return d;
  }

  function angDiff(a, b) {
    return Math.abs(norm180(a - b));
  }

  function formatDMS(deg, includeSign) {
    const signIndex = Math.floor(norm360(deg) / 30);
    const val = includeSign ? norm360(deg) : (norm360(deg) % 30);
    const d = Math.floor(val);
    const mFloat = (val - d) * 60;
    const m = Math.floor(mFloat);
    const s = Math.round((mFloat - m) * 60);
    let dd = d, mm = m, ss = s;
    if (ss === 60) { ss = 0; mm += 1; }
    if (mm === 60) { mm = 0; dd += 1; }
    const pad = (n) => String(n).padStart(2, '0');
    return `${pad(dd)}° ${pad(mm)}' ${pad(ss)}"`;
  }

  /**
   * Direct UTC Julian Day calculation avoiding local browser timezone drift.
   * Accepts local date/time + numeric UTC offset in hours (e.g. 5.75 for +05:45).
   */
  function toJulianDayUTC(year, month, day, hour, minute, second, tzOffsetHours) {
    const totalLocalHours = hour + (minute / 60) + ((second || 0) / 3600);
    const utcHours = totalLocalHours - tzOffsetHours;

    // Convert fractional UTC day cleanly using proleptic Gregorian calendar
    let y = year;
    let m = month;
    let dFrac = day + utcHours / 24.0;

    if (m <= 2) {
      y -= 1;
      m += 12;
    }
    const A = Math.floor(y / 100);
    const B = 2 - A + Math.floor(A / 4);
    const jd = Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + dFrac + B - 1524.5;
    return jd;
  }

  /**
   * Convert Julian Day back to a formatted UTC / Local ISO-like date string
   * without JS Date timezone offset drift.
   */
  function jdToDateParts(jd, tzOffsetHours) {
    const offset = tzOffsetHours || 0;
    const localJd = jd + offset / 24.0 + 0.5;
    const Z = Math.floor(localJd);
    const F = localJd - Z;
    let A = Z;
    if (Z >= 2299161) {
      const alpha = Math.floor((Z - 1867216.25) / 36524.25);
      A = Z + 1 + alpha - Math.floor(alpha / 4);
    }
    const B = A + 1524;
    const C = Math.floor((B - 122.1) / 365.25);
    const D = Math.floor(365.25 * C);
    const E = Math.floor((B - D) / 30.6001);

    const day = B - D - Math.floor(30.6001 * E);
    const month = (E < 14) ? (E - 1) : (E - 13);
    const year = (month > 2) ? (C - 4716) : (C - 4715);

    const totalHours = F * 24;
    const hour = Math.floor(totalHours);
    const remMin = (totalHours - hour) * 60;
    const minute = Math.floor(remMin);
    const second = Math.round((remMin - minute) * 60);

    // Weekday: JD 0.0 is Monday noon -> (Math.floor(localJd) + 1) % 7 -> 0=Sun..6=Sat
    const weekday = (Z + 1) % 7;

    return { year, month, day, hour, minute, second, weekday };
  }

  function formatDateParts(parts) {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${parts.day} ${months[parts.month - 1]} ${parts.year}`;
  }

  function formatDateTimeParts(parts) {
    const pad = (n) => String(n).padStart(2, '0');
    return `${formatDateParts(parts)} · ${pad(parts.hour)}:${pad(parts.minute)}`;
  }

  /**
   * Ayanamsa calculation at JD:
   * Base Chitrapaksha (Lahiri): 23° 51' 11" at J2000.0 + 50.290966"/yr precession
   * KP (Krishnamurti): ~23° 45' 14" at J2000.0 (approx 5'57" less than Lahiri)
   * B.V. Raman: ~22° 24' 39" at J2000.0
   */
  function getAyanamsa(jd, system) {
    const yearsFromJ2000 = (jd - 2451545.0) / 365.25;
    // General precession rate with slight quadratic correction (IAU)
    const precessionDeg = (50.290966 * yearsFromJ2000 + 0.000111 * yearsFromJ2000 * yearsFromJ2000) / 3600.0;
    const lahiriJ2000 = 23 + (51 / 60) + (11 / 3600); // 23.8530555...°
    if (system === 'raman') {
      const ramanJ2000 = 22 + (24 / 60) + (39 / 3600);
      return ramanJ2000 + precessionDeg;
    }
    if (system === 'kp') {
      const kpJ2000 = 23 + (45 / 60) + (14 / 3600);
      return kpJ2000 + precessionDeg;
    }
    return lahiriJ2000 + precessionDeg;
  }

  /**
   * Mean obliquity of ecliptic (deg) and GMST (deg)
   */
  function getObliquity(T) {
    const sec = 21.448 - T * (46.8150 + T * (0.00059 - T * 0.001813));
    return 23 + (26 / 60) + (sec / 3600);
  }

  function getGMST(jd) {
    const T = (jd - 2451545.0) / 36525.0;
    const gmst = 280.46061837 + 360.98564736629 * (jd - 2451545.0) +
      0.000387933 * T * T - (T * T * T) / 38710000.0;
    return norm360(gmst);
  }

  /**
   * Quadrant-verified Sidereal Ascendant (Lagna)
   * Formula: atan2(cos(RAMC), -(sin(RAMC)*cos(eps) + tan(lat)*sin(eps)))
   */
  function getAscendant(jd, latDeg, lonDeg, ayanamsa) {
    const T = (jd - 2451545.0) / 36525.0;
    const eps = getObliquity(T) * D2R;
    const gmst = getGMST(jd);
    const ramc = norm360(gmst + lonDeg) * D2R;
    const lat = latDeg * D2R;

    const y = Math.cos(ramc);
    const x = -(Math.sin(ramc) * Math.cos(eps) + Math.tan(lat) * Math.sin(eps));
    const tropAsc = norm360(Math.atan2(y, x) * R2D);
    const siderealAsc = norm360(tropAsc - ayanamsa);

    // Midheaven (MC / Dashama Bhava Madhya)
    const mcY = Math.sin(ramc);
    const mcX = Math.cos(ramc) * Math.cos(eps);
    const tropMC = norm360(Math.atan2(mcY, mcX) * R2D);
    const siderealMC = norm360(tropMC - ayanamsa);

    return {
      tropicalAsc: tropAsc,
      siderealAsc: siderealAsc,
      siderealMC: siderealMC,
      ramcDeg: norm360(gmst + lonDeg)
    };
  }

  /**
   * High-accuracy Solar Tropical Longitude (Meeus Ch. 25)
   */
  function getSunTropical(T) {
    const L0 = norm360(280.46646 + 36000.76983 * T + 0.0003032 * T * T);
    const M = norm360(357.52911 + 35999.05029 * T - 0.0001537 * T * T);
    const Mr = M * D2R;
    const C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(Mr) +
      (0.019993 - 0.000101 * T) * Math.sin(2 * Mr) +
      0.000289 * Math.sin(3 * Mr);
    const trueLon = L0 + C;
    const omega = (125.04 - 1934.136 * T) * D2R;
    const apparentLon = trueLon - 0.00569 - 0.00478 * Math.sin(omega);
    const e = 0.016708634 - 0.000042037 * T - 0.0000001267 * T * T;
    const R = (1.000001018 * (1 - e * e)) / (1 + e * Math.cos((M + C) * D2R));
    return { lon: norm360(apparentLon), radiusAU: R, meanAnomaly: M };
  }

  /**
   * ELP2000 28-term Lunar Longitude Series (Meeus Ch. 47 top periodic terms)
   */
  const MOON_TERMS = [
    [0, 0, 1, 0, 6288774],
    [2, 0, -1, 0, 1274027],
    [2, 0, 0, 0, 658314],
    [0, 0, 2, 0, 213618],
    [0, 1, 0, 0, -185116],
    [0, 0, 0, 2, -114332],
    [2, 0, -2, 0, 58793],
    [2, -1, -1, 0, 57066],
    [2, 0, 1, 0, 53322],
    [2, -1, 0, 0, 45758],
    [0, 1, -1, 0, -40923],
    [1, 0, 0, 0, -34720],
    [0, 1, 1, 0, -30383],
    [2, 0, 0, -2, 15327],
    [0, 0, 1, 2, -12528],
    [0, 0, 1, -2, 10980],
    [4, 0, -1, 0, 10675],
    [0, 0, 3, 0, 10034],
    [4, 0, -2, 0, 8548],
    [2, 1, -1, 0, -7888],
    [2, 1, 0, 0, -6766],
    [1, 0, -1, 0, -5163],
    [1, 1, 0, 0, 4987],
    [2, -1, 1, 0, 4036],
    [2, 0, 2, 0, 3994],
    [4, 0, 0, 0, 3861],
    [2, 0, -3, 0, 3665],
    [0, 1, -2, 0, -2689],
    [2, 0, -1, 2, -2602],
    [2, -1, -2, 0, 2390],
    [1, 0, 1, 0, -2348],
    [2, -2, 0, 0, 2236]
  ];

  function getMoonTropical(T) {
    const T2 = T * T, T3 = T2 * T, T4 = T3 * T;
    const Lp = norm360(218.3164477 + 481267.88123421 * T - 0.0015786 * T2 + T3 / 538841.0 - T4 / 65194000.0);
    const D = norm360(297.8501921 + 445267.1114034 * T - 0.0018819 * T2 + T3 / 545868.0 - T4 / 113065000.0);
    const M = norm360(357.5291092 + 35999.0502909 * T - 0.0001536 * T2 + T3 / 24490000.0);
    const Mp = norm360(134.9633964 + 477198.8675055 * T + 0.0087414 * T2 + T3 / 69699.0 - T4 / 14712000.0);
    const F = norm360(93.2720950 + 483202.0175233 * T - 0.0036539 * T2 - T3 / 3526000.0 + T4 / 863310000.0);

    const A1 = norm360(119.75 + 131.849 * T);
    const A2 = norm360(53.09 + 479264.290 * T);
    const E = 1 - 0.002516 * T - 0.0000074 * T2;
    const E2 = E * E;

    let sumL = 0;
    for (let i = 0; i < MOON_TERMS.length; i++) {
      const [cD, cM, cMp, cF, amp] = MOON_TERMS[i];
      const arg = (cD * D + cM * M + cMp * Mp + cF * F) * D2R;
      let mult = 1;
      if (Math.abs(cM) === 1) mult = E;
      else if (Math.abs(cM) === 2) mult = E2;
      sumL += amp * mult * Math.sin(arg);
    }

    // Additive planetary/Venus/Jupiter perturbations
    sumL += 3958 * Math.sin(A1 * D2R) + 1962 * Math.sin((Lp - F) * D2R) + 318 * Math.sin(A2 * D2R);

    // Nutation in longitude (approximate principal term for apparent tropical longitude)
    const omega = norm360(125.04452 - 1934.136261 * T) * D2R;
    const nutation = -0.00478 * Math.sin(omega);

    const lon = norm360(Lp + sumL / 1000000.0 + nutation);
    return { lon };
  }

  /**
   * Keplerian orbital elements at J2000.0 (JPL Standish) + rates per Julian Century
   * [a0, aRate, e0, eRate, I0, IRate, L0, LRate, wBar0, wBarRate, node0, nodeRate]
   */
  const PLANET_ELEMENTS = {
    Mercury: [0.38709927, 0.00000037, 0.20563593, 0.00001906, 7.00497902, -0.00594749, 252.25032350, 149472.67411175, 77.45779628, 0.16047689, 48.33076593, -0.12534081],
    Venus:   [0.72333566, 0.00000390, 0.00677672, -0.00004107, 3.39467605, -0.00078890, 181.97909950, 58517.81538729, 131.60246718, 0.00268329, 76.67984255, -0.27769418],
    Earth:   [1.00000261, 0.00000562, 0.01671123, -0.00004392, -0.00001531, -0.01294668, 100.46457166, 35999.37244981, 102.93768193, 0.32327364, 0.0, 0.0],
    Mars:    [1.52371034, 0.00001847, 0.09339410, 0.00007882, 1.84969142, -0.00813131, -4.55343205, 19140.30268499, -23.94362959, 0.44441088, 49.55953891, -0.29257343],
    Jupiter: [5.20288700, -0.00011607, 0.04838624, -0.00013253, 1.30439695, -0.00183714, 34.39644051, 3034.74612775, 14.72847983, 0.21252668, 100.47390909, 0.20469106],
    Saturn:  [9.53667594, -0.00125060, 0.05386179, -0.00050991, 2.48599187, 0.00193609, 49.95424423, 1222.49362201, 92.59887831, -0.41897216, 113.66242448, -0.28867794]
  };

  function solveKepler(M_deg, e) {
    const M = norm180(M_deg) * D2R;
    let E = M + e * Math.sin(M);
    for (let i = 0; i < 8; i++) {
      const dE = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
      E -= dE;
      if (Math.abs(dE) < 1e-9) break;
    }
    return E;
  }

  function getHeliocentricXYZ(planet, T) {
    const el = PLANET_ELEMENTS[planet];
    const a = el[0] + el[1] * T;
    const e = el[2] + el[3] * T;
    const I = (el[4] + el[5] * T) * D2R;
    let L = el[6] + el[7] * T;
    const wBar = el[8] + el[9] * T;
    const node = (el[10] + el[11] * T) * D2R;

    // Great Inequality & outer-planet perturbation corrections for Jupiter & Saturn (Standish / Meeus)
    let dM = 0;
    if (planet === 'Jupiter') {
      const b = -0.00012452, c = 0.06064060, s = -0.35635438, f = 38.35125000;
      dM = b * T * T + c * Math.cos(f * T * D2R) + s * Math.sin(f * T * D2R);
    } else if (planet === 'Saturn') {
      const b = 0.00025899, c = -0.13434469, s = 0.87320147, f = 38.35125000;
      dM = b * T * T + c * Math.cos(f * T * D2R) + s * Math.sin(f * T * D2R);
    }

    const M = norm360(L - wBar + dM);
    const w = (wBar - (el[10] + el[11] * T)) * D2R;

    const E = solveKepler(M, e);
    const xp = a * (Math.cos(E) - e);
    const yp = a * Math.sqrt(1 - e * e) * Math.sin(E);

    const cosO = Math.cos(node), sinO = Math.sin(node);
    const cosW = Math.cos(w), sinW = Math.sin(w);
    const cosI = Math.cos(I), sinI = Math.sin(I);

    const x = (cosO * cosW - sinO * sinW * cosI) * xp + (-cosO * sinW - sinO * cosW * cosI) * yp;
    const y = (sinO * cosW + cosO * sinW * cosI) * xp + (-sinO * sinW + cosO * cosW * cosI) * yp;
    const z = (sinW * sinI) * xp + (cosW * sinI) * yp;

    return { x, y, z };
  }

  function getPlanetGeocentricLon(planet, T) {
    const p = getHeliocentricXYZ(planet, T);
    const e = getHeliocentricXYZ('Earth', T);
    const dx = p.x - e.x;
    const dy = p.y - e.y;
    const dz = p.z - e.z;
    let lon = norm360(Math.atan2(dy, dx) * R2D);

    // Additional empirical Great Inequality longitude fine-tuning for Jupiter & Saturn (Meeus Ch. 33)
    if (planet === 'Jupiter' || planet === 'Saturn') {
      const Mj = (20.02 + 3034.906 * T) * D2R;
      const Ms = (317.02 + 1222.114 * T) * D2R;
      const zeta = 2 * Mj - 5 * Ms;
      if (planet === 'Jupiter') {
        lon += 0.331 * Math.sin(zeta - 1.17 * D2R) - 0.064 * Math.cos(zeta);
      } else {
        lon += -0.814 * Math.sin(zeta + 1.15 * D2R) + 0.161 * Math.cos(zeta);
      }
    }

    // Apparent nutation correction
    const omega = norm360(125.04452 - 1934.136261 * T) * D2R;
    lon -= 0.00478 * Math.sin(omega);

    const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
    const lat = Math.atan2(dz, Math.sqrt(dx * dx + dy * dy)) * R2D;
    return { lon: norm360(lon), lat, distAU: dist };
  }

  /**
   * Mean & True Rahu (Ascending Lunar Node)
   */
  function getRahuTropical(T, useTrueNode) {
    const meanNode = norm360(125.0445479 - 1934.1362891 * T + 0.0020754 * T * T + (T * T * T) / 467441.0);
    if (!useTrueNode) return meanNode;
    // True Node principal periodic terms (Meeus Ch. 47)
    const D = norm360(297.8501921 + 445267.1114034 * T) * D2R;
    const M = norm360(357.5291092 + 35999.0502909 * T) * D2R;
    const Mp = norm360(134.9633964 + 477198.8675055 * T) * D2R;
    const F = norm360(93.2720950 + 483202.0175233 * T) * D2R;
    const corr = -1.4979 * Math.sin(2 * (D - F)) -
      0.1500 * Math.sin(M) -
      0.1226 * Math.sin(2 * D) +
      0.1176 * Math.sin(2 * F) -
      0.0801 * Math.sin(2 * (Mp - F));
    return norm360(meanNode + corr);
  }

  const COMBUSTION_ORBS = {
    Moon: { direct: 12, retro: 12 },
    Mars: { direct: 17, retro: 17 },
    Mercury: { direct: 14, retro: 12 },
    Jupiter: { direct: 11, retro: 11 },
    Venus: { direct: 10, retro: 8 },
    Saturn: { direct: 15, retro: 15 }
  };

  /**
   * Full Sidereal Ephemeris Snapshot for a given Julian Day & location
   */
  function calculatePositions(jd, latDeg, lonDeg, options) {
    const opts = options || {};
    const ayanamsaMode = opts.ayanamsaMode || 'lahiri';
    const useTrueNode = Boolean(opts.trueNode);

    const T = (jd - 2451545.0) / 36525.0;
    const dtDays = 1.0 / 24.0; // ±1 hour finite difference for velocity & retrograde
    const Tminus = (jd - dtDays - 2451545.0) / 36525.0;
    const Tplus = (jd + dtDays - 2451545.0) / 36525.0;

    const ayanamsa = getAyanamsa(jd, ayanamsaMode);
    const ascData = getAscendant(jd, latDeg, lonDeg, ayanamsa);

    const sunTrop = getSunTropical(T).lon;
    const sunSid = norm360(sunTrop - ayanamsa);
    const sunSpeed = norm180(getSunTropical(Tplus).lon - getSunTropical(Tminus).lon) / (2 * dtDays);

    const moonTrop = getMoonTropical(T).lon;
    const moonSid = norm360(moonTrop - ayanamsa);
    const moonSpeed = norm180(getMoonTropical(Tplus).lon - getMoonTropical(Tminus).lon) / (2 * dtDays);

    const rahuTrop = getRahuTropical(T, useTrueNode);
    const rahuSid = norm360(rahuTrop - ayanamsa);
    const rahuSpeed = norm180(getRahuTropical(Tplus, useTrueNode) - getRahuTropical(Tminus, useTrueNode)) / (2 * dtDays);

    const ketuSid = norm360(rahuSid + 180);

    const planets = {};
    planets.Sun = {
      id: 'Sun',
      siderealLon: sunSid,
      tropicalLon: sunTrop,
      speed: sunSpeed,
      retrograde: false,
      combust: false,
      sunOrb: 0
    };

    planets.Moon = {
      id: 'Moon',
      siderealLon: moonSid,
      tropicalLon: moonTrop,
      speed: moonSpeed,
      retrograde: false,
      combust: angDiff(moonSid, sunSid) <= COMBUSTION_ORBS.Moon.direct,
      sunOrb: angDiff(moonSid, sunSid)
    };

    ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'].forEach((name) => {
      const curr = getPlanetGeocentricLon(name, T);
      const prev = getPlanetGeocentricLon(name, Tminus);
      const next = getPlanetGeocentricLon(name, Tplus);
      const speed = norm180(next.lon - prev.lon) / (2 * dtDays);
      const isRetro = speed < 0;
      const sidLon = norm360(curr.lon - ayanamsa);
      const orbToSun = angDiff(sidLon, sunSid);
      const orbLimit = isRetro ? COMBUSTION_ORBS[name].retro : COMBUSTION_ORBS[name].direct;
      planets[name] = {
        id: name,
        siderealLon: sidLon,
        tropicalLon: curr.lon,
        speed: speed,
        retrograde: isRetro,
        combust: orbToSun <= orbLimit,
        sunOrb: orbToSun
      };
    });

    planets.Rahu = {
      id: 'Rahu',
      siderealLon: rahuSid,
      tropicalLon: rahuTrop,
      speed: rahuSpeed,
      retrograde: true, // Nodes move mean-retrograde
      combust: false,
      sunOrb: angDiff(rahuSid, sunSid)
    };

    planets.Ketu = {
      id: 'Ketu',
      siderealLon: ketuSid,
      tropicalLon: norm360(rahuTrop + 180),
      speed: rahuSpeed,
      retrograde: true,
      combust: false,
      sunOrb: angDiff(ketuSid, sunSid)
    };

    // Enrich each planet with Rashi, Degree in Sign, Nakshatra, Pada
    Object.keys(planets).forEach((k) => {
      const p = planets[k];
      p.rashiIndex = Math.floor(p.siderealLon / 30);
      p.degInSign = p.siderealLon % 30;
      p.dms = formatDMS(p.degInSign, false);
      const nakSize = 360 / 27; // 13.333333...°
      const padaSize = nakSize / 4; // 3.333333...°
      p.nakshatraIndex = Math.floor(p.siderealLon / nakSize) % 27;
      p.pada = Math.floor((p.siderealLon % nakSize) / padaSize) + 1;
    });

    // Moon elongation for Paksha & Tithi
    const moonSunDiff = norm360(moonSid - sunSid);
    const isWaxing = moonSunDiff < 180;
    const paksha = isWaxing ? 'Shukla Paksha (Waxing)' : 'Krishna Paksha (Waning)';
    const pakshaStrengthPct = Math.round((isWaxing ? (moonSunDiff / 180) : ((360 - moonSunDiff) / 180)) * 100);

    return {
      jd,
      ayanamsa,
      ayanamsaDMS: formatDMS(ayanamsa, true),
      ayanamsaMode,
      ascendant: ascData.siderealAsc,
      ascRashiIndex: Math.floor(ascData.siderealAsc / 30),
      ascDegInSign: ascData.siderealAsc % 30,
      ascDMS: formatDMS(ascData.siderealAsc % 30, false),
      ascNakshatraIndex: Math.floor(ascData.siderealAsc / (360 / 27)) % 27,
      ascPada: Math.floor((ascData.siderealAsc % (360 / 27)) / (360 / 108)) + 1,
      mc: ascData.siderealMC,
      planets,
      moonSunDiff,
      isWaxing,
      paksha,
      pakshaStrengthPct
    };
  }

  /**
   * Compute Panchang & Muhurat Windows for a given JD, lat, lon, tzOffset
   */
  const TITHI_NAMES = [
    'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami',
    'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami',
    'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Purnima',
    'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami',
    'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami',
    'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Amavasya'
  ];

  const NITYA_YOGAS = [
    'Vishkumbha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana', 'Atiganda', 'Sukarma',
    'Dhriti', 'Shoola', 'Ganda', 'Vriddhi', 'Dhruva', 'Vyaghata', 'Harshana',
    'Vajra', 'Siddhi', 'Vyatipata', 'Variyan', 'Parigha', 'Shiva', 'Siddha',
    'Sadhya', 'Shubha', 'Shukla', 'Brahma', 'Indra', 'Vaidhriti'
  ];

  const VARA_INFO = [
    { name: 'Ravivara (Sunday)', lord: 'Sun', deity: 'Surya' },
    { name: 'Somavara (Monday)', lord: 'Moon', deity: 'Chandra / Shiva' },
    { name: 'Mangalavara (Tuesday)', lord: 'Mars', deity: 'Mangala / Hanuman' },
    { name: 'Budhavara (Wednesday)', lord: 'Mercury', deity: 'Budha / Vishnu' },
    { name: 'Guruvara (Thursday)', lord: 'Jupiter', deity: 'Brihaspati / Dakshinamurthy' },
    { name: 'Shukravara (Friday)', lord: 'Venus', deity: 'Shukra / Lakshmi' },
    { name: 'Shanivara (Saturday)', lord: 'Saturn', deity: 'Shani / Bhairava' }
  ];

  function calculatePanchang(jd, latDeg, lonDeg, tzOffsetHours, ayanamsaMode) {
    const pos = calculatePositions(jd, latDeg, lonDeg, { ayanamsaMode });
    const sunLon = pos.planets.Sun.siderealLon;
    const moonLon = pos.planets.Moon.siderealLon;
    const diff = norm360(moonLon - sunLon);

    const tithiNum = Math.floor(diff / 12) + 1; // 1..30
    const tithiName = TITHI_NAMES[tithiNum - 1];
    const pakshaShort = tithiNum <= 15 ? 'Shukla' : 'Krishna';

    const nakIndex = pos.planets.Moon.nakshatraIndex;
    const pada = pos.planets.Moon.pada;

    const yogaVal = norm360(sunLon + moonLon);
    const yogaIndex = Math.floor(yogaVal / (360 / 27)) % 27;

    const karanaIndex = Math.floor(diff / 6); // 0..59
    let karanaName;
    if (karanaIndex === 0) karanaName = 'Kimstughna';
    else if (karanaIndex >= 57) {
      karanaName = ['Shakuni', 'Chatushpada', 'Naga'][karanaIndex - 57];
    } else {
      const movable = ['Bava', 'Balava', 'Kaulava', 'Taitila', 'Gara', 'Vanija', 'Vishti (Bhadra)'];
      karanaName = movable[(karanaIndex - 1) % 7];
    }

    const parts = jdToDateParts(jd, tzOffsetHours);
    const vara = VARA_INFO[parts.weekday];

    // Approximate Sunrise / Sunset via Solar Declination & Equation of Time
    const T = (jd - 2451545.0) / 36525.0;
    const sunTrop = getSunTropical(T).lon * D2R;
    const eps = getObliquity(T) * D2R;
    const decl = Math.asin(Math.sin(eps) * Math.sin(sunTrop));
    const latR = latDeg * D2R;
    let cosH = (Math.cos(90.833 * D2R) - Math.sin(latR) * Math.sin(decl)) / (Math.cos(latR) * Math.cos(decl));
    cosH = Math.max(-0.99, Math.min(0.99, cosH));
    const H_deg = Math.acos(cosH) * R2D;
    const dayLengthHours = (2 * H_deg) / 15.0;

    // Solar noon in local standard time
    const eotMin = -7.655 * Math.sin(sunTrop) + 9.873 * Math.sin(2 * sunTrop + 3.588);
    const solarNoonLocal = 12.0 + (tzOffsetHours * 15 - lonDeg) / 15.0 - (eotMin / 60.0);
    const sunrise = solarNoonLocal - dayLengthHours / 2.0;
    const sunset = solarNoonLocal + dayLengthHours / 2.0;

    const fmtHr = (hr) => {
      let h = hr % 24;
      if (h < 0) h += 24;
      const hh = Math.floor(h);
      const mm = Math.floor((h - hh) * 60);
      const ampm = hh >= 12 ? 'PM' : 'AM';
      const h12 = (hh % 12) === 0 ? 12 : (hh % 12);
      return `${String(h12).padStart(2, '0')}:${String(mm).padStart(2, '0')} ${ampm}`;
    };

    const eighth = dayLengthHours / 8.0;
    // Rahu Kaal slot (1-indexed eighth of daytime) by weekday 0=Sun..6=Sat: [8, 2, 7, 5, 6, 4, 3]
    const rahuSlot = [8, 2, 7, 5, 6, 4, 3][parts.weekday];
    const rahuStart = sunrise + (rahuSlot - 1) * eighth;
    const rahuEnd = rahuStart + eighth;

    // Yamaganda & Gulika Kaal slots by weekday 0=Sun..6=Sat
    const yamaSlot = [5, 4, 3, 2, 1, 7, 6][parts.weekday];
    const yamaStart = sunrise + (yamaSlot - 1) * eighth;
    const yamaEnd = yamaStart + eighth;

    const gulikaSlot = [7, 6, 5, 4, 3, 2, 1][parts.weekday];
    const gulikaStart = sunrise + (gulikaSlot - 1) * eighth;
    const gulikaEnd = gulikaStart + eighth;

    // Abhijit Muhurat: centered on solar noon (±24 min)
    const abhijitStart = solarNoonLocal - 0.4;
    const abhijitEnd = solarNoonLocal + 0.4;

    // Brahma Muhurat: 96 min to 48 min before sunrise
    const brahmaStart = sunrise - 1.6;
    const brahmaEnd = sunrise - 0.8;

    return {
      dateStr: formatDateParts(parts),
      bsDate: adToBs(parts.year, parts.month, parts.day),
      parts,
      vara,
      tithi: { number: tithiNum, name: tithiName, paksha: pakshaShort },
      nakshatraIndex: nakIndex,
      pada,
      yoga: NITYA_YOGAS[yogaIndex],
      karana: karanaName,
      sunriseStr: fmtHr(sunrise),
      sunsetStr: fmtHr(sunset),
      abhijitWindow: `${fmtHr(abhijitStart)} – ${fmtHr(abhijitEnd)}`,
      brahmaWindow: `${fmtHr(brahmaStart)} – ${fmtHr(brahmaEnd)}`,
      rahuKaalWindow: `${fmtHr(rahuStart)} – ${fmtHr(rahuEnd)}`,
      yamagandaWindow: `${fmtHr(yamaStart)} – ${fmtHr(yamaEnd)}`,
      gulikaWindow: `${fmtHr(gulikaStart)} – ${fmtHr(gulikaEnd)}`,
      positions: pos
    };
  }

  /**
   * Astronomical A.D. -> Bikram Sambat (B.S.) Converter calibrated to Nepal Sidereal Sankranti
   */
  const BS_MONTHS = [
    { name: 'Baishakh', devanagari: 'बैशाख' },
    { name: 'Jestha', devanagari: 'जेठ' },
    { name: 'Ashadh', devanagari: 'असार' },
    { name: 'Shrawan', devanagari: 'साउन' },
    { name: 'Bhadra', devanagari: 'भदौ' },
    { name: 'Ashwin', devanagari: 'असोज' },
    { name: 'Kartik', devanagari: 'कार्तिक' },
    { name: 'Mangsir', devanagari: 'मंसिर' },
    { name: 'Poush', devanagari: 'पुष' },
    { name: 'Magh', devanagari: 'माघ' },
    { name: 'Falgun', devanagari: 'फागुन' },
    { name: 'Chaitra', devanagari: 'चैत' }
  ];

  function getSolarSignForBS(year, month, day) {
    const jd = toJulianDayUTC(year, month, day, 12, 0, 0, 5.75);
    const T = (jd - 2451545.0) / 36525.0;
    const sunTrop = getSunTropical(T).lon;
    const ayan = getAyanamsa(jd, 'lahiri');
    return Math.floor(norm360(sunTrop - ayan) / 30);
  }

  function adToBs(year, month, day) {
    const targetJD = toJulianDayUTC(year, month, day, 12, 0, 0, 5.75);
    const sunSign = getSolarSignForBS(year, month, day);
    let bsDay = 1;
    for (let i = 1; i <= 33; i++) {
      const p = jdToDateParts(targetJD - i, 5.75);
      if (getSolarSignForBS(p.year, p.month, p.day) === sunSign) {
        bsDay += 1;
      } else {
        break;
      }
    }
    const bsYear = (month < 4 || (month === 4 && sunSign === 11)) ? (year + 56) : (year + 57);
    const mObj = BS_MONTHS[sunSign];
    const parts = jdToDateParts(targetJD, 5.75);
    const varaNep = ['आइतबार', 'सोमबार', 'मंगलबार', 'बुधबार', 'बिहीबार', 'शुक्रबार', 'शनिबार'][parts.weekday];
    const varaEn = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][parts.weekday];
    return {
      year: bsYear,
      month: sunSign + 1,
      monthName: mObj.name,
      monthDevanagari: mObj.devanagari,
      day: bsDay,
      weekdayEn: varaEn,
      weekdayNep: varaNep,
      formatted: `${bsYear} ${mObj.name} ${bsDay} B.S. (${varaEn})`,
      formattedDevanagari: `${bsYear} ${mObj.devanagari} ${bsDay} (${varaNep})`
    };
  }

  /**
   * Inverse Bikram Sambat (B.S.) -> A.D. Converter using Sidereal Solar Sankranti
   */
  function findBsMonthStartJD(bsYear, bsMonth1to12) {
    let jd = toJulianDayUTC(bsYear - 57, 4, 14, 12, 0, 0, 5.75) + (bsMonth1to12 - 1) * 30.44 + 14;
    for (let iter = 0; iter < 15; iter++) {
      const p = jdToDateParts(jd, 5.75);
      const cur = adToBs(p.year, p.month, p.day);
      const monthDiff = (bsYear - cur.year) * 12 + (bsMonth1to12 - cur.month);
      if (monthDiff === 0) {
        return jd - (cur.day - 1);
      }
      jd += monthDiff * 30.44 - (cur.day - 15);
    }
    return jd;
  }

  function getBsMonthDays(bsYear, bsMonth1to12) {
    const startJD = findBsMonthStartJD(bsYear, bsMonth1to12);
    let days = 28;
    for (let d = 29; d <= 32; d++) {
      const p = jdToDateParts(startJD + (d - 1), 5.75);
      const check = adToBs(p.year, p.month, p.day);
      if (check.year === bsYear && check.month === bsMonth1to12 && check.day === d) {
        days = d;
      } else {
        break;
      }
    }
    return days;
  }

  function bsToAd(bsYear, bsMonth1to12, bsDay) {
    const startJD = findBsMonthStartJD(bsYear, bsMonth1to12);
    const maxDays = getBsMonthDays(bsYear, bsMonth1to12);
    const clampedDay = Math.max(1, Math.min(maxDays, Number(bsDay) || 1));
    const targetJD = startJD + (clampedDay - 1);
    const adParts = jdToDateParts(targetJD, 5.75);
    return {
      year: adParts.year,
      month: adParts.month,
      day: adParts.day,
      clampedBsDay: clampedDay,
      maxBsDays: maxDays
    };
  }

  /**
   * City presets (Global + South Asia)
   */
  const CITY_PRESETS = [
    { id: 'kathmandu', name: 'Kathmandu, Nepal', lat: 27.7172, lon: 85.3240, tz: 5.75, tzLabel: '+05:45' },
    { id: 'pokhara', name: 'Pokhara, Nepal', lat: 28.2096, lon: 83.9856, tz: 5.75, tzLabel: '+05:45' },
    { id: 'lalitpur', name: 'Lalitpur (Patan), Nepal', lat: 27.6588, lon: 85.3247, tz: 5.75, tzLabel: '+05:45' },
    { id: 'bhaktapur', name: 'Bhaktapur, Nepal', lat: 27.6710, lon: 85.4298, tz: 5.75, tzLabel: '+05:45' },
    { id: 'biratnagar', name: 'Biratnagar, Nepal', lat: 26.4525, lon: 87.2718, tz: 5.75, tzLabel: '+05:45' },
    { id: 'chitwan', name: 'Bharatpur (Chitwan), Nepal', lat: 27.6833, lon: 84.4333, tz: 5.75, tzLabel: '+05:45' },
    { id: 'janakpur', name: 'Janakpur, Nepal', lat: 26.7271, lon: 85.9407, tz: 5.75, tzLabel: '+05:45' },
    { id: 'new_delhi', name: 'New Delhi, India', lat: 28.6139, lon: 77.2090, tz: 5.5, tzLabel: '+05:30' },
    { id: 'varanasi', name: 'Varanasi (Kashi), India', lat: 25.3176, lon: 82.9739, tz: 5.5, tzLabel: '+05:30' },
    { id: 'mumbai', name: 'Mumbai, India', lat: 19.0760, lon: 72.8777, tz: 5.5, tzLabel: '+05:30' },
    { id: 'bengaluru', name: 'Bengaluru, India', lat: 12.9716, lon: 77.5946, tz: 5.5, tzLabel: '+05:30' },
    { id: 'kolkata', name: 'Kolkata, India', lat: 22.5726, lon: 88.3639, tz: 5.5, tzLabel: '+05:30' },
    { id: 'chennai', name: 'Chennai, India', lat: 13.0827, lon: 80.2707, tz: 5.5, tzLabel: '+05:30' },
    { id: 'hyderabad', name: 'Hyderabad, India', lat: 17.3850, lon: 78.4867, tz: 5.5, tzLabel: '+05:30' },
    { id: 'pune', name: 'Pune, India', lat: 18.5204, lon: 73.8567, tz: 5.5, tzLabel: '+05:30' },
    { id: 'jaipur', name: 'Jaipur, India', lat: 26.9124, lon: 75.7873, tz: 5.5, tzLabel: '+05:30' },
    { id: 'ahmedabad', name: 'Ahmedabad, India', lat: 23.0225, lon: 72.5714, tz: 5.5, tzLabel: '+05:30' },
    { id: 'lucknow', name: 'Lucknow, India', lat: 26.8467, lon: 80.9462, tz: 5.5, tzLabel: '+05:30' },
    { id: 'patna', name: 'Patna, India', lat: 25.5941, lon: 85.1376, tz: 5.5, tzLabel: '+05:30' },
    { id: 'dhaka', name: 'Dhaka, Bangladesh', lat: 23.8103, lon: 90.4125, tz: 6.0, tzLabel: '+06:00' },
    { id: 'colombo', name: 'Colombo, Sri Lanka', lat: 6.9271, lon: 79.8612, tz: 5.5, tzLabel: '+05:30' },
    { id: 'dubai', name: 'Dubai, UAE', lat: 25.2048, lon: 55.2708, tz: 4.0, tzLabel: '+04:00' },
    { id: 'london', name: 'London, UK', lat: 51.5074, lon: -0.1278, tz: 0.0, tzLabel: '+00:00' },
    { id: 'berlin', name: 'Berlin, Germany', lat: 52.5200, lon: 13.4050, tz: 1.0, tzLabel: '+01:00' },
    { id: 'paris', name: 'Paris, France', lat: 48.8566, lon: 2.3522, tz: 1.0, tzLabel: '+01:00' },
    { id: 'new_york', name: 'New York, USA', lat: 40.7128, lon: -74.0060, tz: -5.0, tzLabel: '-05:00' },
    { id: 'toronto', name: 'Toronto, Canada', lat: 43.6532, lon: -79.3832, tz: -5.0, tzLabel: '-05:00' },
    { id: 'san_francisco', name: 'San Francisco, USA', lat: 37.7749, lon: -122.4194, tz: -8.0, tzLabel: '-08:00' },
    { id: 'bangkok', name: 'Bangkok, Thailand', lat: 13.7563, lon: 100.5018, tz: 7.0, tzLabel: '+07:00' },
    { id: 'singapore', name: 'Singapore', lat: 1.3521, lon: 103.8198, tz: 8.0, tzLabel: '+08:00' },
    { id: 'tokyo', name: 'Tokyo, Japan', lat: 35.6762, lon: 139.6503, tz: 9.0, tzLabel: '+09:00' },
    { id: 'sydney', name: 'Sydney, Australia', lat: -33.8688, lon: 151.2093, tz: 10.0, tzLabel: '+10:00' },
    { id: 'melbourne', name: 'Melbourne, Australia', lat: -37.8136, lon: 144.9631, tz: 10.0, tzLabel: '+10:00' }
  ];

  global.JyotishEphemeris = {
    norm360,
    norm180,
    angDiff,
    formatDMS,
    toJulianDayUTC,
    jdToDateParts,
    formatDateParts,
    formatDateTimeParts,
    getAyanamsa,
    getAscendant,
    calculatePositions,
    calculatePanchang,
    adToBs,
    bsToAd,
    getBsMonthDays,
    BS_MONTHS,
    CITY_PRESETS,
    COMBUSTION_ORBS
  };
})(window);
