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
    1:  { pts: '220,40 310,130 220,220 130,130', cx: 220, cy: 130, rashiPos: [220, 62], housePos: [220, 200], gocharPos: [220, 18], gocharAnchor: 'middle' },
    2:  { pts: '40,40 220,40 130,130',          cx: 130, cy: 78,  rashiPos: [130, 52], housePos: [130, 116], gocharPos: [130, 18], gocharAnchor: 'middle' },
    3:  { pts: '40,40 130,130 40,220',          cx: 78,  cy: 130, rashiPos: [52, 130], housePos: [112, 130], gocharPos: [30, 130], gocharAnchor: 'end' },
    4:  { pts: '40,220 130,130 220,220 130,310',cx: 130, cy: 220, rashiPos: [62, 220], housePos: [200, 220], gocharPos: [30, 220], gocharAnchor: 'end' },
    5:  { pts: '40,220 130,310 40,400',         cx: 78,  cy: 310, rashiPos: [52, 310], housePos: [112, 310], gocharPos: [30, 310], gocharAnchor: 'end' },
    6:  { pts: '40,400 130,310 220,400',        cx: 130, cy: 362, rashiPos: [130, 388],housePos: [130, 328], gocharPos: [130, 424], gocharAnchor: 'middle' },
    7:  { pts: '130,310 220,220 310,310 220,400',cx: 220,cy: 310, rashiPos: [220, 388],housePos: [220, 242], gocharPos: [220, 424], gocharAnchor: 'middle' },
    8:  { pts: '220,400 310,310 400,400',       cx: 310, cy: 362, rashiPos: [310, 388],housePos: [310, 328], gocharPos: [310, 424], gocharAnchor: 'middle' },
    9:  { pts: '400,400 310,310 400,220',       cx: 362, cy: 310, rashiPos: [388, 310],housePos: [328, 310], gocharPos: [410, 310], gocharAnchor: 'start' },
    10: { pts: '220,220 310,130 400,220 310,310',cx: 310,cy: 220, rashiPos: [378, 220],housePos: [242, 220], gocharPos: [410, 220], gocharAnchor: 'start' },
    11: { pts: '400,220 310,130 400,40',        cx: 362, cy: 130, rashiPos: [388, 130],housePos: [328, 130], gocharPos: [410, 130], gocharAnchor: 'start' },
    12: { pts: '400,40 310,130 220,40',         cx: 310, cy: 78,  rashiPos: [310, 52], housePos: [310, 116], gocharPos: [310, 18], gocharAnchor: 'middle' }
  };

  function renderNorthIndianChart(container, kundali, options) {
    const opts = options || {};
    const vargaKey = opts.vargaKey || 'D1';
    const lockedHouse = opts.lockedHouse || null;
    const showGochar = Boolean(opts.showGochar);
    const gocharData = opts.gocharData || null;
    const aspectFilters = opts.aspectFilters || { supportive: true, karmic: true, friction: true, shadow: true };
    const aspectDisplayMode = opts.aspectDisplayMode || 'selected';

    const varga = kundali.vargas[vargaKey];
    const ascSign = varga.ascSign;

    // Group planets by house 1..12 for this Varga
    const housePlanets = {};
    for (let h = 1; h <= 12; h++) housePlanets[h] = [];
    Lore.PLANET_ORDER.forEach((pid) => {
      const vp = varga.planets[pid];
      housePlanets[vp.house].push(kundali.planets[pid]);
    });

    // Owned houses highlight & 4-Color Aspect Vectors
    const ownedHighlights = new Set();
    const aspectVectors = [];
    const incomingRingTargets = new Set();

    if (vargaKey === 'D1') {
      if (aspectDisplayMode === 'all') {
        for (let h = 1; h <= 12; h++) {
          kundali.houses[h - 1].outgoingAspects.forEach((out) => {
            if (aspectFilters[out.aspectCategory] !== false) {
              aspectVectors.push({
                from: out.fromHouse,
                to: out.toHouse,
                category: out.aspectCategory,
                color: out.aspectColor,
                dashed: out.aspectDashed,
                offsetShort: out.offsetShort,
                planet: out.fromPlanet,
                incoming: false
              });
            }
          });
        }
      } else if (lockedHouse) {
        const lockedSign = (ascSign + lockedHouse - 1) % 12;
        const lockedLord = Lore.RASHIS[lockedSign].ruler;
        housePlanets[lockedHouse].forEach((p) => {
          p.funcNature.ruledHouses.forEach((rh) => ownedHighlights.add(rh));
        });
        kundali.planets[lockedLord].funcNature.ruledHouses.forEach((rh) => ownedHighlights.add(rh));

        kundali.houses[lockedHouse - 1].outgoingAspects.forEach((out) => {
          if (aspectFilters[out.aspectCategory] !== false) {
            aspectVectors.push({
              from: out.fromHouse,
              to: out.toHouse,
              category: out.aspectCategory,
              color: out.aspectColor,
              dashed: out.aspectDashed,
              offsetShort: out.offsetShort,
              planet: out.fromPlanet,
              incoming: false
            });
          }
        });
        kundali.houses[lockedHouse - 1].incomingAspects.forEach((inc) => {
          if (aspectFilters[inc.aspectCategory] !== false) {
            incomingRingTargets.add(inc.fromHouse);
            aspectVectors.push({
              from: inc.fromHouse,
              to: lockedHouse,
              category: inc.aspectCategory,
              color: inc.aspectColor,
              dashed: inc.aspectDashed,
              offsetShort: inc.offsetShort,
              planet: inc.fromPlanet,
              incoming: true
            });
          }
        });
      }
    } else if (lockedHouse && vargaKey === 'Chandra') {
      const lockedSign = (ascSign + lockedHouse - 1) % 12;
      const lockedLord = Lore.RASHIS[lockedSign].ruler;
      housePlanets[lockedHouse].forEach((p) => p.funcNature.ruledHouses.forEach((rh) => ownedHighlights.add(rh)));
      kundali.planets[lockedLord].funcNature.ruledHouses.forEach((rh) => ownedHighlights.add(rh));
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

    // Build SVG markup with Crisp Directional Dart Arrowheads (userSpaceOnUse + Halo)
    let svg = `<svg class="kundali-svg" viewBox="-34 -12 508 464" xmlns="http://www.w3.org/2000/svg" aria-label="North Indian Kundali Chart">
      <defs>
        <marker id="arrow-supportive" markerUnits="userSpaceOnUse" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="12" markerHeight="12" orient="auto">
          <path d="M 1 1.5 L 11 6 L 1 10.5 L 3.4 6 z" fill="#10B981" stroke="#FFFFFF" stroke-width="0.9" stroke-linejoin="round" />
        </marker>
        <marker id="arrow-karmic" markerUnits="userSpaceOnUse" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="12" markerHeight="12" orient="auto">
          <path d="M 1 1.5 L 11 6 L 1 10.5 L 3.4 6 z" fill="#7C3AED" stroke="#FFFFFF" stroke-width="0.9" stroke-linejoin="round" />
        </marker>
        <marker id="arrow-friction" markerUnits="userSpaceOnUse" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="12" markerHeight="12" orient="auto">
          <path d="M 1 1.5 L 11 6 L 1 10.5 L 3.4 6 z" fill="#DC2626" stroke="#FFFFFF" stroke-width="0.9" stroke-linejoin="round" />
        </marker>
        <marker id="arrow-shadow" markerUnits="userSpaceOnUse" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="12" markerHeight="12" orient="auto">
          <path d="M 1 1.5 L 11 6 L 1 10.5 L 3.4 6 z" fill="#0891B2" stroke="#FFFFFF" stroke-width="0.9" stroke-linejoin="round" />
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
      const res = housePlanets[h];

      // Empty House border tint with dominant incoming filtered aspect color
      const filteredInc = vargaKey === 'D1'
        ? kundali.houses[h - 1].incomingAspects.filter((a) => aspectFilters[a.aspectCategory] !== false)
        : [];
      const emptyDominant = (!res.length && filteredInc.length) ? filteredInc[0] : null;
      const cls = `house-poly${isLocked ? ' locked' : ''}${isOwned ? ' owned-highlight' : ''}`;
      const inlineStroke = (!isLocked && emptyDominant)
        ? ` style="stroke:${emptyDominant.aspectColor}; stroke-width:2;"`
        : '';

      svg += `<polygon class="${cls}" points="${g.pts}" data-house="${h}"${inlineStroke} />`;
      // Rashi number (1..12)
      svg += `<text class="chart-rashi-num" x="${g.rashiPos[0]}" y="${g.rashiPos[1]}" text-anchor="middle" dominant-baseline="middle">${signIdx + 1}</text>`;
      // Subtle Bhava number
      svg += `<text class="chart-house-num" x="${g.housePos[0]}" y="${g.housePos[1]}" text-anchor="middle" dominant-baseline="middle">H${h}</text>`;

      if (res.length) {
        const isKendra = (h === 1 || h === 4 || h === 7 || h === 10);
        const isSideTri = (h === 3 || h === 5 || h === 9 || h === 11);
        const perRow = isKendra ? 3 : (isSideTri && res.length <= 3 ? 1 : 2);
        const rows = [];
        for (let i = 0; i < res.length; i += perRow) {
          rows.push(res.slice(i, i + perRow));
        }
        const rowStep = (!isKendra && rows.length >= 2) ? 15 : 17.5;
        const chipSize = (!isKendra && res.length >= 3) ? 'font-size="11.5"' : 'font-size="13.5"';
        const startY = g.cy - ((rows.length - 1) * rowStep) / 2;
        rows.forEach((row, rIdx) => {
          const y = startY + rIdx * rowStep;
          const span = row.map((p) => {
            const tags = [];
            if (p.retrograde && p.id !== 'Rahu' && p.id !== 'Ketu') tags.push('R');
            if (p.combust) tags.push('C');
            const suffix = tags.length ? `(${tags.join('')})` : '';
            const c = p.aspectColor || '#10B981';
            return `<tspan fill="${c}" ${chipSize} font-weight="700" class="chart-planet-chip" data-planet="${p.id}" data-house="${h}">●${p.info.abbr}${suffix}</tspan>`;
          }).join(' ');
          svg += `<text x="${g.cx}" y="${y}" text-anchor="middle" dominant-baseline="middle">${span}</text>`;
        });
      } else if (filteredInc.length) {
        // Empty House: compact incoming aspect pills (up to 2 lines cleanly fitted)
        const shownInc = filteredInc.slice(0, 3);
        const startY = g.cy - ((shownInc.length - 1) * 11) / 2;
        shownInc.forEach((inc, iIdx) => {
          const y = startY + iIdx * 11.5;
          const pAbbr = Lore.PLANETS[inc.fromPlanet].abbr;
          svg += `<text x="${g.cx}" y="${y}" text-anchor="middle" dominant-baseline="middle" font-family="JetBrains Mono, monospace" font-size="8.2" font-weight="700" fill="${inc.aspectColor}" pointer-events="none">← ${pAbbr} ${inc.offsetShort}</text>`;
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
    svg += `<text x="220" y="220" text-anchor="middle" dominant-baseline="middle" font-family="Cinzel, serif" font-size="10" font-weight="700" fill="var(--marigold-bright)" pointer-events="none">${vargaKey}</text>`;

    // Non-overlapping parallel curved SVG Drishti arcs + aspect badges
    if (aspectVectors.length) {
      svg += `<g pointer-events="none">`;
      if (lockedHouse) {
        const lg = HOUSES_GEOM[lockedHouse];
        svg += `<circle cx="${lg.cx}" cy="${lg.cy}" r="22" fill="none" stroke="var(--saffron)" stroke-width="1.5" stroke-opacity="0.45" stroke-dasharray="3 3" />`;
      }
      // Group vectors sharing same unordered endpoints so multi-planet & bidirectional arcs separate cleanly
      const corridorGroups = {};
      aspectVectors.forEach((vec) => {
        const pairKey = [Math.min(vec.from, vec.to), Math.max(vec.from, vec.to)].join('-');
        if (!corridorGroups[pairKey]) corridorGroups[pairKey] = [];
        corridorGroups[pairKey].push(vec);
      });

      Object.keys(corridorGroups).forEach((pairKey) => {
        const group = corridorGroups[pairKey];
        group.forEach((vec, idx) => {
          const fromG = HOUSES_GEOM[vec.from];
          const toG = HOUSES_GEOM[vec.to];
          const dx = toG.cx - fromG.cx;
          const dy = toG.cy - fromG.cy;
          const len = Math.hypot(dx, dy) || 1;
          // Unit normal perpendicular to chord so parallel multi-planet arcs never collide
          const nx = -dy / len;
          const ny = dx / len;
          const baseCurve = vec.incoming ? -26 : 24;
          const spread = (idx - (group.length - 1) / 2) * 28;
          const offsetMag = baseCurve + spread;
          const mx = (fromG.cx + toG.cx) / 2 + nx * offsetMag;
          const my = (fromG.cy + toG.cy) / 2 + ny * offsetMag;

          // Pull endpoints along the actual curve tangents so origin dot sits cleanly inside FROM house
          // and arrowhead stops cleanly inside TO house without burying text
          const sdx = mx - fromG.cx;
          const sdy = my - fromG.cy;
          const slen = Math.hypot(sdx, sdy) || 1;
          const edx = toG.cx - mx;
          const edy = toG.cy - my;
          const elen = Math.hypot(edx, edy) || 1;

          const padS = 14;
          const padE = 18;
          const sx = fromG.cx + (sdx / slen) * padS;
          const sy = fromG.cy + (sdy / slen) * padS;
          const ex = toG.cx - (edx / elen) * padE;
          const ey = toG.cy - (edy / elen) * padE;

          const dash = vec.dashed ? '5 4' : 'none';
          const opacity = vec.incoming ? '0.82' : (aspectDisplayMode === 'all' ? '0.62' : '0.94');
          const sw = vec.incoming ? '1.9' : (aspectDisplayMode === 'all' ? '1.6' : '2.3');
          const catTitle = vec.category === 'supportive' ? 'Good / Supportive' : (vec.category === 'karmic' ? 'Effort / Karmic' : (vec.category === 'friction' ? 'Challenging / Drive' : 'Sudden / Unconventional'));
          const pAbbr = (Lore.PLANETS[vec.planet] && Lore.PLANETS[vec.planet].abbr) || vec.planet.slice(0, 2);

          svg += `<g class="chart-aspect-vec">`;
          svg += `<title>${vec.planet} (H${vec.from}) → ${vec.offsetShort} ${catTitle} gaze into H${vec.to}</title>`;
          // Subtle white halo underneath for crisp visibility across polygon lines
          svg += `<path d="M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}" fill="none" stroke="var(--bg-surface)" stroke-width="${(Number(sw) + 2.2).toFixed(1)}" stroke-opacity="0.65" stroke-linecap="round" />`;
          // Colored directional arrow path
          svg += `<path d="M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}" fill="none" stroke="${vec.color}" stroke-width="${sw}" stroke-opacity="${opacity}" stroke-dasharray="${dash}" stroke-linecap="round" marker-end="url(#arrow-${vec.category})" />`;
          // Origin anchor dot inside FROM house so user immediately sees where the arrow starts
          svg += `<circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="4.1" fill="${vec.color}" stroke="#FFFFFF" stroke-width="1.3" />`;

          // Planet + Aspect badge on curve arc (always clear in selected mode, and clean when uncrowded in all mode)
          if (aspectDisplayMode !== 'all' || group.length <= 2) {
            const t = vec.incoming ? 0.44 : 0.56;
            const bx = (1 - t) * (1 - t) * sx + 2 * (1 - t) * t * mx + t * t * ex;
            const by = (1 - t) * (1 - t) * sy + 2 * (1 - t) * t * my + t * t * ey;
            const pillLabel = aspectDisplayMode === 'all' ? `${pAbbr} ${vec.offsetShort}` : `${pAbbr} ${vec.offsetShort}`;
            svg += `<rect x="${(bx - 18).toFixed(1)}" y="${(by - 7.5).toFixed(1)}" width="36" height="15" rx="7.5" fill="${vec.color}" stroke="#FFFFFF" stroke-width="0.9" fill-opacity="0.96" />`;
            svg += `<text x="${bx.toFixed(1)}" y="${(by + 0.5).toFixed(1)}" text-anchor="middle" dominant-baseline="middle" font-family="JetBrains Mono, monospace" font-size="7.2" font-weight="700" fill="#FFFFFF">${pillLabel}</text>`;
          }
          svg += `</g>`;
        });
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
