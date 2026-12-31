// 매거진 공통 차트·출처 도우미. 페이지의 CSS 변수(--ink, --mute, --rule, --a1, --a2, --a3)를 씀
{
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // 숫자와 단위·물결표가 줄 끝에서 갈라지지 않게 붙인다
  const wj = s => esc(s).replace(/([0-9가-힣])([~㎡])/g, '$1\u2060$2').replace(/([%)㎡~])(?=[0-9가-힣])/g, '$1\u2060');
  const nf = (v, d = 2) => (v > 0 ? '+' : '') + v.toFixed(d);

  // 출처 표시: [기관, 발표일, 확정여부, 링크]
  const cite = (id, short) => {
    const s = (window.MAG.SRC || {})[id];
    if (!s) return '';
    const cls = /^(확정|조사치)/.test(s[3]) ? 'ok' : 'pend', official = /bok\.or\.kr|fsc\.go\.kr|korea\.kr|kdi\.re\.kr|law\.go\.kr|nabo\.go\.kr/.test(s[2]), st = s[3] === '확정' && !official ? '확정·보도 인용' : s[3];
    return `<span class="src"><span class="st ${cls}">${esc(st)}</span> ${esc(s[1])} · <a href="${esc(s[2])}" target="_blank" rel="noopener">${esc(short ? s[0].split('(')[0] : s[0])}</a></span>`;
  };

  // 꺾은선: series = [{name, v:[], color}]
  const line = (svg, labels, series, o = {}) => {
    const draw = () => {
      const W = Math.max(280, svg.clientWidth), H = o.h || 240, L = 44, R = o.r || 92, T = 16, B = 30;
      const all = series.flatMap(s => s.v).filter(x => x != null);
      let lo = Math.min(...all, o.zero ? 0 : Infinity), hi = Math.max(...all, o.zero ? 0 : -Infinity);
      // 눈금은 1·2·2.5·5 단위의 떨어지는 수로 맞춘다
      const raw = (hi - lo || 0.4) / 4, p10 = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 2.5, 5, 10].map(k => k * p10).find(k => k >= raw * 0.999);
      lo = Math.floor(lo / step + 1e-9) * step; hi = Math.ceil(hi / step - 1e-9) * step; if (hi === lo) hi += step;
      const x = i => L + (W - L - R) * (labels.length === 1 ? 0.5 : i / (labels.length - 1));
      const y = v => T + (H - T - B) * (1 - (v - lo) / (hi - lo));
      const fmt = o.fmt || (v => v.toFixed(2));
      const ticks = Math.round((hi - lo) / step), g = [], tf = o.tick || fmt;
      for (let k = 0; k <= ticks; k++) { const v = lo + (hi - lo) * k / ticks; g.push(`<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--rule)"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end" font-size="12" fill="var(--mute)">${tf(Math.abs(v) < step / 1e6 ? 0 : v)}</text>`); }
      if (lo < 0 && hi > 0) g.push(`<line x1="${L}" x2="${W - R}" y1="${y(0)}" y2="${y(0)}" stroke="var(--ink)" stroke-width="1"/>`);
      const skip = (W - L - R) / Math.max(1, labels.length - 1) < 42 ? 2 : 1;
      labels.forEach((l, i) => (labels.length - 1 - i) % skip === 0 && g.push(`<text x="${x(i)}" y="${H - 8}" text-anchor="middle" font-size="12" fill="var(--mute)">${esc(l)}</text>`));
      const ends = [];
      series.forEach(s => {
        const segs = [[]];
        s.v.forEach((v, i) => v == null ? segs.push([]) : segs[segs.length - 1].push([x(i), y(v)]));
        const pts = segs.flat();
        segs.filter(q => q.length).forEach(q => g.push(`<polyline fill="none" stroke="${s.color}" stroke-width="${s.w || 2.5}" ${s.dash ? 'stroke-dasharray="5 4"' : ''} points="${q.map(p => p.join(',')).join(' ')}"/>`));
        s.v.forEach((v, i) => v != null && g.push(`<circle cx="${x(i)}" cy="${y(v)}" r="4" fill="${s.color}" stroke="var(--bg)" stroke-width="1.5"/><circle cx="${x(i)}" cy="${y(v)}" r="14" fill="transparent"><title>${esc(labels[i])} ${esc(s.name)} ${fmt(v)}</title></circle>`));
        if (o.vals) s.v.forEach((v, i) => v != null && i && i < s.v.length - 1 && g.push(`<text x="${x(i) + 8}" y="${y(v) + (o.vals === 1 ? -9 : o.vals)}" font-size="13" font-weight="700" fill="var(--ink)">${fmt(v)}</text>`));
        const lp = pts[pts.length - 1]; ends.push({ y: lp[1], x: lp[0], s, v: s.v.filter(z => z != null).pop() });
      });
      ends.sort((a, b) => a.y - b.y);
      for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 15) ends[i].y = ends[i - 1].y + 15;
      ends.forEach(e => g.push(`<circle cx="${e.x + 13}" cy="${e.y}" r="4" fill="${e.s.color}"/><text x="${e.x + 21}" y="${e.y + 4}" font-size="12" font-weight="700" fill="var(--ink)">${esc(e.s.name)} ${fmt(e.v)}</text>`));
      svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', series.map(s => `${s.name}: ` + labels.map((l, i) => s.v[i] == null ? '' : `${l} ${fmt(s.v[i])}`).filter(Boolean).join(', ')).join(' / '));
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('height', H);
      svg.innerHTML = g.join('');
    };
    if (svg._ro) svg._ro.disconnect();
    svg._ro = new ResizeObserver(draw); svg._ro.observe(svg);
  };

  // 막대(HTML): rows = [{label, v, color, note}], 음수 지원
  const bars = (el, rows, o = {}) => {
    const fmt = o.fmt || (v => v.toLocaleString('ko-KR'));
    const max = Math.max(...rows.map(r => Math.abs(r.v)));
    const neg = rows.some(r => r.v < 0);
    el.innerHTML = rows.map(r => {
      const w = (Math.abs(r.v) / max * (neg ? 50 : 100)).toFixed(1);
      const left = neg ? (r.v < 0 ? 50 - w : 50) : 0;
      return `<div class="bar" title="${esc(r.label)} ${fmt(r.v)}"><span class="bl">${esc(r.label)}</span><span class="bt"><i style="left:${left}%;width:${w}%;background:${r.color || 'var(--a1)'}"></i>${neg ? '<b class="mid"></b>' : ''}</span><span class="bv">${fmt(r.v)}${r.note ? ` <small>${esc(r.note)}</small>` : ''}</span></div>`;
    }).join('');
  };

  // 서울 자치구 타일 개념도
  const tiles = (el, gu, pos) => {
    const col = v => v == null ? 'var(--rule)' : v === '하락' ? 'var(--neg1)' : v === '상승' ? 'var(--pos1)' : v === 0 ? 'var(--soft)' : v <= -0.3 ? 'var(--neg3)' : v < -0.05 ? 'var(--neg2)' : v < 0 ? 'var(--neg1)' : v < 0.05 ? 'var(--pos1)' : 'var(--pos2)';
    el.innerHTML = Object.entries(pos).map(([n, [c, r]]) => {
      const v = gu[n];
      return `<div class="tile" style="grid-column:${c + 1};grid-row:${r + 1};background:${col(v)}${typeof v === 'number' && v <= -0.3 ? ';color:#fff;background:#a3221b' : ''}"><b>${esc(n)}</b><span>${v == null ? '자료 없음' : typeof v === 'string' ? v : v === 0 ? '보합' : nf(v)}</span></div>`;
    }).join('');
  };


  // 특별호: 두 해 비교 점 그래프. rows=[이름, 전, 후]
  const dumb = (el, rows, o = {}) => {
    const all = rows.flatMap(r => [r[1], r[2]]), lo = Math.min(0, ...all) - 1.5, hi = Math.max(...all) + 1.5, x = v => ((v - lo) / (hi - lo) * 100).toFixed(2);
    el.innerHTML = `<div class="key"><span><i class="k1"></i>${o.a}</span><span><i class="k2"></i>${o.b}</span></div>` + rows.map(([n, a, b]) => `<div class="dumb" title="${esc(n)} ${o.a} ${nf(a)}%, ${o.b} ${nf(b)}%"><span class="bl">${esc(n)}</span><span class="dt"><b class="z" style="left:${x(0)}%"></b><u style="left:${x(Math.min(a, b))}%;width:${x(Math.max(a, b)) - x(Math.min(a, b))}%"></u><i class="k1" style="left:${x(a)}%"></i><i class="k2" style="left:${x(b)}%"></i></span><span class="bv">${nf(a, 1)} → <b>${nf(b, 1)}</b></span></div>`).join('');
  };
  // 두 값 묶음 막대. rows=[이름, 전, 후]
  const pair = (el, rows, o = {}) => {
    const max = Math.max(...rows.flatMap(r => [r[1], r[2]])), f = o.fmt || (v => v.toLocaleString('ko-KR'));
    el.innerHTML = `<div class="key"><span><i class="k1"></i>${o.a}</span><span><i class="k2"></i>${o.b}</span></div>` + rows.map(([n, a, b]) => `<div class="pair"><span class="bl">${esc(n)}</span><div>${[[a, 'k1', o.a], [b, 'k2', o.b]].map(([v, c, t]) => `<div class="pb" title="${esc(n)} ${t} ${f(v)}"><span class="pt"><i class="${c}" style="width:${(v / max * 100).toFixed(1)}%"></i></span><span class="bv">${f(v)}</span></div>`).join('')}</div></div>`).join('');
  };
  // 전체 가운데 몫. parts=[[이름, 값, 클래스]]
  const seg = (el, parts, unit) => {
    const sum = parts.reduce((a, p) => a + p[1], 0);
    el.innerHTML = `<div class="seg" role="img" aria-label="${parts.map(p => `${p[0]} ${p[1].toLocaleString()}${unit}`).join(', ')}">${parts.map(p => `<i class="${p[2]}" style="flex:${p[1]}" title="${esc(p[0])} ${p[1].toLocaleString()}${unit}"></i>`).join('')}</div><div class="segl">${parts.map(p => `<span><i class="${p[2]}"></i>${esc(p[0])} <b>${p[1].toLocaleString()}${unit}</b> ${(p[1] / sum * 100).toFixed(1)}%</span>`).join('')}</div>`;
  };
  // 표 본문: 첫 칸은 굵게
  const rows = (el, data, bold = true) => {
    el.innerHTML = data.map(r => '<tr>' + r.map((c, i) => `<td>${bold && !i ? '<b>' + wj(c) + '</b>' : wj(c)}</td>`).join('') + '</tr>').join('');
  };
  // 일정 달력
  const calendar = el => {
    const tc = ['', '', 't2', 't3'], tn = ['', '확정', '예정', '발표 예정'];
    el.innerHTML = MAG.cal.map(([d, t, k, x]) => `<div${k === '금리' ? ' class="hl"' : ''}><span class="d">${esc(d)}</span><span class="tag ${tc[t]}">${esc(k)} · ${tn[t]}</span><span>${wj(x)}</span></div>`).join('');
  };
  const cites = () => document.querySelectorAll('[data-s]').forEach(e => { e.innerHTML = e.dataset.s.split(' ').map(id => cite(id, true)).join(''); });
  const srcList = el => { const used = new Set([...document.querySelectorAll('[data-s]')].flatMap(e => e.dataset.s.split(' ')).concat(MAG.macro.map(m => m.s))); el.innerHTML = Object.entries(MAG.SRC).filter(([k]) => used.has(k)).map(([, s]) => s).map(s => `<li>${esc(s[0])} · ${esc(s[1])} · ${esc(s[3])} · <a href="${esc(s[2])}" target="_blank" rel="noopener">링크</a></li>`).join(''); };
  const won = v => { v = Math.round(v); const a = Math.floor(v / 10000), b = v % 10000; return (a ? a + '억' + (b ? ' ' : '') : '') + (b || !a ? b.toLocaleString('ko-KR') + '만' : '') + '원'; };
  // 원리금균등 역산: 만원 단위
  const loan = (inc, dsr, rate, yr, other) => { const i = rate / 1200, k = yr * 12, m = Math.max(0, inc * dsr / 100 - other) / 12; return i ? m * (1 - (1 + i) ** -k) / i : m * k; };
  const STRESS = { 1: [['스트레스 전', 0], ['고정형', 0], ['5년 주기형', 1.2], ['5년 혼합형', 2.4], ['변동형', 3.0]], 2: [['스트레스 전', 0], ['고정형', 0], ['5년 주기형', 0.225], ['변동형', 0.75]] };
  // 계산기 두 개. HTML은 페이지에 있고 여기서 동작만 붙인다
  const calcs = () => {
    const $ = id => document.getElementById(id), n = id => parseFloat($(id).value) || 0;
    const promo = () => {
      const price = n('p-price'), later = $('p-type').value === '2';
      const intr = price * n('p-mid') / 100 * n('p-rate') / 100 * n('p-mon') / 12 * 0.5;
      const save = (later ? 0 : intr) + n('p-cut') + n('p-opt');
      $('p-out').innerHTML = `분양가 대비 실질 할인율 약 <b>${(price ? save / price * 100 : 0).toFixed(1)}%</b><br>금액으로 ${won(save)}입니다.${later ? ` 이자후불제라 입주 때 내야 할 이자가 약 ${won(intr)} 남습니다.` : ''}`;
    };
    const dsr = () => {
      const reg = $('d-reg').value, L = r => loan(n('d-inc'), n('d-dsr'), r, n('d-yr'), n('d-other')), base = n('d-rate');
      const list = STRESS[reg].map(([k, s]) => ({ label: s ? `${k} +${s}%p` : k, v: Math.round(L(base + s)) }));
      const v0 = list[0].v, v1 = list[list.length - 1].v, cap = { 1: { 1: 60000, 2: 40000, 3: 20000 }, 2: {} }[reg][$('d-price').value];
      const fin = cap ? Math.min(v1, cap) : v1;
      $('d-out').innerHTML = `변동형, 스트레스 DSR 기준 추정 한도 약 <b>${won(fin)}</b><br>스트레스 금리를 빼고 계산하면 ${won(v0)}이라 ${won(v0 - v1)} 차이가 납니다.${cap && v1 > cap ? ` 주택가격별 상한 ${won(cap)}이 먼저 걸립니다.` : ''}`;
      bars($('b-dsr'), list.map((r, i) => ({ ...r, color: i ? 'var(--a1)' : 'var(--a3)' })), { fmt: v => (v / 10000).toFixed(2) + '억' });
    };
    ['p-price', 'p-mid', 'p-rate', 'p-mon', 'p-cut', 'p-opt', 'p-type'].forEach(id => $(id).addEventListener('input', promo));
    ['d-inc', 'd-dsr', 'd-rate', 'd-yr', 'd-other', 'd-reg', 'd-price'].forEach(id => $(id).addEventListener('input', dsr));
    promo(); dsr();
  };
  window.MAGC = { dumb, pair, seg, esc, wj, nf, cite, line, bars, tiles, rows, calendar, cites, srcList, won, loan, calcs };
}
