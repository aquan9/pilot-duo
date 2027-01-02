/* Original drawings for practice cards: instruments, lights, signs, markings,
   airspace and chart symbols. Each function returns an SVG string.
   Usage in card files:  F: svg:altimeter alt=10180                        */
(function (root) {
  'use strict';
  const rad = d => d * Math.PI / 180;
  const pt = (cx, cy, r, a) => [cx + r * Math.sin(rad(a)), cy - r * Math.cos(rad(a))];
  const f1 = n => Math.round(n * 10) / 10;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const svg = (w, h, body, label) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label || 'diagram')}" font-family="B612, 'Atkinson Hyperlegible Next', system-ui, sans-serif">${body}</svg>`;
  let uid = 0;
  const id = p => p + (++uid);

  function bezel(cx, cy, r) {
    const g = id('bz');
    return `<defs><radialGradient id="${g}" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#3a3d42"/><stop offset="1" stop-color="#0d0e10"/></radialGradient></defs>
      <rect x="${cx - r - 14}" y="${cy - r - 14}" width="${2 * r + 28}" height="${2 * r + 28}" rx="22" fill="#2a2c30"/>
      <circle cx="${cx}" cy="${cy}" r="${r + 8}" fill="#111"/>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${g})"/>
      ${[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => `<circle cx="${cx + a * (r + 3)}" cy="${cy + b * (r + 3)}" r="4.5" fill="#55585e"/><path d="M${cx + a * (r + 3) - 3} ${cy + b * (r + 3)}h6" stroke="#222" stroke-width="1.4"/>`).join('')}`;
  }
  function ticks(cx, cy, r1, r2, from, to, step, w, col) {
    let s = '';
    for (let a = from; a <= to + 1e-6; a += step) {
      const [x1, y1] = pt(cx, cy, r1, a), [x2, y2] = pt(cx, cy, r2, a);
      s += `M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}`;
    }
    return `<path d="${s}" stroke="${col || '#fff'}" stroke-width="${w}" stroke-linecap="butt"/>`;
  }
  function arc(cx, cy, r, a1, a2) {
    const [x1, y1] = pt(cx, cy, r, a1), [x2, y2] = pt(cx, cy, r, a2);
    return `M${f1(x1)} ${f1(y1)}A${r} ${r} 0 ${a2 - a1 > 180 ? 1 : 0} 1 ${f1(x2)} ${f1(y2)}`;
  }
  function needle(cx, cy, len, w, a, col, tail) {
    return `<g transform="rotate(${f1(a)} ${cx} ${cy})"><path d="M${cx - w / 2} ${cy + (tail || 14)}L${cx - w / 2} ${cy - len + w}L${cx} ${cy - len}L${cx + w / 2} ${cy - len + w}L${cx + w / 2} ${cy + (tail || 14)}Z" fill="${col || '#f4f4f4'}" stroke="#000" stroke-width=".6"/></g>`;
  }
  const hub = (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="9" fill="#222" stroke="#666" stroke-width="1.5"/><circle cx="${cx}" cy="${cy}" r="3" fill="#888"/>`;
  // An arrow along the rim of a round instrument, from the angle a1 to a2: how far a needle or pointer has moved.
  function sweep(a1, a2) {
    const s = Math.sign(a2 - a1), a = a1 + s * 1.5, b = a2 - s * 5, [x, y] = pt(130, 130, 119, a2);
    return `<path d="${arc(130, 130, 119, Math.min(a, b), Math.max(a, b))}" stroke="#ff4f00" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M0 0L-8 -14H8Z" fill="#ff4f00" transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(a2 - s * 90)})"/>`;
  }
  const pointer = (x, y, ang, col) =>
    `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(ang)})"><path d="M0 0l-11 -22h22z" fill="${col || '#ff4f00'}" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/></g>`;

  /* ---------------- altimeter (three-pointer) ---------------- */
  function altimeter(p) {
    const alt = Math.max(0, +p.alt || 0), set = p.set || '29.92';
    const cx = 130, cy = 130, R = 106;
    let nums = '';
    for (let i = 0; i < 10; i++) {
      const [x, y] = pt(cx, cy, 80, i * 36);
      nums += `<text x="${f1(x)}" y="${f1(y + 9)}" font-size="26" font-weight="700" fill="#fff" text-anchor="middle">${i}</text>`;
    }
    const hatch = alt < 10000 ? `<defs><pattern id="hx" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="3.5" height="7" fill="#fff"/></pattern></defs>
      <rect x="114" y="58" width="32" height="16" fill="#000"/><rect x="115" y="59" width="30" height="14" fill="url(#hx)"/>` : `<rect x="114" y="58" width="32" height="16" fill="#000" stroke="#444"/>`;
    const a10k = (alt % 100000) / 100000 * 360, a1k = (alt % 10000) / 10000 * 360, a100 = (alt % 1000) / 1000 * 360;
    const [tx, ty] = pt(cx, cy, 99, a10k);
    const dial = bezel(cx, cy, R) +
      ticks(cx, cy, 97, 105, 0, 352.8, 7.2, 1.6) + ticks(cx, cy, 92, 105, 0, 324, 36, 3.2) + nums + hatch +
      `<rect x="168" y="118" width="44" height="24" rx="3" fill="#000" stroke="#555"/><text x="190" y="135.5" font-size="12.5" fill="#fff" text-anchor="middle">${esc(set)}</text>
       <text x="${cx}" y="170" font-size="11" fill="#ccc" text-anchor="middle" letter-spacing=".5">ALT</text>
       <text x="${cx}" y="186" font-size="8.5" fill="#aaa" text-anchor="middle">100 FEET</text>
       <g transform="rotate(${f1(a10k)} ${cx} ${cy})"><path d="M${cx} ${cy}L${cx} ${cy - 92}" stroke="#eee" stroke-width="2"/></g>
       <g transform="translate(${f1(tx)} ${f1(ty)}) rotate(${f1(a10k)})"><path d="M0 -8L7 6H-7Z" fill="#fff" stroke="#000" stroke-width=".8"/></g>` +
      needle(cx, cy, 54, 11, a1k, '#f2f2f2', 10) + needle(cx, cy, 90, 5, a100, '#fff', 18) + hub(cx, cy);
    const label = 'Altimeter indicating ' + alt + ' feet';
    if (!p.lab) return svg(260, 260, dial, label);
    // lab=1: the setting knob at the bottom of the case, with the knob and the Kollsman window pointed out
    const kx = 26, ky = 234, O = '#ff4f00';
    let knurl = '';
    for (let a = 0; a < 360; a += 15) {
      const [x1, y1] = pt(kx, ky, 13, a), [x2, y2] = pt(kx, ky, 17, a);
      knurl += `M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}`;
    }
    return svg(440, 290, dial +
      `<circle cx="${kx}" cy="${ky}" r="17.5" fill="#16171a" stroke="#6b6e74" stroke-width="1.5"/><path d="${knurl}" stroke="#4a4d52" stroke-width="1.6"/>
       <circle cx="${kx}" cy="${ky}" r="11" fill="#2c2e33"/><path d="M${kx - 7} ${ky - 5}a9 9 0 0 1 10 -5" stroke="#8a8d93" stroke-width="1.5" fill="none" stroke-linecap="round"/>
       <circle cx="${kx}" cy="${ky}" r="21.5" fill="none" stroke="${O}" stroke-width="3"/><rect x="163" y="113" width="54" height="34" rx="6" fill="none" stroke="${O}" stroke-width="3"/>
       <path d="M217 130H262M${kx} ${ky + 21.5}V273H46" stroke="${O}" stroke-width="2.5" fill="none"/>
       <g font-family="'Atkinson Hyperlegible Next', system-ui, sans-serif">
        <text x="268" y="127" font-size="18" font-weight="700" fill="#0e1a2b">Kollsman window</text>
        <text x="268" y="148" font-size="15" fill="#3d4c61">the pressure setting</text>
        <text x="52" y="278.5"><tspan font-size="18" font-weight="700" fill="#0e1a2b">Setting knob</tspan><tspan font-size="15" fill="#3d4c61" dx="8">turn it to change the setting</tspan></text>
       </g>`,
      `${label}, with ${set} set in the Kollsman window and the setting knob at the bottom`);
  }

  /* ---------------- airspeed indicator ---------------- */
  function asi(p) {
    const cx = 130, cy = 130, R = 106;
    const V = { vs0: +p.vs0 || 40, vfe: +p.vfe || 85, vs1: +p.vs1 || 48, vno: +p.vno || 129, vne: +p.vne || 163 };
    const ang = s => 18 + (s - 40) * (322 - 18) / (200 - 40);
    let nums = '';
    for (let s = 40; s <= 200; s += 20) {
      const [x, y] = pt(cx, cy, 72, ang(s));
      nums += `<text x="${f1(x)}" y="${f1(y + 7)}" font-size="${s >= 100 ? 17 : 19}" font-weight="700" fill="#fff" text-anchor="middle">${s}</text>`;
    }
    const band = (a, b, r, w, col) => `<path d="${arc(cx, cy, r, ang(a), ang(b))}" stroke="${col}" stroke-width="${w}" fill="none"/>`;
    const [rx1, ry1] = pt(cx, cy, 84, ang(V.vne)), [rx2, ry2] = pt(cx, cy, 106, ang(V.vne));
    let mark = '';
    const m = (p.mark || '').toLowerCase();
    const at = { vs0: [V.vs0, 78], vfe: [V.vfe, 78], vs1: [V.vs1, 106], vno: [V.vno, 106], vne: [V.vne, 106] }[m];
    if (at) {
      const [x, y] = pt(cx, cy, at[1] + 30, ang(at[0]));
      mark = pointer(x, y, ang(at[0]) + 180);
    } else if (m === 'white' || m === 'green' || m === 'yellow') {
      const [a, b, r] = m === 'white' ? [V.vs0, V.vfe, 112] : m === 'green' ? [V.vs1, V.vno, 112] : [V.vno, V.vne, 112];
      mark = `<path d="${arc(cx, cy, r + 8, ang(a), ang(b))}" stroke="#ff4f00" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    }
    const nd = p.kts ? needle(cx, cy, 92, 6, ang(+p.kts), '#fff', 16) : '';
    return svg(260, 260, bezel(cx, cy, R) +
      band(V.vs1, V.vno, 99, 10, '#1fb24a') + band(V.vno, V.vne, 99, 10, '#ffd000') + band(V.vs0, V.vfe, 88, 7, '#ffffff') +
      `<path d="M${f1(rx1)} ${f1(ry1)}L${f1(rx2)} ${f1(ry2)}" stroke="#e8251a" stroke-width="5"/>` +
      ticks(cx, cy, 98, 105, ang(40), ang(200), (ang(200) - ang(40)) / 32, 1.3) + ticks(cx, cy, 94, 105, ang(40), ang(200), (ang(200) - ang(40)) / 8, 2.6) +
      nums + `<text x="${cx}" y="${cy - 24}" font-size="10.5" fill="#ccc" text-anchor="middle">AIRSPEED</text><text x="${cx}" y="${cy + 40}" font-size="10" fill="#ccc" text-anchor="middle">KNOTS</text>` +
      nd + (p.kts ? hub(cx, cy) : '') + mark, 'Airspeed indicator with color arcs');
  }

  /* ---------------- attitude indicator ---------------- */
  // bank: degrees, plus to the right; pitch: degrees, plus up. lab=1 marks the bank on the scale at the top, and the
  // pitch as the distance from the horizon to the miniature airplane.
  function ai(p) {
    const bank = +p.bank || 0, pitch = +p.pitch || 0, cx = 130, cy = 130, R = 100, k = 3.2;
    const c = id('aic'), sky = id('sky'), gnd = id('gnd');
    let ladder = '';
    for (const d of [-20, -15, -10, -5, 5, 10, 15, 20]) {
      const w = d % 10 === 0 ? 36 : 18, y = cy - d * k;
      ladder += `<path d="M${cx - w / 2} ${y}h${w}" stroke="#fff" stroke-width="2"/>`;
      if (d % 10 === 0) ladder += `<text x="${cx + w / 2 + 6}" y="${y + 4}" font-size="9" fill="#fff">${Math.abs(d)}</text>`;
    }
    let scale = '';
    for (const a of [-60, -30, -20, -10, 10, 20, 30, 60]) {
      const len = Math.abs(a) === 30 || Math.abs(a) === 60 ? 14 : 8;
      const [x1, y1] = pt(cx, cy, R - 2, a), [x2, y2] = pt(cx, cy, R - 2 - len, a);
      scale += `M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}`;
    }
    for (const a of [-90, 90, -45, 45]) {
      const [x1, y1] = pt(cx, cy, R - 2, a), [x2, y2] = pt(cx, cy, R - 10, a);
      scale += `M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}`;
    }
    return svg(260, 260, bezel(cx, cy, R + 6) +
      `<defs><clipPath id="${c}"><circle cx="${cx}" cy="${cy}" r="${R}"/></clipPath>
        <linearGradient id="${sky}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b5fae"/><stop offset="1" stop-color="#5aa7ea"/></linearGradient>
        <linearGradient id="${gnd}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a8652e"/><stop offset="1" stop-color="#5e3716"/></linearGradient></defs>
      <g clip-path="url(#${c})"><g transform="rotate(${-bank} ${cx} ${cy})"><g transform="translate(0 ${f1(pitch * k)})">
        <rect x="-200" y="-400" width="660" height="${400 + cy}" fill="url(#${sky})"/>
        <rect x="-200" y="${cy}" width="660" height="420" fill="url(#${gnd})"/>
        <path d="M-200 ${cy}H460" stroke="#fff" stroke-width="2.5"/>${ladder}</g>
        <path d="M${cx} ${cy - R + 14}l-7 12h14z" fill="#ff8a00"/></g>
        <path d="${scale}" stroke="#fff" stroke-width="2.4"/>
        <path d="M${cx} ${cy - R + 1}l-7 -0.1 7 11 7 -11z" fill="#fff"/>
      </g>
      <path d="M${cx - 70} ${cy}h44l10 10 10 -10M${cx + 70} ${cy}h-44l-10 10 -10 -10" stroke="#ffb000" stroke-width="6" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
      <circle cx="${cx}" cy="${cy}" r="4.5" fill="#ffb000"/>` +
      (p.lab && pitch ? `<g transform="rotate(${-bank} ${cx} ${cy})" fill="none" stroke-linecap="round"><path d="M${cx - 12} ${f1(cy + pitch * k)}h24M${cx} ${f1(cy + pitch * k)}V${cy}" stroke="#fff" stroke-width="7"/><path d="M${cx - 12} ${f1(cy + pitch * k)}h24M${cx} ${f1(cy + pitch * k)}V${cy}" stroke="#ff4f00" stroke-width="4"/></g>` : '') + (p.lab && bank ? sweep(0, -bank) : ''),
      'Attitude indicator');
  }

  /* ---------------- turn coordinator ---------------- */
  // turn: 1 is a standard-rate turn to the right, -1 to the left; ball: -1 (left end) to 1 (right end).
  // lab=1 names the rudder that centers the ball.
  function tc(p) {
    const turn = +p.turn || 0, ball = Math.max(-1, Math.min(1, +p.ball || 0)), cx = 130, cy = 120, R = 106;
    const plane = `<g transform="rotate(${turn * 20} ${cx} ${cy})" fill="#fff">
      <rect x="${cx - 74}" y="${cy - 3}" width="148" height="6" rx="3"/><circle cx="${cx}" cy="${cy}" r="11"/>
      <rect x="${cx - 2.5}" y="${cy - 26}" width="5" height="16" rx="2"/><rect x="${cx - 16}" y="${cy - 26}" width="32" height="5" rx="2"/></g>`;
    const idx = a => { const [x1, y1] = pt(cx, cy, 82, a), [x2, y2] = pt(cx, cy, 100, a); return `M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}`; };
    const bx = cx + ball * 27, by = 190 + ball * ball * 4;
    return svg(260, 260, bezel(cx, 130, R) +
      `<path d="${idx(-90)}${idx(90)}${idx(-110)}${idx(110)}" stroke="#fff" stroke-width="4"/>
      <text x="${pt(cx, cy, 70, -122)[0]}" y="${pt(cx, cy, 70, -122)[1] + 6}" font-size="17" font-weight="700" fill="#fff" text-anchor="middle">L</text>
      <text x="${pt(cx, cy, 70, 122)[0]}" y="${pt(cx, cy, 70, 122)[1] + 6}" font-size="17" font-weight="700" fill="#fff" text-anchor="middle">R</text>
      <text x="${cx}" y="62" font-size="9.5" fill="#ccc" text-anchor="middle">TURN COORDINATOR</text>
      <text x="${cx}" y="160" font-size="10" fill="#ccc" text-anchor="middle">2 MIN</text>
      ${p.lab && ball ? '' : `<text x="${cx}" y="226" font-size="7.5" fill="#999" text-anchor="middle">NO PITCH INFORMATION</text>`}` + plane +
      `<path d="M${cx - 52} 182 Q${cx} 196 ${cx + 52} 182 L${cx + 52} 200 Q${cx} 214 ${cx - 52} 200Z" fill="#e8edf2" stroke="#9aa" stroke-width="1"/>
       <path d="M${cx - 9} 184v24M${cx + 9} 184v24" stroke="#222" stroke-width="1.6"/>
       <circle cx="${f1(bx)}" cy="${f1(by + 7)}" r="8.5" fill="#111"/><circle cx="${f1(bx - 2.5)}" cy="${f1(by + 4.5)}" r="2.2" fill="#666"/>` +
      (p.lab && ball ? `<path d="M${f1(bx - Math.sign(ball) * 11)} ${f1(by + 7)}H${cx + Math.sign(ball) * 5}" stroke="#ff4f00" stroke-width="4"/><path d="M${cx - Math.sign(ball) * 5} ${f1(by + 6)}l${Math.sign(ball) * 11} -6.5v13z" fill="#ff4f00"/>
        <text x="${cx}" y="229" ${TEXT} font-size="15" font-weight="700" fill="#ffa64d" text-anchor="middle">${ball < 0 ? '← left' : 'right'} rudder${ball > 0 ? ' →' : ''}</text>` : ''),
      'Turn coordinator');
  }

  /* ---------------- heading indicator ---------------- */
  // lab=1 points at the reciprocal heading, at the bottom.
  function hi(p) {
    const hdg = +p.hdg || 0, cx = 130, cy = 130, R = 106;
    let card = ticks(cx, cy, 92, 100, 0, 355, 5, 1.4) + ticks(cx, cy, 86, 100, 0, 350, 10, 2.4);
    const lab = { 0: 'N', 90: 'E', 180: 'S', 270: 'W' };
    for (let a = 0; a < 360; a += 30) {
      const [x, y] = pt(cx, cy, 70, a);
      card += `<text x="${f1(x)}" y="${f1(y + 7)}" font-size="${lab[a] ? 22 : 18}" font-weight="700" fill="${lab[a] ? '#fff' : '#ddd'}" text-anchor="middle" transform="rotate(${a} ${f1(x)} ${f1(y)})">${lab[a] || a / 10}</text>`;
    }
    return svg(260, 260, bezel(cx, cy, R) + `<g transform="rotate(${-hdg} ${cx} ${cy})">${card}</g>
      <path d="M${cx} ${cy - 104}l-8 -10h16z" fill="#ff8a00" transform="rotate(180 ${cx} ${cy - 109})"/>
      <g fill="#ff8a00"><rect x="${cx - 2.5}" y="${cy - 34}" width="5" height="58" rx="2"/><rect x="${cx - 30}" y="${cy - 10}" width="60" height="7" rx="3"/><rect x="${cx - 13}" y="${cy + 18}" width="26" height="5" rx="2"/></g>` + (p.lab ? pointer(cx, cy + 103, 180) : ''),
      'Heading indicator showing ' + hdg);
  }

  /* ---------------- VOR indicator (CDI) ---------------- */
  function vor(p) {
    const obs = (+p.obs || 0) % 360, dev = Math.max(-5, Math.min(5, +p.dev || 0)), flag = (p.flag || 'to').toLowerCase();
    const cx = 130, cy = 130, R = 106;
    let card = ticks(cx, cy, 94, 102, 0, 355, 5, 1.2) + ticks(cx, cy, 88, 102, 0, 350, 10, 2.2);
    const lab = { 0: 'N', 90: 'E', 180: 'S', 270: 'W' };
    for (let a = 0; a < 360; a += 30) {
      const [x, y] = pt(cx, cy, 76, a);
      card += `<text x="${f1(x)}" y="${f1(y + 6)}" font-size="16" font-weight="700" fill="#fff" text-anchor="middle" transform="rotate(${a} ${f1(x)} ${f1(y)})">${lab[a] || a / 10}</text>`;
    }
    let dots = '';
    for (let i = -5; i <= 5; i++) if (i) dots += `<circle cx="${cx + i * 11}" cy="${cy}" r="${Math.abs(i) === 5 ? 3 : 2.6}" fill="none" stroke="#fff" stroke-width="1.6"/>`;
    const nx = cx + dev * 11, fx = cx + (dev > 0 ? -30 : 30); // the TO/FR flag sits clear of the needle
    const fl = flag === 'off' ? `<rect x="${cx + 16}" y="${cy - 46}" width="36" height="18" fill="#d71920"/><text x="${cx + 34}" y="${cy - 33}" font-size="11" fill="#fff" text-anchor="middle" font-weight="700">OFF</text>`
      : flag === 'from' ? `<path d="M${fx} ${cy + 46}l-13 -20h26z" fill="#fff"/><text x="${fx}" y="${cy + 22}" font-size="11.5" fill="#fff" text-anchor="middle" font-weight="700">FR</text>`
        : `<path d="M${fx} ${cy - 46}l-13 20h26z" fill="#fff"/><text x="${fx}" y="${cy - 14}" font-size="11.5" fill="#fff" text-anchor="middle" font-weight="700">TO</text>`;
    return svg(260, 260, bezel(cx, cy, R) + `<g transform="rotate(${-obs} ${cx} ${cy})">${card}</g>
      <path d="M${cx} ${cy - 104}l-9 -2 9 14 9 -14z" fill="#ffd000"/><path d="M${cx} ${cy + 104}l-8 2 8 -12 8 12z" fill="#fff"/>
      ${dots}<circle cx="${cx}" cy="${cy}" r="6" fill="none" stroke="#fff" stroke-width="1.6"/>${fl}
      <rect x="${f1(nx - 2.5)}" y="${cy - 70}" width="5" height="140" rx="2" fill="#f4f4f4"/>
      <circle cx="40" cy="222" r="17" fill="#3a3d42" stroke="#888"/><text x="40" y="226" font-size="10" fill="#fff" text-anchor="middle">OBS</text>`,
      'VOR indicator, course ' + obs);
  }

  /* ---------------- vertical speed indicator ---------------- */
  // fpm: the reading, minus for a descent. The dial goes to 2,000 fpm and is marked in hundreds; max=4000 draws the kind
  // in the FAA handbooks, marked in thousands and squeezed above 2,000. lab=1 marks the way from 0 to the reading.
  function vsi(p) {
    const k = +p.max === 4000, top = k ? 4000 : 2000, fpm = Math.max(-top, Math.min(top, +p.fpm || 0));
    const scale = k ? [[0, 0], [500, 20], [1000, 42], [1500, 65], [2000, 89], [2500, 110], [3000, 130], [3500, 150], [4000, 170]] : [[0, 0], [2000, 170]];
    const ang = v => {
      const n = Math.abs(v), i = Math.max(1, scale.findIndex(s => s[0] >= n)), [n1, a1] = scale[i - 1], [n2, a2] = scale[i];
      return -90 + Math.sign(v) * (a1 + (n - n1) * (a2 - a1) / (n2 - n1));
    };
    let small = '', long = '';
    for (const s of [-1, 1]) for (let v = 0; v <= top; v += k && v >= 2000 ? 250 : 100) {
      const a = ang(s * v), [x1, y1] = pt(130, 130, v % 500 ? 98 : 92, a), [x2, y2] = pt(130, 130, 105, a), d = `M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}`;
      if (v % 500) small += d; else long += d;
    }
    const nums = (k ? [[500, '.5'], [1000, 1], [2000, 2], [3000, 3]] : [[500, 5], [1000, 10], [1500, 15]]).map(([v, t]) => num(t, ang(v)) + num(t, ang(-v))).join('');
    const side = (t, s) => `<text x="${k ? 99 : 84}" y="${133 - s * (k ? 24 : 18)}">${t}</text>`;
    return svg(260, 260, bezel(130, 130, 106) + `<path d="${small}" stroke="#fff" stroke-width="1.5"/><path d="${long}${arc(130, 130, 103.8, 80, 100)}" stroke="#fff" stroke-width="2.8" fill="none"/>` +
      num(0, -90) + nums + num(k ? 4 : 20, 90) +
      `<g fill="#ddd" text-anchor="middle"><text x="134" y="${k ? 92 : 94}" font-size="10.5">VERTICAL SPEED</text><g font-size="8.5"><text x="141" y="162">${k ? 'THOUSAND' : '100 FEET'}</text><text x="141" y="172">${k ? 'FT PER MIN' : 'PER MINUTE'}</text>${side('↑ UP', 1)}${side('↓ DOWN', -1)}</g></g>` +
      hand(ang(fpm), 92) + hub(130, 130) + (p.lab && fpm ? sweep(-90, ang(fpm)) : ''),
      'Vertical speed indicator' + (p.lab ? (fpm ? ` showing a ${fpm > 0 ? 'climb' : 'descent'} at ${Math.abs(fpm)} feet per minute` : ' showing level flight') : ''));
  }

  /* ---------------- engine, fuel, electrical and suction gauges ---------------- */
  // A number on a round dial: text t at the angle a, in size s, r from the middle.
  const num = (t, a, s, r) => { s = s || 23; const [x, y] = pt(130, 130, r || 73, a); return `<text x="${f1(x)}" y="${f1(y + s * .35)}" font-size="${s}" font-weight="700" fill="#fff" text-anchor="middle">${t}</text>`; };
  // A needle that narrows toward its tip, so that it doesn't hide the number it points at.
  const hand = (a, len) => `<path d="M-4 22H4L3.6 -6L1.7 ${16 - len}L0 ${-len}L-1.7 ${16 - len}L-3.6 -6Z" fill="#fff" stroke="#000" stroke-width=".7" transform="translate(130 130) rotate(${f1(a)})"/>`;
  // A gauge with one needle. The values from..to sit at the angles a1..a2, with a short mark every step and a long one at
  // each number in n (say: how a number is written, size: its size). green: [low, high]; red: a limit; v: the reading;
  // t1, t2: the words above and below the middle; extra: anything else, drawn under the needle.
  function gauge(o) {
    const one = (o.a2 - o.a1) / (o.to - o.from), ang = v => o.a1 + (v - o.from) * one;
    const line = (v, r1, r2) => { const [x1, y1] = pt(130, 130, r1, ang(v)), [x2, y2] = pt(130, 130, r2, ang(v)); return `M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}`; };
    return bezel(130, 130, 106) + (o.green ? `<path d="${arc(130, 130, 99, ang(o.green[0]), ang(o.green[1]))}" stroke="#1fb24a" stroke-width="11" fill="none"/>` : '') +
      ticks(130, 130, 97, 105, o.a1, o.a2, one * o.step, 1.4) + `<path d="${o.n.map(v => line(v, 92, 105)).join('')}" stroke="#fff" stroke-width="3"/>` +
      (o.red == null ? '' : `<path d="${line(o.red, 86, 106)}" stroke="#e8251a" stroke-width="7"/>`) + o.n.map(v => num(o.say ? o.say(v) : v, ang(v), o.size)).join('') +
      `<g font-size="12" fill="#ddd" text-anchor="middle"><text x="130" y="96">${o.t1 || ''}</text><text x="130" y="176">${o.t2 || ''}</text></g>` + (o.extra || '') + hand(ang(o.v), 91) + hub(130, 130);
  }
  // Two gauges in one case, as in many trainers: each needle turns about a point at its own side. A side has from, to,
  // n (the numbers), green [low, high], red [limits], v (the reading) and t (its two lines of words).
  function twin(left, right, name) {
    const side = (o, s) => {
      const px = 130 + s * 68, ang = v => -s * (152 - (v - o.from) / (o.to - o.from) * 124);
      const line = (v, r1, r2) => { const [x1, y1] = pt(px, 130, r1, ang(v)), [x2, y2] = pt(px, 130, r2, ang(v)); return `M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}`; };
      const g = (o.green || []).map(ang).sort((a, b) => a - b);
      return (o.green ? `<path d="${arc(px, 130, 58, g[0], g[1])}" stroke="#1fb24a" stroke-width="9" fill="none"/>` : '') +
        `<path d="${o.n.map(v => line(v, 53, 63)).join('')}" stroke="#fff" stroke-width="2.6"/><path d="${o.red.map(v => line(v, 51, 65)).join('')}" stroke="#e8251a" stroke-width="5.5"/>` +
        o.n.map(v => { const [x, y] = pt(px, 130, 40, ang(v)); return `<text x="${f1(x)}" y="${f1(y + 4.6)}" font-size="13" font-weight="700" fill="#fff" text-anchor="middle">${v}</text>`; }).join('') +
        `<path d="M0 4L-52 1.5L-63 0L-52 -1.5L0 -4Z" fill="#fff" stroke="#000" stroke-width=".7" transform="translate(${px} 130) rotate(${f1(ang(o.v) + 90)})"/>` +
        `<path d="M${px - s * 3} 46.3A106 106 0 0 ${s > 0 ? 1 : 0} ${px - s * 3} 213.7Z" fill="#17191c" stroke="#3c4046" stroke-width="1"/>` +
        `<g fill="#ddd" text-anchor="middle"><text x="${130 + s * 42}" y="58" font-size="13" font-weight="700">${o.t[0]}</text><text x="${130 + s * 42}" y="72" font-size="10.5">${o.t[1]}</text></g>`;
    };
    return bezel(130, 130, 106) + side(left, -1) + side(right, 1) + `<text x="130" y="213" font-size="15" font-weight="700" fill="#fff" text-anchor="middle" letter-spacing="1">${name}</text>`;
  }
  function tach(p) {
    const rpm = +p.rpm || 0, hrs = String(p.hrs || '1246.8').replace('.', '');
    const drum = (c, i) => { const last = i === hrs.length - 1, x = 130 + (i - hrs.length / 2) * 13.4; return `<rect x="${f1(x)}" y="157" width="12.6" height="19" rx="1.5" fill="${last ? '#f2f2f2' : '#050607'}" stroke="#6b6e74" stroke-width="1"/><text x="${f1(x + 6.3)}" y="171.3" font-size="13" font-weight="700" fill="${last ? '#111' : '#fff'}" text-anchor="middle">${c}</text>`; };
    return svg(260, 260, gauge({
      from: 0, to: 35, a1: -130, a2: 130, step: 1, n: [0, 5, 10, 15, 20, 25, 30, 35], green: [21, 27], red: 27, v: rpm / 100, t1: 'RPM',
      extra: [...hrs].map(drum).join('') + '<g font-size="8" fill="#bbb" text-anchor="middle"><text x="130" y="106">HUNDREDS</text><text x="130" y="188">HOURS</text></g>',
    }), 'Tachometer' + (p.lab ? ` showing ${rpm} RPM` : ''));
  }
  const suction = p => svg(260, 260, gauge({ from: 0, to: 10, a1: -140, a2: 140, step: .5, n: [0, 2, 4, 6, 8, 10], green: [4.5, 5.5], v: +p.hg || 0, t1: 'SUCTION', t2: 'IN HG' }), 'Suction gauge');
  const ammeter = p => svg(260, 260, gauge({ from: -60, to: 60, a1: -120, a2: 120, step: 10, n: [-60, -30, 0, 30, 60], say: v => v > 0 ? '+' + v : v < 0 ? '−' + -v : v, size: 20, v: +p.amps || 0, t2: 'AMPS' }), 'Ammeter');
  const oil = p => svg(260, 260, twin(
    { from: 75, to: 245, n: [100, 150, 200, 245], green: [100, 245], red: [245], v: +p.temp || 75, t: ['TEMP', '°F'] },
    { from: 0, to: 115, n: [0, 20, 50, 90, 115], green: [50, 90], red: [20, 115], v: +p.press || 0, t: ['PRESS', 'PSI'] }, 'OIL'), 'Oil temperature and oil pressure gauges');
  const fuel = p => svg(260, 260, twin(...[['LEFT', p.l], ['RIGHT', p.r]].map(([t, v]) => ({ from: 0, to: 25, n: [0, 5, 10, 15, 20, 25], red: [0], v: +v || 0, t: [t, 'GAL'] })), 'FUEL'), 'Fuel gauges for the left and right tanks');

  /* ---------------- magnetic compass ---------------- */
  // You look at the back of the card, so higher headings are on the left. lab=1 points that out.
  function compass(p) {
    const hdg = +p.hdg || 0, c = id('cpw'), g = id('cps'), names = { 0: 'N', 90: 'E', 180: 'S', 270: 'W' };
    let marks = '', text = '';
    for (let b = Math.ceil((hdg - 42) / 5) * 5; b <= hdg + 42; b += 5) {
      const d = rad(b - hdg), x = f1(130 - 150 * Math.sin(d)), n = (b + 360) % 360;
      marks += `M${x} ${b % 10 ? 124 : 114}V138`;
      if (b % 30 === 0) text += `<text transform="translate(${x} 101) scale(${f1(Math.cos(d) * 10) / 10} 1)" font-size="34" font-weight="700" text-anchor="middle">${names[n] || n / 10}</text>`;
    }
    const screw = (x, t) => `<circle cx="${x}" cy="174" r="6.5" fill="#5b5f66" stroke="#17191c"/><path d="M${x - 4.6} 174h9.2" stroke="#1d1f22" stroke-width="1.8"/><text x="${x}" y="193" font-size="9" fill="#bbb" text-anchor="middle">${t}</text>`;
    return svg(260, 212, `<defs><clipPath id="${c}"><rect x="34" y="56" width="192" height="94" rx="14"/></clipPath>
        <linearGradient id="${g}"><stop offset="0" stop-color="#000" stop-opacity=".7"/><stop offset=".24" stop-color="#000" stop-opacity="0"/><stop offset=".76" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></linearGradient></defs>
      <rect x="10" y="10" width="240" height="192" rx="30" fill="#2a2c30"/>${screws(14, 14, 232, 184)}<rect x="28" y="50" width="204" height="106" rx="19" fill="#0e0f11" stroke="#4a4e56" stroke-width="1.5"/>
      <g clip-path="url(#${c})"><rect x="34" y="56" width="192" height="94" fill="#33373d"/><path d="${marks}" stroke="#fff" stroke-width="3"/><g fill="#fff">${text}</g><rect x="34" y="56" width="192" height="94" fill="url(#${g})"/><path d="M130 56V150" stroke="#ff8a00" stroke-width="2.6"/></g>
      ${screw(104, 'N-S')}${screw(156, 'E-W')}` +
      (p.lab ? `<g ${TEXT} font-size="15.5" font-weight="700" fill="#ffa64d"><path d="M37 33L49 26V30.5H62V35.5H49V40ZM223 33L211 26V30.5H198V35.5H211V40Z"/><text x="67" y="38.3">higher</text><text x="193" y="38.3" text-anchor="end">lower</text></g>` : ''),
      'Magnetic compass' + (p.lab ? ` showing a heading of ${hdg} degrees` : ''));
  }

  /* ---------------- the six flight instruments together ---------------- */
  // kts, bank, pitch, alt, turn, ball, hdg and fpm are the readings. lab=1 writes them above the instruments instead of the
  // instruments' names; bad names the ones that have failed (bad=ai_hi), which lab=1 then points out.
  function panel(p) {
    const v = k => +p[k] || 0, g = id('six'), bad = (p.bad || '').split(' '), comma = n => String(n).replace(/\B(?=(\d{3})+$)/, ',');
    const bank = v('bank'), pitch = v('pitch'), turn = v('turn'), fpm = v('fpm'), lr = n => n < 0 ? 'left' : 'right';
    const all = [
      ['asi', asi({ kts: p.kts }), 'Airspeed', v('kts') + ' knots'],
      ['ai', ai(bad.includes('ai') ? { bank, pitch } : p), 'Attitude', [bank && Math.abs(bank) + '° ' + lr(bank), pitch && Math.abs(pitch) + '° ' + (pitch < 0 ? 'down' : 'up')].filter(Boolean).join(', ') || 'Level'],
      ['alt', altimeter({ alt: p.alt, set: p.set }), 'Altimeter', comma(v('alt')) + ' ft'],
      ['tc', tc(p), 'Turn coordinator', !turn ? 'Not turning' : Math.abs(turn) > 1.1 ? 'Fast ' + lr(turn) + ' turn' : 'Standard rate ' + lr(turn)],
      ['hi', hi({ hdg: p.hdg }), 'Heading', String(v('hdg')).padStart(3, '0') + '°'],
      ['vsi', vsi({ fpm }), 'Vertical speed', !fpm ? '0 fpm' : comma(Math.abs(fpm)) + (Math.abs(fpm) >= 2000 ? '+' : '') + ' fpm ' + (fpm < 0 ? 'down' : 'up')],
    ];
    return svg(400, 314, `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#565c65"/><stop offset="1" stop-color="#33373d"/></linearGradient></defs><rect width="400" height="314" rx="14" fill="url(#${g})"/>` +
      all.map(([k, fig, name, reading], i) => {
        const x = 70 + i % 3 * 130, y = i < 3 ? 89 : 243, off = p.lab && bad.includes(k);
        return small(fig, x, y, 126) + (off ? `<circle cx="${x}" cy="${y}" r="56" fill="none" stroke="#ff4f00" stroke-width="4"/>` : '') +
          `<text x="${x}" y="${y - 69}" ${TEXT} font-size="14.5" font-weight="${p.lab ? 700 : 500}" fill="${off ? '#ff8a5c' : p.lab ? '#ffc27a' : '#d5dbe3'}" text-anchor="middle">${off ? 'Not reliable' : p.lab ? reading : name}</text>`;
      }).join(''), 'The six flight instruments' + (p.lab ? ': ' + all.map(([k, , name, reading]) => name.toLowerCase() + ' ' + (bad.includes(k) ? 'not reliable' : reading)).join(', ') : ''));
  }

  /* ---------------- runway scene with PAPI / VASI ---------------- */
  function runwayScene(lights) {
    const s = id('sk'), g = id('gl');
    return `<defs><linearGradient id="${s}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0e1a33"/><stop offset="1" stop-color="#36496e"/></linearGradient>
      <radialGradient id="${g}"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
      <rect width="400" height="250" fill="url(#${s})"/><rect y="118" width="400" height="132" fill="#1a2a1c"/>
      <path d="M182 118h36l78 132H104z" fill="#3b3f45"/><path d="M200 122v6M200 134v9M200 150v12M200 170v16M200 196v22M200 228v22" stroke="#e8e8e8" stroke-width="2"/>
      <path d="M182 118l-78 132M218 118l78 132" stroke="#cfd4da" stroke-width="1.5"/>
      <text x="200" y="244" font-size="16" fill="#e8e8e8" text-anchor="middle" font-weight="700">2 5</text>${lights}`;
  }
  const lamp = (x, y, col, r) => `<circle cx="${x}" cy="${y}" r="${r * 2.6}" fill="${col}" opacity=".28"/><circle cx="${x}" cy="${y}" r="${r}" fill="${col}"/><circle cx="${x - r / 3}" cy="${y - r / 3}" r="${r / 2.6}" fill="#fff" opacity=".8"/>`;
  function papi(p) {
    const w = Math.max(0, Math.min(4, +p.w));
    let L = '';
    for (let i = 0; i < 4; i++) L += lamp(52 + i * 26, 182, i < w ? '#fffbe8' : '#ff3b30', 8);
    return svg(400, 250, runwayScene(L), 'PAPI showing ' + w + ' white and ' + (4 - w) + ' red');
  }
  function vasi(p) {
    const col = c => c === 'w' ? '#fffbe8' : '#ff3b30';
    let L = '';
    for (let i = 0; i < 3; i++) L += lamp(108 + i * 17, 152, col(p.far), 5.6);
    for (let i = 0; i < 3; i++) L += lamp(44 + i * 24, 200, col(p.near), 7.6);
    return svg(400, 250, runwayScene(L), 'Two-bar VASI');
  }

  /* ---------------- airport signs ---------------- */
  const ARROWS = { '<': 270, '>': 90, '^': 0, 'v': 180, '<^': 315, '^>': 45, 'v>': 135, '<v': 225 };
  function arrowGlyph(x, y, a, col) {
    return `<g transform="translate(${x} ${y}) rotate(${a})" fill="${col}"><path d="M0 -17l11 12h-6.5v20h-9v-20h-6.5z"/></g>`;
  }
  function sign(p) {
    const segs = String(p.s || 'loc:B').split('|').map(t => { const [k, ...r] = t.split(':'); return { k, t: r.join(':') }; });
    const H = 64;
    let x = 10, body = '';
    for (const sg of segs) {
      const toks = sg.t.split(' ').filter(Boolean);
      const widths = toks.map(t => ARROWS[t] !== undefined ? 42 : t.length * 27 + 8);
      const w = Math.max(56, widths.reduce((a, b) => a + b, 0) + 22);
      const sty = {
        mand: ['#d71920', '#fff', '#000'], loc: ['#111', '#ffd200', '#111'], dir: ['#ffd200', '#111', '#111'],
        dest: ['#ffd200', '#111', '#111'], info: ['#ffd200', '#111', '#111'], dist: ['#111', '#fff', '#111'],
        rwyb: ['#ffd200', '#111', '#111'], ilsb: ['#ffd200', '#111', '#111'],
      }[sg.k] || ['#ffd200', '#111', '#111'];
      const ww = sg.k === 'rwyb' || sg.k === 'ilsb' ? 96 : w;
      body += `<rect x="${x}" y="10" width="${ww}" height="${H}" fill="${sty[0]}" stroke="${sty[2]}" stroke-width="3"/>`;
      if (sg.k === 'loc') body += `<rect x="${x + 5}" y="15" width="${ww - 10}" height="${H - 10}" fill="none" stroke="#ffd200" stroke-width="2.5"/>`;
      if (sg.k === 'mand') body += `<rect x="${x + 4}" y="14" width="${ww - 8}" height="${H - 8}" fill="none" stroke="#fff" stroke-width="1.2" opacity=".0"/>`;
      if (sg.k === 'rwyb') {
        body += `<path d="M${x + 12} 26h72M${x + 12} 34h72" stroke="#111" stroke-width="4"/><path d="M${x + 12} 50h72M${x + 12} 58h72" stroke="#111" stroke-width="4" stroke-dasharray="10 6"/>`;
      } else if (sg.k === 'ilsb') {
        body += `<path d="M${x + 12} 28h72M${x + 12} 56h72" stroke="#111" stroke-width="4"/><path d="M${x + 18} 28v28M${x + 32} 28v28M${x + 46} 28v28M${x + 60} 28v28M${x + 74} 28v28" stroke="#111" stroke-width="3"/>`;
      } else {
        let tx = x + 11 + (w - 22 - widths.reduce((a, b) => a + b, 0)) / 2;
        toks.forEach((t, i) => {
          if (ARROWS[t] !== undefined) body += arrowGlyph(tx + 21, 10 + H / 2, ARROWS[t], sty[1]);
          else body += `<text x="${tx + widths[i] / 2}" y="${10 + H / 2 + 13}" font-size="38" font-weight="700" fill="${sty[1]}" text-anchor="middle">${esc(t)}</text>`;
          tx += widths[i];
        });
      }
      x += ww;
    }
    return svg(x + 10, H + 20, body, 'Airport sign');
  }

  /* ---------------- pavement markings ---------------- */
  function markings(p) {
    const t = p.t || 'hold';
    const Y = '#ffcc00', W = '#f4f4f4';
    const ground = `<rect width="400" height="260" fill="#6c8a52"/>`;
    const twy = (x) => `<rect x="${x}" y="0" width="120" height="260" fill="#55595f"/>`;
    const rwy = `<rect x="0" y="0" width="400" height="88" fill="#4a4e54"/><path d="M0 44h400" stroke="${W}" stroke-width="3" stroke-dasharray="30 22"/><text x="200" y="20" font-size="12" fill="#ddd" text-anchor="middle">RUNWAY</text>`;
    const cl = (x, y1, y2) => `<path d="M${x} ${y1}V${y2}" stroke="${Y}" stroke-width="3.5"/>`;
    let b = '';
    if (t === 'hold' || t === 'ils' || t === 'enhanced') {
      b = ground + twy(140) + rwy + cl(200, 88, 260);
      if (t === 'hold') b += `<path d="M140 104h120M140 113h120" stroke="${Y}" stroke-width="4" stroke-dasharray="12 8"/><path d="M140 126h120M140 135h120" stroke="${Y}" stroke-width="4"/>`;
      if (t === 'ils') b += `<path d="M140 150h120M140 170h120" stroke="${Y}" stroke-width="4"/><path d="M150 150v20M170 150v20M190 150v20M210 150v20M230 150v20M250 150v20" stroke="${Y}" stroke-width="3"/>
        <path d="M140 104h120M140 113h120" stroke="${Y}" stroke-width="4" stroke-dasharray="12 8"/><path d="M140 126h120M140 135h120" stroke="${Y}" stroke-width="4"/>`;
      if (t === 'enhanced') b += `<path d="M140 104h120M140 113h120" stroke="${Y}" stroke-width="4" stroke-dasharray="12 8"/><path d="M140 126h120M140 135h120" stroke="${Y}" stroke-width="4"/>
        <path d="M190 150V260M210 150V260" stroke="${Y}" stroke-width="3" stroke-dasharray="14 9"/>`;
    } else if (t === 'edgesolid' || t === 'edgedashed' || t === 'nonmove') {
      b = `<rect width="400" height="260" fill="#55595f"/>`;
      if (t === 'nonmove') b += `<path d="M0 120h400" stroke="${Y}" stroke-width="4" stroke-dasharray="16 10"/><path d="M0 132h400" stroke="${Y}" stroke-width="4"/>` + (p.lab ? `<g font-family="'Atkinson Hyperlegible Next', system-ui, sans-serif" font-size="13" fill="#fff"><text x="12" y="100">movement area (ATC side)</text><text x="12" y="160">non-movement area (ramp)</text></g>` : '');
      else b += cl(200, 0, 260) + `<path d="M118 0v260M128 0v260M272 0v260M282 0v260" stroke="${Y}" stroke-width="4" ${t === 'edgedashed' ? 'stroke-dasharray="20 12"' : ''}/>` +
        (t === 'edgesolid' ? `<rect x="0" width="114" height="260" fill="#7b7f62" opacity=".55"/><rect x="286" width="114" height="260" fill="#7b7f62" opacity=".55"/>` : '');
    } else {
      // runway end, viewed from above, landing direction upward
      b = `<rect width="400" height="260" fill="#6c8a52"/><rect x="110" y="0" width="180" height="260" fill="#4a4e54"/>`;
      const bars = y => { let s = ''; for (let i = 0; i < 8; i++) { const x = 118 + i * 21 + (i >= 4 ? 4 : 0); s += `<rect x="${x}" y="${y}" width="12" height="44" fill="${W}"/>`; } return s; };
      if (t === 'displaced') {
        b += `<path d="M110 150h180" stroke="${W}" stroke-width="8"/>` +
          [140, 200, 260].map(x => `<path d="M${x} 250V200M${x} 200l-9 14h18z" stroke="${W}" stroke-width="4" fill="${W}"/>`).join('') +
          [140, 200, 260].map(x => `<path d="M${x} 166l-9 14h18z" fill="${W}"/>`).join('') + bars(100) + `<text x="200" y="70" font-size="30" fill="${W}" text-anchor="middle" font-weight="700">3 6</text>`;
      } else if (t === 'chevrons') {
        b += `<rect x="110" y="150" width="180" height="110" fill="#5d6066"/>` +
          [175, 215, 255].map(y => `<path d="M114 ${y}L200 ${y - 34}L286 ${y}" stroke="${Y}" stroke-width="7" fill="none"/>`).join('') +
          bars(96) + `<text x="200" y="66" font-size="30" fill="${W}" text-anchor="middle" font-weight="700">3 6</text>`;
      } else if (t === 'closed') {
        b += bars(190) + `<text x="200" y="168" font-size="30" fill="${W}" text-anchor="middle" font-weight="700">3 6</text><path d="M140 20L260 120M260 20L140 120" stroke="${Y}" stroke-width="16"/>`;
      } else if (t === 'aim') {
        b += bars(206) + `<text x="200" y="196" font-size="26" fill="${W}" text-anchor="middle" font-weight="700">3 6</text>
          <path d="M200 150V0" stroke="${W}" stroke-width="3" stroke-dasharray="22 16"/><rect x="146" y="40" width="22" height="80" fill="${W}"/><rect x="232" y="40" width="22" height="80" fill="${W}"/>`;
      }
    }
    return svg(400, 260, b, 'Airport pavement marking');
  }

  /* ---------------- airspace cross-section ---------------- */
  function airspace(p) {
    const hl = (p.hl || '').toUpperCase();
    const Y = a => a <= 1200 ? 380 - a / 1200 * 40 : a <= 4000 ? 340 - (a - 1200) / 2800 * 50 : a <= 10000 ? 290 - (a - 4000) / 6000 * 90 : a <= 18000 ? 200 - (a - 10000) / 8000 * 90 : 110 - (a - 18000) / 42000 * 70;
    const C = { A: '#e3d1ff', B: '#bfd5ff', C: '#ffcce6', D: '#bfe9ff', E: '#f6ecdc', G: '#e5edd6' };
    const col = k => hl ? (hl === k ? '#ff8a3d' : '#eef0f2') : C[k];
    const ln = (k, c) => hl && hl !== k ? '#b9c0c8' : c;
    const X0 = 170, X1 = 690, g0 = Y(0);
    let s = `<rect width="700" height="420" fill="#fbfcfd"/>`;
    s += `<rect x="${X0}" y="${Y(60000)}" width="${X1 - X0}" height="${Y(18000) - Y(60000)}" fill="${col('A')}"/>`;
    s += `<rect x="${X0}" y="${Y(18000)}" width="${X1 - X0}" height="${Y(1200) - Y(18000)}" fill="${col('E')}"/>`;
    s += `<rect x="${X0}" y="${Y(1200)}" width="${X1 - X0}" height="${g0 - Y(1200)}" fill="${col('G')}"/>`;
    s += `<path d="M590 ${Y(1200)}V${Y(700)}H${X1}V${Y(1200)}Z" fill="${col('E')}"/><rect x="628" y="${Y(700)}" width="30" height="${g0 - Y(700)}" fill="${col('E')}" stroke="${ln('E', '#b0177a')}" stroke-width="2" stroke-dasharray="5 4"/>`;
    s += `<path d="M170 ${Y(10000)}H370V${Y(7000)}H330V${Y(4000)}H295V${g0}H245V${Y(4000)}H210V${Y(7000)}H170Z" fill="${col('B')}" stroke="${ln('B', '#1f5aa6')}" stroke-width="2.5"/>`;
    s += `<path d="M395 ${Y(5200)}H535V${Y(2400)}H500V${g0}H430V${Y(2400)}H395Z" fill="${col('C')}" stroke="${ln('C', '#b0177a')}" stroke-width="2.5"/>`;
    s += `<rect x="550" y="${Y(2500)}" width="56" height="${g0 - Y(2500)}" fill="${col('D')}" stroke="${ln('D', '#1f5aa6')}" stroke-width="2.5" stroke-dasharray="7 5"/>`;
    s += `<rect x="${X0}" y="${g0}" width="${X1 - X0}" height="${420 - g0}" fill="#8aa26b"/><path d="M${X0} ${g0}H${X1}" stroke="#3d4a2f" stroke-width="3"/>`;
    s += `<path d="M258 ${g0 - 3}h24M453 ${g0 - 3}h24M566 ${g0 - 3}h24M631 ${g0 - 3}h24" stroke="#1d2733" stroke-width="5"/>`;
    const showText = !hl || !!p.lab;
    const tick = (a, t) => `<path d="M${X0 - 8} ${Y(a)}h8" stroke="#555" stroke-width="1.5"/>` + (showText ? `<text x="${X0 - 12}" y="${Y(a) + 6}" font-size="17" fill="#2b3440" text-anchor="end">${t}</text>` : '');
    s += tick(60000, 'FL 600') + tick(18000, '18,000 MSL') + tick(14500, '14,500 MSL') + tick(10000, '10,000 MSL') + tick(4000, '4,000 AGL') + tick(1200, '1,200 AGL') + tick(700, '700 AGL');
    if (showText) {
      const L = (x, y, t) => `<text x="${x}" y="${y}" font-size="26" font-weight="700" fill="#1d2733" text-anchor="middle">${t}</text>`;
      s += L(420, Y(36000), 'A') + L(270, Y(7600), 'B') + L(465, Y(3500), 'C') + L(578, Y(1500), 'D') + L(470, Y(13000), 'E') + L(360, Y(500), 'G') + L(643, Y(380), 'E');
    }
    return svg(700, 420, s, 'Airspace classes cross-section');
  }

  /* ---------------- sectional chart symbols ---------------- */
  function chart(p) {
    const sym = p.sym || 'classB';
    const BL = '#1f5aa6', MG = '#b0177a';
    const paper = `<rect width="360" height="240" fill="#f6f4ea"/><path d="M0 60Q90 40 180 70T360 60V0H0Z" fill="#e7efd8"/><path d="M0 200Q120 170 220 200T360 190V240H0Z" fill="#eef2d6"/>`;
    const apt = (x, y, c, r) => `<circle cx="${x}" cy="${y}" r="${r || 11}" fill="${c}"/><path d="M${x - 7} ${y + 5}L${x + 7} ${y - 5}" stroke="#fff" stroke-width="3.2"/>`;
    let b = paper;
    switch (sym) {
      case 'classB':
        b += `<circle cx="180" cy="128" r="104" fill="none" stroke="${BL}" stroke-width="5"/><circle cx="180" cy="128" r="50" fill="none" stroke="${BL}" stroke-width="5"/>` + apt(180, 128, BL, 13) +
          `<text x="258" y="122" font-size="19" fill="${BL}" text-anchor="middle" font-weight="700">100</text><path d="M240 128h36" stroke="${BL}" stroke-width="2"/><text x="258" y="148" font-size="19" fill="${BL}" text-anchor="middle" font-weight="700">40</text>`; break;
      case 'classC':
        b += `<circle cx="180" cy="125" r="104" fill="none" stroke="${MG}" stroke-width="4"/><circle cx="180" cy="125" r="56" fill="none" stroke="${MG}" stroke-width="4"/>` + apt(180, 145, BL, 12) +
          `<text x="180" y="100" font-size="17" fill="${MG}" text-anchor="middle" font-weight="700">40</text><path d="M164 106h32" stroke="${MG}" stroke-width="2"/><text x="180" y="124" font-size="15" fill="${MG}" text-anchor="middle" font-weight="700">SFC</text>
           <text x="262" y="118" font-size="17" fill="${MG}" text-anchor="middle" font-weight="700">40</text><path d="M248 124h28" stroke="${MG}" stroke-width="2"/><text x="262" y="142" font-size="17" fill="${MG}" text-anchor="middle" font-weight="700">12</text>`; break;
      case 'classD':
        b += `<circle cx="180" cy="125" r="80" fill="none" stroke="${BL}" stroke-width="3" stroke-dasharray="12 7"/>` + apt(180, 125, BL, 12) +
          `<rect x="232" y="44" width="48" height="30" fill="none" stroke="${BL}" stroke-width="2" stroke-dasharray="5 3"/><text x="256" y="66" font-size="19" fill="${BL}" text-anchor="middle" font-weight="700">32</text>`; break;
      case 'classEsfc':
        b += `<circle cx="180" cy="125" r="70" fill="none" stroke="${MG}" stroke-width="3" stroke-dasharray="12 7"/>` + apt(180, 125, MG, 12); break;
      case 'e700': {
        const g = id('vg');
        b += `<defs><radialGradient id="${g}"><stop offset=".72" stop-color="${MG}" stop-opacity="0"/><stop offset=".84" stop-color="${MG}" stop-opacity=".42"/><stop offset=".86" stop-color="${MG}" stop-opacity="0"/></radialGradient></defs>
          <circle cx="180" cy="125" r="110" fill="url(#${g})"/>` + apt(180, 125, MG, 12); break;
      }
      case 'e1200': {
        const g = id('vb');
        b += `<defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${BL}" stop-opacity="0"/><stop offset=".9" stop-color="${BL}" stop-opacity=".45"/><stop offset=".92" stop-color="${BL}" stop-opacity="0"/></linearGradient></defs>
          <rect x="60" y="0" width="160" height="240" fill="url(#${g})"/>`; break;
      }
      case 'restricted':
        b += `<rect x="60" y="40" width="240" height="160" fill="none" stroke="${BL}" stroke-width="2"/><rect x="66" y="46" width="228" height="148" fill="none" stroke="${BL}" stroke-width="9" stroke-dasharray="2 5" opacity=".9"/>
          ` + (p.lab ? `<text x="180" y="122" font-size="20" fill="${BL}" text-anchor="middle" font-weight="700">R-2508</text>` : ''); break;
      case 'moa':
        b += `<rect x="60" y="40" width="240" height="160" fill="none" stroke="${MG}" stroke-width="2"/><rect x="66" y="46" width="228" height="148" fill="none" stroke="${MG}" stroke-width="9" stroke-dasharray="2 5" opacity=".9"/>
          ` + (p.lab ? `<text x="180" y="122" font-size="18" fill="${MG}" text-anchor="middle" font-weight="700">BULL RUN MOA</text>` : ''); break;
      case 'mtr':
        b += `<path d="M10 190L150 110L350 70" stroke="#6b6f74" stroke-width="2.5" fill="none"/><path d="M140 104l12 6-12 8" stroke="#6b6f74" stroke-width="2.5" fill="none"/><text x="214" y="82" font-size="17" fill="#55595e" font-weight="700" transform="rotate(-11 214 82)">VR1257</text>`; break;
      case 'obst':
        b += `<path d="M130 160l-14 30M130 160l14 30" stroke="#1c2a44" stroke-width="3"/><circle cx="130" cy="186" r="3" fill="#1c2a44"/>
          <text x="164" y="150" font-size="22" fill="#1c2a44" font-weight="700">1549</text><text x="164" y="176" font-size="19" fill="#1c2a44" font-family="'Atkinson Hyperlegible Next', system-ui, sans-serif">(549)</text>`; break;
      case 'obsthi':
        b += `<path d="M130 112l-16 76M130 112l16 76M122 150h16" stroke="#1c2a44" stroke-width="3"/>` + [[-1, -1], [1, -1], [-1, 0], [1, 0]].map(([a, c]) => `<path d="M${130 + a * 8} ${112 + c * 8}l${a * 12} ${-6}" stroke="#1c2a44" stroke-width="2"/>`).join('') +
          `<text x="164" y="150" font-size="22" fill="#1c2a44" font-weight="700">2049</text><text x="164" y="176" font-size="19" fill="#1c2a44" font-family="'Atkinson Hyperlegible Next', system-ui, sans-serif">(1149)</text>`; break;
      case 'mef':
        b += `<text x="160" y="150" font-size="78" fill="${BL}" font-weight="700" text-anchor="end">3</text><text x="166" y="112" font-size="44" fill="${BL}" font-weight="700">5</text>`; break;
      case 'navaids': {
        const hex = (x, y) => `<path d="M${x - 14} ${y}l7 -12h14l7 12-7 12h-14z" fill="none" stroke="${BL}" stroke-width="2.5"/><circle cx="${x}" cy="${y}" r="2.5" fill="${BL}"/>`;
        b += hex(60, 90) + `<text x="60" y="130" font-size="12" text-anchor="middle" fill="#1c2a44">1</text>`;
        b += `<rect x="160" y="74" width="36" height="32" fill="none" stroke="${BL}" stroke-width="2.5"/>` + hex(178, 90) + `<text x="178" y="130" font-size="12" text-anchor="middle" fill="#1c2a44">2</text>`;
        b += hex(296, 90) + [0, 120, 240].map(a => `<rect x="${296 - 6}" y="${90 - 24}" width="12" height="9" fill="${BL}" transform="rotate(${a} 296 90)"/>`).join('') + `<text x="296" y="130" font-size="12" text-anchor="middle" fill="#1c2a44">3</text>`;
        b += `<circle cx="178" cy="186" r="18" fill="none" stroke="${MG}" stroke-width="3" stroke-dasharray="1.5 3.5"/><circle cx="178" cy="186" r="9" fill="none" stroke="${MG}" stroke-width="3" stroke-dasharray="1.5 3"/><circle cx="178" cy="186" r="3" fill="${MG}"/><text x="214" y="190" font-size="12" fill="#1c2a44">4</text>`;
        break;
      }
      case 'airports':
        b += apt(50, 70, BL, 13) + `<text x="50" y="104" font-size="12" text-anchor="middle">1</text>` + apt(140, 70, MG, 13) + `<text x="140" y="104" font-size="12" text-anchor="middle">2</text>` +
          `<circle cx="230" cy="70" r="13" fill="none" stroke="${MG}" stroke-width="3"/><text x="230" y="104" font-size="12" text-anchor="middle">3</text>` +
          `<circle cx="320" cy="70" r="13" fill="${MG}"/><text x="320" y="75" font-size="15" text-anchor="middle" fill="#fff" font-weight="700">R</text><text x="320" y="104" font-size="12" text-anchor="middle">4</text>` +
          `<circle cx="95" cy="170" r="13" fill="${MG}"/><path d="M89 175L101 165" stroke="#fff" stroke-width="3"/>` + [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<rect x="93.5" y="${170 - 19}" width="3" height="5" fill="${MG}" transform="rotate(${a} 95 170)"/>`).join('') + `<text x="95" y="204" font-size="12" text-anchor="middle">5</text>` +
          `<circle cx="185" cy="170" r="13" fill="none" stroke="${MG}" stroke-width="3"/><path d="M185 160v16M179 164h12M177 172q8 8 16 0" stroke="${MG}" stroke-width="2.4" fill="none"/><text x="185" y="204" font-size="12" text-anchor="middle">6</text>` +
          `<circle cx="275" cy="170" r="13" fill="none" stroke="${MG}" stroke-width="3"/><text x="275" y="176" font-size="16" text-anchor="middle" fill="${MG}" font-weight="700">H</text><text x="275" y="204" font-size="12" text-anchor="middle">7</text>`; break;
      case 'datablock':
        b = `<rect width="360" height="240" fill="#f6f4ea"/>` + apt(60, 120, BL, 14) +
          `<g font-size="15" fill="${BL}" font-weight="700"><text x="92" y="70">PINE VALLEY (PVX)</text><text x="92" y="96">CT - 118.3 ★ <tspan fill="#fff">.</tspan></text><text x="92" y="122">ATIS 125.65</text><text x="92" y="148">1008 ★L 72 122.95</text><text x="92" y="174">RP 23</text></g>
           <circle cx="236" cy="91" r="9" fill="${BL}"/><text x="236" y="96" font-size="12" fill="#fff" text-anchor="middle" font-weight="700">C</text>`; break;
      case 'vfrcp':
        b += `<path d="M180 160V96" stroke="${MG}" stroke-width="3"/><path d="M180 96l34 12-34 12z" fill="${MG}"/><text x="196" y="186" font-size="14" fill="${MG}" font-weight="700">LAKE CITY</text>`; break;
      case 'parachute':
        b += `<path d="M150 110a30 30 0 0 1 60 0z" fill="none" stroke="#1c2a44" stroke-width="3"/><path d="M150 110l30 40 30-40M165 110l15 40 15-40" stroke="#1c2a44" stroke-width="2" fill="none"/><circle cx="180" cy="156" r="5" fill="#1c2a44"/>`; break;
      default: b += '';
    }
    return svg(360, 240, `<g font-family="'Atkinson Hyperlegible Next', system-ui, sans-serif">${b}</g>`, 'Sectional chart symbol');
  }

  /* ---------------- traffic pattern ---------------- */
  function pattern(p) {
    const hl = p.hl || '';
    const legs = {
      upwind: 'M140 150H40', crosswind: 'M40 150Q20 150 20 172V218', downwind: 'M40 240H410', base: 'M432 218V172Q432 150 410 150',
      final: 'M410 150H330', departure: 'M140 150H20', entry: 'M118 330L248 240',
    };
    const nm = { upwind: 'Upwind', crosswind: 'Crosswind', downwind: 'Downwind', base: 'Base', final: 'Final', entry: '45° entry' };
    let s = `<rect width="460" height="340" fill="#7d9a5c"/><rect x="140" y="138" width="190" height="24" fill="#4a4e54"/><path d="M150 150h170" stroke="#eee" stroke-dasharray="12 9" stroke-width="2"/>
      <text x="318" y="155" font-size="11" fill="#fff" font-weight="700" transform="rotate(90 318 151)">27</text><text x="150" y="146" font-size="11" fill="#fff" font-weight="700" transform="rotate(-90 154 150)">9</text>`;
    const draw = ['upwind', 'crosswind', 'downwind', 'base', 'final', 'entry'];
    for (const k of draw) {
      const on = hl === k;
      s += `<path d="${legs[k]}" stroke="${hl ? (on ? '#ff4f00' : '#e9eef3') : (k === 'entry' ? '#ffd000' : '#fff')}" stroke-width="${on ? 6 : 3.5}" fill="none" ${k === 'entry' ? 'stroke-dasharray="10 7"' : ''} stroke-linecap="round"/>`;
    }
    const arrowAt = (x, y, a) => `<path d="M0 -8L9 8H-9Z" fill="#fff" transform="translate(${x} ${y}) rotate(${a})"/>`;
    s += arrowAt(80, 150, 270) + arrowAt(20, 196, 180) + arrowAt(225, 240, 90) + arrowAt(432, 196, 0) + arrowAt(370, 150, 270);
    if (!hl || p.lab) {
      const L = (x, y, t) => `<text x="${x}" y="${y}" font-size="17" fill="#fff" font-weight="700" text-anchor="middle" paint-order="stroke" stroke="#3f5a2a" stroke-width="3">${t}</text>`;
      s += L(84, 138, 'Departure') + L(66, 192, 'Cross-') + L(66, 211, 'wind') + L(300, 268, 'Downwind') + L(392, 192, 'Base') + L(372, 138, 'Final') + L(118, 300, '45° entry');
    }
    s += `<text x="230" y="40" font-size="15" fill="#fff" text-anchor="middle">Runway 27, left traffic, wind from the west</text>`;
    return svg(460, 340, s, 'Airport traffic pattern');
  }

  /* ---------------- angle of incidence ---------------- */
  // Side view: the wing's chord line against the airplane's longitudinal axis (nose to tail).
  // The wing section sits on the axis and the angle is drawn larger than real (deg=, default 10).
  function incidence(p) {
    const th = rad(+p.deg || 10), ax = 132, c = 150, mid = 228;
    const d = [Math.cos(th), Math.sin(th)], n = [Math.sin(th), -Math.cos(th)];
    const at = (u, v) => [mid + c * (u - .5) * d[0] + c * v * n[0], ax + c * (u - .5) * d[1] + c * v * n[1]];
    // NACA 2412 wing section, chord from 0 (leading edge) to 1 (trailing edge)
    const up = [], lo = [];
    for (let i = 0; i <= 40; i++) {
      const u = (1 - Math.cos(Math.PI * i / 40)) / 2;
      const t = .6 * (.2969 * Math.sqrt(u) - .126 * u - .3516 * u * u + .2843 * u ** 3 - .1015 * u ** 4);
      const k = u < .4 ? .02 / .16 * (.8 * u - u * u) : .02 / .36 * (.2 + .8 * u - u * u);
      up.push(at(u, k + t)); lo.push(at(u, k - t));
    }
    const foil = 'M' + up.map(q => q.map(f1).join(' ')).join('L') + 'L' + lo.reverse().map(q => q.map(f1).join(' ')).join('L') + 'Z';
    const [lx, ly] = at(0, 0), [tx, ty] = at(1, 0), [fx, fy] = at(-.55, 0), [bx, by] = at(1.22, 0);
    // the angle: a wedge between the axis and the chord line, from the crossing point forward
    const r = c * 1.05, [wx, wy] = [mid - r * Math.cos(th), ax - r * Math.sin(th)];
    const O = '#ff4f00', B = '#1f5aa6', M = '#b0177a', T = `font-family="'Atkinson Hyperlegible Next', system-ui, sans-serif"`;
    const plane = `<g transform="translate(0 4)" fill="#e6ebf1" stroke="#9aa7b6" stroke-width="1.5" stroke-linejoin="round">
        <path d="M334 116L372 58H398L400 124Z"/>
        <path d="M36 128C36 113 52 106 74 104L150 97L178 82H264L300 102L398 123L406 128L398 133L302 147L174 153L86 151C58 149 36 143 36 128Z"/>
        <path d="M183 87H260L286 101H175Z" fill="#cfe0f2" stroke="none"/>
        <ellipse cx="372" cy="128" rx="34" ry="4.5" fill="#cbd3dd"/>
        <path d="M74 151V168M184 153L192 170" fill="none" stroke-width="3"/><circle cx="74" cy="172" r="6" fill="#5b6573" stroke="none"/><circle cx="193" cy="174" r="8" fill="#5b6573" stroke="none"/>
        <path d="M37 119C30 121 30 135 37 137Z" fill="#9aa7b6"/><path d="M29 98V158" stroke="#5b6573" stroke-width="3" stroke-linecap="round"/>
      </g>`;
    return svg(440, 250, plane +
      `<path d="M${mid} ${ax}H${f1(mid - r)}A${r} ${r} 0 0 1 ${f1(wx)} ${f1(wy)}Z" fill="${O}" fill-opacity=".3"/>
       <path d="${foil}" fill="#7d8da1" stroke="#4d5b6c" stroke-width="1.2"/>
       <path d="M8 ${ax}H432" stroke="${B}" stroke-width="2.5" stroke-dasharray="10 6"/>
       <path d="M${f1(fx)} ${f1(fy)}L${f1(bx)} ${f1(by)}" stroke="${M}" stroke-width="2.5"/>
       <path d="M${f1(mid - r)} ${ax}A${r} ${r} 0 0 1 ${f1(wx)} ${f1(wy)}" fill="none" stroke="${O}" stroke-width="3"/>
       <circle cx="${f1(lx)}" cy="${f1(ly)}" r="3" fill="#0e1a2b"/><circle cx="${f1(tx)}" cy="${f1(ty)}" r="3" fill="#0e1a2b"/>
       <path d="M62 60L${f1(mid - r + 8)} ${ax - 9}" stroke="${O}" stroke-width="2"/>
       <path d="M${f1(bx - 6)} ${f1(by + 3)}L${f1(bx - 6)} 202" stroke="${M}" stroke-width="2"/>
       <path d="M24 ${ax + 2}V202" stroke="${B}" stroke-width="2"/>
       <g ${T}>
        <text x="12" y="34" font-size="20" font-weight="700" fill="${O}">Angle of incidence</text>
        <text x="12" y="53" font-size="14.5" fill="#5d6b80">drawn larger than real</text>
        <text x="12" y="223" font-size="20" font-weight="700" fill="${B}">Longitudinal axis</text>
        <text x="12" y="242" font-size="14.5" fill="#5d6b80">nose to tail</text>
        <text x="${f1(bx - 12)}" y="223" font-size="20" font-weight="700" fill="${M}" text-anchor="middle">Chord line</text>
        <text x="${f1(bx - 12)}" y="242" font-size="14.5" fill="#5d6b80" text-anchor="middle">leading to trailing edge</text>
       </g>`,
      'Angle of incidence: the angle between the wing chord line and the airplane longitudinal axis');
  }

  /* ---------------- weather fronts ---------------- */
  function front(p) {
    const t = p.t || 'cold';
    const path = 'M20 60 C120 40 180 150 260 170 S380 210 420 250';
    let s = `<rect width="440" height="290" fill="#f3f6f9"/><path d="M0 290V0h440" fill="none"/>`;
    const R = '#d7263d', B = '#1f5aa6', P = '#7b3fb5';
    const pts = [[64, 52], [128, 74], [175, 122], [222, 158], [282, 178], [340, 198], [392, 228]];
    const ang = [[-8], [35], [52], [30], [18], [22], [40]];
    let deco = '';
    pts.forEach(([x, y], i) => {
      const a = ang[i][0];
      const tri = col => `<path d="M-11 0L0 17L11 0Z" fill="${col}" transform="translate(${x} ${y}) rotate(${a})"/>`;
      const semi = (col, flip) => `<path d="M-11 0A11 11 0 0 0 11 0Z" fill="${col}" transform="translate(${x} ${y}) rotate(${a + (flip ? 180 : 0)})"/>`;
      if (t === 'cold') deco += tri(B);
      else if (t === 'warm') deco += semi(R);
      else if (t === 'stationary') deco += i % 2 ? semi(R, true) : tri(B);
      else deco += i % 2 ? semi(P) : tri(P);
    });
    const lc = t === 'cold' ? B : t === 'warm' ? R : t === 'stationary' ? '#555' : P;
    if (t === 'stationary') s += `<path d="${path}" stroke="${B}" stroke-width="5" fill="none" stroke-dasharray="58 58"/><path d="${path}" stroke="${R}" stroke-width="5" fill="none" stroke-dasharray="58 58" stroke-dashoffset="58"/>`;
    else s += `<path d="${path}" stroke="${lc}" stroke-width="5" fill="none"/>`;
    s += deco;
    return svg(440, 290, s, 'Weather front symbol');
  }

  /* ---------------- aircraft lights at night ---------------- */
  function navlights(p) {
    const t = p.t || 'red';
    const g = id('ng');
    const glow = (x, y, c, r) => `<circle cx="${x}" cy="${y}" r="${r * 4}" fill="${c}" opacity=".18"/><circle cx="${x}" cy="${y}" r="${r * 2}" fill="${c}" opacity=".35"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
    const flash = (x, y) => glow(x, y, '#ff2b2b', 4) + `<path d="M${x - 16} ${y}h-10M${x + 16} ${y}h10M${x} ${y - 16}v-10M${x} ${y + 16}v10M${x - 12} ${y - 12}l-7 -7M${x + 12} ${y - 12}l7 -7" stroke="#ff5b5b" stroke-width="2"/>`;
    let L = '';
    if (t === 'red') L = glow(180, 130, '#ff3b30', 5) + flash(230, 120);
    else if (t === 'green') L = glow(240, 130, '#27e36a', 5) + flash(190, 120);
    else if (t === 'both') L = glow(160, 130, '#27e36a', 5) + glow(260, 130, '#ff3b30', 5) + flash(210, 116);
    else L = glow(210, 132, '#ffffff', 5) + flash(210, 112);
    return svg(420, 240, `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050913"/><stop offset=".75" stop-color="#131c33"/><stop offset="1" stop-color="#0b0f19"/></linearGradient></defs>
      <rect width="420" height="240" fill="url(#${g})"/><path d="M0 186h420" stroke="#28324d" stroke-width="2"/>` +
      [[30, 30], [90, 60], [340, 40], [380, 90], [300, 20], [60, 110], [150, 40], [400, 150]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.2" fill="#cfd8ff" opacity=".7"/>`).join('') + L +
      `<text x="210" y="226" font-size="12" fill="#8fa0c8" text-anchor="middle">Ahead of you, at your altitude</text>`, 'Aircraft lights at night');
  }

  /* ---------------- taxiing in wind ---------------- */
  function taxiwind(p) {
    const from = p.from || 'lqh';
    const A = { lqh: 315, rqh: 45, lqt: 225, rqt: 135 }[from];
    const [wx, wy] = pt(200, 150, 128, A);
    const plane = `<g fill="#f4f6f8" stroke="#4a5563" stroke-width="2">
      <path d="M194 70Q200 58 206 70L208 200Q208 214 200 226Q192 214 192 200Z"/>
      <path d="M100 112L300 112L300 130L208 134L192 134L100 130Z"/><path d="M164 206L236 206L236 218L164 218Z"/></g><circle cx="200" cy="74" r="4" fill="#4a5563"/>`;
    return svg(400, 300, `<rect width="400" height="300" fill="#e6ebef"/><path d="M200 0V300" stroke="#ffcc00" stroke-width="5" stroke-dasharray="20 14"/>` + plane +
      `<g transform="translate(${f1(wx)} ${f1(wy)}) rotate(${A})"><path d="M0 -40V22" stroke="#1f5aa6" stroke-width="9"/><path d="M0 40L-18 12H18Z" fill="#1f5aa6"/></g>
       <text x="${f1(wx)}" y="${f1(wy + (wy < 150 ? -48 : 60))}" font-size="15" fill="#1f5aa6" text-anchor="middle" font-weight="700">WIND</text>`, 'Taxiing with a quartering wind');
  }

  /* ---------------- light gun signals ---------------- */
  function lightgun(p) {
    const c = p.c || 'green', mode = p.m || 'steady', air = p.air === '1';
    const colors = { green: '#2ee66b', red: '#ff3b30', white: '#ffffff', alt: '#ff3b30' };
    const col = colors[c] || '#2ee66b';
    const beam = mode === 'flash' ? `stroke-dasharray="16 12"` : '';
    const tower = `<path d="M70 250V120h-14l8 -40h52l8 40h-14V250z" fill="#30384a"/><rect x="62" y="84" width="56" height="30" fill="#9fc4ff" opacity=".85"/>`;
    const craft = `<path d="M-38 0Q-36 -7 -18 -8L20 -8Q34 -7 40 0Q34 6 20 6L-30 5Q-37 4 -38 0Z"/><path d="M-12 -13H22V-9H-12Z"/><path d="M-36 -1L-44 -20H-36L-26 -6Z"/><path d="M-38 1L-48 2L-36 4Z"/>`;
    const plane = air ? `<g transform="translate(332 80) scale(1.25)" fill="#e8edf3">${craft}</g>`
      : `<g transform="translate(332 212) scale(1.25)" fill="#e8edf3">${craft}<circle cx="-10" cy="11" r="4.5"/><circle cx="22" cy="11" r="4.5"/></g>`;
    const ty = air ? 78 : 206;
    const line = c === 'alt' ? `<path d="M118 98L300 ${ty}" stroke="#ff3b30" stroke-width="7" stroke-dasharray="18 18"/><path d="M118 98L300 ${ty}" stroke="#2ee66b" stroke-width="7" stroke-dasharray="18 18" stroke-dashoffset="18"/>`
      : `<path d="M118 98L300 ${ty}" stroke="${col}" stroke-width="7" ${beam} opacity=".95"/>`;
    return svg(400, 260, `<rect width="400" height="260" fill="#16213a"/><rect y="236" width="400" height="24" fill="#26331f"/>` + tower + line +
      `<circle cx="118" cy="98" r="10" fill="${c === 'alt' ? '#ff3b30' : col}"/>` + plane, 'Light gun signal');
  }

  /* ================= radio and ATC guide =================
     Numbered dots match the list the guide prints under each drawing. */
  const NAVY = '#0b3a7e', BLUE = '#1f5aa6', PINK = '#ff4fa8', INK = '#1d2733', GRASS = '#7d9a5c', PAVE = '#4a4e54', TAXI = '#757b83';
  const TEXT = "font-family=\"'Atkinson Hyperlegible Next', system-ui, sans-serif\"";
  // airplane from above, nose up, about 43 units across
  const plan = (x, y, hdg, k, col) => `<path d="M0 -17C2.2 -17 3 -13 3.2 -8.5L20 -6.5Q21.5 -6.2 21.5 -4.5V-2.2L3.2 -1L1.9 11L8 13.2V15.6L0 15L-8 15.6V13.2L-1.9 11L-3.2 -1L-21.5 -2.2V-4.5Q-21.5 -6.2 -20 -6.5L-3.2 -8.5C-3 -13 -2.2 -17 0 -17Z" transform="translate(${f1(x)} ${f1(y)}) rotate(${hdg}) scale(${k || 1})" fill="${col || '#fff'}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>`;
  // high-wing airplane from the side, nose to the left, about 310 units long; w is the outline width; wheels: false
  // draws them plain, true with hubs, 'up' leaves them out (gear retracted)
  const HULL = 'M44 92Q44 80 60 76L118 68L140 44Q143 41 148 41H204Q212 41 219 46L250 62L332 70Q341 71 341 77T332 85L240 102Q160 112 100 109Q44 108 44 92Z';
  const sideOn = (tf, w, wheels) => `<g${tf ? ` transform="${tf}"` : ''} stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round">
        ${wheels === 'up' ? '' : `<path d="M78 104V124M160 104L174 124" stroke-width="${wheels ? 5 : w * 1.2}"/><circle cx="78" cy="131" r="10" fill="#2a2f38"/><circle cx="176" cy="131" r="11" fill="#2a2f38"/>`}${wheels === true ? '<circle cx="78" cy="131" r="3.5" fill="#c3c9d1"/><circle cx="176" cy="131" r="4" fill="#c3c9d1"/>' : ''}
        <path d="M300 70L322 20Q324 16 329 16H341Q345 16 344.5 21L338 78Z" fill="#fff"/>
        <path d="${HULL}" fill="#fff"/>
        <path d="M46 97Q100 101 160 99T338 80L332 85L240 102Q160 112 100 109Q52 108 46 97Z" fill="${BLUE}" stroke="none"/>
        <path d="M126 68L145 49H158V68ZM163 49H196V67L163 68ZM201 49Q208 48 214 52L230 62L201 67Z" fill="#9fc4ff" stroke-width="${w * .8}"/>
        <path d="M172 40L160 98" stroke-width="${w * 1.7}"/><path d="M126 32Q132 28 150 29L214 35Q218 38 213 40L132 41Q122 40 126 32Z" fill="#fff"/>
        <path d="M292 72L346 68Q350 71 346 74L294 78Z" fill="#fff"/>
        <path d="M44 84Q33 88 33 92T44 99Z" fill="#c8202f"/><path d="M38 60Q34 76 37 91Q34 106 38 122Q42 106 40 91Q42 76 38 60Z" fill="#59616d" stroke-width="${w / 2}"/>
      </g>`;
  const dot = (x, y, n, col) => `<circle cx="${x}" cy="${y}" r="11.5" fill="${col || NAVY}" stroke="#fff" stroke-width="2"/><text x="${x}" y="${y + 4.8}" font-size="13.5" font-weight="700" fill="#fff" text-anchor="middle">${n}</text>`;
  const word = (x, y, t, o) => { o = o || {}; return `<text x="${x}" y="${y}" font-size="${o.s || 13}" font-weight="${o.w || 700}" fill="${o.c || INK}" text-anchor="${o.a || 'middle'}"${o.h ? ` paint-order="stroke" stroke="${o.h}" stroke-width="3.5" stroke-linejoin="round"` : ''}${o.r ? ` transform="rotate(${o.r} ${x} ${y})"` : ''}>${esc(t)}</text>`; };
  const cab = (x, y, k, col) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-5 0V-34H5V0Z" fill="${col || '#5b6675'}"/><path d="M-13 -50H13L9 -34H-9Z" fill="#9fc4ff" stroke="${col || '#5b6675'}" stroke-width="2.4" stroke-linejoin="round"/><path d="M-14 -51H14L11 -55H-11ZM-.9 -55V-64H.9V-55Z" fill="${col || '#5b6675'}"/></g>`;
  const waves = (x, y, a, col, n) => Array.from({ length: n || 3 }, (_, i) => { const r = 10 + i * 8, [x1, y1] = pt(x, y, r, a - 38), [x2, y2] = pt(x, y, r, a + 38); return `<path d="M${f1(x1)} ${f1(y1)}A${r} ${r} 0 0 1 ${f1(x2)} ${f1(y2)}" fill="none" stroke="${col}" stroke-width="2.6" stroke-linecap="round" opacity="${1 - i * .25}"/>`; }).join('');
  const arrowTo = (x, y, a, col, k) => `<path d="M0 -8L9 8L0 4L-9 8Z" fill="${col}" transform="translate(${x} ${y}) rotate(${a}) scale(${k || 1})"/>`;
  const sky = () => { const g = id('dsk'); return { d: `<linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfdcfb"/><stop offset="1" stop-color="#f3f9ff"/></linearGradient>`, f: `url(#${g})` }; };
  // hold line across a taxiway that runs along x: solid pair on the side you hold on, dashed pair on the runway side
  const holdLine = (x, y, len, a) => `<g transform="translate(${x} ${y}) rotate(${a || 0})" stroke="#ffcc00" stroke-width="1.8"><path d="M-5 ${-len / 2}V${len / 2}M-2 ${-len / 2}V${len / 2}"/><path d="M1.5 ${-len / 2}V${len / 2}M4.5 ${-len / 2}V${len / 2}" stroke-dasharray="3 2.4"/></g>`;
  const locSign = (x, y, t) => `<rect x="${x - 9}" y="${y - 9}" width="18" height="18" rx="2" fill="#111" stroke="#ffd200" stroke-width="1.6"/><text x="${x}" y="${y + 5}" font-size="13.5" font-weight="700" fill="#ffd200" text-anchor="middle">${t}</text>`;
  const redSign = (x, y, t) => { const w = t.length * 8.4 + 8; return `<rect x="${f1(x - w / 2)}" y="${y - 9}" width="${f1(w)}" height="18" rx="2" fill="#c8202f" stroke="#fff" stroke-width="1.2"/><text x="${x}" y="${y + 5}" font-size="13" font-weight="700" fill="#fff" text-anchor="middle">${t}</text>`; };
  const screws = (x, y, w, h) => [[x + 11, y + 11], [x + w - 11, y + 11], [x + 11, y + h - 11], [x + w - 11, y + h - 11]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="4" fill="#5b5f66"/><path d="M${a - 2.4} ${b - 2.4}l4.8 4.8" stroke="#222" stroke-width="1.3"/>`).join('');

  /* communication radio: frequency in use, standby, swap button, volume, tuning */
  function radio(p) {
    const g = id('kn');
    const knob = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${g})" stroke="#0c0d0f" stroke-width="2"/>${ticks(x, y, r - 4, r - 1, 0, 345, 15, 1.2, '#0e0f11')}`;
    return svg(360, 148, `<g transform="translate(0 -14)"><defs><radialGradient id="${g}" cx="40%" cy="32%" r="75%"><stop offset="0" stop-color="#6c7078"/><stop offset="1" stop-color="#202226"/></radialGradient></defs>
      <rect x="4" y="26" width="352" height="124" rx="14" fill="#2f3237"/><rect x="4" y="26" width="352" height="124" rx="14" fill="none" stroke="#51555c" stroke-width="1.5"/>${screws(4, 26, 352, 124)}
      <rect x="78" y="46" width="194" height="52" rx="7" fill="#07090b" stroke="#5a5e66" stroke-width="1.5"/>
      <text x="126" y="61" font-size="10.5" fill="#aab3bd" text-anchor="middle" letter-spacing=".6">ACTIVE</text><text x="224" y="61" font-size="10.5" fill="#aab3bd" text-anchor="middle" letter-spacing=".6">STANDBY</text>
      <text x="126" y="89" font-size="25" font-weight="700" fill="#ffb547" text-anchor="middle">${esc(p.act || '118.30')}</text><text x="224" y="89" font-size="25" font-weight="700" fill="#c98a35" text-anchor="middle">${esc(p.sby || '121.90')}</text>
      <rect x="150" y="108" width="50" height="26" rx="6" fill="#4a4e56" stroke="#15171a" stroke-width="1.5"/><path d="M160 117.5H190M190 117.5l-6 -4M160 124.5H190M160 124.5l6 4" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      ${knob(42, 88, 22)}<path d="M42 71v9" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><text x="42" y="126" font-size="10.5" fill="#aab3bd" text-anchor="middle">VOL</text>
      ${knob(314, 88, 29)}${knob(314, 88, 16)}<text x="314" y="133" font-size="10.5" fill="#aab3bd" text-anchor="middle">TUNE</text>
      ${dot(126, 30, 1)}${dot(224, 30, 2)}${dot(218, 121, 3)}${dot(20, 60, 4)}${dot(341, 62, 5)}</g>`, 'Airplane radio with an active and a standby frequency');
  }

  /* VHF needs a clear line between the two antennas */
  function sight() {
    const s = sky();
    return svg(360, 206, `<defs>${s.d}</defs><rect width="360" height="206" fill="${s.f}"/>
      <path d="M0 206V156Q50 153 90 156C140 160 148 78 188 78C228 78 238 160 288 156Q330 153 360 156V206Z" fill="#8fab6c"/><path d="M188 78C228 78 238 160 288 156Q330 153 360 156V206H150C190 190 206 130 188 78Z" fill="#6f8d50" opacity=".55"/>
      ${cab(36, 157, .95)}${waves(36, 96, 68, BLUE)}
      <path d="M62 91L286 46" stroke="#178a43" stroke-width="3.5" stroke-dasharray="2 7" stroke-linecap="round"/>
      <path d="M62 101L142 108" stroke="#d4283c" stroke-width="3.5" stroke-dasharray="2 7" stroke-linecap="round"/><path d="M168 111L282 125" stroke="#d4283c" stroke-opacity=".45" stroke-width="3" stroke-dasharray="1 8" stroke-linecap="round"/>
      <path d="M145 100l13 14M158 100l-13 14" stroke="#d4283c" stroke-width="4" stroke-linecap="round"/>
      ${sideOn('translate(286 26) scale(.2)', 5)}${sideOn('translate(284 108) scale(.2)', 5)}
      ${dot(324, 18, 1, '#178a43')}${dot(322, 100, 2, '#d4283c')}`, 'A hill blocks the radio signal to a low airplane. A higher airplane has a clear line to the tower.');
  }

  /* who you talk to, stage by stage */
  function flight() {
    const s = sky(), R = '#b0177a';
    return svg(360, 250, `<defs>${s.d}</defs><rect width="360" height="250" fill="${s.f}"/><path d="M0 206H360V250H0Z" fill="${GRASS}"/>
      <path d="M8 212H112V220H8ZM248 212H352V220H248Z" fill="${PAVE}"/><path d="M14 216H106M254 216H346" stroke="#fff" stroke-width="1.4" stroke-dasharray="8 6"/>
      ${cab(22, 210, .92)}${cab(338, 210, .92)}
      <g transform="translate(180 210)"><path d="M-3 0V-17H3V0Z" fill="#5b6675"/><path d="M-17 -33A17 17 0 0 0 13 -16Z" fill="#fff" stroke="#5b6675" stroke-width="2.4" stroke-linejoin="round"/></g>${waves(185, 178, 32, R)}
      <path d="M48 206H88C114 206 112 78 152 78H208C248 78 246 206 272 206H312" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>
      <path d="M48 206H88M272 206H312" stroke="${BLUE}" stroke-width="3.5" stroke-linecap="round"/><path d="M88 206C114 206 112 78 152 78H208C248 78 246 206 272 206" fill="none" stroke="${R}" stroke-width="3.5" stroke-dasharray="1 7" stroke-linecap="round"/>
      ${plan(131, 95, 38, .72)}${plan(229, 95, 142, .72)}
      ${dot(22, 134, 1, '#5b6675')}${word(22, 115, 'ATIS')}
      ${dot(56, 206, 2)}${word(50, 239, 'Ground', { c: '#fff', h: '#3f5a2a' })}
      ${dot(97, 204, 3)}${word(106, 239, 'Tower', { c: '#fff', h: '#3f5a2a' })}
      ${dot(115, 146, 4, R)}${word(99, 142, 'Departure', { a: 'end' })}
      ${dot(180, 78, 5, R)}${word(180, 57, 'Center')}
      ${dot(245, 146, 6, R)}${word(261, 142, 'Approach', { a: 'start' })}
      ${dot(263, 204, 7)}${word(254, 239, 'Tower', { c: '#fff', h: '#3f5a2a' })}
      ${dot(304, 206, 8)}${word(310, 239, 'Ground', { c: '#fff', h: '#3f5a2a' })}`, 'The radio stations of one flight: ATIS, Ground, Tower, Departure, Center, Approach, Tower and Ground');
  }

  /* airport data block on a sectional chart */
  function datakey() {
    return svg(360, 172, `<rect width="360" height="172" fill="#f6f4ea"/><path d="M0 34Q80 12 170 36T360 26V0H0Z" fill="#e7efd8"/><path d="M0 150Q110 126 210 150T360 144V172H0Z" fill="#eef2d6"/>
      <circle cx="44" cy="88" r="21" fill="${BLUE}"/><path d="M29 90L59 86M41 73L47 103" stroke="#fff" stroke-width="4.6" stroke-linecap="round"/>
      <g ${TEXT} fill="${BLUE}" font-weight="700" font-size="19"><text x="98" y="46">LAKESIDE (LXD)</text><text x="98" y="78">CT - 118.3</text><path d="M222 62l2.900 6.3 6.9.8-5.1 4.7 1.4 6.8-6.1-3.4-6.1 3.4 1.4-6.8-5.1-4.7 6.9-.8z"/><circle cx="260" cy="71.5" r="10.5"/><text x="260" y="77.5" font-size="16" fill="#fff" text-anchor="middle">C</text><text x="98" y="110">ATIS 125.65</text><text x="98" y="142">640 L 52 122.95</text></g>
      <path d="M183 147H243" stroke="${BLUE}" stroke-width="2"/><path d="M98 83H187" stroke="${BLUE}" stroke-width="2"/><path d="M98 115H204" stroke="${BLUE}" stroke-width="2"/>
      ${dot(82, 72, 1)}${dot(224, 98, 2)}${dot(287, 71, 3)}${dot(82, 104, 4)}${dot(262, 137, 5)}`, 'Chart data for Lakeside airport with its radio frequencies numbered');
  }

  /* say it, read it back, listen for the correction */
  function readback() {
    const s = sky(), way = (d, col) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="3.5" stroke-linecap="round"/>`;
    return svg(360, 200, `<defs>${s.d}</defs><rect width="360" height="200" fill="${s.f}"/><path d="M0 176Q180 164 360 176V200H0Z" fill="${GRASS}"/>${cab(46, 174, 1.15)}${sideOn('translate(250 56) scale(.29)', 4)}
      ${way('M76 92Q156 34 240 64', BLUE)}${arrowTo(247, 67, 112, BLUE)}${way('M246 92Q166 112 86 108', '#b0177a')}${arrowTo(77, 107, -86, '#b0177a')}${way('M80 126Q166 164 246 114', '#178a43')}${arrowTo(253, 109, 58, '#178a43')}
      ${dot(156, 54, 1, BLUE)}${dot(166, 105, 2, '#b0177a')}${dot(172, 142, 3, '#178a43')}`, 'The controller gives an instruction, the pilot reads it back, the controller listens and corrects any mistake');
  }

  /* registration painted on the side */
  function tail(p) {
    const s = sky(), n = p.n || 'N3160F';
    return svg(360, 168, `<defs>${s.d}</defs><rect width="360" height="168" fill="${s.f}"/><path d="M0 140H360V168H0Z" fill="#c3c9d1"/><path d="M0 140H360" stroke="#9aa3ae" stroke-width="1.5"/>
      <ellipse cx="186" cy="144" rx="138" ry="5" fill="#000" opacity=".14"/>
      ${sideOn('', 2, true)}<path d="M161 68V100M198 68V97M336 20l-9 50" fill="none" stroke="${INK}" stroke-width="1.2" opacity=".5"/>
      <text x="250" y="86" font-size="16" font-weight="700" fill="${INK}" text-anchor="middle">${esc(n)}</text>`, 'High-wing airplane with the registration ' + n + ' on its side');
  }

  /* taxi route at Lakeside, crossing one runway on the way to another */
  function taxi() {
    const Y = '#ffcc00', edge = (d, w) => `<path d="${d}" stroke="${TAXI}" stroke-width="${w}" fill="none" stroke-linejoin="round"/>`, line = d => `<path d="${d}" stroke="${Y}" stroke-width="1.4" fill="none" opacity=".75"/>`;
    const route = 'M62 226V134H318V104';
    return svg(360, 300, `<rect width="360" height="300" fill="${GRASS}"/><path d="M0 40Q120 20 210 34T360 20V0H0Z" fill="#8aa768" opacity=".7"/>
      <path d="M14 196H132V290H14Z" fill="#9aa1a9"/><path d="M22 262H58V284H22ZM70 262H122V284H70Z" fill="#c9ced5" stroke="#7f8790" stroke-width="1.5"/>
      ${edge('M62 200V134M36 66V134H318V66', 20)}${line('M62 200V134M36 134H318M36 134V80M318 134V80')}
      <path d="M10 48H350V80H10Z" fill="${PAVE}"/><path d="M52 64H308" stroke="#fff" stroke-width="2.2" stroke-dasharray="14 10"/><text x="334" y="64" font-size="15" font-weight="700" fill="#fff" text-anchor="middle" transform="rotate(-90 334 64) translate(0 5.5)">27</text><text x="26" y="64" font-size="15" font-weight="700" fill="#fff" text-anchor="middle" transform="rotate(90 26 64) translate(0 5.5)">9</text>
      <path d="M176 100H208V292H176Z" fill="${PAVE}"/><path d="M192 132V264" stroke="#fff" stroke-width="2.2" stroke-dasharray="14 10"/><text x="192" y="284" font-size="15" font-weight="700" fill="#fff" text-anchor="middle">36</text><text x="192" y="110" font-size="15" font-weight="700" fill="#fff" text-anchor="middle" transform="rotate(180 192 110) translate(0 4)">18</text>
      <path d="${route}" fill="none" stroke="#fff" stroke-width="7.5" stroke-linejoin="round" stroke-linecap="round"/><path d="${route}" fill="none" stroke="${PINK}" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"/>
      ${holdLine(160, 134, 20)}${holdLine(224, 134, 20, 180)}${holdLine(318, 98, 20, -90)}${holdLine(36, 98, 20, -90)}
      ${redSign(150, 112, '18-36')}${redSign(338, 118, '27')}${locSign(262, 156, 'A')}${locSign(86, 172, 'B')}
      ${cab(146, 246, .82)}${plan(62, 236, 0, .74)}${plan(98, 236, 0, .55, '#d5dbe3')}
      ${dot(38, 236, 1)}${dot(138, 156, 2)}${dot(294, 104, 3)}`, 'Airport from above: a taxi route from the ramp along taxiways Bravo and Alpha, across runway 18-36, to the start of runway 27');
  }

  /* hold short, line up and wait, cleared for takeoff */
  function takeoff() {
    const panel = (x, title, col, icon, body) => `<g transform="translate(${x} 0)"><rect width="114" height="176" rx="10" fill="${GRASS}"/><path d="M50 0H94V176H50Z" fill="${PAVE}"/><path d="M0 128H50V150H0Z" fill="${TAXI}"/><path d="M0 139H50" stroke="#ffcc00" stroke-width="1.3" opacity=".8"/>
      <path d="M72 6V92" stroke="#fff" stroke-width="2.2" stroke-dasharray="13 10"/>${[55, 61.5, 77, 83.5].map(a => `<path d="M${a} 156h5v16h-5z" fill="#fff"/>`).join('')}${holdLine(40, 139, 22)}${body}
      <circle cx="22" cy="24" r="14" fill="${col}" stroke="#fff" stroke-width="2.2"/>${icon}${title.map((t, i) => word(57, 195 + i * 16, t, { s: 13.5 })).join('')}</g>`;
    return svg(360, 220, `<rect width="360" height="220" fill="#fff"/>` +
      panel(0, ['Hold', 'short'], '#d4283c', '<path d="M15 24H29" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/>', plan(18, 139, 90, .72)) +
      panel(123, ['Line up', 'and wait'], '#c07a10', '<path d="M18 17.5V30.500M26 17.5V30.500" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/>', plan(72, 136, 0, .72)) +
      panel(246, ['Cleared', 'for takeoff'], '#178a43', '<path d="M22 32V17M15.500 23L22 16L28.500 23" stroke="#fff" stroke-width="3.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>', `<path d="M62 94V134M72 88V140M82 94V134" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".75"/>` + plan(72, 64, 0, .72)),
      'Three pictures: holding short behind the hold line, lined up and waiting on the runway, and rolling after a takeoff clearance');
  }

  /* traffic by the clock; drift=1 compares the controller's view with yours */
  function clock(p) {
    const face = (cx, cy, r, s, rot) => {
      let t = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff" stroke="${BLUE}" stroke-width="2.5"/>` + `<g transform="rotate(${rot || 0} ${cx} ${cy})">${ticks(cx, cy, r - s * .55, r - 1.5, 0, 330, 30, 2.2, BLUE)}</g>`;
      for (let h = 1; h <= 12; h++) { const [x, y] = pt(cx, cy, r - s * 1.35, h * 30 + (rot || 0)); t += `<text x="${f1(x)}" y="${f1(y + s * .36)}" font-size="${s}" font-weight="700" fill="${INK}" text-anchor="middle">${h}</text>`; }
      return t;
    };
    const wedge = (cx, cy, r, a) => { const [x1, y1] = pt(cx, cy, r, a - 13), [x2, y2] = pt(cx, cy, r, a + 13); return `<path d="M${cx} ${cy}L${f1(x1)} ${f1(y1)}A${r} ${r} 0 0 1 ${f1(x2)} ${f1(y2)}Z" fill="${PINK}" opacity=".26"/>`; };
    const s = sky();
    if (p.drift) {
      const one = (cx, tilt, a, title, sub) => { const [x, y] = pt(cx, 122, 84, a); return face(cx, 122, 64, 13, 0) + wedge(cx, 122, 63, a) + (tilt ? `<path d="M${cx} 160V94" stroke="${NAVY}" stroke-width="2.2" stroke-dasharray="5 4"/>${arrowTo(cx, 92, 0, NAVY, .7)}` : '') + plan(cx, 122, tilt, .86, '#dfe9f7') + plan(x, y, a + 230, .56, PINK) + word(cx, 224, title, { s: 13.5 }) + word(cx, 241, sub, { s: 12.5, w: 400, c: '#45536a' }); };
      return svg(360, 252, `<defs>${s.d}</defs><rect width="360" height="252" fill="${s.f}"/><path d="M0 206H360V252H0Z" fill="#fff"/>
        <g stroke="${BLUE}" stroke-width="3" stroke-linecap="round"><path d="M6 26H46M6 36H38"/></g>${arrowTo(52, 26, 90, BLUE, .8)}${word(6, 17, 'Wind', { a: 'start', s: 12.5, c: BLUE })}` +
        one(84, -30, 60, 'On the radar', 'Traffic, 2 o\'clock') + one(256, 0, 90, 'From your seat', 'Look at 3 o\'clock'), 'With wind from the left, traffic the controller calls at 2 o\'clock appears at 3 o\'clock from the cockpit');
    }
    const [x, y] = pt(180, 140, 72, 60);
    return svg(360, 280, `<defs>${s.d}</defs><rect width="360" height="280" fill="${s.f}"/>${face(180, 140, 126, 19, 0)}${wedge(180, 140, 124, 60)}${plan(180, 140, 0, 1.55, '#dfe9f7')}<path d="M208 124L${f1(x - 17)} ${f1(y + 10)}" stroke="${PINK}" stroke-width="2.6" stroke-dasharray="2 6" stroke-linecap="round"/>${plan(x, y, 180, .72, PINK)}
      ${word(12, 24, 'Your nose is', { a: 'start', w: 400 })}${word(12, 40, '12 o\'clock', { a: 'start' })}${word(348, 24, 'Traffic,', { a: 'end', w: 400, c: '#a3115f' })}${word(348, 40, '2 o\'clock', { a: 'end', c: '#a3115f' })}`, 'Clock face around an airplane, with traffic at 2 o\'clock');
  }

  /* transponder panel */
  function xpdr(p) {
    const key = (x, y, t, w, on) => `<rect x="${x}" y="${y}" width="${w || 25}" height="24" rx="5" fill="${on ? '#8a5a12' : '#4a4e56'}" stroke="#15171a" stroke-width="1.5"/><text x="${x + (w || 25) / 2}" y="${y + 16.5}" font-size="${t.length > 1 ? 11 : 13.5}" font-weight="700" fill="#fff" text-anchor="middle">${t}</text>`;
    return svg(360, 150, `<rect x="4" y="16" width="352" height="124" rx="14" fill="#2f3237" stroke="#51555c" stroke-width="1.5"/>${screws(4, 16, 352, 124)}
      <rect x="86" y="32" width="188" height="50" rx="7" fill="#07090b" stroke="#5a5e66" stroke-width="1.5"/><text x="160" y="69" font-size="32" font-weight="700" fill="#ffb547" text-anchor="middle" letter-spacing="3">${esc(p.code || '1200')}</text><text x="243" y="62" font-size="14" font-weight="700" fill="#ffb547" text-anchor="middle">ALT</text>
      ${key(28, 34, 'IDENT', 46)}${key(28, 64, 'VFR', 46)}${key(286, 34, 'ALT', 46, 1)}${key(286, 64, 'STBY', 46)}
      ${[0, 1, 2, 3, 4, 5, 6, 7].map((n, i) => key(62 + i * 30, 100, String(n))).join('')}
      ${dot(160, 20, 1)}${dot(334, 28, 2)}${dot(24, 28, 3)}${dot(24, 90, 4)}`, 'Transponder set to ' + (p.code || '1200') + ' with altitude reporting on');
  }

  /* the ways a tower brings you in, runway 27 */
  function arrive() {
    const leg = (d, col, dash) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/><path d="${d}" fill="none" stroke="${col}" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"${dash ? ' stroke-dasharray="1 8"' : ''}/>`;
    const L = '#ffd84a', R = '#ffd84a', H = '#3f5a2a', lab = (x, y, t, a) => word(x, y, t, { c: '#fff', h: H, s: 14, a: a || 'middle' });
    return svg(360, 330, `<rect width="360" height="330" fill="${GRASS}"/><path d="M0 60Q90 30 190 52T360 40V0H0Z" fill="#8aa768" opacity=".7"/><path d="M0 290Q120 262 230 288T360 280V330H0Z" fill="#6f8d50" opacity=".55"/>
      <path d="M96 236H296M96 88H296" stroke="#fff" stroke-width="2.5" stroke-dasharray="7 6" opacity=".85"/>
      <path d="M92 146H244V178H92Z" fill="${PAVE}"/><path d="M116 162H214" stroke="#fff" stroke-width="2.2" stroke-dasharray="13 10"/><text x="230" y="162" font-size="15" font-weight="700" fill="#fff" text-anchor="middle" transform="rotate(-90 230 162) translate(0 5.5)">27</text><text x="106" y="162" font-size="15" font-weight="700" fill="#fff" text-anchor="middle" transform="rotate(90 106 162) translate(0 5.5)">9</text>${cab(168, 214, .62)}
      ${leg('M40 304L112 236H150', NAVY)}${arrowTo(160, 236, 90, NAVY)}${leg('M308 316V206', NAVY)}${arrowTo(308, 196, 0, NAVY)}${leg('M350 162H280', '#178a43')}${arrowTo(269, 162, -90, '#178a43')}${leg('M308 12V94', '#b0177a')}${arrowTo(308, 104, 180, '#b0177a')}${leg('M40 20L112 88H150', '#b0177a')}${arrowTo(160, 88, 90, '#b0177a')}
      ${dot(62, 283, 1)}${lab(84, 288, 'Left downwind', 'start')}${dot(308, 290, 2)}${lab(290, 266, 'Left base', 'end')}${dot(340, 162, 3, '#178a43')}${lab(352, 143, 'Straight-in', 'end')}${dot(308, 36, 4, '#b0177a')}${lab(290, 66, 'Right base', 'end')}${dot(62, 41, 5, '#b0177a')}${lab(84, 36, 'Right downwind', 'start')}`, 'Five ways into the pattern for runway 27: left downwind, left base, straight-in, right base and right downwind');
  }

  /* leaving the runway: stop only when the whole airplane is past the hold line */
  function vacate() {
    const twy = x => `<path d="M${x - 17} 60H${x + 17}V200H${x - 17}Z" fill="${TAXI}"/><path d="M${x} 66V200" stroke="#ffcc00" stroke-width="1.4" opacity=".8"/>`;
    return svg(360, 200, `<rect width="360" height="200" fill="${GRASS}"/>${twy(96)}${twy(264)}<path d="M0 16H360V66H0Z" fill="${PAVE}"/><path d="M8 41H352" stroke="#fff" stroke-width="2.6" stroke-dasharray="16 12"/><path d="M0 19H360M0 63H360" stroke="#fff" stroke-width="1.6"/>
      ${holdLine(96, 108, 34, -90)}${holdLine(264, 108, 34, -90)}${plan(96, 152, 180, 1)}${plan(264, 110, 180, 1)}
      <circle cx="44" cy="150" r="15" fill="#178a43" stroke="#fff" stroke-width="2.2"/><path d="M37 150.5l5 5.5 9.5 -11" stroke="#fff" stroke-width="3.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${word(44, 182, 'Stop here', { c: '#fff', h: '#3f5a2a', s: 14 })}
      <circle cx="318" cy="150" r="15" fill="#d4283c" stroke="#fff" stroke-width="2.2"/><path d="M312 144l12 12M324 144l-12 12" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/>${word(318, 182, 'Too soon', { c: '#fff', h: '#3f5a2a', s: 14 })}`, 'The left airplane has stopped with every part past the hold line. The right airplane has stopped too soon, with its tail still over the line.');
  }

  /* self-announce points at an airport without a tower, runway 36 */
  function ctaf() {
    const O = '#c25a00';
    return svg(360, 400, `<rect width="360" height="400" fill="${GRASS}"/><path d="M0 0H150Q90 60 0 70Z" fill="#8aa768" opacity=".7"/><path d="M360 400H200Q290 350 360 350Z" fill="#6f8d50" opacity=".55"/>
      <path d="M196 116H232V286H196Z" fill="${PAVE}"/><path d="M214 128V252" stroke="#fff" stroke-width="2.2" stroke-dasharray="14 10"/><text x="214" y="278" font-size="16" font-weight="700" fill="#fff" text-anchor="middle">36</text>
      <path d="M232 128H282V272H232" fill="none" stroke="${TAXI}" stroke-width="15" stroke-linejoin="round"/><path d="M270 176H344V232H270Z" fill="#9aa1a9"/><path d="M306 182H338V204H306Z" fill="#c9ced5" stroke="#7f8790" stroke-width="1.5"/>
      ${holdLine(246, 128, 15, 180)}${holdLine(246, 272, 15, 180)}
      <path d="M214 330V346Q214 358 202 358H108Q96 358 96 346V78Q96 66 108 66H202Q214 66 214 78V110" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="9 7"/><path d="M214 340V292" stroke="#fff" stroke-width="3" stroke-dasharray="9 7"/>
      <path d="M12 116L88 192" stroke="#ffd84a" stroke-width="3.6" stroke-dasharray="9 7"/>
      ${arrowTo(96, 262, 180, '#fff')}${arrowTo(154, 358, 90, '#fff')}${arrowTo(154, 66, -90, '#fff')}${arrowTo(214, 92, 0, '#fff')}${plan(42, 146, 135, .68)}${plan(282, 214, 0, .62)}
      ${dot(20, 98, 1)}${dot(84, 208, 2)}${dot(118, 358, 3)}${dot(214, 322, 4)}${dot(256, 103, 5)}${dot(282, 240, 'A', O)}${dot(256, 297, 'B', O)}
      ${word(10, 58, '10 miles', { a: 'start', c: '#fff', h: '#3f5a2a' })}${word(10, 75, 'out', { a: 'start', c: '#fff', h: '#3f5a2a' })}${word(108, 212, 'Downwind', { a: 'start', c: '#fff', h: '#3f5a2a' })}${word(118, 385, 'Base', { c: '#fff', h: '#3f5a2a' })}${word(232, 327, 'Final', { a: 'start', c: '#fff', h: '#3f5a2a' })}${word(273, 108, 'Runway clear', { a: 'start', s: 12.5, c: '#fff', h: '#3f5a2a' })}`, 'Traffic pattern for runway 36 at an airport without a tower, with the points where pilots announce their position');
  }

  // One of the round instruments above (260 units wide) drawn small inside another drawing: center x, y and width w.
  // It goes in a group, not an <svg> inside the <svg>, because the app's size rules for ".fig svg" would hit that one too.
  const small = (fig, x, y, w, fade) => `<g transform="translate(${x - w / 2} ${y - w / 2}) scale(${w / 260})"${fade ? ` opacity="${fade}"` : ''}>${fig.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>`;

  /* ---------------- equipment for VFR by day, 14 CFR 91.205(b) ---------------- */
  // Each letter of ATOMATOFLAMES sits on its item. Instruments the rule does not ask for are faded.
  function dayvfr() {
    const O = '#c25a00', k = sky(), pn = id('pnl'), gl = id('glr'), lit = id('lit');
    const num = (t, a, s) => { const [x, y] = pt(130, 130, 73, a); return `<text x="${f1(x)}" y="${f1(y + 8)}" font-size="${s || 23}" font-weight="700" fill="#fff" text-anchor="middle">${t}</text>`; };
    // engine gauge: a number every 5 from n1 to n2, at the angles a1 to a2; green arc lo to hi, red line, needle at v
    const gauge = (n1, n2, a1, a2, lo, hi, red, v, t1, t2) => {
      const one = (a2 - a1) / (n2 - n1), ang = n => a1 + (n - n1) * one, [x1, y1] = pt(130, 130, 86, ang(red)), [x2, y2] = pt(130, 130, 106, ang(red));
      let nums = '';
      for (let n = n1; n <= n2; n += 5) nums += num(n, ang(n));
      return svg(260, 260, bezel(130, 130, 106) + `<path d="${arc(130, 130, 99, ang(lo), ang(hi))}" stroke="#1fb24a" stroke-width="11" fill="none"/>` +
        ticks(130, 130, 97, 105, a1, a2, one, 1.4) + ticks(130, 130, 92, 105, a1, a2, one * 5, 3) + `<path d="M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}" stroke="#e8251a" stroke-width="7"/>` + nums +
        `<g font-size="12" fill="#ddd" text-anchor="middle"><text x="130" y="100">${t1}</text><text x="130" y="176">${t2}</text></g>` + needle(130, 130, 90, 8, ang(v), '#fff', 20) + hub(130, 130));
    };
    const vsi = () => svg(260, 260, bezel(130, 130, 106) + ticks(130, 130, 92, 105, -90, 225, 45, 3) + ticks(130, 130, 98, 105, -90, 261, 9, 1.4) +
      [0, 5, 10, 15, 20, 15, 10, 5].map((n, i) => num(n, i * 45 - 90)).join('') + needle(130, 130, 90, 8, -90, '#fff', 20) + hub(130, 130));
    const tag = (x, y, t) => dot(x, y, t, O), name = (x, y, t, o) => word(x, y, t, Object.assign({ c: '#fff', s: 14 }, o));
    const box = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#0b0d10" stroke="#5a5e66" stroke-width="1.5"/>`;
    // gauges of the engine display, 30 units wide, with the pointer at v (0 to 1): a green range with a red limit, and a fuel tank
    const at = (x, y, v) => `<path d="M${f1(x + 30 * v)} ${y + 1.5}l-4.5 -9h9z" fill="#fff" stroke="#0b0d10"/>`;
    const bar = (x, y, v) => `<g stroke-width="7"><path d="M${x} ${y}h30" stroke="#565d68"/><path d="M${x + 7} ${y}h17" stroke="#1fb24a"/><path d="M${x + 27} ${y}h3" stroke="#e8251a"/></g>${at(x, y, v)}`;
    const tank = (x, y, v, t) => `<g stroke-width="7"><path d="M${x} ${y}h3" stroke="#e8251a"/><path d="M${x + 3} ${y}h27" stroke="#1fb24a"/></g>${at(x, y, v)}${name(x - 8, y + 4.5, t, { s: 12 })}`;
    const row = (y, t, label) => tag(238, y, t) + name(254, y + 5, label, { a: 'start', s: 13.2 });
    const green = x => `<circle cx="${x}" cy="275" r="5.5" fill="#25c05a" stroke="#0b0d10" stroke-width="1.5"/><circle cx="${x - 1.5}" cy="273.3" r="1.6" fill="#c9f7d8"/>`;
    const c = [42, 114, 186, 266, 346], r1 = 112, r2 = 205, w = 66, y0 = 302; // dial columns, rows and width; y0: where the panel ends
    return svg(400, 430, `<defs>${k.d}<linearGradient id="${pn}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b5058"/><stop offset="1" stop-color="#2b2e33"/></linearGradient>
        <linearGradient id="${gl}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b3f46"/><stop offset=".4" stop-color="#17191c"/><stop offset="1" stop-color="#0f1113"/></linearGradient>
        <radialGradient id="${lit}"><stop offset="0" stop-color="#ff3b30" stop-opacity=".8"/><stop offset="1" stop-color="#ff3b30" stop-opacity="0"/></radialGradient></defs>
      <rect width="400" height="80" fill="${k.f}"/><path d="M0 50Q60 38 120 46T250 44T400 48V80H0Z" fill="#9db47c"/>
      <path d="M0 74H400V${y0}H0Z" fill="url(#${pn})"/><path d="M0 64Q200 42 400 64V80H0Z" fill="url(#${gl})"/>
      <rect x="190" y="44" width="20" height="14" fill="#17191c"/><rect x="164" y="6" width="72" height="42" rx="9" fill="#1b1d21" stroke="#4a4e56" stroke-width="1.5"/><rect x="171" y="14" width="58" height="25" rx="4" fill="#050607" stroke="#5f646c"/>
      <path d="M176 16v5M184 16v5M192 16v5M208 16v5M216 16v5M224 16v5" stroke="#fff" stroke-width="1.3"/><path d="M200 14V39" stroke="#ff8a00" stroke-width="1.6"/>
      <g font-size="11.5" font-weight="700" fill="#fff" text-anchor="middle"><text x="180" y="35">3</text><text x="200" y="36" font-size="15">N</text><text x="220" y="35">33</text></g>
      ${small(asi({ kts: 105 }), c[0], r1, w)}${small(ai({}), c[1], r1, w, .32)}${small(altimeter({ alt: 3500 }), c[2], r1, w)}
      ${small(tc({}), c[0], r2, w, .32)}${small(hi({}), c[1], r2, w, .32)}${small(vsi(), c[2], r2, w, .32)}
      ${small(gauge(0, 35, -130, 130, 21, 25, 27, 23, 'RPM', 'X 100'), c[3], r1, w)}${small(gauge(10, 50, -160, 160, 15, 35, 38, 27, 'MANIFOLD', 'IN HG'), c[4], r1, w)}
      ${box(136, 260, 74, 30)}${green(150)}${green(165)}${green(180)}<path d="M197 265V284" stroke="#565d68" stroke-width="3" stroke-linecap="round"/><circle cx="197" cy="281" r="5.5" fill="#e8edf2" stroke="#0b0d10" stroke-width="1.5"/><circle cx="197" cy="281" r="1.8" fill="#565d68"/>
      <rect y="${y0}" width="400" height="${430 - y0}" fill="#eef4fb"/>${sideOn(`translate(74 ${y0 + 6}) scale(.76)`, 2.4)}
      <circle cx="331" cy="${y0 + 15}" r="17" fill="url(#${lit})"/><path d="M326.5 ${y0 + 17.5}v-3a4.5 4.5 0 0 1 9 0v3z" fill="#e8251a" stroke="${INK}" stroke-width="1.2"/>
      <path d="M280 ${y0 + 61}L286 ${y0 + 39}" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/><rect x="266" y="${y0 + 61}" width="17" height="10" rx="2" fill="#ff8a00" stroke="${INK}" stroke-width="1.3"/>
      <path d="M274.5 ${y0 + 71}V${y0 + 96}M119 ${y0 + 39}L187 ${y0 + 51}" stroke="${O}" stroke-width="2"/><circle cx="187" cy="${y0 + 51}" r="3.2" fill="${O}"/>
      <g ${TEXT}>${name(c[0], 159, 'Airspeed')}${name(c[2], 159, 'Altimeter')}${name(c[3], 159, 'Tachometer')}${name(c[4], 159, 'Manifold')}${name(c[4], 174, 'pressure')}
      ${name(8, 252, 'Faded: not on the day VFR list', { a: 'start', s: 12.5, c: '#c9d1db', w: 500 })}${name(34, 280, 'Landing gear', { a: 'start' })}${name(244, 32, 'Magnetic compass', { a: 'start', c: INK })}
      ${box(223, 182, 171, 111)}${row(199, 'O', 'Oil pressure')}${bar(358, 199, .5)}${row(225, 'O', 'Oil temperature')}${bar(358, 225, .6)}${row(251, 'T', 'Temp (coolant)')}${bar(358, 251, .45)}${row(277, 'F', 'Fuel')}${tank(310, 277, .85, 'L')}${tank(358, 277, .75, 'R')}
      ${tag(18, 84, 'A')}${tag(162, 84, 'A')}${tag(242, 84, 'T')}${tag(322, 84, 'M')}${tag(146, 27, 'M')}${tag(18, 275, 'L')}
      ${tag(18, y0 + 37, 'S')}${name(34, y0 + 42, 'Safety belts', { a: 'start', c: INK })}${name(290, y0 + 20, 'Anticollision light', { a: 'end', c: INK })}${tag(306, y0 + 15, 'A')}${tag(274.5, y0 + 107, 'E')}${name(291, y0 + 112, 'ELT', { a: 'start', c: INK })}</g>`,
      'The equipment required for VFR by day, with the letters of ATOMATOFLAMES: airspeed indicator, tachometer, oil pressure, manifold pressure, altimeter, temperature, oil temperature, fuel, landing gear, anticollision light, magnetic compass, ELT and safety belts');
  }

  /* ================= airplane systems, unit 7 ================= */
  const OK = '#1fb24a', BAD = '#e8251a', HOT = '#ff8a00';
  // The result under a drawing: a green line for normal, a red one for a fault. w: width of the drawing
  const verdict = (w, y, ok, t) => `<rect x="4" y="${y}" width="${w - 8}" height="32" rx="10" fill="${ok ? '#e0f4e6' : '#fde6e3'}"/><circle cx="24" cy="${y + 16}" r="9.5" fill="${ok ? '#178a43' : '#c8202f'}"/>
      <path d="${ok ? `M19.5 ${y + 16.5}l3.3 3.4 6 -7` : `M20.5 ${y + 12.5}l7 7m0 -7l-7 7`}" stroke="#fff" stroke-width="2.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${word(41, y + 21, t, { a: 'start', s: 14.5, c: ok ? '#0c5a2b' : '#9c1420' })}`;

  /* ---------------- the magneto check ---------------- */
  // The ignition switch on BOTH, R and L, the spark plugs that fire, and the RPM. r and l: how far the RPM drops
  // on the right and on the left magneto. A drop of 0 means that the other magneto keeps firing.
  function magcheck(p) {
    const r = +p.r || 0, l = +p.l || 0, full = 1800, max = 175, metal = id('mtl'), fire = id('fir');
    const over = d => d > max, num = n => String(n).replace(/(\d)(\d{3})$/, '$1,$2');
    const POS = [['OFF', -80], ['R', -40], ['L', 0], ['BOTH', 40], ['START', 80]];
    const key = (x, y, on) => `<rect x="${x - 59}" y="${y - 57}" width="118" height="87" rx="12" fill="#2a2c30"/>` +
      POS.map(([t, a]) => { const [tx, ty] = pt(x, y, 41, a); return `<text x="${f1(tx)}" y="${f1(ty + 4)}" font-size="${t === on ? 13 : 9.5}" font-weight="700" fill="${t === on ? HOT : '#b9c1cc'}" text-anchor="middle">${t}</text>`; }).join('') +
      `<circle cx="${x}" cy="${y}" r="25" fill="url(#${metal})" stroke="#0d0e10" stroke-width="1.5"/><g transform="rotate(${POS.find(q => q[0] === on)[1]} ${x} ${y})"><rect x="${x - 6.5}" y="${y - 22}" width="13" height="44" rx="6.5" fill="#f4f6f9" stroke="#15171a" stroke-width="1.3"/><path d="M${x} ${y - 19}l4.5 8h-9z" fill="${HOT}"/></g>`;
    // one cylinder with its two spark plugs, each wired to its own magneto: 'on', 'off', 'weak', or 'hot' (off at the switch, still firing)
    const side = (x, y, k, t, s) => {
      const c = { on: NAVY, off: '#c3cad4', weak: '#c8202f', hot: '#c8202f' }[s], w = { on: HOT, off: '#c3cad4', weak: '#c8202f', hot: '#c8202f' }[s], g = s === 'weak' ? .45 : 1;
      return `<path d="M${x + k * 36} ${y + 1}Q${x + k * 31} ${y - 12} ${x + k * 24} ${y - 7}" fill="none" stroke="${w}" stroke-width="3"${s === 'weak' ? ' stroke-dasharray="4 3"' : ''}/>
        <g transform="translate(${x + k * 15} ${y + 4}) rotate(${k * 42})"><rect x="-4.5" y="-3" width="9" height="9" rx="1" fill="#8d97a5" stroke="${INK}" stroke-width="1.1"/><rect x="-3" y="-14" width="6" height="11" rx="2" fill="#fff" stroke="${INK}" stroke-width="1.1"/><path d="M0 6v4" stroke="${INK}" stroke-width="1.6"/></g>
        ${s === 'off' ? '' : `<circle cx="${x + k * 8}" cy="${y + 15}" r="${f1(12 * g)}" fill="url(#${fire})"/><path d="M0 -6L1.5 -1.5 6 0 1.5 1.5 0 6 -1.5 1.5 -6 0 -1.5 -1.5Z" transform="translate(${x + k * 8} ${y + 14}) scale(${g})" fill="#fffbe0"/>`}
        <circle cx="${x + k * 44}" cy="${y + 8}" r="12" fill="${c}" stroke="#fff" stroke-width="1.5"/><text x="${x + k * 44}" y="${y + 13}" font-size="13.5" font-weight="700" fill="${s === 'off' ? '#6b7684' : '#fff'}" text-anchor="middle">${t}</text>`;
    };
    const cylinder = (x, y, sl, sr) => `<path d="M${x - 32} ${y + 32}H${x + 32}M${x - 32} ${y + 39}H${x + 32}M${x - 32} ${y + 46}H${x + 32}M${x - 32} ${y + 53}H${x + 32}" stroke="#8d97a5" stroke-width="2.6"/>
        <path d="M${x - 22} ${y + 60}V${y + 14}Q${x - 22} ${y + 3} ${x - 10} ${y + 3}H${x + 10}Q${x + 22} ${y + 3} ${x + 22} ${y + 14}V${y + 60}Z" fill="#8d97a5" stroke="${INK}" stroke-width="1.3"/><path d="M${x - 18} ${y + 60}V${y + 15}Q${x - 18} ${y + 7} ${x - 10} ${y + 7}H${x + 10}Q${x + 18} ${y + 7} ${x + 18} ${y + 15}V${y + 60}Z" fill="#fdf3e3"/>
        <path d="M${x} ${y + 42}V${y + 60}" stroke="#59616d" stroke-width="7"/><rect x="${x - 17.5}" y="${y + 29}" width="35" height="18" rx="2" fill="url(#${metal})" stroke="${INK}" stroke-width="1.2"/><path d="M${x - 17} ${y + 34}h34M${x - 17} ${y + 38}h34" stroke="${INK}" stroke-width=".8"/>${side(x, y, -1, 'L', sl)}${side(x, y, 1, 'R', sr)}`;
    // the tachometer, zoomed in on the RPM used for the check: green down to the limit, then red
    const tach = (x, y, d, both) => {
      const Y = n => y + 14 + (full - n) * .36, v = Y(full - d), bad = !both && (d === 0 || over(d)), up = d > 120;
      return `<rect x="${x - 57}" y="${y}" width="114" height="104" rx="9" fill="#0b0d10" stroke="#5a5e66" stroke-width="1.5"/><path d="M${x - 42} ${Y(full)}V${Y(full - max)}" stroke="${OK}" stroke-width="10"/><path d="M${x - 42} ${Y(full - max)}V${y + 97}" stroke="${BAD}" stroke-width="10"/>
        <path d="M${x - 47} ${Y(1800)}h10M${x - 47} ${Y(1750)}h6M${x - 47} ${Y(1700)}h10M${x - 47} ${Y(1650)}h6M${x - 47} ${Y(1600)}h10" stroke="#fff" stroke-width="1.3"/>${d ? `<path d="M${x - 29} ${Y(full)}V${f1(v - 5)}" stroke="${HOT}" stroke-width="2.2" stroke-dasharray="3 2.5"/>` : ''}
        <path d="M${x - 35} ${f1(v)}l10 -6v12z" fill="#fff"/><text x="${x - 21}" y="${f1(v + 7)}" font-size="20" font-weight="700" fill="#fff">${num(full - d)}</text>
        <g ${TEXT}>${both ? word(x - 31, f1(Y(full - max) + 11), 'limit', { a: 'start', s: 13.5, c: '#ff8d80' }) : ''}${word(x - 21, f1(v + (up ? -13 : 24)), both ? 'RPM' : d ? 'down ' + d : 'no drop', { a: 'start', s: 15, c: both ? '#b9c1cc' : bad ? '#ff8d80' : '#ffb547' })}</g>`;
    };
    const cx = [70, 200, 330], gap = Math.abs(r - l), ok = r && l && !over(r) && !over(l) && gap <= 50;
    const say = ok ? `Small drops, ${gap} RPM apart: normal` : !r ? 'No drop on R: the left magneto still fires' : !l ? 'No drop on L: the right magneto still fires' :
      over(l) ? 'Too much drop on L: the left side is weak' : over(r) ? 'Too much drop on R: the right side is weak' : `The drops are ${gap} RPM apart: too much`;
    const wl = over(l) ? 'weak' : 'on', wr = over(r) ? 'weak' : 'on';
    return svg(400, 352, `<defs><linearGradient id="${metal}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef1f5"/><stop offset=".5" stop-color="#a9b2be"/><stop offset="1" stop-color="#6f7986"/></linearGradient>
        <radialGradient id="${fire}"><stop offset="0" stop-color="#ffe14d"/><stop offset=".55" stop-color="#ff8a00" stop-opacity=".9"/><stop offset="1" stop-color="#ff5a00" stop-opacity="0"/></radialGradient></defs>
      ${cx.map(x => `<rect x="${x - 64}" y="2" width="128" height="308" rx="14" fill="#edf2f8"/>`).join('')}<g ${TEXT}>${word(70, 22, 'Both magnetos', { s: 14.5 })}${word(200, 22, 'Right only', { s: 14.5 })}${word(330, 22, 'Left only', { s: 14.5 })}</g>
      ${key(70, 88, 'BOTH')}${key(200, 88, 'R')}${key(330, 88, 'L')}
      ${cylinder(70, 138, wl, wr)}${cylinder(200, 138, r ? 'off' : 'hot', wr)}${cylinder(330, 138, wl, l ? 'off' : 'hot')}
      ${tach(70, 202, 0, true)}${tach(200, 202, r)}${tach(330, 202, l)}<g ${TEXT}>${verdict(400, 316, ok, say)}</g>`,
      `Magneto check at 1,800 RPM. Both magnetos: two sparks in each cylinder. Right only: ${r ? 'down ' + r : 'no drop'}. Left only: ${l ? 'down ' + l : 'no drop'}. ${say}`);
  }

  /* ---------------- how fuel gets from the wing tanks to the engine ---------------- */
  // Two airplanes seen from behind, so that left is left: a high wing, whose tanks feed the engine together by
  // gravity, and a low wing, whose pump draws from one tank at a time.
  function fuelfeed() {
    const FUEL = '#2f7de1', k = sky(), g = id('hub'), wing = id('wng');
    // the selector, drawn large: its labels at their angles, the handle at angle a
    const dial = (x, y, r, at, a) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#2a2c30" stroke="#fff" stroke-width="2"/><circle cx="${x}" cy="${y}" r="17" fill="url(#${g})" stroke="#0d0e10"/>
      ${at.map(([t, b]) => { const [tx, ty] = pt(x, y, r - 13, b), on = a === b; return `<text x="${f1(tx)}" y="${f1(ty + 4.5)}" font-size="${on ? 13 : 11.5}" font-weight="700" fill="${on ? HOT : '#c9d1db'}" text-anchor="middle">${t}</text>`; }).join('')}
      <g transform="rotate(${a} ${x} ${y})"><path d="M${x} ${y - 20}l6.5 10 -2.5 24q-4 4 -8 0l-2.5 -24z" fill="#f4f6f9" stroke="#15171a" stroke-width="1.3" stroke-linejoin="round"/><path d="M${x} ${y - 18}l4.3 7h-8.6z" fill="${HOT}"/></g>`;
    const pipe = (d, on) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="8.5"/><path d="${d}" fill="none" stroke="${on ? FUEL : '#9aa5b2'}" stroke-width="4.5"${on ? '' : ' stroke-dasharray="5 4"'}/>`;
    const valve = (y, a) => `<circle cx="200" cy="${y}" r="10" fill="#2a2c30" stroke="#fff" stroke-width="1.5"/><path d="M200 ${y}V${y - 8}" stroke="${HOT}" stroke-width="3.5" stroke-linecap="round" transform="rotate(${a} 200 ${y})"/>`;
    const flow = (x, y, a) => `<path d="M-5 -6.5L6 0 -5 6.5Z" fill="${FUEL}" stroke="#fff" stroke-width="1.8" stroke-linejoin="round" paint-order="stroke" transform="translate(${x} ${y}) rotate(${a})"/>`;
    // the left and right half of a wing with a tank in each: top and bottom height at the tip and at the middle; l, r: how full;
    // pipes: drawn on the wing, under the tanks
    const wings = (t1, t2, b1, b2, l, r, pipes) => {
      const T = x => t1 + (x - 14) / 186 * (t2 - t1) + 4, B = x => b1 + (x - 14) / 186 * (b2 - b1) - 4;
      const quad = (x1, x2) => `M${f1(x1)} ${f1(T(x1))}L${x2} ${f1(T(x2))}V${f1(B(x2))}L${f1(x1)} ${f1(B(x1))}Z`;
      const half = q => `<path d="${quad(60, 158)}" fill="#e9eef4" stroke="${INK}" stroke-width="1.3"/><path d="${quad(158 - 98 * q, 158)}" fill="${FUEL}"/><path d="${quad(60, 158)}" fill="none" stroke="${INK}" stroke-width="1.3"/>`;
      return `<path d="M200 ${t2}L20 ${t1}Q10 ${(t1 + b1) / 2} 20 ${b1}L200 ${b2}L380 ${b1}Q390 ${(t1 + b1) / 2} 380 ${t1}Z" fill="#fff" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>${pipes}${half(l)}<g transform="matrix(-1 0 0 1 400 0)">${half(r)}</g>`;
    };
    const wheel = (x, y) => `<rect x="${x - 6}" y="${y}" width="12" height="20" rx="5" fill="#2a2f38"/>`;
    const say = (x, y, t, o) => word(x, y, t, Object.assign({ a: 'start', s: 14, w: 500 }, o));
    return svg(400, 352, `<defs>${k.d}<radialGradient id="${g}" cx="40%" cy="32%" r="75%"><stop offset="0" stop-color="#8b919b"/><stop offset="1" stop-color="#3a3d44"/></radialGradient></defs>
      <rect width="400" height="170" rx="14" fill="${k.f}"/><rect y="178" width="400" height="174" rx="14" fill="${k.f}"/>
      <g stroke="${INK}" stroke-width="2" stroke-linejoin="round"><path d="M178 128L152 148M222 128L248 148" stroke-width="5"/><path d="M168 112L100 50M232 112L300 50" stroke-width="5"/>
      <path d="M161 48Q158 96 168 120Q175 136 200 136T232 120Q242 96 239 48Z" fill="#fff"/><path d="M171 62H229L225 84H175Z" fill="#9fc4ff"/></g>${wheel(149, 144)}${wheel(251, 144)}
      ${wings(36, 20, 50, 60, .75, .75, pipe('M152 42H182V108H192', 1) + pipe('M248 42H218V108H208', 1))}${pipe('M200 116V143', 1)}${flow(182, 76, 90)}${flow(218, 76, 90)}${arrowTo(200, 146, 180, FUEL)}${valve(108, 0)}
      ${dial(334, 112, 45, [['L', -90], ['BOTH', 0], ['R', 90], ['OFF', 180]], 0)}
      <g stroke="${INK}" stroke-width="2" stroke-linejoin="round"><path d="M112 296V322M288 296V322" stroke-width="5"/><path d="M162 290Q156 244 170 220Q179 206 200 206T230 220Q244 244 238 290Z" fill="#fff"/><path d="M173 244Q176 218 200 218T227 244Z" fill="#9fc4ff"/></g>${wheel(112, 318)}${wheel(288, 318)}
      ${wings(266, 278, 280, 318, .95, .5, pipe('M152 296H192', 1) + pipe('M247 296H208'))}${pipe('M200 288V204', 1)}${flow(174, 296, 0)}${arrowTo(200, 201, 0, FUEL)}${valve(296, -90)}
      <circle cx="200" cy="264" r="11.5" fill="${NAVY}" stroke="#fff" stroke-width="1.5"/><path d="M200 257.5l6 10.5h-12z" fill="#fff"/>
      <path d="M213 264H250" stroke="${NAVY}" stroke-width="1.5"/>${dial(336, 223, 41, [['L', -55], ['R', 55], ['OFF', 180]], -55)}
      <g ${TEXT}>${say(12, 88, 'High wing', { s: 18, w: 700 })}${say(12, 108, 'Gravity feeds')}${say(12, 125, 'the engine from')}${say(12, 142, 'both tanks')}
      ${say(12, 206, 'Low wing', { s: 18, w: 700 })}${say(12, 226, 'A pump draws from')}${say(12, 243, 'one tank at a time')}${say(12, 308, 'Fullest tank', { w: 700, c: '#c25a00' })}${say(253, 268.5, 'pump')}${say(200, 165, 'engine', { a: 'middle' })}${say(200, 190, 'engine', { a: 'middle' })}</g>`,
      'Two airplanes seen from behind. High wing: gravity feeds the engine from both tanks, selector on BOTH. Low wing: a pump draws from one tank at a time, selector on the fullest tank.');
  }

  /* ---------------- the alternator charges the battery ---------------- */
  // Two rows, a 28-volt and a 14-volt system. t=172 adds the airplane and says which Cessna 172s have which.
  function volts(p) {
    const c172 = p.t === '172', top = c172 ? 118 : 0, k = sky(), mt = id('alt'), ar = id('arr');
    const alt = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-7 -31h14v10h-14zM-7 21h14v10h-14z" fill="#8d97a5" stroke="${INK}" stroke-width="1.5"/><circle r="25" fill="url(#${mt})" stroke="${INK}" stroke-width="1.8"/>${ticks(0, 0, 13.5, 20.5, 0, 330, 30, 4, '#3a424e')}<circle r="8.5" fill="#dfe4ea" stroke="${INK}" stroke-width="1.5"/><circle r="2.6" fill="${INK}"/></g>`;
    const bat = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-19 -23h11v7h-11zM8 -23h11v7h-11z" fill="#8d97a5" stroke="${INK}" stroke-width="1.5"/><rect x="-27" y="-17" width="54" height="38" rx="5" fill="#2a2f38" stroke="${INK}" stroke-width="1.8"/><rect x="-27" y="-17" width="54" height="11" rx="5" fill="${OK}"/><path d="M-18 7h9M9 7h9M13.500 2.5v9" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></g>`;
    const row = (y, title, a, b, amps) => `<rect x="0" y="${y}" width="400" height="112" rx="14" fill="#edf2f8"/>${alt(44, y + 68, 1)}${bat(268, y + 68, 1)}
      <path d="M158 ${y + 61}H210V${y + 52}L232 ${y + 68}L210 ${y + 84}V${y + 75}H158Z" fill="url(#${ar})"/><g font-size="25" font-weight="700" fill="${INK}"><text x="80" y="${y + 88}">${a} V</text><text x="304" y="${y + 88}">${b} V</text></g>
      <g ${TEXT}>${word(16, y + 25, title, { a: 'start', s: 15.5 })}${word(80, y + 62, 'Alternator', { a: 'start', s: 14, w: 500 })}${word(304, y + 62, 'Battery', { a: 'start', s: 14, w: 500 })}${word(192, y + 46, 'charges', { s: 13.5, w: 500 })}${amps ? word(80, y + 105, amps, { a: 'start', s: 13.5, w: 500 }) : ''}</g>`;
    const plane = `<rect width="400" height="110" rx="14" fill="${k.f}"/><path d="M0 97Q200 90 400 97V96Q400 110 386 110H14Q0 110 0 96Z" fill="${GRASS}"/>${sideOn('translate(74 -1) scale(.72)', 2.6)}${alt(118, 68, .34)}${bat(155, 62, .36)}
      <path d="M84 22L115 58M139 26L152 50" stroke="#c25a00" stroke-width="2"/><g ${TEXT}>${word(12, 26, 'Alternator', { a: 'start', s: 14, c: '#c25a00' })}${word(106, 21, 'Battery', { a: 'start', s: 14, c: '#c25a00' })}</g>`;
    return svg(400, top + 232, `<defs>${k.d}<linearGradient id="${mt}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e6eaef"/><stop offset="1" stop-color="#7f8996"/></linearGradient><linearGradient id="${ar}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffc24d"/><stop offset="1" stop-color="#ff8a00"/></linearGradient></defs>${c172 ? plane : ''}
      ${row(top, c172 ? 'Cessna 172s since the 1978 model' : '28-volt system', 28, 24, c172 ? '60 amps in the 172S' : '')}${row(top + 120, c172 ? 'Older Cessna 172s' : '14-volt system', 14, 12)}`,
      (c172 ? 'Cessna 172s since the 1978 model: ' : 'A 28-volt system: ') + 'the 28-volt alternator charges a 24-volt battery. ' + (c172 ? 'Older ones: ' : 'A 14-volt system: ') + 'the 14-volt alternator charges a 12-volt battery.');
  }

  /* ---------------- the landing gear warning horn ---------------- */
  // Above, an airplane coming in with its gear up and the horn sounding; below, what sets the horn off.
  function gearhorn() {
    const k = sky(), m = id('kno'), RED = '#c8202f';
    const tile = (x, t) => `<rect x="${x}" y="186" width="92" height="88" rx="12" fill="#2a2c30"/><g ${TEXT}>${word(x + 46, 294, t, { s: 13.5 })}</g>`;
    const mark = (x, y, t) => `<text x="${x}" y="${y}" font-size="10.5" font-weight="700" fill="#c9d1db" text-anchor="end">${t}</text><path d="M${x + 4} ${y - 3.5}h7" stroke="#c9d1db" stroke-width="1.5"/>`;
    const lamp0 = (x, y) => `<circle cx="${x}" cy="${y}" r="7.5" fill="#16261b" stroke="#6b6e74" stroke-width="2"/><path d="M${x - 3.5} ${y - 2}a4 4 0 0 1 4 -2.5" stroke="#4f6b57" stroke-width="1.5" fill="none" stroke-linecap="round"/>`;
    const group = (x1, x2, t) => `<path d="M${x1} 180V174H${x2}V180" fill="none" stroke="#9aa5b2" stroke-width="2"/><g ${TEXT}>${word((x1 + x2) / 2, 167, t, { s: 15 })}</g>`;
    return svg(400, 338, `<defs>${k.d}<linearGradient id="${m}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#eef1f5"/><stop offset=".5" stop-color="#a9b2be"/><stop offset="1" stop-color="#6f7986"/></linearGradient></defs>
      <rect width="400" height="146" rx="14" fill="${k.f}"/><path d="M0 120Q200 110 400 120V132Q400 146 386 146H14Q0 146 0 132Z" fill="${GRASS}"/><path d="M0 126L176 122L196 132L0 138Z" fill="${PAVE}"/><path d="M6 130.5h20M44 129.8h20M82 129h20M120 128.3h18" stroke="#fff" stroke-width="2"/>
      <g transform="rotate(-3 230 70)">${sideOn('translate(104 15) scale(.72)', 2.6, 'up')}</g>
      <g transform="translate(68 42)"><path d="M0 -6h8l11 -9v30l-11 -9h-8z" fill="${RED}" stroke="#fff" stroke-width="2.5" stroke-linejoin="round" paint-order="stroke"/></g>${waves(84, 42, 90, RED, 3)}<g ${TEXT}>${word(60, 48, 'Horn', { a: 'end', s: 18, c: RED })}</g>
      ${group(6, 294, 'Set up to land: any of these')}${group(306, 394, 'Gear still up')}${tile(4, 'Throttle back')}${tile(104, 'Landing flaps')}${tile(204, 'Low airspeed')}${tile(304, 'No green light')}
      <rect x="12" y="206" width="9" height="48" rx="2" fill="url(#${m})"/><rect x="21" y="225" width="42" height="10" fill="url(#${m})"/><rect x="62" y="213" width="18" height="34" rx="6" fill="#0c0d0f" stroke="#7b818b" stroke-width="1.5"/><path d="M28 210H52" stroke="${HOT}" stroke-width="3" stroke-linecap="round"/><path d="M50 203.5l9 6.5 -9 6.5z" fill="${HOT}"/>
      <path d="M170 198V262" stroke="#0c0d0f" stroke-width="9" stroke-linecap="round"/>${mark(144, 203, 'UP')}${mark(144, 223, '10')}${mark(144, 243, '20')}${mark(144, 263, '30')}<rect x="156" y="251" width="29" height="15" rx="5" fill="#f4f6f9" stroke="#15171a" stroke-width="1.5"/><path d="M182 204V238" stroke="${HOT}" stroke-width="3" stroke-linecap="round"/><path d="M175.500 236l6.500 9 6.5 -9z" fill="${HOT}"/>
      ${small(asi({ kts: 62 }), 250, 230, 84)}
      <path d="M374 200V256" stroke="#0c0d0f" stroke-width="10" stroke-linecap="round"/><text x="356" y="206" font-size="10.5" font-weight="700" fill="${HOT}" text-anchor="end">UP</text><text x="360" y="268" font-size="10.5" font-weight="700" fill="#c9d1db" text-anchor="end">DOWN</text><rect x="362" y="191" width="24" height="26" rx="7" fill="url(#${m})" stroke="#15171a" stroke-width="1.5"/><path d="M370 192v24M378 192v24" stroke="#6f7986" stroke-width="1.3"/>
      ${lamp0(334, 220)}${lamp0(322, 240)}${lamp0(346, 240)}<g ${TEXT}>${verdict(400, 304, false, 'Gear not down and locked: the horn sounds')}</g>`,
      'The gear warning horn sounds when the airplane is set up to land, with the throttle back, landing flaps or a low airspeed, and the landing gear is still up');
  }

  /* ---------------- fuel tank vents ---------------- */
  // The front of a wing cut open, with the tank, its cap and the vent tube that sticks out below. Left: air comes in
  // as fuel is used; right: warm fuel expands and pushes air out. blocked=1: an open vent beside a blocked one.
  function fuelvent(p) {
    const k = sky(), FUEL = '#2f7de1', AIR = '#e9eef4', RED = '#c8202f', AIRT = '#b85400', bl = !!+p.blocked, clip = id('tnk'), clip2 = id('tnb');
    const BOX = 'M49 62H131Q140 62 140 71V129Q140 138 131 138H49Q40 138 40 129V71Q40 62 49 62Z';
    const BENT = 'M49 62Q90 78 131 62Q141 61 139 72Q124 100 139 128Q141 139 131 138Q90 128 49 138Q39 139 41 128Q56 100 41 72Q39 61 49 62Z';
    const say = (x, y, t, o) => word(x, y, t, Object.assign({ s: 14, w: 500 }, o));
    const line = (d, x, y, a) => `<path d="${d}" fill="none" stroke="${HOT}" stroke-width="3.5" stroke-linecap="round"/>${arrowTo(x, y, a, HOT, .8)}`;
    // the wing, the tank filled up to y=level, the cap and the vent tube; then the parts that differ
    const cut = (x, title, level, bent, more) => `<g transform="translate(${x} 0)"><rect width="194" height="226" rx="14" fill="${k.f}"/>
      <path d="M194 48Q120 40 62 48Q9 56 8 98Q9 142 62 150Q120 156 194 151Z" fill="#fff"/><path d="M194 48Q120 40 62 48Q9 56 8 98Q9 142 62 150Q120 156 194 151" fill="none" stroke="${INK}" stroke-width="2.5"/>
      <rect x="70" y="42" width="18" height="30" fill="#c3cad4" stroke="${INK}" stroke-width="1.5"/><rect x="65" y="37" width="28" height="8" rx="3" fill="#8d97a5" stroke="${INK}" stroke-width="1.5"/>
      <path d="${bent ? BENT : BOX}" fill="${AIR}"/><rect x="36" y="${level}" width="108" height="${142 - level}" fill="${FUEL}" clip-path="url(#${bent ? clip2 : clip})"/><path d="${bent ? BENT : BOX}" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M138 77H150Q162 77 162 89V163Q162 177 148 177H142" fill="none" stroke="${INK}" stroke-width="14"/><path d="M134 77H150Q162 77 162 89V163Q162 177 148 177H140" fill="none" stroke="${AIR}" stroke-width="9.5"/>
      ${more}<g ${TEXT}>${word(title === 'Fuel gets warm' ? 88 : 97, 23, title, { s: 15.5 })}</g></g>`;
    const pipe = on => on ? `<path d="M62 138V190" stroke="#fff" stroke-width="10"/><path d="M62 137V190" stroke="${FUEL}" stroke-width="6"/>${arrowTo(62, 193, 180, FUEL)}`
      : `<path d="M62 136V191" stroke="#fff" stroke-width="10"/><path d="M62 138V188" stroke="#9aa5b2" stroke-width="6" stroke-dasharray="5 4"/>`;
    const used = `${pipe(true)}<path d="M50 76H78" stroke="#8d97a5" stroke-width="1.8" stroke-dasharray="4 3"/><path d="M64 80V89" stroke="${FUEL}" stroke-width="2.6"/>${arrowTo(64, 93, 180, FUEL, .55)}
      ${line('M98 177H122', 126, 177, 90)}${arrowTo(162, 124, 0, HOT, .5)}${line('M128 77H114', 110, 77, 270)}<g ${TEXT}>${say(143, 202, 'Air in', { w: 700, c: AIRT })}${say(62, 217, 'To the engine')}</g>`;
    const warm = `<path d="${Array.from({ length: 8 }, (_, i) => { const [a, b] = pt(171, 19, 11.5, i * 45), [c, d] = pt(171, 19, 15.5, i * 45); return `M${f1(a)} ${f1(b)}L${f1(c)} ${f1(d)}`; }).join('')}" stroke="#f0a000" stroke-width="2.4" stroke-linecap="round"/><circle cx="171" cy="19" r="8.5" fill="#ffc21f" stroke="#f0a000" stroke-width="1.5"/>
      ${arrowTo(90, 101, 0, '#fff', .7)}${arrowTo(54, 118, 270, '#fff', .75)}${arrowTo(126, 118, 90, '#fff', .75)}${arrowTo(162, 124, 180, HOT, .5)}${line('M136 177H112', 108, 177, 270)}
      <path d="M0 -6Q4.500 0 4.5 2.5A4.500 4.5 0 0 1 -4.5 2.5Q-4.5 0 0 -6Z" fill="${FUEL}" stroke="#fff" stroke-width="1.2" transform="translate(146 195)"/><path d="M0 -6Q4.500 0 4.5 2.5A4.500 4.5 0 0 1 -4.5 2.5Q-4.5 0 0 -6Z" fill="${FUEL}" stroke="#fff" stroke-width="1.2" transform="translate(146 211)"/>
      <g ${TEXT}>${say(90, 122.5, 'expands', { c: '#fff', w: 700 })}${say(72, 182, 'Air out', { w: 700, c: AIRT })}${say(134, 214, 'A full tank may drip', { a: 'end', s: 13.5 })}</g>`;
    const shut = `${pipe(false)}${arrowTo(26, 101, 90, RED, .8)}${arrowTo(147, 101, 270, RED, .8)}${arrowTo(112, 57, 180, RED, .65)}
      <path d="M134 170Q138 165 143 168Q151 168 151 176Q153 185 145 186Q138 189 135 183Q129 177 134 170Z" fill="#8a5a2b" stroke="#5e3b18" stroke-width="1.5"/><path d="M138 173l3 2M144 178l3 -1M139 181l3 1" stroke="#5e3b18" stroke-width="1.5" stroke-linecap="round"/>
      <g ${TEXT}>${say(90, 94, 'suction', { w: 700, c: RED })}${say(140, 204, 'Ice or insects', { w: 700, c: '#7a4717' })}${say(55, 217, 'Fuel stops', { w: 700, c: RED })}</g>`;
    return svg(400, bl ? 266 : 226, `<defs>${k.d}<clipPath id="${clip}"><path d="${BOX}"/></clipPath><clipPath id="${clip2}"><path d="${BENT}"/></clipPath></defs>
      ${cut(0, bl ? 'Vent open' : 'Fuel is used', 100, 0, used)}${bl ? cut(206, 'Vent blocked', 101, 1, shut) : cut(206, 'Fuel gets warm', 88, 0, warm)}
      ${bl ? `<g ${TEXT}>${verdict(400, 232, false, 'No air in, no fuel out: the engine can quit')}</g>` : ''}`,
      bl ? 'Wing tank with an open vent: air replaces the fuel the engine uses. With the vent blocked by ice or insects, suction bends the tank in, the fuel stops and the engine can quit.'
        : 'Wing tank with a vent tube to the outside. As fuel is used, air comes in. When the fuel gets warm and expands, air goes out.');
  }

  const FN = {
    magcheck, fuelfeed, volts, gearhorn, fuelvent,
    altimeter, asi, ai, tc, hi, vor, papi, vasi, sign, markings, airspace, chart, pattern, incidence, dayvfr, front, navlights, taxiwind, lightgun,
    radio, sight, flight, datakey, readback, tail, taxi, takeoff, clock, xpdr, arrive, vacate, ctaf,
    vsi, tach, oil, fuel, ammeter, suction, compass, panel,
  };
  function render(spec) {
    // spec: "name a=1 b=two"
    const parts = String(spec).trim().split(/\s+/);
    const name = parts.shift();
    const params = {};
    for (const kv of parts) { const i = kv.indexOf('='); if (i > 0) params[kv.slice(0, i)] = kv.slice(i + 1).replace(/_/g, ' '); }
    const fn = FN[name];
    return fn ? fn(params) : '';
  }
  const api = { render, names: Object.keys(FN) };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Figs = api;
})(this);
