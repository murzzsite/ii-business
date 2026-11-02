const LEAD_ENDPOINT = 'https://lead-relay.leestygpt.workers.dev/lead/6X2KAUHVTT';

(() => {
  const root = document.documentElement;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches && !/[?&]motion=1/.test(location.search);
  if (RM) root.classList.add('rm');
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const fmt = n => Math.round(n).toLocaleString('ru-RU').replace(/ /g, ' ');

  const y = $('#year'); if (y) y.textContent = new Date().getFullYear();

  /* ---------- header: hide on scroll down, show on up ---------- */
  const header = $('#header');
  let lastY = scrollY;
  const burger = $('#burger'), nav = $('#nav');
  burger?.addEventListener('click', () => {
    const open = burger.classList.toggle('is-open');
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
  });
  $$('a', nav).forEach(a => a.addEventListener('click', () => {
    burger.classList.remove('is-open'); nav.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false');
  }));

  /* ---------- smooth anchors ---------- */
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const href = a.getAttribute('href');
    if (href.length < 2) return;
    const t = $(href); if (!t) return;
    e.preventDefault();
    const top = href === '#top' ? 0 : t.getBoundingClientRect().top + scrollY - 70;
    scrollTo({ top, behavior: RM ? 'auto' : 'smooth' });
  }));

  /* ---------- phone mask ---------- */
  $$('input[type="tel"]').forEach(input => input.addEventListener('input', e => {
    let v = e.target.value.replace(/\D/g, '');
    if (v.startsWith('8')) v = '7' + v.slice(1);
    if (!v.startsWith('7')) v = '7' + v;
    v = v.slice(0, 11);
    let out = '+7';
    if (v.length > 1) out += ' (' + v.slice(1, 4);
    if (v.length >= 4) out += ') ' + v.slice(4, 7);
    if (v.length >= 7) out += '-' + v.slice(7, 9);
    if (v.length >= 9) out += '-' + v.slice(9, 11);
    e.target.value = out;
  }));

  /* ---------- form -> worker -> telegram ---------- */
  const form = $('#leadForm');
  form?.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = $('button[type="submit"]', form);
    const orig = btn.innerHTML;
    const payload = {};
    new FormData(form).forEach((v, k) => { payload[k] = v; });
    if (payload._gotcha) return;
    if (!payload.name || !payload.phone || payload.phone.replace(/\D/g, '').length < 11) { btn.textContent = 'Заполните имя и телефон'; setTimeout(() => { btn.innerHTML = orig; }, 2600); return; }
    if (!form.consent.checked) { btn.textContent = 'Нужно согласие на обработку данных'; setTimeout(() => { btn.innerHTML = orig; }, 2600); return; }
    delete payload.consent;
    payload.source = 'ii-business.ru';
    btn.disabled = true; btn.textContent = 'Отправляем…';
    try {
      const resp = await fetch(LEAD_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      btn.textContent = 'Заявка отправлена. Свяжусь лично';
      form.reset();
    } catch (err) {
      console.error(err);
      btn.textContent = 'Не отправилось, позвоните: +7 917 859-33-90';
    } finally {
      setTimeout(() => { btn.innerHTML = orig; btn.disabled = false; }, 4200);
    }
  });

  /* ---------- niche tabs (the live thing) ---------- */
  const tabs = $$('.tab'), panels = $$('.panel');
  let cur = 0, autoOn = !RM, userTouched = false, autoTimer;
  const count = (el, to, dur = 1300) => {
    if (RM) { el.textContent = fmt(to); return; }
    const t0 = performance.now();
    const tick = t => { const p = clamp((t - t0) / dur, 0, 1); el.textContent = fmt(to * (1 - Math.pow(1 - p, 4))); if (p < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  };
  const select = (i, byUser) => {
    if (byUser) userTouched = true;
    cur = i;
    tabs.forEach((t, k) => { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; });
    panels.forEach((p, k) => {
      p.hidden = k !== i; p.classList.remove('swap');
      if (k === i) { void p.offsetWidth; p.classList.add('swap'); const c = $('[data-count]', p); if (c) count(c, +c.dataset.count, 1100); }
    });
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(i, true));
    t.addEventListener('keydown', e => {
      if (!['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft'].includes(e.key)) return;
      e.preventDefault();
      const n = (i + (/Down|Right/.test(e.key) ? 1 : tabs.length - 1)) % tabs.length;
      select(n, true); tabs[n].focus();
    });
  });
  $$('[data-niche]').forEach(a => a.addEventListener('click', () => select(+a.dataset.niche, true)));
  const nichesEl = $('#niches');
  const startAuto = () => {
    if (!autoOn) return;
    clearInterval(autoTimer);
    autoTimer = setInterval(() => {
      if (userTouched || document.hidden) return;
      const r = nichesEl.getBoundingClientRect();
      if (r.top < innerHeight * .6 && r.bottom > innerHeight * .4) select((cur + 1) % tabs.length);
    }, 7500);
  };
  startAuto();

  /* ---------- masthead crossfade ---------- */
  const xf = $$('.xf');
  if (xf.length > 1 && !RM) {
    let k = 0;
    setInterval(() => {
      if (document.hidden) return;
      xf[k].classList.remove('is-on'); k = (k + 1) % xf.length; xf[k].classList.add('is-on');
    }, 5800);
  }

  /* ---------- word-by-word scrub for the manifesto ---------- */
  const scrubs = $$('.scrub');
  const wordsOf = [];
  scrubs.forEach(p => {
    const walk = node => {
      [...node.childNodes].forEach(ch => {
        if (ch.nodeType === 3) {
          const frag = document.createDocumentFragment();
          ch.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const s = document.createElement('span'); s.className = 'w'; s.textContent = part; frag.appendChild(s);
          });
          ch.replaceWith(frag);
        } else if (ch.nodeType === 1 && ch.tagName !== 'IMG') walk(ch);
      });
    };
    walk(p);
    wordsOf.push($$('.w', p));
  });

  /* ---------- reveal + counters ---------- */
  const reveals = $$('[data-r], [data-lines]');
  const counters = $$('[data-count]').filter(el => !el.closest('.panel') || el.closest('.panel:not([hidden])'));
  const counted = new WeakSet();
  const checkReveal = () => {
    const vh = innerHeight;
    reveals.forEach(el => {
      if (el.classList.contains('in')) return;
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.94 && r.bottom > 0) el.classList.add('in');
      else if (r.bottom <= 0) el.classList.add('in');
    });
    counters.forEach(el => {
      if (counted.has(el)) return;
      const host = el.closest('[data-r], .tile') || el;
      const r = host.getBoundingClientRect();
      if (r.top < vh * 0.9 && r.bottom > 0) { counted.add(el); count(el, +el.dataset.count, 1500); }
    });
  };

  /* ---------- parallax words + strip ---------- */
  const specsEl = $('#specs'), pars = $$('[data-par]');
  const strip = $('#strip');
  let stripX = 0, vel = 0, prevY = scrollY, stripW = 0;
  const measureStrip = () => { if (strip) stripW = strip.scrollWidth / 2; };
  measureStrip();

  /* ---------- squares diagram: scatter -> ribbon -> rows ---------- */
  const svg = $('#vizsvg'), vizEl = $('#viz');
  const NS = 'http://www.w3.org/2000/svg';
  const N = 140;
  let rects = [], states = [], vertical = false;
  const seeded = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const rnd = Array.from({ length: N * 4 }, () => seeded());
  const buildViz = () => {
    if (!svg) return;
    vertical = innerWidth < 700;
    const W = vertical ? 400 : 1200, H = vertical ? 540 : 270, s = vertical ? 11 : 12;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.innerHTML = '';
    rects = []; states = [];
    for (let i = 0; i < N; i++) {
      const sc = [rnd[i * 4] * (W - s), rnd[i * 4 + 1] * (H - s)];
      let rb;
      if (!vertical) { const per = Math.ceil(N / 3), col = i % per, row = Math.floor(i / per); const bw = per * (s + 2.5); rb = [(W - bw) / 2 + col * (s + 2.5), H / 2 - 1.5 * (s + 2.5) + row * (s + 2.5)]; }
      else { const per = Math.ceil(N / 3), col = Math.floor(i / per), row = i % per; const bh = per * (s + 2.5); rb = [W / 2 - 1.5 * (s + 2.5) + col * (s + 2.5), (H - bh) / 2 + row * (s + 2.5)]; }
      let cols = vertical ? 10 : 28, rows = Math.ceil(N / cols);
      const cx = i % cols, cy = Math.floor(i / cols);
      const gx = (W - s) / (cols - 1), gy = (H - s - 20) / (rows - 1);
      const rw = [cx * gx, 10 + cy * gy];
      states.push([sc, rb, rw]);
      const r = document.createElementNS(NS, 'rect');
      r.setAttribute('width', s); r.setAttribute('height', s);
      svg.appendChild(r); rects.push(r);
    }
    drawViz(RM ? 2 : 0);
  };
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t * t * (3 - 2 * t);
  const drawViz = p => {
    const seg = p < 1 ? 0 : 1, t = ease(clamp(p - seg, 0, 1));
    const pale = [[178, 184, 144], [207, 213, 173]], ink = [56, 69, 15];
    for (let i = 0; i < N; i++) {
      const A = states[i][seg], B = states[i][seg + 1];
      // stagger per square so the move rolls through like paper being sorted
      const tt = ease(clamp((t * 1.6) - (i / N) * 0.6, 0, 1));
      const x = lerp(A[0], B[0], tt), yy = lerp(A[1], B[1], tt);
      rects[i].setAttribute('x', x.toFixed(1)); rects[i].setAttribute('y', yy.toFixed(1));
      const pc = pale[i % 2];
      const k = clamp(p - 0.9, 0, 1.1) / 1.1;
      const c = pc.map((v, j) => Math.round(lerp(v, ink[j], k)));
      rects[i].setAttribute('fill', `rgb(${c[0]},${c[1]},${c[2]})`);
    }
  };
  buildViz();
  let vizP = -1;

  /* ---------- scroll loop ---------- */
  let ticking = false;
  const frame = () => {
    ticking = false;
    const vh = innerHeight, sy = scrollY;
    const d = sy - lastY;
    if (Math.abs(d) > 6) header.classList.toggle('is-hidden', d > 0 && sy > 160 && !nav.classList.contains('is-open'));
    if (sy < 80) header.classList.remove('is-hidden');
    lastY = sy;
    checkReveal();
    if (!RM) {
      wordsOf.forEach((ws, si) => {
        const r = scrubs[si].getBoundingClientRect();
        const p = clamp((vh * 0.92 - r.top) / (vh * 0.55 + r.height * 0.6), 0, 1);
        const upto = p * ws.length;
        ws.forEach((w, k) => { w.style.opacity = (0.2 + 0.8 * clamp(upto - k + 1, 0, 1)).toFixed(2); });
      });
      if (specsEl) {
        const r = specsEl.getBoundingClientRect();
        const p = clamp((vh - r.top) / (vh * 0.8), 0, 1);
        pars.forEach(el => { el.style.transform = `translateY(${((1 - p) * 60 * (+el.dataset.par === -1 ? 1 : 1.6)).toFixed(1)}px)`; });
      }
      if (vizEl) {
        const r = vizEl.getBoundingClientRect();
        const p = clamp((vh * 0.9 - r.top) / (vh * 0.9), 0, 1) * 2;
        if (Math.abs(p - vizP) > 0.004) { vizP = p; drawViz(p); }
      }
    }
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { measureStrip(); buildViz(); vizP = -1; onScroll(); });
  addEventListener('load', () => { measureStrip(); onScroll(); });

  /* marquee: own rAF, speed follows scroll velocity */
  if (strip && !RM) {
    const loop = () => {
      const dy = scrollY - prevY; prevY = scrollY;
      vel += (dy - vel) * 0.1;
      stripX -= 0.6 + Math.abs(vel) * 0.35;
      if (stripW && -stripX >= stripW) stripX += stripW;
      strip.style.transform = `translate3d(${stripX.toFixed(1)}px,0,0)`;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  frame();
  // never leave content hidden if something fails
  setTimeout(() => { reveals.forEach(el => { if (el.getBoundingClientRect().top < innerHeight) el.classList.add('in'); }); }, 1800);
})();
