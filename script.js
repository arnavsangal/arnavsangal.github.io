{
  // Build the page from content.js
  const C = CONTENT, $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, ch => `&#${ch.charCodeAt(0)};`);
  const tags = list => `<ul class="tags">${(list || []).map(t => `<li>${esc(t)}</li>`).join('')}</ul>`;
  $('name').textContent = C.status ? `${C.name}, ${C.status}` : C.name;
  $('role').textContent = C.role;
  $('intro').textContent = C.intro;
  $('facts').innerHTML = C.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');

  const picture = p => p.image ? `<img class="art shot" src="${esc(p.image)}" alt="Screenshot of ${esc(p.name)}" loading="lazy">`
    : p.art ? $('art-' + p.art).innerHTML : '';
  function showProjects(skill) {
    const list = C.projects.filter(p => !skill || p.skills.includes(skill)), big = list.filter(p => p.featured), small = list.filter(p => !p.featured);
    // Built-in drawings keep the background they were drawn for; other cards differ from their neighbours
    const fixed = p => p && { swap: 0, rag: 1, credit: 2 }[p.art];
    let tone;
    const tones = big.map((p, i) => tone = fixed(p) ?? [0, 1, 2].find(t => t !== tone && t !== fixed(big[i + 1])));
    $('cards').innerHTML = big.map((p, i) => `<article class="card tone${tones[i]}${p.image || p.art ? '' : ' plain'}">
      <div class="txt"><h3>${esc(p.name)}</h3><p class="lead">${esc(p.line)}</p><p>${esc(p.text)}</p><p class="meta">${esc(p.when)}</p>${tags([...p.skills, ...(p.tools || [])])}
      <a class="btn" href="${esc(p.link)}">${p.link.includes('github.com') ? esc(p.name) + ' on GitHub' : 'Visit ' + esc(p.name)}</a></div>${picture(p)}</article>`).join('');
    $('rows').innerHTML = small.map(p => `<li><a href="${esc(p.link)}"><b>${esc(p.name)}</b><span>${esc(p.line)}</span></a>${tags([...p.skills, ...(p.tools || [])])}</li>`).join('');
    $('rest').hidden = !small.length;
    $('rest').firstChild.hidden = !big.length;
  }
  // One button per skill, in the order they first appear in content.js
  const count = {};
  for (const p of C.projects) for (const s of p.skills) count[s] = (count[s] || 0) + 1;
  const skills = Object.keys(count);
  $('filter').innerHTML = ['', ...skills].map(s => `<button type="button" data-skill="${esc(s)}" aria-pressed="${!s}">${esc(s || 'All')} <span>${s ? count[s] : C.projects.length}</span></button>`).join('');
  $('filter').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    for (const x of $('filter').children) x.setAttribute('aria-pressed', x === b);
    showProjects(b.dataset.skill);
    dispatchEvent(new Event('scroll'));
  });
  showProjects('');

  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const month = s => { if (s === 'now') { const d = new Date(); return d.getFullYear() * 12 + d.getMonth(); } const [y, m] = s.split('-'); return y * 12 + (m - 1); };
  const say = (s, year = true) => s === 'now' ? 'now' : MONTHS[month(s) % 12] + (year ? ' ' + s.slice(0, 4) : '');
  const first = Math.min(...C.experience.map(j => month(j.from))), end = Math.max(...C.experience.map(j => month(j.to))) + 1;
  const label = n => MONTHS[n % 12].slice(0, 3) + ' ' + Math.floor(n / 12);
  $('years').innerHTML = `<span>${label(first)}</span><span>${label(end - 1)}</span>`;
  $('jobs').innerHTML = C.experience.map(j => {
    const a = (month(j.from) - first) / (end - first) * 100, w = (month(j.to) + 1 - month(j.from)) / (end - first) * 100, c = j.compare;
    return `<article class="role"><div class="track" data-p><i style="left:${a}%;width:${w}%"></i></div>
      <header><h3>${esc(j.role)}</h3><p>${esc(j.company)}<br>${say(j.from, j.from.slice(0, 4) !== j.to.slice(0, 4))} to ${say(j.to)}</p></header>
      <div>${c ? `<div class="cmp" data-p style="--left:${+c.after}"><p><b>${esc(c.title)}</b>, ${esc(c.note)}</p><div><span>Before</span><i></i></div><div><span>After</span><i class="after"></i></div></div>` : ''}
      <ul>${j.did.map(d => `<li>${esc(d)}</li>`).join('')}</ul></div></article>`;
  }).join('');

  $('set').innerHTML = C.skills.map(([k, v]) => `<div data-p><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
  $('creds').innerHTML = C.results.map(([k, v]) => `<div><b>${esc(k)}</b><p>${esc(v)}</p></div>`).join('');
  $('next').textContent = C.learning;
  $('ask').textContent = C.contact.title;
  $('based').textContent = C.contact.text;
  $('mail').textContent = C.contact.email; $('mail').href = 'mailto:' + C.contact.email;
  $('ways').insertAdjacentHTML('beforeend', C.contact.links.map(([k, v]) => `<a class="btn line" href="${esc(v)}">${esc(k)}</a>`).join(''));

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = t => t * t * (3 - 2 * t);

  if (still) document.documentElement.classList.add('still');
  else {
    // Scroll animations: --s is how far the opening has scrolled away,
    // --p is how far each marked element has come into view. style.css does the rest.
    let queued = false;
    const update = () => {
      queued = false;
      const vh = innerHeight, hero = $('hero');
      hero.style.setProperty('--s', clamp(scrollY / hero.offsetHeight).toFixed(3));
      for (const el of document.querySelectorAll('main [data-p]')) {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--p', clamp((vh * .98 - r.top) / (vh * .5 + Math.min(r.height, vh) * .3)).toFixed(3));
      }
    };
    const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue);
    queue();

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
    try { await navigator.clipboard.writeText(C.contact.email); copy.textContent = 'Email copied'; }
    catch { copy.textContent = 'Select the address above to copy'; }
    setTimeout(() => { copy.textContent = 'Copy email'; }, 2500);
  });

  // The page is built by script, so go to a linked section once it exists
  if (location.hash.length > 1) $(location.hash.slice(1))?.scrollIntoView();
}
