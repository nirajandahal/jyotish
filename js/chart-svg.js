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

  const HOUSE_SHORT_LABELS = {
    1: 'Self', 2: 'Wealth', 3: 'Effort', 4: 'Home',
    5: 'Mind', 6: 'Health', 7: 'Partner', 8: 'Change',
    9: 'Luck', 10: 'Career', 11: 'Gains', 12: 'Rest'
  };

  // Exact North Indian Diamond House Geometry inside 440x440 inner chart square (40..400, center 220,220)
  // ViewBox -32 -12 504 464 gives generous room for outer Gochar (Transit) chips without edge clipping
  const HOUSES_GEOM = {
    1:  { pts: '220,40 310,130 220,220 130,130', cx: 220, cy: 124, rashiPos: [220, 54],  housePos: [220, 196], gocharPos: [220, 18], gocharAnchor: 'middle' },
    2:  { pts: '40,40 220,40 130,130',          cx: 130, cy: 78,  rashiPos: [130, 47],  housePos: [130, 113], gocharPos: [130, 18], gocharAnchor: 'middle', stackedLabel: true },
    3:  { pts: '40,40 130,130 40,220',          cx: 74,  cy: 130, rashiPos: [52, 80],   housePos: [58, 176],  gocharPos: [30, 130], gocharAnchor: 'end', stackedLabel: true },
    4:  { pts: '40,220 130,130 220,220 130,310',cx: 116, cy: 220, rashiPos: [54, 220],  housePos: [192, 220], gocharPos: [30, 220], gocharAnchor: 'end', stackedLabel: true },
    5:  { pts: '40,220 130,310 40,400',         cx: 74,  cy: 310, rashiPos: [52, 260],  housePos: [58, 356],  gocharPos: [30, 310], gocharAnchor: 'end', stackedLabel: true },
    6:  { pts: '40,400 130,310 220,400',        cx: 130, cy: 362, rashiPos: [130, 393], housePos: [130, 327], gocharPos: [130, 424], gocharAnchor: 'middle', stackedLabel: true },
    7:  { pts: '130,310 220,220 310,310 220,400',cx: 220,cy: 316, rashiPos: [220, 386], housePos: [220, 244], gocharPos: [220, 424], gocharAnchor: 'middle' },
    8:  { pts: '220,400 310,310 400,400',       cx: 310, cy: 362, rashiPos: [310, 393], housePos: [310, 327], gocharPos: [310, 424], gocharAnchor: 'middle', stackedLabel: true },
    9:  { pts: '400,400 310,310 400,220',       cx: 366, cy: 310, rashiPos: [388, 260], housePos: [382, 356], gocharPos: [410, 310], gocharAnchor: 'start', stackedLabel: true },
    10: { pts: '220,220 310,130 400,220 310,310',cx: 324,cy: 220, rashiPos: [386, 220], housePos: [248, 220], gocharPos: [410, 220], gocharAnchor: 'start', stackedLabel: true },
    11: { pts: '400,220 310,130 400,40',        cx: 366, cy: 130, rashiPos: [388, 80],  housePos: [382, 176], gocharPos: [410, 130], gocharAnchor: 'start', stackedLabel: true },
    12: { pts: '400,40 310,130 220,40',         cx: 310, cy: 78,  rashiPos: [310, 47],  housePos: [310, 113], gocharPos: [310, 18], gocharAnchor: 'middle', stackedLabel: true }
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
      if (vp && kundali.planets[pid]) {
        housePlanets[vp.house].push(kundali.planets[pid]);
      }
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
          if (p.funcNature && p.funcNature.ruledHouses) p.funcNature.ruledHouses.forEach((rh) => ownedHighlights.add(rh));
        });
        if (kundali.planets[lockedLord] && kundali.planets[lockedLord].funcNature) {
          kundali.planets[lockedLord].funcNature.ruledHouses.forEach((rh) => ownedHighlights.add(rh));
        }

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
      housePlanets[lockedHouse].forEach((p) => {
        if (p.funcNature && p.funcNature.ruledHouses) p.funcNature.ruledHouses.forEach((rh) => ownedHighlights.add(rh));
      });
      if (kundali.planets[lockedLord] && kundali.planets[lockedLord].funcNature) {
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

    // Tight viewBox when Gochar outer labels are off so the diamond fills visually larger
    const nViewBox = showGochar ? '-34 -12 508 464' : '24 24 392 392';
    let svg = `<svg class="kundali-svg" viewBox="${nViewBox}" xmlns="http://www.w3.org/2000/svg" aria-label="North Indian Kundali Chart">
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
      // House number + plain-English life meaning label
      const hShort = HOUSE_SHORT_LABELS[h] || '';
      if (g.stackedLabel) {
        svg += `<text class="chart-house-num" x="${g.housePos[0]}" y="${g.housePos[1] - 3.5}" text-anchor="middle" dominant-baseline="middle">H${h}</text>`;
        svg += `<text class="chart-house-label" x="${g.housePos[0]}" y="${g.housePos[1] + 5}" text-anchor="middle" dominant-baseline="middle">${hShort}</text>`;
      } else {
        svg += `<text class="chart-house-num" x="${g.housePos[0]}" y="${g.housePos[1]}" text-anchor="middle" dominant-baseline="middle">H${h} · ${hShort}</text>`;
      }

      if (res.length) {
        const isKendra = (h === 1 || h === 4 || h === 7 || h === 10);
        const isSideTri = (h === 3 || h === 5 || h === 9 || h === 11);
        const perRow = isKendra ? 3 : (isSideTri && res.length <= 3 ? 1 : 2);
        const rows = [];
        for (let i = 0; i < res.length; i += perRow) {
          rows.push(res.slice(i, i + perRow));
        }
        const rowStep = (!isKendra && rows.length >= 3) ? 13.8 : ((!isKendra && rows.length >= 2) ? 15.5 : 18.5);
        const chipSize = isKendra
          ? (res.length >= 4 ? 'font-size="13.5"' : (res.length >= 3 ? 'font-size="14.5"' : 'font-size="16"'))
          : (res.length >= 5 ? 'font-size="10.8"' : (res.length >= 3 ? 'font-size="12.2"' : 'font-size="13.8"'));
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

      const placedPills = [];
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

          // Planet + Aspect badge on curve arc (choose clear t along arc that avoids house centers & other pills)
          if (aspectDisplayMode !== 'all' || group.length <= 2) {
            const tCandidates = vec.incoming ? [0.46, 0.34, 0.62, 0.25, 0.72] : [0.54, 0.36, 0.66, 0.25, 0.74];
            let bx = 0, by = 0;
            for (let ci = 0; ci < tCandidates.length; ci++) {
              const t = tCandidates[ci];
              const cx = (1 - t) * (1 - t) * sx + 2 * (1 - t) * t * mx + t * t * ex;
              const cy = (1 - t) * (1 - t) * sy + 2 * (1 - t) * t * my + t * t * ey;
              const hitsHouse = Object.keys(HOUSES_GEOM).some((hk) => {
                const hg = HOUSES_GEOM[hk];
                return Math.abs(cx - hg.cx) < 34 && Math.abs(cy - hg.cy) < 22;
              });
              const hitsPill = placedPills.some((p) => Math.abs(cx - p.x) < 38 && Math.abs(cy - p.y) < 17);
              bx = cx;
              by = cy;
              if (!hitsHouse && !hitsPill) break;
            }
            placedPills.push({ x: bx, y: by });
            const pillLabel = `${pAbbr} ${vec.offsetShort}`;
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

  /**
   * Standard South Indian Fixed-Sign 4x4 Perimeter Square Chart
   * Clockwise from top-left Pisces (11): Pi, Ar, Ta, Ge | Ca, Le | Vi, Li, Sc, Sg | Cp, Aq
   */
  const SOUTH_SIGN_CELLS = {
    11: { x: 40,  y: 40 },
    0:  { x: 130, y: 40 },
    1:  { x: 220, y: 40 },
    2:  { x: 310, y: 40 },
    3:  { x: 310, y: 130 },
    4:  { x: 310, y: 220 },
    5:  { x: 310, y: 310 },
    6:  { x: 220, y: 310 },
    7:  { x: 130, y: 310 },
    8:  { x: 40,  y: 310 },
    9:  { x: 40,  y: 220 },
    10: { x: 40,  y: 130 }
  };

  function renderSouthIndianChart(container, kundali, opts = {}) {
    const vargaKey = opts.vargaKey || 'D1';
    const varga = kundali.vargas[vargaKey] || kundali.vargas.D1;
    const ascSign = varga.ascSign;
    const lockedHouse = opts.lockedHouse || null;
    const showGochar = Boolean(opts.showGochar && opts.gocharData);
    const gocharData = opts.gocharData || null;
    const aspectFilters = opts.aspectFilters || { supportive: true, karmic: true, friction: true, shadow: true };
    const aspectDisplayMode = opts.aspectDisplayMode || 'selected';

    // Map signIdx (0..11) -> houseNum (1..12) and resident planets
    const signPlanets = {};
    for (let s = 0; s < 12; s++) signPlanets[s] = [];
    Lore.PLANET_ORDER.forEach((pid) => {
      const vp = varga.planets[pid];
      if (vp) signPlanets[vp.signIdx].push(kundali.planets[pid]);
    });

    const houseToGeom = (hNum) => {
      const s = (ascSign + hNum - 1) % 12;
      const cell = SOUTH_SIGN_CELLS[s];
      return { cx: cell.x + 45, cy: cell.y + 45, signIdx: s };
    };

    const ownedHighlights = new Set();
    const aspectVectors = [];
    if (vargaKey === 'D1' && kundali.houses && kundali.houses[0] && kundali.houses[0].outgoingAspects) {
      if (aspectDisplayMode === 'all') {
        for (let h = 1; h <= 12; h++) {
          kundali.houses[h - 1].outgoingAspects.forEach((out) => {
            if (aspectFilters[out.aspectCategory] !== false) {
              aspectVectors.push({
                from: out.fromHouse, to: out.toHouse, category: out.aspectCategory,
                color: out.aspectColor, dashed: out.aspectDashed, offsetShort: out.offsetShort,
                planet: out.fromPlanet, incoming: false
              });
            }
          });
        }
      } else if (lockedHouse) {
        const lockedSign = (ascSign + lockedHouse - 1) % 12;
        const lockedLord = Lore.RASHIS[lockedSign].ruler;
        signPlanets[lockedSign].forEach((p) => {
          if (p.funcNature) p.funcNature.ruledHouses.forEach((rh) => ownedHighlights.add(rh));
        });
        if (kundali.planets[lockedLord] && kundali.planets[lockedLord].funcNature) {
          kundali.planets[lockedLord].funcNature.ruledHouses.forEach((rh) => ownedHighlights.add(rh));
        }
        kundali.houses[lockedHouse - 1].outgoingAspects.forEach((out) => {
          if (aspectFilters[out.aspectCategory] !== false) {
            aspectVectors.push({
              from: out.fromHouse, to: out.toHouse, category: out.aspectCategory,
              color: out.aspectColor, dashed: out.aspectDashed, offsetShort: out.offsetShort,
              planet: out.fromPlanet, incoming: false
            });
          }
        });
        kundali.houses[lockedHouse - 1].incomingAspects.forEach((inc) => {
          if (aspectFilters[inc.aspectCategory] !== false) {
            aspectVectors.push({
              from: inc.fromHouse, to: lockedHouse, category: inc.aspectCategory,
              color: inc.aspectColor, dashed: inc.aspectDashed, offsetShort: inc.offsetShort,
              planet: inc.fromPlanet, incoming: true
            });
          }
        });
      }
    }

    const gocharBySign = {};
    if (showGochar && gocharData) {
      for (let s = 0; s < 12; s++) gocharBySign[s] = [];
      Lore.PLANET_ORDER.forEach((pid) => {
        const tp = gocharData.transitHouses[pid];
        if (tp) gocharBySign[tp.rashiIndex].push(tp);
      });
    }

    const sViewBox = showGochar ? '-16 -12 472 464' : '34 34 372 372';
    let svg = `<svg class="kundali-svg south-indian-svg" viewBox="${sViewBox}" xmlns="http://www.w3.org/2000/svg" aria-label="South Indian Kundali Chart">
      <defs>
        <marker id="s-arrow-supportive" markerUnits="userSpaceOnUse" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="11" markerHeight="11" orient="auto">
          <path d="M 1 1.5 L 11 6 L 1 10.5 L 3.4 6 z" fill="#10B981" stroke="#FFFFFF" stroke-width="0.9" stroke-linejoin="round" />
        </marker>
        <marker id="s-arrow-karmic" markerUnits="userSpaceOnUse" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="11" markerHeight="11" orient="auto">
          <path d="M 1 1.5 L 11 6 L 1 10.5 L 3.4 6 z" fill="#7C3AED" stroke="#FFFFFF" stroke-width="0.9" stroke-linejoin="round" />
        </marker>
        <marker id="s-arrow-friction" markerUnits="userSpaceOnUse" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="11" markerHeight="11" orient="auto">
          <path d="M 1 1.5 L 11 6 L 1 10.5 L 3.4 6 z" fill="#DC2626" stroke="#FFFFFF" stroke-width="0.9" stroke-linejoin="round" />
        </marker>
        <marker id="s-arrow-shadow" markerUnits="userSpaceOnUse" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="11" markerHeight="11" orient="auto">
          <path d="M 1 1.5 L 11 6 L 1 10.5 L 3.4 6 z" fill="#0891B2" stroke="#FFFFFF" stroke-width="0.9" stroke-linejoin="round" />
        </marker>
      </defs>`;

    // Center 2x2 info sanctuary (130, 130, 180x180)
    const lagnaRashi = Lore.RASHIS[ascSign];
    const centerTitle = opts.centerTitle || `${vargaKey} Chart`;
    const centerSub = opts.centerSub || `${lagnaRashi.id} Asc`;
    svg += `<rect x="130" y="130" width="180" height="180" fill="var(--bg-surface-inset)" stroke="var(--chart-stroke)" stroke-width="1.3" pointer-events="none" />`;
    svg += `<text x="220" y="206" text-anchor="middle" dominant-baseline="middle" font-family="Cinzel, serif" font-size="14" font-weight="700" fill="var(--marigold-bright)" pointer-events="none">${centerTitle}</text>`;
    svg += `<text x="220" y="228" text-anchor="middle" dominant-baseline="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="600" fill="var(--text-secondary)" pointer-events="none">${centerSub}</text>`;
    svg += `<text x="220" y="248" text-anchor="middle" dominant-baseline="middle" font-family="JetBrains Mono, monospace" font-size="9" fill="var(--text-muted)" pointer-events="none">South Indian (Fixed)</text>`;

    // 12 Fixed-Sign Squares
    for (let s = 0; s < 12; s++) {
      const cell = SOUTH_SIGN_CELLS[s];
      const hNum = ((s - ascSign + 12) % 12) + 1;
      const isAsc = s === ascSign;
      const isLocked = lockedHouse === hNum;
      const isOwned = ownedHighlights.has(hNum) && !isLocked;
      const res = signPlanets[s];
      const rashi = Lore.RASHIS[s];
      const cls = `house-poly${isLocked ? ' locked' : ''}${isOwned ? ' owned-highlight' : ''}`;

      svg += `<rect class="${cls}" x="${cell.x}" y="${cell.y}" width="90" height="90" data-house="${hNum}" />`;

      // Traditional diagonal Ascendant corner slash in Lagna cell
      if (isAsc) {
        svg += `<line x1="${cell.x}" y1="${cell.y + 22}" x2="${cell.x + 22}" y2="${cell.y}" stroke="var(--saffron)" stroke-width="1.8" pointer-events="none" />`;
        svg += `<text x="${cell.x + 7}" y="${cell.y + 9}" font-family="JetBrains Mono, monospace" font-size="7.2" font-weight="800" fill="var(--saffron)" pointer-events="none">As</text>`;
      }

      // Sign abbr top-right + House number & plain meaning along bottom
      svg += `<text class="chart-rashi-num" x="${cell.x + 83}" y="${cell.y + 12}" text-anchor="end" dominant-baseline="middle">${rashi.id.slice(0, 3)}</text>`;
      svg += `<text class="chart-house-num" x="${cell.x + 45}" y="${cell.y + 80}" text-anchor="middle" dominant-baseline="middle">H${hNum} · ${HOUSE_SHORT_LABELS[hNum] || ''}</text>`;

      if (res.length) {
        const perRow = 2;
        const rows = [];
        for (let i = 0; i < res.length; i += perRow) rows.push(res.slice(i, i + perRow));
        const rowStep = rows.length >= 3 ? 15 : 18.5;
        const chipSize = res.length >= 5 ? 'font-size="12"' : (res.length >= 3 ? 'font-size="13.8"' : 'font-size="15.5"');
        const startY = (cell.y + 46) - ((rows.length - 1) * rowStep) / 2;
        rows.forEach((row, rIdx) => {
          const y = startY + rIdx * rowStep;
          const span = row.map((p) => {
            const tags = [];
            if (p.retrograde && p.id !== 'Rahu' && p.id !== 'Ketu') tags.push('R');
            if (p.combust) tags.push('C');
            const suffix = tags.length ? `(${tags.join('')})` : '';
            const c = p.aspectColor || '#10B981';
            return `<tspan fill="${c}" ${chipSize} font-weight="700" class="chart-planet-chip" data-planet="${p.id}" data-house="${hNum}">●${p.info.abbr}${suffix}</tspan>`;
          }).join(' ');
          svg += `<text x="${cell.x + 45}" y="${y}" text-anchor="middle" dominant-baseline="middle">${span}</text>`;
        });
      }

      if (showGochar && gocharBySign[s] && gocharBySign[s].length) {
        const items = gocharBySign[s].map((tp) => Lore.PLANETS[tp.id].abbr).join(' ');
        svg += `<text class="chart-transit-chip" x="${cell.x + 6}" y="${cell.y + 80}" text-anchor="start" dominant-baseline="middle">T:${items}</text>`;
      }
    }

    // Crisp Directional Aspect Arrows across Perimeter Cells
    if (aspectVectors.length) {
      svg += `<g pointer-events="none">`;
      aspectVectors.forEach((vec, idx) => {
        const fg = houseToGeom(vec.from);
        const tg = houseToGeom(vec.to);
        const dx = tg.cx - fg.cx;
        const dy = tg.cy - fg.cy;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;
        const offset = (vec.incoming ? -18 : 18) + ((idx % 3) - 1) * 14;
        const mx = (fg.cx + tg.cx) / 2 + nx * offset;
        const my = (fg.cy + tg.cy) / 2 + ny * offset;
        const sx = fg.cx + ((mx - fg.cx) / (Math.hypot(mx - fg.cx, my - fg.cy) || 1)) * 12;
        const sy = fg.cy + ((my - fg.cy) / (Math.hypot(mx - fg.cx, my - fg.cy) || 1)) * 12;
        const ex = tg.cx - ((tg.cx - mx) / (Math.hypot(tg.cx - mx, tg.cy - my) || 1)) * 16;
        const ey = tg.cy - ((tg.cy - my) / (Math.hypot(tg.cx - mx, tg.cy - my) || 1)) * 16;
        const dash = vec.dashed ? '5 4' : 'none';
        const sw = vec.incoming ? '1.8' : '2.1';
        svg += `<path d="M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}" fill="none" stroke="${vec.color}" stroke-width="${sw}" stroke-opacity="0.86" stroke-dasharray="${dash}" marker-end="url(#s-arrow-${vec.category})" />`;
        svg += `<circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="3.6" fill="${vec.color}" stroke="#FFFFFF" stroke-width="1.2" />`;
      });
      svg += `</g>`;
    }

    svg += `</svg>`;
    container.innerHTML = svg;

    container.querySelectorAll('.house-poly').forEach((poly) => {
      const hNum = Number(poly.getAttribute('data-house'));
      poly.addEventListener('mouseenter', (ev) => { if (opts.onHouseHover) opts.onHouseHover(hNum, ev, vargaKey); });
      poly.addEventListener('mousemove', (ev) => { if (opts.onHouseMove) opts.onHouseMove(ev); });
      poly.addEventListener('mouseleave', (ev) => {
        const rel = ev.relatedTarget;
        if (rel && rel.closest && rel.closest('[data-planet]')) return;
        if (opts.onHouseLeave) opts.onHouseLeave();
      });
      poly.addEventListener('click', () => { if (opts.onHouseClick) opts.onHouseClick(hNum); });
    });

    container.querySelectorAll('[data-planet]').forEach((el) => {
      const pid = el.getAttribute('data-planet');
      const hNum = Number(el.getAttribute('data-house'));
      el.addEventListener('mouseenter', (ev) => { if (opts.onPlanetHover) opts.onPlanetHover(pid, hNum, ev, vargaKey); });
      el.addEventListener('mousemove', (ev) => { if (opts.onHouseMove) opts.onHouseMove(ev); });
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

  function renderChart(container, kundali, opts = {}) {
    if (opts.chartStyle === 'south') {
      return renderSouthIndianChart(container, kundali, opts);
    }
    return renderNorthIndianChart(container, kundali, opts);
  }

  /**
   * Minimalist Editorial Circular Birth-Sky Wheel SVG (for Front Door Right Column)
   * Plots the 12 Sidereal Rashis and all 9 Grahas at exact sidereal longitudes around birth year.
   */
  function renderBirthSkyWheel(container, kundali, meta = {}) {
    if (!container || !kundali || !kundali.planets) return;
    const yearLabel = String((kundali.birthInput && kundali.birthInput.year) || meta.year || '—');
    const isUnk = Boolean(meta.unknownTime || (kundali.birthInput && kundali.birthInput.unknownTime));
    const cx = 200;
    const cy = 200;
    const rOuter = 182;
    const rInnerZod = 144;
    const rOrbit = 104;
    const rCore = 54;

    const toXY = (deg, rad) => {
      // Sidereal 0° Mesha at top (-90°), progressing clockwise cleanly around wheel
      const a = ((deg - 90) * Math.PI) / 180;
      return [cx + rad * Math.cos(a), cy + rad * Math.sin(a)];
    };

    let svg = `<svg class="birth-sky-wheel-svg" viewBox="0 0 400 400" role="img" aria-label="The sidereal sky on your birth date (${yearLabel})">`;

    // Subtle concentric rings
    svg += `<circle cx="${cx}" cy="${cy}" r="${rOuter}" fill="var(--chart-fill)" stroke="var(--border-strong)" stroke-width="1.2" />`;
    svg += `<circle cx="${cx}" cy="${cy}" r="${rInnerZod}" fill="none" stroke="var(--border-subtle)" stroke-width="1" />`;
    svg += `<circle cx="${cx}" cy="${cy}" r="${rOrbit}" fill="none" stroke="var(--border-subtle)" stroke-width="0.9" stroke-dasharray="3 4" />`;
    svg += `<circle cx="${cx}" cy="${cy}" r="${rCore}" fill="var(--bg-surface)" stroke="var(--saffron)" stroke-width="1.4" />`;

    // 12 Zodiac spoke lines & Vedic symbols
    for (let s = 0; s < 12; s++) {
      const deg0 = s * 30;
      const [x1, y1] = toXY(deg0, rInnerZod);
      const [x2, y2] = toXY(deg0, rOuter);
      svg += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="var(--border-subtle)" stroke-width="0.9" />`;
      const rashi = Lore.RASHIS[s];
      const [lx, ly] = toXY(deg0 + 15, (rInnerZod + rOuter) / 2);
      svg += `<text x="${lx.toFixed(1)}" y="${(ly - 5).toFixed(1)}" text-anchor="middle" dominant-baseline="middle" font-size="11" fill="var(--text-secondary)">${rashi.symbol}</text>`;
      svg += `<text x="${lx.toFixed(1)}" y="${(ly + 8).toFixed(1)}" text-anchor="middle" dominant-baseline="middle" font-family="JetBrains Mono, monospace" font-size="7.5" fill="var(--text-muted)">${rashi.english.slice(0, 3).toUpperCase()}</text>`;
    }

    // Optional Horizon / Lagna tick when birth time is known
    if (!isUnk && kundali.positions && Number.isFinite(kundali.positions.ascendant)) {
      const ascDeg = kundali.positions.ascendant;
      const [ax1, ay1] = toXY(ascDeg, rCore + 4);
      const [ax2, ay2] = toXY(ascDeg, rInnerZod - 3);
      svg += `<line x1="${ax1.toFixed(1)}" y1="${ay1.toFixed(1)}" x2="${ax2.toFixed(1)}" y2="${ay2.toFixed(1)}" stroke="var(--saffron)" stroke-width="1.3" stroke-dasharray="3 3" opacity="0.7" />`;
      const [alx, aly] = toXY(ascDeg, rInnerZod - 13);
      svg += `<text x="${alx.toFixed(1)}" y="${aly.toFixed(1)}" text-anchor="middle" dominant-baseline="middle" font-family="JetBrains Mono, monospace" font-size="7.5" font-weight="700" fill="var(--saffron)">ASC</text>`;
    }

    // Sort planets by longitude and gently nudge crowded glyphs on radial/angular spacing
    const placed = Lore.PLANET_ORDER.map((pid) => {
      const p = kundali.planets[pid];
      return { pid, p, lon: p.siderealLon, drawDeg: p.siderealLon, rOffset: 0 };
    }).sort((a, b) => a.lon - b.lon);

    for (let i = 1; i < placed.length; i++) {
      if (Math.abs(placed[i].drawDeg - placed[i - 1].drawDeg) < 12) {
        placed[i].rOffset = placed[i - 1].rOffset === 0 ? 18 : -18;
      }
    }
    if (placed.length > 1 && (360 - placed[placed.length - 1].drawDeg + placed[0].drawDeg) < 12) {
      placed[0].rOffset = -18;
    }

    placed.forEach(({ pid, p, drawDeg, rOffset }) => {
      const rad = rOrbit + rOffset;
      const [px, py] = toXY(drawDeg, rad);
      const [tx, ty] = toXY(p.siderealLon, rInnerZod);
      svg += `<line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${tx.toFixed(1)}" y2="${ty.toFixed(1)}" stroke="${p.info.color}" stroke-width="0.7" opacity="0.35" />`;
      svg += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="12" fill="var(--bg-surface)" stroke="${p.info.color}" stroke-width="1.25" />`;
      svg += `<text x="${px.toFixed(1)}" y="${(py + 0.5).toFixed(1)}" text-anchor="middle" dominant-baseline="middle" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700" fill="${p.info.color}">${p.info.abbr}</text>`;
      svg += `<title>${pid} in ${p.rashi.english} (${p.dms})</title>`;
    });

    // Center Year Medallion
    svg += `<text x="${cx}" y="${cy - 4}" text-anchor="middle" dominant-baseline="middle" font-family="Cormorant Garamond, Georgia, serif" font-size="28" font-weight="700" fill="var(--text-primary)">${yearLabel}</text>`;
    svg += `<text x="${cx}" y="${cy + 17}" text-anchor="middle" dominant-baseline="middle" font-family="JetBrains Mono, monospace" font-size="8" font-weight="600" letter-spacing="0.08em" fill="var(--saffron)">${kundali.planets.Moon.rashi.english.toUpperCase()} MOON</text>`;
    svg += `</svg>`;

    container.innerHTML = svg;
  }

  global.JyotishChartSVG = {
    renderNorthIndianChart,
    renderSouthIndianChart,
    renderBirthSkyWheel,
    renderChart,
    HOUSES_GEOM
  };
})(window);
