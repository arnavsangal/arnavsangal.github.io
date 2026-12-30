// A 3D ball that rolls down the page behind the content as you scroll.
// It rests on "ledges" (the code window, the cards, the month bars) and falls from one to the next.
function startBall(still) {
  const $ = id => document.getElementById(id), root = document.documentElement;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
  const ease = t => t * t * (3 - 2 * t);
  const ball = $('ball'), trail = $('trail'), pen = trail.getContext('2d');
  let W, H, R, max, keys = [], bars = [], S = null, last = 0, queued = false, moving = [], old = null;
  let spin = [1, 0, 0, 0, 1, 0, 0, 0, 1];

  // ---- the ball itself: a small WebGL sphere, lit from the upper left ----
  const gl = ball.getContext('webgl', { alpha: true, antialias: false });
  let uSpin;
  if (gl) {
    const add = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s); };
    const prog = gl.createProgram();
    add(gl.VERTEX_SHADER, 'attribute vec2 a; varying vec2 v; void main(){ v = a; gl_Position = vec4(a, 0., 1.); }');
    add(gl.FRAGMENT_SHADER, `precision highp float; varying vec2 v; uniform mat3 spin;
      void main(){
        float d = length(v), edge = 1. - smoothstep(.975, 1., d);
        if (d >= 1.) { gl_FragColor = vec4(0.); return; }
        vec3 n = vec3(v, sqrt(1. - d * d)), p = spin * n;
        vec3 cream = vec3(.97, .95, .94), rose = vec3(.80, .50, .58), ink = vec3(.24, .30, .37);
        float s = .02;
        vec3 c = mix(cream, rose, 1. - smoothstep(.34 - s, .34 + s, abs(p.y)));
        c = mix(c, ink, 1. - smoothstep(.035, .035 + s, abs(abs(p.y) - .44)));
        c = mix(c, rose, smoothstep(.90 - s, .90 + s, abs(p.y)));
        c = mix(c, cream, (1. - smoothstep(.10, .10 + s, abs(p.x))) * (1. - smoothstep(.34 - s, .34, abs(p.y))));
        vec3 l = normalize(vec3(-.5, .75, .65));
        float lit = dot(n, l) * .5 + .5, shine = pow(max(dot(reflect(-l, n), vec3(0., 0., 1.)), 0.), 38.);
        c *= .42 + .68 * lit * lit;
        c += shine * .7 + vec3(.55, .62, .70) * pow(1. - n.z, 3.) * .28;
        gl_FragColor = vec4(c, 1.) * edge;
      }`);
    gl.linkProgram(prog); gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    uSpin = gl.getUniformLocation(prog, 'spin');
  } else ball.classList.add('flat');

  const times = (a, b) => a.map((_, i) => { const r = i / 3 | 0, c = i % 3; return a[r * 3] * b[c] + a[r * 3 + 1] * b[c + 3] + a[r * 3 + 2] * b[c + 6]; });
  function roll(dx, dy) { // turn the ball by the distance it travelled
    const d = Math.hypot(dx, dy); if (d < .01) return;
    const t = -d / R, x = dy / d, y = dx / d, c = Math.cos(t), s = Math.sin(t), k = 1 - c; // axis lies flat, across the motion
    spin = times(spin, [c + x * x * k, x * y * k, y * s, x * y * k, c + y * y * k, -x * s, -y * s, x * s, c]);
  }

  // ---- layout: positions on the page, ignoring any animation transforms ----
  const box = el => { let x = 0, y = 0, e = el; while (e) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } return { x, y, w: el.offsetWidth, h: el.offsetHeight }; };
  function measure() {
    W = root.clientWidth; H = root.clientHeight; max = Math.max(1, document.body.offsetHeight - H);
    R = W < 700 ? 16 : W < 1100 ? 24 : 30;
    root.style.setProperty('--r', R + 'px');
    const d = Math.min(devicePixelRatio || 1, 2);
    ball.style.width = ball.style.height = R * 2 + 'px'; ball.width = ball.height = Math.round(R * 2 * d);
    if (gl) gl.viewport(0, 0, ball.width, ball.height);
    trail.style.height = H + 200 + 'px'; trail.width = W * d; trail.height = (H + 200) * d; pen.setTransform(d, 0, 0, d, 0, 0);

    const wrap = box(document.querySelector('.hero .wrap')), L = wrap.x, E = wrap.x + wrap.w;
    const outL = Math.max(R * .6, L - R * 1.15), outR = Math.min(W - R * .6, E + R * 1.15);
    const ledges = []; let side = 1; // 1 means the ball is on the right
    const go = (y, from, to, bar) => ledges.push({ y, from, to, bar });
    const across = y => { go(y, side > 0 ? E - R * 1.6 : L + R * 1.6, side > 0 ? outL : outR); side = -side; };
    const desk = document.querySelector('.desk'), art = desk.getBoundingClientRect(), k = Math.min(art.width / 640, art.height / 540);
    const ax = art.left + (art.width - 640 * k) / 2, ay = art.top + scrollY + (art.height - 540 * k) / 2;
    go(ay + 20 * k, ax + 430 * k, ax + 600 * k + R * .8);
    across(box($('facts')).y);
    for (const c of document.querySelectorAll('.card')) across(box(c).y);
    const row = document.querySelector('.rows>li');
    if (row) { const y = box(row).y; go(y, side > 0 ? E - R * 1.6 : L + R * 1.6, side > 0 ? E - wrap.w * .28 : E - R * 1.6); }
    bars = [...document.querySelectorAll('.track')].map(el => {
      const b = box(el), cells = [...el.children].map(c => ({ el: c, x: b.x + c.offsetLeft, w: c.offsetWidth, job: c.classList.contains('job') })), mine = cells.filter(c => c.job);
      const bar = { cells, months: [...el.previousElementSibling.children] };
      go(b.y + 3, mine[mine.length - 1].x + mine[mine.length - 1].w - R * .3, mine[0].x + R * .3, bar);
      return bar;
    });
    const set = box($('set')); go(set.y, L + R * 1.6, E - R * 1.6);
    const floor = document.body.offsetHeight - 26; go(floor, E - R * 1.4, E - wrap.w * (W < 700 ? .3 : .2));

    // Each ledge gets a stretch of scrolling; the gaps between stretches are falls
    keys = [];
    ledges.forEach((g, i) => {
      const gap = Math.min(i ? g.y - ledges[i - 1].y : 1e9, i < ledges.length - 1 ? ledges[i + 1].y - g.y : 1e9);
      const mid = g.y - H * .54, half = Math.min(H * .19, gap * .32);
      g.a = i ? mid - half : 0; g.b = i ? mid + half : Math.max(60, Math.min(H * .16, (ledges[1].y - H * .54) * .45));
      if (i) { const p = ledges[i - 1]; g.a = Math.max(g.a, p.b + 50); g.b = Math.max(g.b, g.a + 90); }
      if (i === ledges.length - 1) { g.b = max; g.a = Math.min(g.a, max - 20); }
      if (g.bar) g.bar.ledge = g;
      keys.push(g);
    });
    // animated elements: where each one sits, and how much scrolling its entrance takes
    moving = [...document.querySelectorAll('[data-p]')].map(el => { const b = box(el), from = b.y - H * .98; return { el, from, len: Math.max(1, Math.min(H * (el.matches('.card,.art') ? .5 : .3) + Math.min(b.h, H) * .22, max - from)) }; });
    old = null; if (S === null) S = scrollY;
  }

  function at(s) { // where the ball is for a scroll position
    for (let i = 0; i < keys.length; i++) {
      const g = keys[i], n = keys[i + 1];
      if (s <= g.b || !n) {
        const t = clamp((s - g.a) / (g.b - g.a)), hop = i ? Math.abs(Math.sin(t * Math.PI * 3.2)) * (1 - t) ** 5 * R * 1.5 : 0;
        return { x: mix(g.from, g.to, ease(t)), y: g.y - R - hop };
      }
      if (s < n.a) { const t = (s - g.b) / (n.a - g.b); return { x: mix(g.to, n.from, t ** 3), y: mix(g.y - R, n.y - R, t - (t - t * t) * Math.min(1, H / (n.y - g.y))) }; } // long falls keep pace with the scroll
    }
  }

  function paint(b) {
    const top = scrollY - 100;
    trail.style.transform = `translateY(${top}px)`;
    pen.clearRect(0, 0, W, H + 200);
    pen.lineWidth = 2.5; pen.lineCap = 'round'; pen.strokeStyle = '#b5788a';
    for (let i = 0; i < keys.length - 1 && !still; i++) { // the falls behind the ball stay drawn, linking the ledges
      const g = keys[i], n = keys[i + 1], end = Math.min(S, n.a);
      if (end <= g.b || n.y < top || g.y - R * 2 > top + H + 200) continue;
      pen.globalAlpha = .5; pen.setLineDash([1, 9]); pen.beginPath();
      for (let j = 0; j <= 40; j++) { const q = at(mix(g.b + .01, end, j / 40)); pen[j ? 'lineTo' : 'moveTo'](q.x, q.y - top); }
      pen.stroke();
    }
    const sx = b.x + R * .45, sy = b.y - top + R * .5, sh = pen.createRadialGradient(sx, sy, R * .3, sx, sy, R * 1.35);
    sh.addColorStop(0, 'rgba(25,32,40,.42)'); sh.addColorStop(1, 'rgba(25,32,40,0)');
    pen.globalAlpha = 1; pen.fillStyle = sh; pen.fillRect(sx - R * 1.5, sy - R * 1.5, R * 3, R * 3);
    ball.style.transform = `translate(${b.x - R}px,${b.y - R}px)`;
    if (gl) { gl.uniformMatrix3fv(uSpin, false, [spin[0], spin[3], spin[6], spin[1], spin[4], spin[7], spin[2], spin[5], spin[8]]); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  }

  function frame(now) {
    queued = false;
    const goal = still ? 0 : clamp(scrollY, 0, max);
    S = Math.abs(goal - S) < .3 ? goal : mix(S, goal, 1 - Math.exp(-Math.min(now - last, 100) / 80)); last = now;
    const b = at(S);
    if (old) roll(b.x - old.x, b.y - old.y); else spin = times([.8, -.5, .33, .5, .86, 0, -.29, .17, .94], [1, 0, 0, 0, 1, 0, 0, 0, 1]);
    old = b; paint(b);
    if (!still) {
      $('hero').style.setProperty('--s', clamp(scrollY / $('hero').offsetHeight).toFixed(3));
      for (const m of moving) { const p = clamp((scrollY - m.from) / m.len).toFixed(3); if (p !== m.p) { m.p = p; m.el.style.setProperty('--p', p); } }
      for (const bar of bars) { // months press down under the ball and stay coloured behind it
        const on = S >= bar.ledge.a && S <= bar.ledge.b;
        bar.cells.forEach((c, i) => {
          if (!c.job) return;
          const under = on && b.x >= c.x - 2 && b.x < c.x + c.w + 2;
          c.el.classList.toggle('press', under); bar.months[i].classList.toggle('now', under);
          c.el.classList.toggle('hit', S > bar.ledge.b || (on && b.x < c.x + c.w));
        });
      }
    }
    if (S !== goal) queue();
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
  const again = () => { measure(); queue(); };
  measure(); queue();
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', again);
  new ResizeObserver(again).observe(document.body);
}
