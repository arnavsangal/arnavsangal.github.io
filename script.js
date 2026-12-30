{
  // Colours come from the variables at the top of style.css
  const css = getComputedStyle(document.documentElement);
  const [MAIN, DARK, ACCENT, SOFT, PAPER] = ['main', 'dark', 'accent', 'soft', 'paper'].map(n => css.getPropertyValue('--' + n).trim());
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = t => t * t * (3 - 2 * t);
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mixRgb = (a, b, t) => `rgb(${a.map((v, i) => Math.round(mix(v, b[i], t)))})`;
  const noise = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

  // 5 by 7 pixel letters
  const FONT = {
    A: '01110 10001 10001 11111 10001 10001 10001',
    R: '11110 10001 10001 11110 10100 10010 10001',
    N: '10001 11001 10101 10101 10011 10001 10001',
    V: '10001 10001 10001 10001 10001 01010 00100',
    S: '01111 10000 10000 01110 00001 00001 11110',
    Y: '10001 10001 01010 00100 00100 00100 00100',
    H: '10001 10001 10001 11111 10001 10001 10001',
    I: '111 010 010 010 010 010 111',
    ' ': '00 00 00 00 00 00 00'
  };
  const N = 350;

  // Each picture is a list of tiles {x, y, w, h, c} in its own units, plus its size.
  const fill = (tiles, w, h) => ({
    // spare tiles repeat at the front, so they sit underneath the real ones
    w, h, tiles: Array.from({ length: N }, (_, i) => {
      const t = tiles[Math.max(0, i - Math.max(0, N - tiles.length))];
      const s = i < N - tiles.length ? tiles[i % tiles.length] : t;
      return { ...s, rgb: rgb(s.c) };
    })
  });

  function word(lines, colour, accent) {
    const out = []; let W = 0;
    lines.forEach((line, row) => {
      let x = 0;
      for (const ch of line) {
        const rows = FONT[ch].split(' ');
        rows.forEach((bits, y) => [...bits].forEach((b, dx) => {
          if (b === '1') for (const [a, c] of [[0, 0], [.5, 0], [0, .5], [.5, .5]])
            out.push({ x: x + dx + a, y: row * 8 + y + c, w: .46, h: .46, c: noise(out.length) > .86 ? accent : colour });
        }));
        x += rows[0].length + 1;
      }
      W = Math.max(W, x - 1);
    });
    return fill(out, W, lines.length * 8 - 1);
  }

  function tests() { // 70 passing tests, each with a tick
    const boxes = [], ticks = [];
    for (let i = 0; i < 70; i++) {
      const x = i % 10, y = Math.floor(i / 10);
      boxes.push({ x, y, w: .86, h: .86, c: DARK });
      for (const [a, b] of [[.2, .42], [.33, .55], [.46, .42], [.59, .29]])
        ticks.push({ x: x + a, y: y + b, w: .15, h: .15, c: MAIN });
    }
    return fill([...boxes, ...ticks], 10, 7);
  }

  function orders() { // spreadsheet rows on the left, one order per customer on the right
    const t = [], who = [0, 1, 0, 2, 1, 0, 2, 1, 2], col = [ACCENT, DARK, MAIN];
    for (let y = 0; y < 3; y++) t.push({ x: 7.6, y: y * 3.5, w: 4.4, h: 3, c: col[y] });
    for (let x = 0; x < 3; x++) t.push({ x: x * 2.1, y: 0, w: 2, h: .85, c: SOFT });
    who.forEach((k, y) => { for (let x = 0; x < 3; x++) t.push({ x: x * 2.1, y: (y + 1) * 1.01, w: 2, h: .85, c: col[k] }); });
    for (let y = 0; y < 3; y++) for (let l = 0; l < 4; l++)
      t.push({ x: 8, y: y * 3.5 + .4 + l * .6, w: l ? 3.4 - l * .4 : 1.6, h: l ? .22 : .36, c: y === 1 ? PAPER : y ? DARK : PAPER });
    for (let i = 0; i < 3; i++) t.push({ x: 6.55 + i * .3, y: 4.95, w: .2, h: .2, c: DARK });
    return fill(t, 12, 10);
  }

  const Q = [6.4, 4.1]; // the question, in a field of note passages
  function passages() {
    const t = [];
    for (let i = 0; i < N - 1; i++) {
      const r = 4.9 * Math.sqrt((i + .5) / N), a = i * 2.39996, s = .1 + noise(i) * .13;
      t.push({ x: 5 + r * Math.cos(a), y: 5 + r * Math.sin(a), w: s, h: s, c: SOFT });
    }
    const near = t.filter(p => Math.hypot(p.x - Q[0], p.y - Q[1]) > 1.1)
      .sort((a, b) => Math.hypot(a.x - Q[0], a.y - Q[1]) - Math.hypot(b.x - Q[0], b.y - Q[1])).filter((_, i) => i % 7 === 0).slice(0, 6);
    near.forEach(p => { p.w = p.h = .42; p.c = MAIN; });
    t.push({ x: Q[0] - .4, y: Q[1] - .4, w: .8, h: .8, c: ACCENT });
    const s = fill(t, 10, 10); s.near = near; return s;
  }

  const name = word(['ARNAV'], DARK, ACCENT);
  const pics = [name, tests(), orders(), passages()];
  const BG = [MAIN, SOFT, PAPER, DARK].map(rgb);

  const hero = document.querySelector('.hero');
  const heroTop = () => still ? hero.querySelector('div').offsetTop : hero.offsetTop;
  // Where a picture sits on screen: across the top for the name, right half (or top half on phones) otherwise
  function place(pic, k, W, H) {
    const small = W <= 820, gut = Math.max(W * .05, 20, W / 2 - 620);
    let x, y, w, h;
    if (k === 0) {
      x = gut; w = W - gut * 2; y = 88; h = H * .47;
      if (small) { // one line, with taller tiles, centred between the header and the headline
        const u = w / pic.w, top = 84, room = heroTop() - 24 - top, v = Math.min(u * 1.9, room / pic.h);
        return { u: Math.min(u, v * 1.4), v, x, y: top + (room - pic.h * v) / 2 };
      }
    }
    else if (small) { x = gut; w = W - gut * 2; y = 82; h = H * .53 - 82 - 28; }
    else { x = W * .5; w = W - gut - x; y = H * .16; h = H * .72; }
    const u = Math.min(w / pic.w, h / pic.h);
    return { u, v: u, x: k === 0 ? x : x + (w - pic.w * u) / 2, y: y + (h - pic.h * u) / 2 };
  }

  function size(cv) {
    const d = Math.min(devicePixelRatio || 1, 2), W = cv.clientWidth, H = cv.clientHeight;
    if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); }
    const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
    return [g, W, H];
  }

  // P is the scene position: 0 name, 1 tests, 2 orders, 3 passages. intro: 0 scattered to 1 assembled.
  function draw(cv, P, intro = 1, mouse) {
    const [g, W, H] = size(cv);
    const k = Math.min(2, Math.floor(P)), f = P - k;
    const A = pics[k], B = pics[k + 1], a = place(A, k, W, H), b = place(B, k + 1, W, H);
    g.fillStyle = mixRgb(BG[k], BG[k + 1], ease(clamp(f * 1.6 - .3)));
    g.fillRect(0, 0, W, H);

    const link = clamp((P - 2.8) * 5);
    if (link) {
      g.strokeStyle = MAIN; g.lineWidth = 2;
      for (const p of pics[3].near) {
        const x = b.x + Q[0] * b.u, y = b.y + Q[1] * b.v;
        g.beginPath(); g.moveTo(x, y);
        g.lineTo(mix(x, b.x + (p.x + .21) * b.u, link), mix(y, b.y + (p.y + .21) * b.v, link)); g.stroke();
      }
    }
    for (let i = 0; i < N; i++) {
      const s = A.tiles[i], e = B.tiles[i], n = noise(i), m = noise(i + 900);
      const t = ease(clamp(f * 1.5 - n * .5)), arc = Math.sin(t * Math.PI);
      let w = mix(s.w * a.u, e.w * b.u, t), h = mix(s.h * a.v, e.h * b.v, t);
      let x = mix(a.x + s.x * a.u, b.x + e.x * b.u, t) + w / 2 + arc * (m - .5) * W * .22;
      let y = mix(a.y + s.y * a.v, b.y + e.y * b.v, t) + h / 2 + arc * (n - .5) * H * .4;
      let r = arc * (m - .5) * 5;
      if (intro < 1) {
        const o = 1 - ease(clamp(intro * 1.6 - n * .6));
        x += o * (m - .5) * W * .9; y += o * (n - 1.1) * H; r += o * (m - .5) * 8;
      }
      if (mouse && mouse.on && P < .3) {
        const dx = x - mouse.x, dy = y - mouse.y, d = Math.hypot(dx, dy) || 1, q = clamp(1 - d / 130) ** 2 * mouse.on;
        x += dx / d * q * 90; y += dy / d * q * 90; r += q * (m - .5) * 5;
      }
      g.fillStyle = t === 0 ? s.c : t === 1 ? e.c : mixRgb(s.rgb, e.rgb, t);
      if (r) { g.save(); g.translate(x, y); g.rotate(r); g.fillRect(-w / 2, -h / 2, w, h); g.restore(); }
      else g.fillRect(x - w / 2, y - h / 2, w, h);
    }
  }

  // Footer: tiles gather into a greeting
  const hi = word(['SAY HI'], MAIN, ACCENT), bye = document.getElementById('bye');
  function drawBye(p) {
    const [g, W, H] = size(bye), u = Math.min(W / hi.w, H / hi.h);
    g.clearRect(0, 0, W, H);
    hi.tiles.forEach((s, i) => {
      const n = noise(i), m = noise(i + 900), o = 1 - ease(clamp(p * 1.6 - n * .6)), w = s.w * u;
      g.save();
      g.translate(s.x * u + w / 2 + o * (m - .5) * W, s.y * u + w / 2 - o * (n + .2) * H);
      g.rotate(o * (m - .5) * 7);
      g.fillStyle = s.c; g.fillRect(-w / 2, -w / 2, w, w); g.restore();
    });
  }

  const stage = document.getElementById('stage'), cv = document.getElementById('tiles');
  const panels = [...stage.querySelectorAll('.panel')];

  if (still) {
    document.documentElement.classList.add('still');
    const own = panels.map(p => p.insertBefore(document.createElement('canvas'), p.firstChild));
    const all = () => { own.forEach((c, i) => draw(c, i)); drawBye(1); };
    all(); addEventListener('resize', all);
  } else {
    const bits = [...document.querySelectorAll('[data-p]')];
    const mouse = { x: 0, y: 0, on: 0, want: 0 };
    let P = -1, start = null, last = 0, byeP = -1, queued = false, dirty = true;

    // Scroll position to scene position, resting on each picture
    const target = () => {
      const r = stage.getBoundingClientRect(), t = clamp(-r.top / (r.height - innerHeight)) * 3.35;
      const k = Math.min(2, Math.floor(t));
      return t >= 3 ? 3 : k + clamp((t - k - .3) / .7);
    };
    const queue = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
    const wake = () => { dirty = true; queue(); };

    function frame(now) {
      queued = false;
      if (start === null) start = now;
      const vh = innerHeight, intro = clamp((now - start) / 1500), goal = target();
      if (dirty) {
        for (const el of bits) {
          const r = el.getBoundingClientRect();
          el.style.setProperty('--p', clamp((vh * .98 - r.top) / (vh * .5 + Math.min(r.height, vh) * .3)).toFixed(3));
        }
        dirty = false;
      }
      if (P < 0) P = goal;
      const k = 1 - Math.exp(-Math.min(now - last, 500) / 95); last = now;
      P = Math.abs(goal - P) < .001 ? goal : mix(P, goal, k);
      mouse.on = Math.abs(mouse.want - mouse.on) < .01 ? mouse.want : mix(mouse.on, mouse.want, k);
      if (stage.getBoundingClientRect().bottom > 0) {
        draw(cv, P, intro, mouse);
        panels.forEach((el, i) => {
          const o = clamp(1.35 - Math.abs(P - i) * 4.5);
          el.style.opacity = o;
          el.style.transform = `translateY(${(i - P) * 90}px)`;
          el.style.pointerEvents = o > .5 ? 'auto' : 'none';
        });
      }
      const f = bye.getBoundingClientRect(), bp = clamp((vh - f.top) / Math.min(vh * .6, f.height + 220));
      if (bp !== byeP) { byeP = bp; drawBye(bp); }
      if (intro < 1 || P !== goal || mouse.on !== mouse.want) queue();
    }

    addEventListener('scroll', wake, { passive: true });
    addEventListener('resize', () => { byeP = -1; wake(); });
    cv.parentElement.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const r = cv.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.want = 1; queue();
    });
    cv.parentElement.addEventListener('pointerleave', () => { mouse.want = 0; queue(); });
    // Keyboard focus on a link inside the pinned scene scrolls to its picture
    panels.forEach((el, i) => el.addEventListener('focusin', () => {
      if (Math.abs(target() - i) > .3) scrollTo(0, stage.offsetTop + (stage.offsetHeight - innerHeight) * (i + .1) / 3.35);
    }));
    // Menu links glide to their section; any scroll input from the visitor takes over
    let glide = 0;
    for (const type of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(type, () => { glide++; }, { passive: true });
    document.addEventListener('click', e => {
      const link = e.target.closest('a[href^="#"]');
      const to = link && document.getElementById(link.hash.slice(1));
      if (!to || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      const id = ++glide, from = scrollY, began = performance.now();
      const step = now => {
        if (id !== glide) return;
        const t = clamp((now - began) / 900);
        const end = to.id === 'top' ? 0 : to.getBoundingClientRect().top + scrollY - 84;
        scrollTo(0, mix(from, end, ease(t)));
        if (t < 1) return requestAnimationFrame(step);
        history.pushState(null, '', link.hash);
        to.tabIndex = -1; to.focus({ preventScroll: true });
      };
      requestAnimationFrame(step);
    });
    draw(cv, 0, 1);
    queue();
  }

  // Phone menu
  const menu = document.getElementById('menu'), links = document.getElementById('links');
  const toggle = open => {
    links.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', open);
    menu.firstChild.textContent = open ? 'Close' : 'Menu';
  };
  menu.addEventListener('click', () => toggle(!links.classList.contains('open')));
  document.addEventListener('click', e => { if (!menu.contains(e.target) && (e.target.closest('nav a') || !e.target.closest('nav'))) toggle(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && links.classList.contains('open')) { toggle(false); menu.focus(); }
  });

  const copy = document.getElementById('copy');
  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText('arnavsangal751@gmail.com'); copy.textContent = 'Email copied'; }
    catch { copy.textContent = 'Select the address above to copy'; }
    setTimeout(() => { copy.textContent = 'Copy email'; }, 2500);
  });
}
