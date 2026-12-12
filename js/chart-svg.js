/**
 * Jyotish Vidya Peeth — Interactive North Indian Diamond Kundali SVG Renderer
 * Supports:
 * - All 8 Varga charts (D1, Chandra, D9, D10, D2, D7, D4, D12)
 * - Hover Tooltip with Bhava/Rashi/Lord/Planets
 * - Click-Lock House Predictor with SVG Drishti (Aspect) Vectors:
 *     * Gold solid arrows for Benefic Drishti
 *     * Crimson dashed arrows for Malefic/Karmic Drishti
 *     * Saffron highlight for houses owned by locked house's resident(s) or lord
 * - Live Gochar (Transit) Overlay outside the 12 birth houses
 */
(function (global) {
  'use strict';

  const Lore = global.JyotishLore;

  // Exact North Indian Diamond House Geometry inside 440x440 inner chart square (40..400, center 220,220)
  // ViewBox -32 -12 504 464 gives generous room for outer Gochar (Transit) chips without edge clipping
  const HOUSES_GEOM = {
    1:  { pts: '220,40 310,130 220,220 130,130', cx: 220, cy: 130, rashiPos: [220, 64], housePos: [220, 198], gocharPos: [220, 18], gocharAnchor: 'middle' },
    2:  { pts: '40,40 220,40 130,130',          cx: 130, cy: 76,  rashiPos: [130, 56], housePos: [130, 114], gocharPos: [130, 18], gocharAnchor: 'middle' },
    3:  { pts: '40,40 130,130 40,220',          cx: 76,  cy: 130, rashiPos: [58, 130], housePos: [110, 130], gocharPos: [30, 130], gocharAnchor: 'end' },
    4:  { pts: '40,220 130,130 220,220 130,310',cx: 130, cy: 220, rashiPos: [64, 220], housePos: [198, 220], gocharPos: [30, 220], gocharAnchor: 'end' },
    5:  { pts: '40,220 130,310 40,400',         cx: 76,  cy: 310, rashiPos: [58, 310], housePos: [110, 310], gocharPos: [30, 310], gocharAnchor: 'end' },
    6:  { pts: '40,400 130,310 220,400',        cx: 130, cy: 364, rashiPos: [130, 386],housePos: [130, 330], gocharPos: [130, 424], gocharAnchor: 'middle' },
    7:  { pts: '130,310 220,220 310,310 220,400',cx: 220,cy: 310, rashiPos: [220, 386],housePos: [220, 244], gocharPos: [220, 424], gocharAnchor: 'middle' },
    8:  { pts: '220,400 310,310 400,400',       cx: 310, cy: 364, rashiPos: [310, 386],housePos: [310, 330], gocharPos: [310, 424], gocharAnchor: 'middle' },
    9:  { pts: '400,400 310,310 400,220',       cx: 364, cy: 310, rashiPos: [382, 310],housePos: [330, 310], gocharPos: [410, 310], gocharAnchor: 'start' },
    10: { pts: '220,220 310,130 400,220 310,310',cx: 310,cy: 220, rashiPos: [376, 220],housePos: [244, 220], gocharPos: [410, 220], gocharAnchor: 'start' },
    11: { pts: '400,220 310,130 400,40',        cx: 364, cy: 130, rashiPos: [382, 130],housePos: [330, 130], gocharPos: [410, 130], gocharAnchor: 'start' },
    12: { pts: '400,40 310,130 220,40',         cx: 310, cy: 76,  rashiPos: [310, 56], housePos: [310, 114], gocharPos: [310, 18], gocharAnchor: 'middle' }
  };

  function renderNorthIndianChart(container, kundali, options) {
    const opts = options || {};
    const vargaKey = opts.vargaKey || 'D1';
    const lockedHouse = opts.lockedHouse || null;
    const showGochar = Boolean(opts.showGochar);
    const gocharData = opts.gocharData || null;

    const varga = kundali.vargas[vargaKey];
    const ascSign = varga.ascSign;

    // Group planets by house 1..12 for this Varga
    const housePlanets = {};
    for (let h = 1; h <= 12; h++) housePlanets[h] = [];
    Lore.PLANET_ORDER.forEach((pid) => {
      const vp = varga.planets[pid];
      housePlanets[vp.house].push(kundali.planets[pid]);
    });

    // Owned houses highlight when lockedHouse is set (in D1 / Chandra)
    const ownedHighlights = new Set();
    const aspectVectors = [];
    if (lockedHouse && (vargaKey === 'D1' || vargaKey === 'Chandra')) {
      const lockedSign = (ascSign + lockedHouse - 1) % 12;
      const lockedLord = Lore.RASHIS[lockedSign].ruler;
      // Highlight houses ruled by resident planets of the locked house (or locked house lord's other sign)
      housePlanets[lockedHouse].forEach((p) => {
        p.funcNature.ruledHouses.forEach((rh) => ownedHighlights.add(rh));
        // Outgoing aspects from locked house planets (in D1)
        if (vargaKey === 'D1') {
          p.aspectedHouses.forEach((targetH) => {
            aspectVectors.push({ from: lockedHouse, to: targetH, type: p.aspectType, planet: p.id });
          });
        }
      });
      if (vargaKey === 'D1') {
        // Also highlight incoming aspects onto locked house
        kundali.houses[lockedHouse - 1].incomingAspects.forEach((inc) => {
          aspectVectors.push({ from: inc.fromHouse, to: lockedHouse, type: inc.type, planet: inc.fromPlanet, incoming: true });
        });
        // Highlight other sign ruled by locked house lord
        kundali.planets[lockedLord].funcNature.ruledHouses.forEach((rh) => ownedHighlights.add(rh));
      }
    }

    // Group Gochar transits by natal house
    const gocharByHouse = {};
    if (showGochar && gocharData) {
      for (let h = 1; h <= 12; h++) gocharByHouse[h] = [];
      Lore.PLANET_ORDER.forEach((pid) => {
        const tp = gocharData.transitHouses[pid];
        const targetH = (vargaKey === 'Chandra') ? tp.fromMoon : tp.fromLagna;
        gocharByHouse[targetH].push(tp);
      });
    }

    // Build SVG markup
    let svg = `<svg class="kundali-svg" viewBox="-34 -12 508 464" xmlns="http://www.w3.org/2000/svg" aria-label="North Indian Kundali Chart">
      <defs>
        <marker id="arrow-gold" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#FBBF24" />
        </marker>
        <marker id="arrow-crimson" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#EF4444" />
        </marker>
      </defs>`;

    // Outer frame glow when Gochar active
    if (showGochar) {
      svg += `<rect x="-28" y="-6" width="496" height="452" rx="16" fill="none" stroke="rgba(56, 189, 248, 0.35)" stroke-dasharray="4 4" />`;
    }

    // 12 House Polygons
    for (let h = 1; h <= 12; h++) {
      const g = HOUSES_GEOM[h];
      const signIdx = (ascSign + h - 1) % 12;
      const isLocked = lockedHouse === h;
      const isOwned = ownedHighlights.has(h) && !isLocked;
      const cls = `house-poly${isLocked ? ' locked' : ''}${isOwned ? ' owned-highlight' : ''}`;

      svg += `<polygon class="${cls}" points="${g.pts}" data-house="${h}" />`;
      // Rashi number (1..12)
      svg += `<text class="chart-rashi-num" x="${g.rashiPos[0]}" y="${g.rashiPos[1]}" text-anchor="middle" dominant-baseline="middle">${signIdx + 1}</text>`;
      // Subtle Bhava number in study mode / corner
      svg += `<text class="chart-house-num" x="${g.housePos[0]}" y="${g.housePos[1]}" text-anchor="middle" dominant-baseline="middle">H${h}</text>`;

      // Resident planets wrapped into tidy rows inside the house centroid (mobile-safe padding)
      const res = housePlanets[h];
      if (res.length) {
        const isKendra = (h === 1 || h === 4 || h === 7 || h === 10);
        const perRow = isKendra ? 3 : 2;
        const rows = [];
        for (let i = 0; i < res.length; i += perRow) {
          rows.push(res.slice(i, i + perRow));
        }
        const rowStep = (!isKendra && rows.length >= 2) ? 13 : 15;
        const chipSize = (!isKendra && res.length >= 3) ? 'font-size="10"' : 'font-size="11.5"';
        const startY = g.cy - ((rows.length - 1) * rowStep) / 2;
        const semanticPlanetColor = (p) => {
          if (['Jupiter', 'Venus', 'Mercury'].includes(p.id)) return p.id === 'Jupiter' ? '#FBBF24' : '#10B981';
          if (p.id === 'Moon') return '#34D399';
          if (p.id === 'Saturn' || p.id === 'Sun') return '#F59E0B';
          return '#FB7185';
        };
        rows.forEach((row, rIdx) => {
          const y = startY + rIdx * rowStep;
          const span = row.map((p) => {
            const tags = [];
            if (p.retrograde && p.id !== 'Rahu' && p.id !== 'Ketu') tags.push('R');
            if (p.combust) tags.push('C');
            const suffix = tags.length ? `(${tags.join('')})` : '';
            return `<tspan fill="${semanticPlanetColor(p)}" ${chipSize} class="chart-planet-chip" data-planet="${p.id}" data-house="${h}">${p.info.abbr}${suffix}</tspan>`;
          }).join(' ');
          svg += `<text x="${g.cx}" y="${y}" text-anchor="middle" dominant-baseline="middle">${span}</text>`;
        });
      }

      // Gochar (Transit) outer labels
      if (showGochar && gocharByHouse[h] && gocharByHouse[h].length) {
        const items = gocharByHouse[h].map((tp) => `${Lore.PLANETS[tp.id].abbr}${tp.retrograde && tp.id !== 'Rahu' && tp.id !== 'Ketu' ? 'R' : ''}`);
        if (items.length <= 2) {
          svg += `<text class="chart-transit-chip" x="${g.gocharPos[0]}" y="${g.gocharPos[1]}" text-anchor="${g.gocharAnchor}" dominant-baseline="middle">T: ${items.join(' ')}</text>`;
        } else {
          const line1 = `T: ${items.slice(0, 2).join(' ')}`;
          const line2 = items.slice(2).join(' ');
          svg += `<text class="chart-transit-chip" x="${g.gocharPos[0]}" y="${g.gocharPos[1] - 6}" text-anchor="${g.gocharAnchor}" dominant-baseline="middle">${line1}</text>`;
          svg += `<text class="chart-transit-chip" x="${g.gocharPos[0]}" y="${g.gocharPos[1] + 6}" text-anchor="${g.gocharAnchor}" dominant-baseline="middle">${line2}</text>`;
        }
      }
    }

    // Center Lagna / Varga watermark
    svg += `<circle cx="220" cy="220" r="14" fill="var(--bg-surface-elevated)" stroke="var(--chart-stroke)" stroke-width="1.3" pointer-events="none" />`;
    svg += `<text x="220" cy="220" y="220" text-anchor="middle" dominant-baseline="middle" font-family="Cinzel, serif" font-size="10" font-weight="700" fill="var(--marigold-bright)" pointer-events="none">${vargaKey}</text>`;

    // Draw SVG Drishti Vectors when a house is locked
    if (aspectVectors.length) {
      svg += `<g pointer-events="none">`;
      aspectVectors.forEach((vec, idx) => {
        const fromG = HOUSES_GEOM[vec.from];
        const toG = HOUSES_GEOM[vec.to];
        const isBenefic = vec.type === 'benefic';
        const stroke = isBenefic ? '#FBBF24' : '#EF4444';
        const dash = isBenefic ? 'none' : '5 4';
        const marker = isBenefic ? 'url(#arrow-gold)' : 'url(#arrow-crimson)';
        // Slight perpendicular curve offset so overlapping arrows remain readable
        const mx = (fromG.cx + toG.cx) / 2 + ((idx % 2 === 0 ? 1 : -1) * 14);
        const my = (fromG.cy + toG.cy) / 2 + ((idx % 3 === 0 ? -1 : 1) * 10);
        svg += `<path d="M ${fromG.cx} ${fromG.cy} Q ${mx} ${my} ${toG.cx} ${toG.cy}" fill="none" stroke="${stroke}" stroke-width="2" stroke-opacity="0.88" stroke-dasharray="${dash}" marker-end="${marker}" />`;
      });
      svg += `</g>`;
    }

    svg += `</svg>`;
    container.innerHTML = svg;

    // Attach house hover + click handlers
    const polys = container.querySelectorAll('.house-poly');
    polys.forEach((poly) => {
      const hNum = Number(poly.getAttribute('data-house'));
      poly.addEventListener('mouseenter', (ev) => {
        if (opts.onHouseHover) opts.onHouseHover(hNum, ev, vargaKey);
      });
      poly.addEventListener('mousemove', (ev) => {
        if (opts.onHouseMove) opts.onHouseMove(ev);
      });
      poly.addEventListener('mouseleave', (ev) => {
        const rel = ev.relatedTarget;
        if (rel && rel.closest && rel.closest('[data-planet]')) return;
        if (opts.onHouseLeave) opts.onHouseLeave();
      });
      poly.addEventListener('click', () => {
        if (opts.onHouseClick) opts.onHouseClick(hNum);
      });
    });

    // Attach planet hover + click-to-drawer handlers
    container.querySelectorAll('[data-planet]').forEach((el) => {
      const pid = el.getAttribute('data-planet');
      const hNum = Number(el.getAttribute('data-house'));
      el.addEventListener('mouseenter', (ev) => {
        if (opts.onPlanetHover) opts.onPlanetHover(pid, hNum, ev, vargaKey);
      });
      el.addEventListener('mousemove', (ev) => {
        if (opts.onHouseMove) opts.onHouseMove(ev);
      });
      el.addEventListener('mouseleave', (ev) => {
        const rel = ev.relatedTarget;
        if (rel && rel.closest && rel.closest('.house-poly')) {
          const destH = Number(rel.closest('.house-poly').getAttribute('data-house'));
          if (opts.onHouseHover && destH) opts.onHouseHover(destH, ev, vargaKey);
          return;
        }
        if (opts.onHouseLeave) opts.onHouseLeave();
      });
      el.addEventListener('click', (ev) => {
        ev.stopPropagation();
        if (opts.onPlanetClick) opts.onPlanetClick(pid);
      });
    });
  }

  global.JyotishChartSVG = {
    renderNorthIndianChart,
    HOUSES_GEOM
  };
})(window);
