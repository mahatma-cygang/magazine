// 매거진 공통 차트·출처 도우미. 페이지의 CSS 변수(--ink, --mute, --rule, --a1, --a2, --a3)를 씀
{
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nf = (v, d = 2) => (v > 0 ? '+' : '') + v.toFixed(d);

  // 출처 표시: [기관, 발표일, 확정여부, 링크]
  const cite = (id, short) => {
    const s = (window.MAG.SRC || {})[id];
    if (!s) return '';
    const cls = /^확정/.test(s[3]) ? 'ok' : 'pend';
    return `<span class="src"><span class="st ${cls}">${esc(s[3])}</span> ${esc(s[1])} · <a href="${esc(s[2])}" target="_blank" rel="noopener">${esc(short ? s[0].split('(')[0] : s[0])}</a></span>`;
  };

  // 꺾은선: series = [{name, v:[], color}]
  const line = (svg, labels, series, o = {}) => {
    const draw = () => {
      const W = Math.max(280, svg.clientWidth), H = o.h || 240, L = 44, R = o.r || 70, T = 16, B = 30;
      const all = series.flatMap(s => s.v).filter(x => x != null);
      let lo = Math.min(...all, o.zero ? 0 : Infinity), hi = Math.max(...all, o.zero ? 0 : -Infinity);
      const pad = (hi - lo) * 0.12 || 0.1; lo -= pad; hi += pad;
      const x = i => L + (W - L - R) * (labels.length === 1 ? 0.5 : i / (labels.length - 1));
      const y = v => T + (H - T - B) * (1 - (v - lo) / (hi - lo));
      const fmt = o.fmt || (v => v.toFixed(2));
      const ticks = 4, g = [];
      for (let k = 0; k <= ticks; k++) { const v = lo + (hi - lo) * k / ticks; g.push(`<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--rule)"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end" font-size="12" fill="var(--mute)">${fmt(v)}</text>`); }
      if (lo < 0 && hi > 0) g.push(`<line x1="${L}" x2="${W - R}" y1="${y(0)}" y2="${y(0)}" stroke="var(--ink)" stroke-width="1"/>`);
      labels.forEach((l, i) => g.push(`<text x="${x(i)}" y="${H - 8}" text-anchor="middle" font-size="12" fill="var(--mute)">${esc(l)}</text>`));
      const ends = [];
      series.forEach(s => {
        const segs = [[]];
        s.v.forEach((v, i) => v == null ? segs.push([]) : segs[segs.length - 1].push([x(i), y(v)]));
        const pts = segs.flat();
        segs.filter(q => q.length).forEach(q => g.push(`<polyline fill="none" stroke="${s.color}" stroke-width="${s.w || 2.5}" ${s.dash ? 'stroke-dasharray="5 4"' : ''} points="${q.map(p => p.join(',')).join(' ')}"/>`));
        pts.forEach(p => g.push(`<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="${s.color}"/>`));
        const lp = pts[pts.length - 1]; ends.push({ y: lp[1], x: lp[0], s, v: s.v.filter(z => z != null).pop() });
      });
      ends.sort((a, b) => a.y - b.y);
      for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 15) ends[i].y = ends[i - 1].y + 15;
      ends.forEach(e => g.push(`<text x="${e.x + 8}" y="${e.y + 4}" font-size="12" font-weight="600" fill="${e.s.color}">${esc(e.s.name)} ${fmt(e.v)}</text>`));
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
      return `<div class="bar"><span class="bl">${esc(r.label)}</span><span class="bt"><i style="left:${left}%;width:${w}%;background:${r.color || 'var(--a1)'}"></i>${neg ? '<b class="mid"></b>' : ''}</span><span class="bv">${fmt(r.v)}${r.note ? ` <small>${esc(r.note)}</small>` : ''}</span></div>`;
    }).join('');
  };

  // 서울 자치구 타일 개념도
  const tiles = (el, gu, pos) => {
    const col = v => v == null ? 'var(--rule)' : v <= -0.3 ? 'var(--neg3)' : v < -0.05 ? 'var(--neg2)' : v < 0 ? 'var(--neg1)' : v < 0.05 ? 'var(--pos1)' : 'var(--pos2)';
    el.innerHTML = Object.entries(pos).map(([n, [c, r]]) => {
      const v = gu[n];
      return `<div class="tile" style="grid-column:${c + 1};grid-row:${r + 1};background:${col(v)}"><b>${esc(n)}</b><span>${v == null ? '자료 없음' : nf(v)}</span></div>`;
    }).join('');
  };

  window.MAGC = { esc, nf, cite, line, bars, tiles };
}
