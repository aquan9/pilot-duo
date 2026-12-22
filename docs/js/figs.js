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
    return svg(260, 260, bezel(cx, cy, R) +
      ticks(cx, cy, 97, 105, 0, 352.8, 7.2, 1.6) + ticks(cx, cy, 92, 105, 0, 324, 36, 3.2) + nums + hatch +
      `<rect x="168" y="118" width="44" height="24" rx="3" fill="#000" stroke="#555"/><text x="190" y="135.5" font-size="12.5" fill="#fff" text-anchor="middle">${esc(set)}</text>
       <text x="${cx}" y="170" font-size="11" fill="#ccc" text-anchor="middle" letter-spacing=".5">ALT</text>
       <text x="${cx}" y="186" font-size="8.5" fill="#aaa" text-anchor="middle">100 FEET</text>
       <g transform="rotate(${f1(a10k)} ${cx} ${cy})"><path d="M${cx} ${cy}L${cx} ${cy - 92}" stroke="#eee" stroke-width="2"/></g>
       <g transform="translate(${f1(tx)} ${f1(ty)}) rotate(${f1(a10k)})"><path d="M0 -8L7 6H-7Z" fill="#fff" stroke="#000" stroke-width=".8"/></g>` +
      needle(cx, cy, 54, 11, a1k, '#f2f2f2', 10) + needle(cx, cy, 90, 5, a100, '#fff', 18) + hub(cx, cy),
      'Altimeter indicating ' + alt + ' feet');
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
      <circle cx="${cx}" cy="${cy}" r="4.5" fill="#ffb000"/>`,
      'Attitude indicator');
  }

  /* ---------------- turn coordinator ---------------- */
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
      <text x="${cx}" y="226" font-size="7.5" fill="#999" text-anchor="middle">NO PITCH INFORMATION</text>` + plane +
      `<path d="M${cx - 52} 182 Q${cx} 196 ${cx + 52} 182 L${cx + 52} 200 Q${cx} 214 ${cx - 52} 200Z" fill="#e8edf2" stroke="#9aa" stroke-width="1"/>
       <path d="M${cx - 9} 184v24M${cx + 9} 184v24" stroke="#222" stroke-width="1.6"/>
       <circle cx="${f1(bx)}" cy="${f1(by + 7)}" r="8.5" fill="#111"/><circle cx="${f1(bx - 2.5)}" cy="${f1(by + 4.5)}" r="2.2" fill="#666"/>`,
      'Turn coordinator');
  }

  /* ---------------- heading indicator ---------------- */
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
      <g fill="#ff8a00"><rect x="${cx - 2.5}" y="${cy - 34}" width="5" height="58" rx="2"/><rect x="${cx - 30}" y="${cy - 10}" width="60" height="7" rx="3"/><rect x="${cx - 13}" y="${cy + 18}" width="26" height="5" rx="2"/></g>`,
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
    const nx = cx + dev * 11;
    const fl = flag === 'off' ? `<rect x="${cx + 16}" y="${cy - 46}" width="36" height="18" fill="#d71920"/><text x="${cx + 34}" y="${cy - 33}" font-size="11" fill="#fff" text-anchor="middle" font-weight="700">OFF</text>`
      : flag === 'from' ? `<path d="M${cx + 30} ${cy + 46}l-13 -20h26z" fill="#fff"/><text x="${cx + 52}" y="${cy + 40}" font-size="11" fill="#fff" text-anchor="start" font-weight="700">FR</text>`
        : `<path d="M${cx + 30} ${cy - 46}l-13 20h26z" fill="#fff"/><text x="${cx + 52}" y="${cy - 30}" font-size="11" fill="#fff" text-anchor="start" font-weight="700">TO</text>`;
    return svg(260, 260, bezel(cx, cy, R) + `<g transform="rotate(${-obs} ${cx} ${cy})">${card}</g>
      <path d="M${cx} ${cy - 104}l-9 -2 9 14 9 -14z" fill="#ffd000"/><path d="M${cx} ${cy + 104}l-8 2 8 -12 8 12z" fill="#fff"/>
      ${dots}<circle cx="${cx}" cy="${cy}" r="6" fill="none" stroke="#fff" stroke-width="1.6"/>${fl}
      <rect x="${f1(nx - 2.5)}" y="${cy - 70}" width="5" height="140" rx="2" fill="#f4f4f4"/>
      <circle cx="40" cy="222" r="17" fill="#3a3d42" stroke="#888"/><text x="40" y="226" font-size="10" fill="#fff" text-anchor="middle">OBS</text>`,
      'VOR indicator, course ' + obs);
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

  const FN = { altimeter, asi, ai, tc, hi, vor, papi, vasi, sign, markings, airspace, chart, pattern, front, navlights, taxiwind, lightgun };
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
