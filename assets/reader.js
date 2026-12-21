// 부동산 인사이트 리더: 장 넘김(키보드·스와이프·버튼), 진행률, 목차, #주소 바로가기, 한 페이지 보기, 테마
(() => {
  const $ = s => document.querySelector(s);
  const slides = [...document.querySelectorAll('.slide')];
  const n = slides.length;
  const bar = $('.prog i'), where = $('.foot .where'), prev = $('.foot .prev'), next = $('.foot .next');
  const panel = $('.toc-panel'), list = $('#toc-list'), hint = $('.hint');
  const root = document.documentElement, body = document.body;
  let cur = -1;

  // 테마: 저장값 > 기본(어두운 화면)
  const themeBtn = $('#theme');
  const setTheme = t => {
    root.dataset.theme = t;
    themeBtn.textContent = t === 'light' ? '어둡게' : '밝게';
    themeBtn.setAttribute('aria-label', t === 'light' ? '어두운 화면으로 바꾸기' : '밝은 화면으로 바꾸기');
    try { localStorage.setItem('wm-theme', t); } catch (e) {}
  };
  let saved = null; try { saved = localStorage.getItem('wm-theme'); } catch (e) {}
  setTheme(saved || root.dataset.theme || 'dark');
  themeBtn.addEventListener('click', () => setTheme(root.dataset.theme === 'light' ? 'dark' : 'light'));

  // 목차 만들기
  let grp = '', html = '';
  slides.forEach((s, i) => {
    const g = s.dataset.group || '';
    if (g && g !== grp) { html += `<div class="grp">${g}</div>`; grp = g; }
    html += `<a href="#${s.id}" data-i="${i}"><span>${String(i + 1).padStart(2, '0')}</span>${s.dataset.title || s.id}</a>`;
  });
  list.innerHTML = html;
  const links = [...list.querySelectorAll('a')];

  const isAll = () => body.classList.contains('all');

  function go(i, opt = {}) {
    i = Math.max(0, Math.min(n - 1, i));
    const s = slides[i];
    if (isAll()) {
      s.scrollIntoView({ block: 'start' });
    } else if (i !== cur) {
      slides.forEach(x => x.classList.remove('on', 'back'));
      s.classList.add('on');
      if (cur > i) s.classList.add('back');
      s.scrollTop = 0;
      if (!opt.nofocus) s.focus({ preventScroll: true });
    }
    cur = i;
    bar.style.width = ((i + 1) / n * 100) + '%';
    where.innerHTML = `<b>${i + 1} / ${n}</b> · ${s.dataset.title || ''}`;
    prev.disabled = i === 0; next.disabled = i === n - 1;
    next.textContent = i === n - 1 ? '끝' : '다음 →';
    links.forEach((a, k) => k === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    document.title = (i ? s.dataset.title + ' · ' : '') + body.dataset.title;
    if (!opt.nohash && location.hash !== '#' + s.id) { try { history.replaceState(null, '', '#' + s.id); } catch (e) {} }
  }
  const step = d => { hideHint(); go(cur + d); };

  // 해시로 바로가기: 장의 id 또는 장 안의 요소 id
  const fromHash = () => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (!id) return 0;
    const el = document.getElementById(id);
    const s = el && el.closest('.slide');
    return s ? slides.indexOf(s) : 0;
  };
  addEventListener('hashchange', () => { const i = fromHash(); if (i !== cur || isAll()) go(i, { nohash: true }); });

  prev.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => step(+b.dataset.go)));

  // 키보드
  const typing = e => /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.target.isContentEditable;
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && panel.classList.contains('open')) return closeToc();
    if (typing(e) || e.altKey || e.ctrlKey || e.metaKey || isAll() || panel.classList.contains('open')) return;
    if (['ArrowRight', 'PageDown'].includes(e.key) || (e.key === ' ' && !e.shiftKey && atBottom())) { e.preventDefault(); step(1); }
    else if (['ArrowLeft', 'PageUp'].includes(e.key) || (e.key === ' ' && e.shiftKey && atTop())) { e.preventDefault(); step(-1); }
    else if (e.key === 'Home') { e.preventDefault(); go(0); }
    else if (e.key === 'End') { e.preventDefault(); go(n - 1); }
  });
  const atBottom = () => { const s = slides[cur]; return s.scrollTop + s.clientHeight >= s.scrollHeight - 4; };
  const atTop = () => slides[cur].scrollTop <= 4;

  // 스와이프: 가로로 충분히 움직였을 때만. 표·입력칸·차트 위에서 시작한 동작은 넘기지 않음
  let sx = 0, sy = 0, st = 0, ok = false;
  const stage = $('.stage');
  stage.addEventListener('touchstart', e => {
    const t = e.touches[0]; sx = t.clientX; sy = t.clientY; st = Date.now();
    ok = e.touches.length === 1 && !e.target.closest('.tw,input,.noswipe') && !isAll();
  }, { passive: true });
  stage.addEventListener('touchend', e => {
    if (!ok) return;
    const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.6 && Date.now() - st < 800) step(dx < 0 ? 1 : -1);
  }, { passive: true });

  // 목차 패널
  const tocBtn = $('#toc-btn');
  const openToc = () => { panel.classList.add('open'); tocBtn.setAttribute('aria-expanded', 'true'); (links[cur] || links[0]).focus(); };
  const closeToc = () => { panel.classList.remove('open'); tocBtn.setAttribute('aria-expanded', 'false'); tocBtn.focus(); };
  tocBtn.addEventListener('click', openToc);
  panel.querySelector('.dim').addEventListener('click', closeToc);
  panel.querySelector('.close').addEventListener('click', closeToc);
  links.forEach(a => a.addEventListener('click', e => { e.preventDefault(); panel.classList.remove('open'); tocBtn.setAttribute('aria-expanded', 'false'); go(+a.dataset.i); }));

  // 한 페이지로 보기
  const allBtn = $('#all-btn');
  const setAll = on => {
    body.classList.toggle('all', on);
    allBtn.textContent = on ? '장 넘겨 보기로 돌아가기' : '한 페이지로 이어서 보기';
    const i = cur < 0 ? 0 : cur; cur = -1;
    if (!on) slides.forEach(x => x.classList.remove('on', 'back'));
    go(i, { nofocus: true });
  };
  allBtn.addEventListener('click', () => { panel.classList.remove('open'); setAll(!isAll()); });
  // 한 페이지 보기에서 스크롤할 때 지금 보는 장을 진행률과 목차에 표시
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(x => {
      if (!x.isIntersecting || !isAll()) return;
      const i = slides.indexOf(x.target);
      if (i === cur) return;
      cur = i; bar.style.width = ((i + 1) / n * 100) + '%';
      links.forEach((a, k) => k === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    }), { rootMargin: '-45% 0px -50% 0px' });
    slides.forEach(s => io.observe(s));
  }

  // 이 장 링크 공유
  const toast = $('.toast');
  const say = m => { toast.textContent = m; toast.classList.add('on'); setTimeout(() => toast.classList.remove('on'), 1800); };
  $('#share').addEventListener('click', async () => {
    const url = location.href.split('#')[0] + '#' + slides[cur].id;
    const title = slides[cur].dataset.title + ' · ' + body.dataset.title;
    if (navigator.share) { try { await navigator.share({ title, url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(url); say('이 장의 주소를 복사했어요'); } catch (e) { say('복사하지 못했어요. 주소창의 주소를 쓰세요'); }
  });

  // 처음 한 번 넘기는 방법 안내
  let hintTimer;
  const hideHint = () => { if (hint) hint.style.display = 'none'; clearTimeout(hintTimer); };
  if (hint) hintTimer = setTimeout(hideHint, 6000);

  const q = new URLSearchParams(location.search);
  if (q.get('view') === 'all') setAll(true); else go(fromHash(), { nofocus: true, nohash: !location.hash });
})();
