/* Báo cáo PTKT — đọc dữ liệu từ vnstock-analyzer (GitHub Pages) và hiển thị */
(function () {
  const root = document.querySelector("[data-ptkt]");
  if (!root) return;
  const LIVE = root.dataset.live;
  const SNAP = "/ptkt-data.json";
  const $ = s => root.querySelector(s);
  const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const nf = (x, d = 2) => Number(x).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
  const sign = x => (x > 0 ? "+" : "") + nf(x);
  const LABEL = { BULLISH: "TÍCH CỰC", BEARISH: "TIÊU CỰC", NEUTRAL: "TRUNG LẬP" };
  const ST = s => /bull|tích cực|tăng|cơ hội/i.test(s) ? "up" : /bear|tiêu cực|giảm|quá mua/i.test(s) ? "down" : "flat";

  // Làm sạch markdown: bỏ emoji, bỏ chú thích tự động lặp lại
  const clean = md => (md || "")
    .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}]/gu, "")
    .split("\n").filter(l => !/^\s*\*.*(Phân tích tự động|Nhận định sinh tự động|AI đang được bảo trì).*\*\s*$/.test(l)).join("\n")
    .replace(/\n-{3,}\s*$/g, "").replace(/[ \t]{2,}/g, " ")
    .split("\n").reduce((out, l) => {
      const kind = x => /^\s*\|/.test(x) ? "t" : /^\s*[-*] /.test(x) ? "l" : /^\s*$/.test(x) ? "b" : "p";
      const prev = out.length ? kind(out[out.length - 1]) : "b", k = kind(l);
      if (prev !== "b" && k !== "b" && prev !== k && !(prev === "l" && k === "p" && /^\s{2,}/.test(l))) out.push("");
      out.push(l); return out;
    }, []).join("\n").trim();
  const md = s => window.marked ? window.marked.parse(clean(s)).replace(/<table>/g, "<div class=\"tbl\"><table>").replace(/<\/table>/g, "</table></div>") : `<pre>${esc(clean(s))}</pre>`;

  function chart(v) {
    const h = (v.tas && v.tas.history) || [];
    if (!h.length) return "";
    const W = 900, H = 340, padL = 8, padR = 64, padT = 14, padB = 26;
    const levels = (v.sr_zones || []).map(z => z.level);
    let lo = Math.min(...h.map(c => c.low)), hi = Math.max(...h.map(c => c.high));
    const inRange = levels.filter(l => l > lo * 0.97 && l < hi * 1.03);
    lo = Math.min(lo, ...inRange); hi = Math.max(hi, ...inRange);
    const pad = (hi - lo) * 0.06; lo -= pad; hi += pad;
    const n = h.length, step = (W - padL - padR) / n, bw = Math.max(3, step * 0.62);
    const X = i => padL + step * (i + 0.5), Y = p => padT + (hi - p) / (hi - lo) * (H - padT - padB);
    let s = "";
    const near = p => levels.some(l => Math.abs(Y(l) - Y(p)) < 14);
    for (let k = 0; k <= 4; k++) { const p = lo + (hi - lo) * k / 4; if (near(p)) { s += `<line x1="${padL}" x2="${W - padR}" y1="${Y(p)}" y2="${Y(p)}" stroke="#efe3d6"/>`; continue; } s += `<line x1="${padL}" x2="${W - padR}" y1="${Y(p)}" y2="${Y(p)}" stroke="#efe3d6"/><text x="${W - padR + 6}" y="${Y(p) + 4}" font-size="11" fill="#9a8878">${nf(p, 0)}</text>`; }
    (v.sr_zones || []).filter(z => z.level > lo && z.level < hi).forEach(z => {
      const c = z.type === "support" ? "#2e8b57" : "#c0392b";
      s += `<line x1="${padL}" x2="${W - padR}" y1="${Y(z.level)}" y2="${Y(z.level)}" stroke="${c}" stroke-dasharray="5 4" stroke-width="${0.8 + z.strength * 0.4}" opacity=".75"/><text x="${W - padR + 6}" y="${Y(z.level) + 4}" font-size="11" font-weight="700" fill="${c}">${nf(z.level, 0)}</text>`;
    });
    h.forEach((c, i) => {
      const up = c.close >= c.open, col = up ? "#2e8b57" : "#c0392b";
      s += `<line x1="${X(i)}" x2="${X(i)}" y1="${Y(c.high)}" y2="${Y(c.low)}" stroke="${col}"/><rect x="${X(i) - bw / 2}" y="${Y(Math.max(c.open, c.close))}" width="${bw}" height="${Math.max(1, Math.abs(Y(c.open) - Y(c.close)))}" fill="${col}"/>`;
    });
    const line = (k, col) => `<polyline fill="none" stroke="${col}" stroke-width="1.8" points="${h.filter(c => c[k]).map((c, i) => `${X(h.indexOf(c))},${Y(c[k])}`).join(" ")}"/>`;
    s += line("ma20", "#B87333") + line("ma50", "#6B5A4D");
    [0, Math.floor(n / 3), Math.floor(2 * n / 3), n - 1].forEach(i => { const d = h[i].date.split("-"); s += `<text x="${X(i)}" y="${H - 6}" font-size="11" text-anchor="middle" fill="#9a8878">${d[2]}/${d[1]}</text>`; });
    return `<div class="ptkt-chart"><svg viewBox="0 0 ${W} ${H}" class="ptkt-svg" role="img" aria-label="Biểu đồ ${esc(v.symbol)} 50 phiên">${s}</svg></div>
    <div class="ptkt-legend"><span><i style="background:#B87333"></i>MA20</span><span><i style="background:#6B5A4D"></i>MA50</span><span><i class="dash" style="border-color:#2e8b57"></i>Hỗ trợ</span><span><i class="dash" style="border-color:#c0392b"></i>Kháng cự</span></div>`;
  }

  function gauge(t) {
    const sc = t.score, pct = (sc + 100) / 2, cls = ST(t.label);
    return `<div class="ptkt-gauge"><div class="bar"><span style="left:${pct}%"></span></div><div class="ends"><em>-100</em><em>0</em><em>+100</em></div></div>
      <div class="ptkt-score ${cls}">${sc > 0 ? "+" : ""}${sc}<small>/100 · ${LABEL[t.label] || esc(t.label)}</small></div>`;
  }

  function sigList(arr, cls) {
    if (!arr || !arr.length) return `<p class="muted">Không có mã nào trong phiên.</p>`;
    return `<div class="sig-grid">${arr.slice(0, 16).map(x => `<div class="sig ${cls}"><b>${esc(x.ticker)}</b><span>${nf(x.price)}</span><em>${sign(x.change_pc)}%</em><small>TSL ${nf(x.tsl)}</small></div>`).join("")}</div>${arr.length > 16 ? `<p class="muted" style="margin-top:8px">và ${arr.length - 16} mã khác trên công cụ.</p>` : ""}`;
  }

  const SECTIONS = [["general_markdown", "Tổng quan phiên"], ["scenario_markdown", "Kịch bản thị trường"], ["volume_markdown", "Dòng tiền"], ["trend_markdown", "Xu hướng & rủi ro"], ["smc", "Smart Money Concept"]];

  function render(data, which, source) {
    const v = data[which], g = data.__global__ || {};
    const sw = v.swing_signals || g.swing_signals || {};
    const t = v.tas || { score: 0, label: "NEUTRAL", indicators: [] };
    const up = v.change >= 0;
    const sup = (v.sr_zones || []).filter(z => z.type === "support"), res = (v.sr_zones || []).filter(z => z.type === "resistance");
    const zl = a => a.length ? a.map(z => `<span class="zone">${nf(z.level)}<small>${z.dist_pct > 0 ? "+" : ""}${nf(z.dist_pct)}%</small></span>`).join("") : `<span class="muted">Không có trong biên gần</span>`;
    const secs = SECTIONS.map(([k, name]) => { const txt = k === "smc" ? v.smc && v.smc.interpretation_markdown : v[k]; return txt ? [k, name, txt] : null; }).filter(Boolean);
    document.querySelector("[data-date]").textContent = `Dữ liệu phiên ${v.date.replace(/\s*\(ICT\)/, "").split(" ")[0].split("-").reverse().join("/")}${source === "snap" ? " (bản lưu)" : ""}`;
    $("[data-body]").innerHTML = `
      <div class="ptkt-top">
        <div class="ptkt-card"><span class="lbl">${esc(v.symbol)} đóng cửa</span><div class="big">${nf(v.close)}</div><div class="chg ${up ? "up" : "down"}">${sign(v.change)} điểm (${sign(v.change_pc)}%)</div><div class="muted small">KL: ${Number(v.volume).toLocaleString("en-US")} CP</div></div>
        <div class="ptkt-card"><span class="lbl">Điểm sức mạnh kỹ thuật (TAS)</span>${gauge(t)}</div>
        <div class="ptkt-card"><span class="lbl">Xu hướng ${sw.total || ""} mã theo dõi</span><div class="split"><div><b class="up">${sw.uptrend_count ?? "-"}</b><small>mã xu hướng tăng</small></div><div><b class="down">${sw.downtrend_count ?? "-"}</b><small>mã xu hướng giảm</small></div></div>${v.technical ? `<div class="muted small">ADX ${nf(v.technical.adx, 1)} · CMF ${nf(v.technical.cmf, 3)} · MA20 ${nf(v.technical.ma20)}</div>` : ""}</div>
      </div>
      <div class="ptkt-box"><h3>Biểu đồ 50 phiên gần nhất</h3>${chart(v)}
        <div class="zones"><div><h4>Vùng hỗ trợ</h4>${zl(sup)}</div><div><h4>Vùng kháng cự</h4>${zl(res)}</div></div></div>
      <nav class="ptkt-pills">${secs.map(([k, n]) => `<a href="#r-${k}">${n}</a>`).join("")}<a href="#r-tas">Bảng chỉ báo</a><a href="#r-sig">Tín hiệu mua/bán</a></nav>
      ${secs.map(([k, n, txt]) => `<article class="ptkt-box prose" id="r-${k}"><h2>${n}</h2>${md(txt)}</article>`).join("")}
      <article class="ptkt-box" id="r-tas"><h2>Bảng chỉ báo kỹ thuật</h2>
        <div class="tbl"><table><thead><tr><th>Nhóm</th><th>Chỉ báo</th><th>Trạng thái</th></tr></thead><tbody>${(t.indicators || []).map(i => `<tr><td>${esc(i.group)}</td><td>${esc(i.name)}</td><td><span class="tag ${ST(i.status)}">${esc(({ Bullish: "Tích cực", Bearish: "Tiêu cực", Neutral: "Trung tính", Oversold: "Quá bán", Overbought: "Quá mua" })[i.status] || i.status)}</span></td></tr>`).join("")}</tbody></table></div></article>
      <article class="ptkt-box" id="r-sig"><h2>Tín hiệu QW trong phiên</h2>
        <h4 class="sig-h up">Tín hiệu MUA (${(sw.buy_today || []).length} mã)</h4>${sigList(sw.buy_today, "up")}
        <h4 class="sig-h down">Tín hiệu BÁN (${(sw.sell_today || []).length} mã)</h4>${sigList(sw.sell_today, "down")}
        <p class="muted small" style="margin-top:12px">Giá tính theo nghìn đồng. TSL: mức dừng lỗ động (trailing stoploss).</p></article>`;
  }

  async function load() {
    try { const r = await fetch(`${LIVE}?v=${Date.now()}`, { cache: "no-store" }); if (!r.ok) throw 0; return [await r.json(), "live"]; }
    catch (e) { const r = await fetch(SNAP); return [await r.json(), "snap"]; }
  }

  let DATA, SRC, cur = (location.hash.match(/^#(VNINDEX|VN30|VN100)$/) || [])[1] || "VNINDEX";
  const tabs = root.querySelectorAll("[data-idx]");
  const select = k => { cur = k; tabs.forEach(b => b.classList.toggle("on", b.dataset.idx === k)); if (DATA) render(DATA, k, SRC); };
  tabs.forEach(b => b.addEventListener("click", () => { history.replaceState(null, "", "#" + b.dataset.idx); select(b.dataset.idx); }));
  select(cur);
  load().then(([d, s]) => { DATA = d; SRC = s; select(cur); })
    .catch(() => { $("[data-body]").innerHTML = `<p class="muted">Chưa tải được dữ liệu. Vui lòng thử lại sau hoặc mở công cụ PTKT.</p>`; });
})();
