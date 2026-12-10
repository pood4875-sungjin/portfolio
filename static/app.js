// ---- 모션 준비 (11-24): 제목 단어 쪼개기, 묶음 순서 등장, 글 본문 등장 ----
(() => {
  // 제목을 단어 단위 마스크로 쪼갠다. <br> 은 그대로 둔다.
  const split = el => {
    if (el.dataset.split) return;
    el.dataset.split = '1';
    let n = 0;
    [...el.childNodes].forEach(node => {
      if (node.nodeType !== 3) return;
      const frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach(part => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.append(part); return; }
        const w = document.createElement('span'); w.className = 'sw';
        const i = document.createElement('span'); i.className = 'sw-i'; i.textContent = part;
        i.style.setProperty('--w', n++);
        w.append(i); frag.append(w);
      });
      node.replaceWith(frag);
    });
    el.classList.add('split', 'reveal');
  };
  document.querySelectorAll('.ab-title, .rb-title, .bp-title, .rb-intro h2').forEach(split);
  // 메인 큰 제목은 글자 단위로
  const letters = (el, from) => {
    let n = from;
    [...el.childNodes].forEach(node => {
      if (node.nodeType !== 3) return;
      const frag = document.createDocumentFragment();
      [...node.textContent].forEach(ch => {
        if (ch === ' ') { frag.append(' '); return; }
        const w = document.createElement('span'); w.className = 'sw sl';
        const i = document.createElement('span'); i.className = 'sw-i'; i.textContent = ch;
        i.style.setProperty('--w', n++);
        w.append(i); frag.append(w);
      });
      node.replaceWith(frag);
    });
    el.classList.add('split', 'reveal');
    return n;
  };
  const vt1 = document.querySelector('.vt-1'), vt2 = document.querySelector('.vt-2 > span');
  if (vt1 && vt2) { const n = letters(vt1, 0); letters(vt2, n + 2); vt2.parentElement.classList.add('split'); }
  // 글 본문의 덩어리도 하나씩 등장
  document.querySelectorAll('.bp-body > *, .bp-head > *:not(h1), .bp-more').forEach(el => el.classList.add('reveal', 'rise'));
  // 이미지 자리는 아래에서 열리듯
  document.querySelectorAll('.rb-full, .rb-tile, .rb-ph, .bp-fig, .bl-thumb').forEach(el => el.classList.add('reveal', 'unveil'));
})();

// 등장 효과, 분류 필터, 분류 메뉴 고정, 헤더 숨김


// 묶음 안의 항목을 하나씩 순서대로 등장시킨다 (remainlayer 상세의 요소별 fadeInUp)
document.querySelectorAll('.tiles, .grid, .st-cards, .pr, .cds, .cp, .bento, .sheet, .stats, .phones-panel, .board-list, .bl-list, .rb-grid, .rb-steps, .rb-stats, .ab-skills, .ab-career, .bp-talk').forEach(group => {
  group.classList.remove('reveal');
  [...group.children].forEach((el, i) => { el.classList.add('reveal'); el.style.setProperty('--i', i % 6); });
});

(() => {
  // 순차 페이드인: 한 번에 보이는 묶음을 위→아래, 왼→오른 순서로 차례대로
  const els = [...document.querySelectorAll('.reveal')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) { els.forEach(el => el.classList.add('in')); return; }
  const STEP = 95, MAX = 9;
  let firstBatch = true;
  const show = list => {
    list.sort((a, b) => {
      const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
      return Math.abs(ra.top - rb.top) > 24 ? ra.top - rb.top : ra.left - rb.left;
    });
    const base = firstBatch ? 120 : 0;  // 첫 화면은 헤더가 먼저 자리 잡게 살짝 늦춰 시작
    firstBatch = false;
    let t = 0;
    list.forEach(el => {
      // 이미지는 기다리지 않게: 글보다 짧은 간격, 그림이 준비되면 바로
      const img = el.classList.contains('unveil');
      el.style.setProperty('--d', `${base + Math.min(t, MAX) * STEP}ms`);
      if (!img) t++;
      const im = img && el.querySelector('img');
      if (im && !im.complete) {
        let done = false;
        const go = () => { if (done) return; done = true; el.style.setProperty('--d', '0ms'); el.classList.add('in'); };
        im.addEventListener('load', go, { once: true });
        im.addEventListener('error', go, { once: true });
        setTimeout(go, 700);
      } else el.classList.add('in');
    });
  };
  let pending = [], raf = 0;
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { pending.push(en.target); io.unobserve(en.target); } });
    if (!raf) raf = requestAnimationFrame(() => { raf = 0; const l = pending; pending = []; if (l.length) show(l); });
  }, { rootMargin: '0px 0px -4% 0px' });
  // 그림은 화면에 닿기 전에 미리 불러 두고, 닿을 즈음 바로 펼친다
  const pre = new IntersectionObserver(es => es.forEach(en => {
    if (!en.isIntersecting) return;
    pre.unobserve(en.target);
    en.target.querySelectorAll('img[loading="lazy"]').forEach(i => { i.loading = 'eager'; });
  }), { rootMargin: '0px 0px 120% 0px' });
  els.forEach(el => { io.observe(el); if (el.classList.contains('unveil')) pre.observe(el); });
  // 감지가 늦는 환경에서도 첫 화면 글이 숨어 있지 않게
  setTimeout(() => { const l = els.filter(el => !el.classList.contains('in') && el.getBoundingClientRect().top < innerHeight); if (l.length) show(l); }, 1500);
})();

(() => {
  const nav = document.querySelector('.board-nav');
  if (!nav) return;
  const items = [...document.querySelectorAll('.board-list .item')];
  const count = document.querySelector('[data-count]');
  nav.addEventListener('click', ev => {
    const b = ev.target.closest('button[data-filter]');
    if (!b) return;
    const f = b.dataset.filter;
    nav.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
    let n = 0;
    items.forEach(it => { const show = f === 'all' || it.dataset.cat === f; it.hidden = !show; if (show) { n++; it.classList.add('in'); } });
    if (count) count.textContent = n;
  });

  // 넓은 화면에서 분류 메뉴를 목록 구간 동안 고정
  const board = document.querySelector('.board');
  const wide = matchMedia('(min-width: 1280px)');
  const onScroll = () => {
    if (!wide.matches) { nav.classList.remove('is-fixed'); return; }
    const r = board.getBoundingClientRect();
    nav.classList.toggle('is-fixed', r.top < 12 && r.bottom > nav.offsetHeight + 200);
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

(() => {
  const hd = document.querySelector('.hd');
  // 스크롤한 만큼 따라 올라가고(흐려지며), 멈추면 가까운 쪽으로 부드럽게 붙는다
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let last = scrollY, off = 0, timer = 0;
  const H = () => hd.offsetHeight + 12;
  const paint = () => {
    hd.style.transform = `translateY(${-off}px)`;
    hd.style.opacity = String(1 - Math.min(1, off / H()) * 0.9);
  };
  const mark = () => hd.classList.toggle('scrolled', scrollY > 10);
  mark();
  addEventListener('scroll', () => {
    mark();
    const y = Math.max(0, scrollY), d = y - last;
    last = y;
    hd.classList.remove('snap');
    off = y < 80 ? 0 : Math.min(H(), Math.max(0, off + d));
    paint();
    clearTimeout(timer);
    timer = setTimeout(() => {
      hd.classList.add('snap');
      off = (off > H() / 2 && scrollY > 80) ? H() : 0;
      paint();
    }, 140);
  }, { passive: true });
})();

// 다크·화이트 전환: 누르면 html[data-theme] 를 바꾸고 기억한다
(() => {
  const btn = document.querySelector('.theme-toggle');
  if (!btn) return;
  const root = document.documentElement;
  const cur = () => root.dataset.theme || document.body.dataset.theme || 'dark';
  const sync = () => { const d = cur() === 'dark'; btn.setAttribute('aria-pressed', String(d)); btn.title = d ? '화이트 모드로' : '다크 모드로'; };
  btn.addEventListener('click', () => {
    const next = cur() === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
    sync();
  });
  sync();
})();

// ---- 숫자 올라가기: 결과 숫자가 보이면 0부터 ----
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nums = [...document.querySelectorAll('.rb-stats b, .st-stats b, .ig-rd b')];
  if (reduce || !nums.length || !('IntersectionObserver' in window)) return;
  const run = el => {
    const m = el.textContent.match(/^(\D*)([\d,.]+)(.*)$/);
    if (!m) return;
    const [, pre, raw, post] = m, target = parseFloat(raw.replace(/,/g, '')), dec = (raw.split('.')[1] || '').length;
    const t0 = performance.now(), dur = 1200;
    const tick = now => {
      const k = Math.min(1, (now - t0) / dur), v = target * (1 - Math.pow(1 - k, 3));
      el.textContent = pre + v.toLocaleString('ko-KR', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + post;
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } }), { threshold: .6 });
  nums.forEach(n => io.observe(n));
})();

// ---- 화면 전환: 페이지 전환 API 가 없는 브라우저는 페이드로 대신 ----
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || 'onpagereveal' in window) return;
  document.documentElement.classList.add('no-vt');
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey || a.origin !== location.origin || a.hash && a.pathname === location.pathname) return;
    e.preventDefault();
    document.documentElement.classList.add('is-leaving');
    setTimeout(() => { location.href = a.href; }, 260);
  });
  addEventListener('pageshow', () => document.documentElement.classList.remove('is-leaving'));
})();

// 근무 기간: 열어 본 날 기준으로 다시 계산
document.querySelectorAll('.ab-tenure[data-since]').forEach(el => {
  const [y, m] = el.dataset.since.split('-').map(Number), t = new Date();
  const n = (t.getFullYear() - y) * 12 + (t.getMonth() + 1 - m);
  el.textContent = n % 12 ? `${Math.floor(n / 12)}년 ${n % 12}개월 근무 중` : `${Math.floor(n / 12)}년 근무 중`;
});

// 메인 프로젝트 수: 0부터 올라가기
(() => {
  const el = document.querySelector('.count[data-count]');
  if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const target = parseInt(el.textContent, 10);
  if (!target) return;
  el.textContent = '0';
  setTimeout(() => {
    const t0 = performance.now(), dur = 900;
    const tick = now => {
      const k = Math.min(1, (now - t0) / dur);
      el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, 2000);
})();

// 메인 큰 제목: 타자 치듯 한 글자씩 + 깜빡이는 커서
(() => {
  const title = document.querySelector('.visual-title');
  if (!title || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const letters = [...title.querySelectorAll('.sl .sw-i')];
  if (!letters.length) return;
  title.classList.add('typing');
  const caret = document.createElement('span');
  caret.className = 'tw-caret'; caret.setAttribute('aria-hidden', 'true');
  letters[0].parentElement.before(caret);
  let k = 0;
  const next = () => {
    if (k >= letters.length) { setTimeout(() => caret.classList.add('done'), 1600); return; }
    const ch = letters[k++];
    ch.classList.add('on');
    ch.parentElement.after(caret);
    setTimeout(next, 70 + Math.random() * 50);
  };
  setTimeout(next, 450);
})();

// 화면 전환 마스크가 끝나면 지워서(스크롤·고정 요소에 영향 없게)
(() => {
  const m = document.querySelector('main');
  if (!m) return;
  m.addEventListener('animationend', e => { if (e.animationName === 'page-wipe') m.classList.add('wiped'); });
  setTimeout(() => m.classList.add('wiped'), 1600);
})();


// ---- 화면 틀: 긴 화면은 창 안에서 천천히 내려가게 ----
(() => {
  const set = v => {
    const img = v.querySelector('img');
    const go = () => {
      const shift = img.offsetHeight - v.clientHeight;
      if (shift < 40) return;
      v.style.setProperty('--shift', shift + 'px');
      v.style.setProperty('--dur', Math.min(28, Math.max(8, shift / 120)) + 's');
      v.classList.add('is-ready');
    };
    if (img.complete && img.naturalHeight) go(); else img.addEventListener('load', go, { once: true });
  };
  document.querySelectorAll('.vz-scroll').forEach(set);
  addEventListener('resize', () => document.querySelectorAll('.vz-scroll.is-ready').forEach(v => { v.classList.remove('is-ready'); set(v); }));
})();

// ---- 작동 장면: 빈칸 문장 채우기 ----
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.dm-brief').forEach(d => {
    const blanks = [...d.querySelectorAll('.dm-f:not(.is-empty) .dm-v')];
    if (reduce || !('IntersectionObserver' in window)) return;
    blanks.forEach(b => b.classList.add('is-wait'));
    const play = () => blanks.forEach((b, i) => setTimeout(() => b.classList.remove('is-wait'), 500 + i * 380));
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { play(); io.disconnect(); } }), { threshold: .5 });
    io.observe(d);
  });
})();

// ---- 작동 장면: 평소 / 위험 발생 바꿔 보기 ----
(() => {
  document.querySelectorAll('.dm-state').forEach(d => {
    const btns = [...d.querySelectorAll('.dm-tabs button')];
    const apply = mode => {
      d.classList.toggle('is-b', mode === 'b');
      btns.forEach(b => { const on = b.dataset.mode === mode; b.classList.toggle('is-on', on); b.setAttribute('aria-selected', on); });
      d.querySelectorAll('.dm-list li').forEach(li => { const s = li.querySelector('.dm-st'); const v = li.dataset[mode]; s.textContent = v; s.dataset.s = v; });
    };
    btns.forEach(b => b.addEventListener('click', () => apply(b.dataset.mode)));
  });
})();

// ---- 질문하기: 포트폴리오 내용으로 미리 정리한 답에서 찾아 대답 ----
(() => {
  const fab = document.querySelector('.ask-fab'), box = document.getElementById('ask'), raw = document.getElementById('ask-data');
  if (!fab || !box || !raw) return;
  const D = JSON.parse(raw.textContent);
  const log = box.querySelector('.ask-log'), chips = box.querySelector('.ask-chips'), form = box.querySelector('.ask-form'), input = box.querySelector('input');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const asked = new Set(), hist = [];
  let started = false, busy = false;
  const norm = s => s.toLowerCase().replace(/[?？!.,~\s]/g, '');
  const find = q => {
    const n = norm(q);
    let best = null, score = 0;
    D.qa.forEach((it, idx) => {
      let s = norm(it.q) === n ? 100 : 0;
      it.k.forEach(k => { const kk = norm(k); if (kk && n.includes(kk)) s += 2 + kk.length * .6; });
      if (s > score) { score = s; best = it; }
    });
    return score >= 2 ? best : null;
  };
  const add = (cls, html) => { const li = document.createElement('li'); li.className = cls; li.innerHTML = html; log.appendChild(li); log.scrollTop = log.scrollHeight; return li; };
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const drawChips = () => {
    const rest = D.qa.map(x => x.q).filter(q => !asked.has(q));
    const pick = D.chips.filter(q => !asked.has(q)).concat(rest.filter(q => !D.chips.includes(q))).slice(0, 6);
    chips.innerHTML = pick.map(q => `<button type="button">${esc(q)}</button>`).join('');
  };
  const say = (text, links) => new Promise(res => {
    const li = add('is-bot', '<span class="ask-typing" aria-label="입력 중"><i></i><i></i><i></i></span>');
    const done = () => {
      if (links && links.length) {
        const l = links.filter(s => D.links[s]).map(s => `<a href="${D.links[s].h}">${esc(D.links[s].t)}</a>`).join('');
        if (l) li.insertAdjacentHTML('beforeend', `<div class="ask-links">${l}</div>`);
      }
      log.scrollTop = log.scrollHeight; res();
    };
    setTimeout(() => {
      if (reduce) { li.textContent = text; return done(); }
      li.textContent = ''; let i = 0;
      const step = () => { i = Math.min(text.length, i + 3); li.textContent = text.slice(0, i); log.scrollTop = log.scrollHeight; if (i < text.length) setTimeout(step, 16); else done(); };
      step();
    }, reduce ? 0 : 520);
  });
  const ask = async q => {
    q = q.trim(); if (!q || busy) return;
    busy = true; add('is-me', esc(q)); input.value = '';
    const it = find(q);
    if (it) asked.add(it.q);
    let ans = null;
    if (D.endpoint) {  // 중계 서버가 있으면 실제 AI 답, 실패하면 미리 정리한 답
      try {
        const r = await fetch(D.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: hist.concat({ role: 'user', content: q }) }) });
        if (r.ok) ans = await r.json();
      } catch (e) {}
    }
    const text = ans ? ans.answer : (it ? it.a : D.fallback);
    hist.push({ role: 'user', content: q }, { role: 'assistant', content: text });
    await say(text, ans ? ans.links : it && it.links);
    drawChips(); busy = false;
  };
  const open = () => {
    box.hidden = false; fab.setAttribute('aria-expanded', 'true');
    if (!started) { started = true; say(D.hello).then(drawChips); }
    setTimeout(() => input.focus({ preventScroll: true }), 50);
  };
  const close = () => { box.hidden = true; fab.setAttribute('aria-expanded', 'false'); fab.focus({ preventScroll: true }); };
  fab.addEventListener('click', open);
  box.querySelector('.ask-x').addEventListener('click', close);
  box.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  chips.addEventListener('click', e => { const b = e.target.closest('button'); if (b) ask(b.textContent); });
  form.addEventListener('submit', e => { e.preventDefault(); ask(input.value); });
})();

// ---- 안내자(GA): 깜빡이고, 눈이 마우스를 살짝 따라감 ----
(() => {
  const gas = [...document.querySelectorAll('.ga')];
  if (!gas.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const blink = () => {
    gas.forEach(g => { g.classList.add('blink'); setTimeout(() => g.classList.remove('blink'), 110); });
    setTimeout(blink, 2400 + Math.random() * 3400);
  };
  setTimeout(blink, 1800);
  let raf = 0;
  addEventListener('pointermove', e => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      gas.forEach(g => {
        const r = g.getBoundingClientRect(); if (!r.width) return;
        const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2), d = Math.hypot(dx, dy) || 1, k = 1 - Math.exp(-d / 360);
        g.querySelector('.ga-eyes').style.translate = `${(dx / d) * k * 9}px ${(dy / d) * k * 7}px`;
      });
    });
  }, { passive: true });
})();

// ---- 영상: 화면에 보일 때만 재생 ----
(() => {
  const vids = [...document.querySelectorAll('.vz-vid video, .pv-v')];
  if (!vids.length) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!('IntersectionObserver' in window)) { vids.forEach(v => { v.preload = 'metadata'; v.controls = true; }); return; }
  const io = new IntersectionObserver(es => es.forEach(en => {
    const v = en.target;
    if (en.isIntersecting) { if (v.preload === 'none') v.preload = 'auto'; if (!reduce) v.play().catch(() => { v.controls = true; }); else v.controls = true; }
    else v.pause();
  }), { threshold: .35 });
  vids.forEach(v => io.observe(v));
})();

// ---- 고객사 컬러: 배경 컬러 모드 / 라이트 모드 바꿔 보기 ----
(() => {
  document.querySelectorAll('.ig-themes').forEach(d => {
    const btns = [...d.querySelectorAll('.dm-tabs button')];
    btns.forEach(b => b.addEventListener('click', () => {
      btns.forEach(x => { const on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-selected', on); });
      d.querySelectorAll('.th-pane').forEach(p => p.classList.toggle('is-on', p.dataset.pane === b.dataset.mode));
    }));
  });
})();

// ---- 꼬리질문 대화: 보이면 한 줄씩 ----
(() => {
  const ds = document.querySelectorAll('.dm-talk');
  if (!ds.length) return;
  if (!('IntersectionObserver' in window)) { ds.forEach(d => d.classList.add('is-play')); return; }
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('is-play'); io.unobserve(en.target); } }), { threshold: .35 });
  ds.forEach(d => io.observe(d));
})();

// ---- 상세(무신사식): 화면 묶음·빈 칸은 보이면 올라오며 나타남 ----
(() => {
  const els = document.querySelectorAll('.mx .mx-media, .mx .mx-slot, .mxt .m-fade, .mxt .m-up, .mxt .m-im, .mxt .m-zoom');
  if (!els.length) return;
  if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('mx-in')); return; }
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('mx-in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' });
  els.forEach(e => io.observe(e));
})();

// ---- 상세 4장: 지금 보는 장을 아래 단계 표시에 불 켜기 ----
(() => {
  const nav = document.querySelector('.ch-nav');
  if (!nav) return;
  const secs = [...document.querySelectorAll('section.ch')];
  const links = [...nav.querySelectorAll('a')];
  const upd = () => {
    const mid = innerHeight * .45;
    let cur = 0;
    secs.forEach((s, i) => { if (s.getBoundingClientRect().top < mid) cur = i + 1; });
    const last = secs[secs.length - 1];
    const past = last && last.getBoundingClientRect().bottom < innerHeight * .3;
    nav.classList.toggle('is-on', cur > 0 && !past);
    links.forEach((a, i) => a.classList.toggle('is-cur', i + 1 === cur));
    const cnt = nav.querySelector('.ch-cnt b'); if (cnt && cur) cnt.textContent = cur;
  };
  addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
})();

// ---- 12-10 썸네일 호버: 커서를 따라오는 화살표 원 (살짝 늦게 따라옴) ----
(() => {
  if (!matchMedia('(hover:hover)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('.item-link').forEach(a => {
    const box = a.querySelector('.item-img'), cur = a.querySelector('.item-cur');
    if (!box || !cur) return;
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0, on = false;
    const tick = () => {
      x += (tx - x) * .18; y += (ty - y) * .18;
      cur.style.setProperty('--cx', x + 'px'); cur.style.setProperty('--cy', y + 'px');
      raf = (on || Math.abs(tx - x) + Math.abs(ty - y) > .5) ? requestAnimationFrame(tick) : 0;
    };
    const pos = ev => { const r = box.getBoundingClientRect(); tx = ev.clientX - r.left; ty = ev.clientY - r.top; };
    box.addEventListener('pointerenter', ev => { pos(ev); x = tx; y = ty; on = true; a.classList.add('is-cur-on'); if (!raf) raf = requestAnimationFrame(tick); });
    box.addEventListener('pointermove', ev => { pos(ev); if (!raf) raf = requestAnimationFrame(tick); });
    box.addEventListener('pointerleave', () => { on = false; a.classList.remove('is-cur-on'); });
  });
})();
