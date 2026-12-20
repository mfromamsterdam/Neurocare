/* Animated visuals for the Benefits carousel.
   Each scene is an SVG drawn in the Figma frame's coordinates (977 x 637) and driven by
   render(t), with t in seconds since the scene started. The same code renders the website
   and the square video exports, so both always match. */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const C = { navy: '#262A42', cyan: '#1AC8ED', bg: '#F7F7F5', mint: '#F0F9F2', green: '#148566', ink: '#333', grey: '#707070' };
  const W = 977, H = 637;
  /* square framing used for mobile and for the video exports */
  const SQ = { x: 169, y: -1.5, s: 640 };

  /* ---------- timing helpers ---------- */
  const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const seg = (t, a, b) => cl((t - a) / (b - a));
  const eio = p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;      // ease in-out cubic
  const eo = p => 1 - Math.pow(1 - p, 3);                                          // ease out cubic
  const eoe = p => p === 1 ? 1 : 1 - Math.pow(2, -10 * p);                         // ease out expo
  const back = p => { const c = 1.4; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); };
  const lerp = (a, b, p) => a + (b - a) * p;

  /* ---------- icons (paths from Figma) ---------- */
  const IC = {
    apollo: '<path d="M9 6V10.5M4.5 1H13.5C14.5 1 15 1.5 15 2.5V4.5C15 5.5 14.5 6 13.5 6H4.5C3.5 6 3 5.5 3 4.5V2.5C3 1.5 3.5 1 4.5 1ZM5 19L8.9 16.5C9.63333 16.0333 9.63333 15.5667 8.9 15.1L4 12.3C2.5 11.64 3.3 9.76 5 10.1L15.2 11.5C16.4 11.7 17 12.4333 17 13.7V19H5Z" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
    screen: '<path d="M36.75 22.4062H23.25C23.0262 22.4062 22.8116 22.4951 22.6534 22.6534C22.4951 22.8116 22.4062 23.0262 22.4062 23.25V32.5312C22.4062 32.755 22.4951 32.9696 22.6534 33.1279C22.8116 33.2861 23.0262 33.375 23.25 33.375H36.75C36.9738 33.375 37.1884 33.2861 37.3466 33.1279C37.5049 32.9696 37.5938 32.755 37.5938 32.5312V23.25C37.5938 23.0262 37.5049 22.8116 37.3466 22.6534C37.1884 22.4951 36.9738 22.4062 36.75 22.4062Z M26.625 37.5938L30 33.375L33.375 37.5938" stroke="#148566" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
    user: '<path d="M30 28.8286C30.8951 28.8286 31.7535 28.473 32.3865 27.8401C33.0194 27.2072 33.375 26.3487 33.375 25.4536C33.375 24.5585 33.0194 23.7001 32.3865 23.0671C31.7535 22.4342 30.8951 22.0786 30 22.0786C29.1049 22.0786 28.2465 22.4342 27.6135 23.0671C26.9806 23.7001 26.625 24.5585 26.625 25.4536C26.625 26.3487 26.9806 27.2072 27.6135 27.8401C28.2465 28.473 29.1049 28.8286 30 28.8286Z M37.1594 37.2668C36.6369 35.7846 35.6675 34.5011 34.3848 33.5932C33.102 32.6853 31.5692 32.1978 29.9977 32.1978C28.4262 32.1978 26.8934 32.6853 25.6106 33.5932C24.3279 34.5011 23.3584 35.7846 22.8359 37.2668H37.1594Z" stroke="#148566" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
    layout: '<path d="M15 1H2.75C2.28587 1 1.84075 1.17559 1.51256 1.48816C1.18437 1.80072 1 2.22464 1 2.66667V14.3333C1 14.7754 1.18437 15.1993 1.51256 15.5118C1.84075 15.8244 2.28587 16 2.75 16H15C15.4641 16 15.9092 15.8244 16.2374 15.5118C16.5656 15.1993 16.75 14.7754 16.75 14.3333V2.66667C16.75 2.22464 16.5656 1.80072 16.2374 1.48816C15.9092 1.17559 15.4641 1 15 1Z M11.5 1V16 M6.25 1V16" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'
  };

  let uid = 0;
  const el = (tag, attrs = {}, html) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (html != null) e.innerHTML = html; return e; };
  const txt = (x, y, s, size, weight, fill, anchor = 'middle') => `<text x="${x}" y="${y}" font-family="R, Helvetica, Arial, sans-serif" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${s}</text>`;

  function base(square) {
    const id = 'ca' + (++uid);
    const vb = square ? `${SQ.x} ${SQ.y} ${SQ.s} ${SQ.s}` : `0 0 ${W} ${H}`;
    const svg = el('svg', { viewBox: vb, xmlns: NS, preserveAspectRatio: 'xMidYMid meet' });
    svg.style.display = 'block'; svg.style.width = '100%'; svg.style.height = '100%';
    svg.innerHTML = `<defs><filter id="${id}s" x="-30%" y="-30%" width="160%" height="190%"><feDropShadow dx="0" dy="15" stdDeviation="6" flood-color="#000" flood-opacity=".05"/></filter></defs>` +
      `<rect x="${square ? SQ.x : 0}" y="${square ? SQ.y : 0}" width="${square ? SQ.s : W}" height="${square ? SQ.s : H}" fill="${C.bg}"/>`;
    return { svg, id, sh: `url(#${id}s)` };
  }
  /* device node: navy dot with a background-coloured ring (so lines stop short), console icon */
  const node = () => `<circle r="40" fill="${C.navy}" stroke="${C.bg}" stroke-width="20"/><g transform="translate(-10,-10)">${IC.apollo}</g>`;
  /* vertical card (196 wide): icon, title, subtitle */
  const vcard = (sh, icon, t1, t2) => `<rect x="-98" y="-87.84" width="196" height="175.67" rx="14" fill="#fff" filter="${sh}"/>` +
    `<g transform="translate(-30,-63.84)">${`<circle cx="30" cy="30" r="30" fill="${C.mint}"/>` + icon}</g>` +
    txt(0, 27.4, t1, 19.937, 500, C.ink) + txt(0, 57, t2, 16, 400, C.grey);

  /* ======================================================================
     1. Devices orbit neurocare OS: 15 degrees every 2 seconds, continuous.
     ====================================================================== */
  function orbit(square) {
    const b = base(square), cx = 489, cy = 319, R = 220;
    const rot = el('g'); const lines = el('g'); const nodes = el('g');
    for (let i = 0; i < 4; i++) lines.appendChild(el('line', { x1: -R, y1: 0, x2: R, y2: 0, stroke: C.cyan, 'stroke-width': 2, transform: `rotate(${i * 45})` }));
    const ns = [];
    for (let i = 0; i < 8; i++) { const g = el('g', {}, node()); nodes.appendChild(g); ns.push(g); }
    rot.appendChild(lines);
    const wrap = el('g', { transform: `translate(${cx},${cy})` }); wrap.appendChild(rot); wrap.appendChild(nodes);
    const card = el('g', { transform: `translate(${cx},${cy})` }, vcard(b.sh, IC.screen, 'neurocare OS', 'Multiple clinics'));
    b.svg.appendChild(wrap); b.svg.appendChild(card);
    function render(t) {
      const a = t * 7.5;                        // 15deg / 2s
      rot.setAttribute('transform', `rotate(${a})`);
      ns.forEach((g, i) => { const r = (a + i * 45 - 90) * Math.PI / 180; g.setAttribute('transform', `translate(${(R * Math.cos(r)).toFixed(2)},${(R * Math.sin(r)).toFixed(2)})`); });
    }
    render(0);
    return { svg: b.svg, render, dur: 6, loop: true };   // 45deg symmetry: seamless every 6s
  }

  /* ======================================================================
     2. Patient connects to devices: the line travels to each device in turn,
        the device appears, one second pause, next one.
     ====================================================================== */
  function connect(square) {
    const b = base(square);
    const ny = 445.56, top = 266;
    const devs = [
      { x: 285.5, t: 'TMS Device 1', s: 'Treatment 7', d: `M489 ${top} V317 Q489 337 469 337 H306.5 Q286.5 337 286.5 357 V${ny}` },
      { x: 490.5, t: 'TMS Device 2', s: 'Treatment 8', d: `M489 ${top} V${ny}` },
      { x: 691.5, t: 'TMS Device 3', s: 'Treatment 9', d: `M489 ${top} V317 Q489 337 509 337 H670 Q690 337 690 357 V${ny}` }
    ];
    const lineG = el('g'), devG = el('g');
    devs.forEach(d => {
      d.p = el('path', { d: d.d, fill: 'none', stroke: C.cyan, 'stroke-width': 2, 'stroke-linejoin': 'round' }); lineG.appendChild(d.p);
      d.g = el('g', {}, `<g class="n">${node()}</g>` + txt(0, 62, d.t, 19.937, 500, C.ink) + txt(0, 94, d.s, 16, 400, C.grey));
      devG.appendChild(d.g);
    });
    const card = el('g', { transform: 'translate(489.5,177.84)' }, vcard(b.sh, IC.user, 'Anna Peterson', 'TMS Treatment'));
    b.svg.appendChild(lineG); b.svg.appendChild(devG); b.svg.appendChild(card);
    requestAnimationFrame(() => devs.forEach(d => { d.len = d.p.getTotalLength() || 400; }));
    const T = [[0.2, 0.9], [1.9, 2.6], [3.6, 4.3]];          // draw windows; 1s pause between steps
    const P = 7;                                            // loop period = slide length: build 0-4.65s, hold, reset 5.8-6.6s
    function render(t) {
      t = ((t % P) + P) % P;
      devs.forEach((d, i) => {
        const len = d.len || d.p.getTotalLength() || 400;
        /* outro: lines run back up to the card, devices fade away (last device first) */
        const o = eio(seg(t, 5.8 + (2 - i) * .08, 6.4 + (2 - i) * .08));
        const p = eio(seg(t, T[i][0], T[i][1])) * (1 - o);
        d.p.setAttribute('stroke-dasharray', `${len} ${len}`);
        d.p.setAttribute('stroke-dashoffset', (len * (1 - p)).toFixed(2));
        const q = seg(t, T[i][1] - .12, T[i][1] + .35);
        const s = (q > 0 ? lerp(.4, 1, back(q)) : .4) * (1 - .4 * o);
        d.g.setAttribute('opacity', (eo(q) * (1 - eo(o))).toFixed(3));
        d.g.setAttribute('transform', `translate(${d.x},${ny})`);
        d.g.querySelector('.n').setAttribute('transform', `scale(${s.toFixed(3)})`);
      });
    }
    render(0);
    return { svg: b.svg, render, dur: P, loop: true };
  }

  /* ======================================================================
     3. One protocol becomes four treatment phases, staggered, with arrows
        drawing along their path.
     ====================================================================== */
  function phases(square) {
    const b = base(square);
    const list = [
      { x: 349.5, y: 134, t: 'Intake', s: '4 sessions' },
      { x: 440.5, y: 257, t: 'During', s: '16 sessions' },
      { x: 531.5, y: 380, t: 'Outtake', s: '10 sessions' },
      { x: 622.5, y: 503, t: 'Follow up', s: '6 sessions' }
    ];
    const hcard = (t1, t2) => `<rect x="-159.5" y="-54" width="319" height="108" rx="14" fill="#fff" filter="${b.sh}"/>` +
      txt(-59.5, -8.4, t1, 19.937, 500, C.ink, 'start') + txt(-59.5, 21, t2, 16, 400, C.grey, 'start');
    const icon = (bg, col, rot) => `<circle cx="-105.5" cy="0" r="30" fill="${bg}"/><g transform="translate(-105.5,0) rotate(${rot}) translate(-8.875,-8.5)" style="color:${col}">${IC.layout}</g>`;
    const arrows = [[524, 156], [615, 279], [706, 402]].map(([x, y]) => {
      const g = el('g', { transform: `translate(${x},${y - 1})` });
      const a = el('path', { d: 'M0 1H29C33.4183 1 37 4.58172 37 9V33', fill: 'none', stroke: C.cyan, 'stroke-width': 2 });
      const h = el('path', { d: 'M31.5 27.6572L37.1569 33.3141L42.8137 27.6572', fill: 'none', stroke: C.cyan, 'stroke-width': 2, 'stroke-linejoin': 'round' });
      g.appendChild(a); g.appendChild(h); b.svg.appendChild(g); return { a, h, len: 66 };
    });
    const cards = list.map((c, i) => { const g = el('g', {}, hcard(c.t, c.s) + icon(C.navy, '#fff', 90)); return { ...c, g }; });
    /* card 1 starts as the single protocol card, then turns into "Intake" */
    const single = el('g', {}, `<g>${hcard('Depression 10 Hz', '36 sessions')}${icon(C.mint, C.green, 0)}</g>`);
    cards.slice().reverse().forEach(c => b.svg.appendChild(c.g));
    b.svg.appendChild(single);
    const C0 = { x: 488.5, y: 319 };
    const P = 7;                                            // loop period = slide length
    /* build 0.9-3.85s, hold, then every card glides straight back into the centre 5.5-6.35s */
    const BACK = [5.5, 6.35];
    function render(t) {
      t = ((t % P) + P) % P;
      const k = eio(seg(t, BACK[0], BACK[1]));               // collapse progress, 0 -> 1
      /* the single card glides to the Intake position while its content cross-fades */
      const m = eio(seg(t, .9, 1.75));
      const f = seg(t, 1.15, 1.6) * (1 - seg(t, BACK[0] + .3, BACK[1] - .1));
      const x0 = lerp(lerp(C0.x, list[0].x, m), C0.x, k), y0 = lerp(lerp(C0.y, list[0].y, m), C0.y, k);
      single.setAttribute('transform', `translate(${x0.toFixed(2)},${y0.toFixed(2)})`);
      single.setAttribute('opacity', (1 - f).toFixed(3));
      cards[0].g.setAttribute('transform', `translate(${x0.toFixed(2)},${y0.toFixed(2)})`);
      cards[0].g.setAttribute('opacity', f.toFixed(3));
      /* the next phases stagger out from the previous card, each arrow draws first */
      for (let i = 1; i < 4; i++) {
        const a0 = 1.75 + (i - 1) * .62;
        const ar = arrows[i - 1]; if (!ar.m) { const L = ar.a.getTotalLength && ar.a.getTotalLength(); if (L) { ar.len = L + 1; ar.m = 1; } }
        const fadeArrow = 1 - eo(seg(t, BACK[0] - .05, BACK[0] + .2));
        const pa = eio(seg(t, a0, a0 + .42)), ph = eo(seg(t, a0 + .34, a0 + .5)) * fadeArrow;
        ar.a.setAttribute('stroke-dasharray', `${ar.len} ${ar.len}`); ar.a.setAttribute('stroke-dashoffset', (ar.len * (1 - pa)).toFixed(2));
        ar.a.setAttribute('opacity', fadeArrow.toFixed(3)); ar.h.setAttribute('opacity', ph.toFixed(3));
        const q = eoe(seg(t, a0 + .1, a0 + .85)), prev = list[i - 1], cur = list[i];
        const cx = lerp(lerp(prev.x, cur.x, q), C0.x, k), cy = lerp(lerp(prev.y, cur.y, q), C0.y, k);
        cards[i].g.setAttribute('transform', `translate(${cx.toFixed(2)},${cy.toFixed(2)})`);
        cards[i].g.setAttribute('opacity', (cl(seg(t, a0 + .1, a0 + .45)) * (1 - seg(t, BACK[0] + .15, BACK[1] - .15))).toFixed(3));
      }
    }
    render(0);
    return { svg: b.svg, render, dur: P, loop: true };
  }

  window.CarAnim = { orbit, connect, phases, W, H, SQ };
})();
