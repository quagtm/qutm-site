// Thẻ phân tích kỹ thuật một cổ phiếu cho Bản tin PTKT.
// Dữ liệu đầu vào: data/ban-tin/<file>.json (xem README, mục "Bản tin PTKT").
// Tự tính MA20, MA50, đường QW (Accurate Swing Trading, chu kỳ 5), RSI14, KL TB20.

const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const vn = (x, d = 0) => Number(x).toLocaleString("vi-VN", { minimumFractionDigits: d, maximumFractionDigits: d });
const LIMIT = { HOSE: 7, HNX: 10, UPCOM: 15 };

export function indicators(rows) {
  const O = rows.map(r => r[1]), H = rows.map(r => r[2]), L = rows.map(r => r[3]), C = rows.map(r => r[4]), V = rows.map(r => r[5]);
  const sma = (a, n) => a.map((_, i) => i + 1 < n ? null : a.slice(i + 1 - n, i + 1).reduce((s, x) => s + x, 0) / n);
  // Đường QW: res = cao nhất 5 phiên, sup = thấp nhất 5 phiên; vượt res[1] -> trạng thái MUA, thủng sup[1] -> BÁN
  const qw = [], state = [], sigs = [];
  let avn = 0;
  for (let i = 0; i < C.length; i++) {
    if (i < 5) { qw.push(null); state.push(0); continue; }
    const res1 = Math.max(...H.slice(i - 5, i)), sup1 = Math.min(...L.slice(i - 5, i));
    const prev = avn;
    if (C[i] > res1) avn = 1; else if (C[i] < sup1) avn = -1;
    qw.push(avn === 1 ? Math.min(...L.slice(i - 4, i + 1)) : Math.max(...H.slice(i - 4, i + 1)));
    state.push(avn);
    if (prev !== 0 && prev !== avn) sigs.push({ i, type: avn === 1 ? "buy" : "sell" });
  }
  let g = 0, l = 0; const rsi = Array(C.length).fill(null);
  for (let i = 1; i < C.length; i++) {
    const ch = C[i] - C[i - 1];
    if (i <= 14) { g += Math.max(ch, 0) / 14; l += Math.max(-ch, 0) / 14; if (i === 14) rsi[i] = 100 - 100 / (1 + g / (l || 1e-9)); continue; }
    g = (g * 13 + Math.max(ch, 0)) / 14; l = (l * 13 + Math.max(-ch, 0)) / 14; rsi[i] = 100 - 100 / (1 + g / (l || 1e-9));
  }
  return { O, H, L, C, V, ma20: sma(C, 20), ma50: sma(C, 50), vma20: sma(V, 20), qw, state, sigs, rsi };
}

function chart(spec, ind, n) {
  const rows = spec.ohlcv, N = rows.length, s0 = N - n;
  const W = 900, padL = 10, padR = 92, top = 46, pH = 380, vTop = top + pH + 46, vH = 100, H = vTop + vH + 28;
  const vis = a => a.slice(s0);
  const zones = spec.zones || [];
  let lo = Math.min(...vis(ind.L), ...zones.map(z => z.lo)), hi = Math.max(...vis(ind.H), ...zones.map(z => z.hi));
  zones.length && (lo = Math.max(lo, Math.min(...vis(ind.L)) * 0.9), hi = Math.min(hi, Math.max(...vis(ind.H)) * 1.1));
  const pad = (hi - lo) * 0.07; lo -= pad; hi += pad * 1.6;
  const lane = 190, step = (W - padL - padR - lane) / n, bw = Math.max(3, step * 0.6);
  const X = i => padL + step * (i - s0 + 0.5), Y = p => top + (hi - p) / (hi - lo) * pH;
  const UP = "#22c58b", DN = "#ef4766";
  let s = "";
  // lưới giá
  const tick = (() => { const r = (hi - lo) / 5, m = 10 ** Math.floor(Math.log10(r)); return [1, 2, 2.5, 5, 10].map(k => k * m).find(k => k >= r); })();
  for (let p = Math.ceil(lo / tick) * tick; p < hi; p += tick) s += `<line x1="${padL}" x2="${W - padR}" y1="${Y(p)}" y2="${Y(p)}" stroke="#22314d"/><text x="${W - padR + 10}" y="${Y(p) + 5}" class="ax">${vn(p)}</text>`;
  // vùng cung cầu
  for (const z of zones) {
    const sup = z.type === "supply", y1 = Y(Math.min(z.hi, hi)), y2 = Y(Math.max(z.lo, lo));
    const x1 = z.from ? Math.max(padL, X(rows.findIndex(r => r[0] === z.from))) : padL;
    s += `<rect x="${x1}" y="${y1}" width="${W - padR - x1}" height="${Math.max(4, y2 - y1)}" fill="${sup ? "#e0466a" : "#1fbf8a"}" opacity="${sup ? 0.16 : 0.18}"/>`;
    s += `<text x="${W - padR - 8}" y="${y1 + 18}" text-anchor="end" class="zl" fill="${sup ? "#ff8aa3" : "#5fe3b3"}">${esc(z.label || (sup ? "Vùng cung" : "Khối cầu"))}</text><text x="${W - padR - 8}" y="${y1 + 37}" text-anchor="end" class="zl" fill="${sup ? "#ff8aa3" : "#5fe3b3"}">${vn(z.lo)} - ${vn(z.hi)}</text>`;
  }
  // MA20
  const path = a => a.map((v, i) => i >= s0 && v != null ? `${X(i)},${Y(v)}` : null).filter(Boolean).join(" ");
  s += `<polyline points="${path(ind.ma20)}" fill="none" stroke="#f2c14e" stroke-width="2" stroke-dasharray="6 5"/>`;
  // đường QW dạng bậc thang, đổi màu theo trạng thái
  for (let i = Math.max(s0, 6); i < N; i++) {
    if (ind.qw[i] == null || ind.qw[i - 1] == null) continue;
    const col = ind.state[i] === 1 ? UP : DN, xa = X(i - 1), xb = X(i);
    s += `<path d="M${xa},${Y(ind.qw[i - 1])} H${(xa + xb) / 2} V${Y(ind.qw[i])} H${xb}" fill="none" stroke="${col}" stroke-width="2.6"/>`;
  }
  // nến
  for (let i = s0; i < N; i++) {
    const up = ind.C[i] >= ind.O[i], col = up ? UP : DN;
    s += `<line x1="${X(i)}" x2="${X(i)}" y1="${Y(ind.H[i])}" y2="${Y(ind.L[i])}" stroke="${col}" stroke-width="1.4"/><rect x="${X(i) - bw / 2}" y="${Y(Math.max(ind.O[i], ind.C[i]))}" width="${bw}" height="${Math.max(1.5, Math.abs(Y(ind.O[i]) - Y(ind.C[i])))}" fill="${col}" rx="1"/>`;
  }
  // tín hiệu QW
  for (const g of ind.sigs.filter(g => g.i >= s0)) {
    const buy = g.type === "buy", x = X(g.i), y = buy ? Y(ind.L[g.i]) + 16 : Y(ind.H[g.i]) - 16;
    s += `<path d="${buy ? `M${x},${y - 6} l7,12 h-14z` : `M${x},${y + 6} l7,-12 h-14z`}" fill="${buy ? UP : DN}"/><text x="${x}" y="${buy ? y + 26 : y - 12}" text-anchor="middle" class="mk" fill="${buy ? "#5fe3b3" : "#ff8aa3"}">QW ${buy ? "MUA" : "BÁN"}</text>`;
  }
  // nhãn tự đặt (LH, HL, CHoCH, Đáy...)
  for (const m of spec.marks || []) {
    const i = rows.findIndex(r => r[0] === m.date); if (i < s0) continue;
    const low = m.at === "low", y = low ? Y(ind.L[i]) + 24 : Y(ind.H[i]) - 10;
    s += `<text x="${X(i)}" y="${y}" text-anchor="middle" class="mk" fill="${m.color || (low ? "#e6ecf7" : "#ff8aa3")}">${esc(m.text)}</text>`;
  }
  if (spec.choch) {
    const i = rows.findIndex(r => r[0] === spec.choch.date), j = spec.choch.to ? rows.findIndex(r => r[0] === spec.choch.to) : N - 1;
    if (i >= s0) s += `<line x1="${X(i)}" x2="${X(j)}" y1="${Y(spec.choch.level)}" y2="${Y(spec.choch.level)}" stroke="#5fe3b3" stroke-dasharray="4 4" stroke-width="1.6"/><text x="${X(i)}" y="${Y(spec.choch.level) - 8}" class="mk" fill="#5fe3b3">CHoCH</text>`;
  }
  // giá hiện tại và đường QW
  const last = ind.C[N - 1], q = ind.qw[N - 1];
  s += `<line x1="${padL}" x2="${W - padR}" y1="${Y(last)}" y2="${Y(last)}" stroke="${last > ind.C[N - 2] ? "#5fe3b3" : last < ind.C[N - 2] ? "#ff8aa3" : "#f5c15a"}" stroke-dasharray="2 4"/>`;
  const tag = (v, bg, fg) => `<rect x="${W - padR + 4}" y="${Y(v) - 13}" width="${padR - 6}" height="26" rx="5" fill="${bg}"/><text x="${W - 6 - (padR - 6) / 2 + 2}" y="${Y(v) + 6}" text-anchor="middle" class="tg" fill="${fg}">${vn(v)}</text>`;
  if (q != null && Math.abs(Y(q) - Y(last)) > 28) s += tag(q, ind.state[N - 1] === 1 ? "#16a874" : "#d43d5d", "#fff");
  const pc = last > ind.C[N - 2] ? "#16a874" : last < ind.C[N - 2] ? "#d43d5d" : "#d99a1e"; s += tag(last, pc, "#fff");
  // khối lượng
  const vis20 = vis(ind.V), vmax = Math.max(...vis20);
  const VY = v => vTop + vH - v / vmax * vH;
  s += `<text x="${padL}" y="${vTop - 14}" class="ax">Khối lượng</text>`;
  for (let i = s0; i < N; i++) s += `<rect x="${X(i) - bw / 2}" y="${VY(ind.V[i])}" width="${bw}" height="${vTop + vH - VY(ind.V[i])}" fill="${ind.C[i] >= ind.O[i] ? "#1c8f68" : "#a33a55"}" opacity=".9"/>`;
  s += `<polyline points="${ind.vma20.map((v, i) => i >= s0 && v != null ? `${X(i)},${VY(v)}` : null).filter(Boolean).join(" ")}" fill="none" stroke="#f2c14e" stroke-width="1.5"/>`;
  // trục thời gian theo tháng
  let pm = "";
  for (let i = s0; i < N; i++) { const m = rows[i][0].slice(3, 5); if (m !== pm) { s += `<text x="${X(i)}" y="${H - 6}" class="ax">T${+m}</text>`; pm = m; } }
  const legend = `<g transform="translate(${padL + 4},18)"><rect width="22" height="4" y="-4" fill="${UP}"/><text x="30" y="1" class="lg">Đường QW</text><rect x="130" width="22" height="4" y="-4" fill="#f2c14e"/><text x="160" y="1" class="lg">MA20</text>${zones.some(z => z.type !== "supply") ? `<rect x="230" y="-8" width="24" height="12" fill="#1fbf8a" opacity=".5"/><text x="262" y="1" class="lg">Khối cầu</text>` : ""}${zones.some(z => z.type === "supply") ? `<rect x="350" y="-8" width="24" height="12" fill="#e0466a" opacity=".5"/><text x="382" y="1" class="lg">Vùng cung</text>` : ""}</g>`;
  return `<svg viewBox="0 0 ${W} ${H}" class="bt-svg" role="img" aria-label="Biểu đồ kỹ thuật ${esc(spec.ticker)}">${legend}${s}</svg>`;
}

export function renderCard(spec) {
  const rows = spec.ohlcv, N = rows.length, ind = indicators(rows);
  // Từ 28/12/2026 cổ phiếu niêm yết HNX chuyển sang HOSE (biên độ ±7%)
  const ymd = d => d.split("/").reverse().join("");
  if (spec.exchange === "HNX" && ymd(rows[N - 1][0]) >= "20261228") spec = { ...spec, exchange: "HOSE" };
  const last = ind.C[N - 1], ref = ind.C[N - 2], chg = last - ref, pct = chg / ref * 100;
  const lim = LIMIT[spec.exchange] || 7;
  const ceil = spec.ceiling ?? pct >= lim - 0.35, floor = spec.floor ?? pct <= -(lim - 0.35);
  const volRatio = ind.V[N - 1] / ind.vma20[N - 1];
  const signal = spec.signal || (ind.state[N - 1] === 1 ? "MUA" : "BÁN");
  const sigCls = /MUA/.test(signal) ? "buy" : /BÁN/.test(signal) ? "sell" : "watch";
  const dmy = spec.date || rows[N - 1][0];
  const box = b => `<div class="bt-box"><h4>${esc(b.title)}</h4><ul>${b.items.map(x => `<li>${x}</li>`).join("")}</ul></div>`;
  const p = spec.plan || {};
  const auto = {
    qw: ind.qw[N - 1], rsi: ind.rsi[N - 1], ma20: ind.ma20[N - 1], ma50: ind.ma50[N - 1], volRatio
  };
  return `<figure class="bt-card" id="the-${esc(spec.ticker.toLowerCase())}">
  <div class="bt-head">
    <div><span class="bt-eyebrow">Phân tích kỹ thuật · ${esc(dmy)}</span><div class="bt-tk">${esc(spec.ticker)}</div><div class="bt-co">${esc(spec.name)} · ${esc(spec.exchange)}${spec.sector ? " · " + esc(spec.sector) : ""}</div></div>
    <div class="bt-px ${chg > 0 ? "up" : chg < 0 ? "dn" : "ref"}"><div class="bt-price">${vn(last)}</div><div class="bt-chg">${chg >= 0 ? "+" : ""}${vn(chg)} (${chg >= 0 ? "+" : ""}${vn(pct, 2)}%)${ceil ? " · Trần" : floor ? " · Sàn" : ""}</div><span class="bt-sig ${sigCls}">Tín hiệu QW: ${esc(signal)}</span><div class="bt-vol">KL ${vn(ind.V[N - 1] / 1e6, 2)} triệu cp, ${volRatio >= 1 ? `gấp ${vn(volRatio, 1)} lần` : `bằng ${vn(volRatio * 100)}%`} TB 20 phiên</div></div>
  </div>
  <div class="bt-chart">${chart(spec, ind, Math.min(spec.sessions || 60, N - 1))}</div>
  <div class="bt-grid">${(spec.sections || []).map(box).join("")}
    <div class="bt-box bt-plan"><h4>Kế hoạch tham khảo</h4><dl>
      ${p.buy ? `<dt>Vùng mua</dt><dd class="g">${esc(p.buy)}</dd>` : ""}${p.t1 ? `<dt>Mục tiêu 1</dt><dd>${esc(p.t1)}</dd>` : ""}${p.t2 ? `<dt>Mục tiêu 2</dt><dd>${esc(p.t2)}</dd>` : ""}${p.stop ? `<dt>Cắt lỗ</dt><dd class="r">${esc(p.stop)}</dd>` : ""}</dl>
      ${p.note ? `<p>${p.note}</p>` : ""}</div>
  </div>
  <figcaption><span>${esc(spec.source || `Dữ liệu đóng cửa ngày ${dmy}. Nguồn: SSI, vnstock-analyzer.`)} QW ${vn(auto.qw)} · RSI14 ${vn(auto.rsi, 0)} · MA20 ${vn(auto.ma20)} · MA50 ${vn(auto.ma50)}</span><span>Chỉ mang tính tham khảo, không phải khuyến nghị đầu tư.</span></figcaption>
</figure>`;
}
