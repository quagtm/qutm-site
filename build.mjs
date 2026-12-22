// Build tĩnh: content/*.md -> public/
// Chạy: node build.mjs
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";

import { renderCard } from "./card.mjs";
// Tô màu mã cổ phiếu trong bản tin: tăng xanh, giảm đỏ, tham chiếu vàng cam.
// Nhận dạng "MÃ (+1,2%)", "MÃ (-3,4%)", "MÃ (0%)", "MÃ tăng trần", "MÃ giảm sàn", "MÃ đứng giá".
function tkColor(html) {
  const cls = v => { const x = parseFloat(v.replace("−", "-").replace(",", ".")); return x > 0 ? "up" : x < 0 ? "dn" : "ref"; };
  const known = {};
  const out = html.split(/(<[^>]+>)/).map(t => t.startsWith("<") ? t : t
    .replace(/\b([A-Z][A-Z0-9]{2})\s*\(([+\-−]?\d+(?:[.,]\d+)?)\s*%\)/g, (m, tk, v) => `<span class="tk ${known[tk] = cls(v)}">${tk} (${v}%)</span>`)
    .replace(/\b([A-Z][A-Z0-9]{2})(\s+)(tăng trần|giảm sàn|đứng giá|đi ngang ở tham chiếu)/g, (m, tk, sp, w) => `<span class="tk ${known[tk] = /trần/.test(w) ? "up" : /sàn/.test(w) ? "dn" : "ref"}">${tk}</span>${sp}${w}`)
  );
  // Các lần nhắc lại cùng mã (không kèm %) dùng chung màu của mã đó
  let inTk = false;
  return out.map(t => {
    if (t.startsWith("<")) { if (/^<span class="tk /.test(t)) inTk = true; else if (t === "</span>" && inTk) inTk = false; return t; }
    return inTk ? t : t.replace(/\b([A-Z][A-Z0-9]{2})\b/g, (m, tk) => known[tk] ? `<span class="tk ${known[tk]}">${tk}</span>` : m);
  }).join("").replace(/<(span class="tk [a-z]+")>([^<]*)<span class="tk [a-z]+">([^<]*)<\/span>([^<]*)<\/span>/g, "<$1>$2$3$4</span>");
}
const ROOT = path.dirname(new URL(import.meta.url).pathname);
const OUT = path.join(ROOT, "public");
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, "site.config.json"), "utf8"));
const CATS = Object.fromEntries(cfg.categories.map(c => [c.id, c]));

/* ---------- helpers ---------- */
const slugify = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
  .replace(/đ/g, "d").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const fmtDate = d => { const x = new Date(d); return `${String(x.getDate()).padStart(2, "0")}/${String(x.getMonth() + 1).padStart(2, "0")}/${x.getFullYear()}`; };
const write = (rel, html) => { const f = path.join(OUT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html); };
const contactUrl = cfg.zalo || "#lien-he";
const openAcc = cfg.openAccountUrl || contactUrl;
const ext = u => /^https?:/.test(u) ? ` target="_blank" rel="noopener"` : "";

function rng(seed) { let h = 2166136261; for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296; }

/* ---------- cover art (SVG sinh tự động theo chuyên mục) ---------- */
function cover(cat, seed, label = true, date = null, opt = {}) {
  const c = CATS[cat]; const r = rng(seed); const W = 640, H = 340; let g = "";
  const id = "g" + slugify(seed).slice(0, 20);
  const L = (pts, w = 5) => `<polyline points="${pts}" fill="none" stroke="#fff" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const D = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#fff" stroke-opacity=".75" stroke-width="2.5" stroke-dasharray="9 7"/>`;
  const T = (x, y, s) => `<text x="${x}" y="${y}" fill="#fff" fill-opacity=".9" font-family="Arial" font-weight="700" font-size="17" text-anchor="middle">${s}</text>`;
  const PT = {
    overview: L("40,250 100,180 130,205 190,120 225,150") + L("270,110 320,200 360,140 400,200 450,110") + `<path d="M480,120 C500,230 590,230 610,120" fill="none" stroke="#fff" stroke-width="5"/>`,
    table: Array.from({ length: 4 }, (_, i) => `<rect x="90" y="${70 + i * 55}" width="460" height="40" rx="6" fill="#fff" fill-opacity="${0.12 + (i % 2) * 0.1}"/>`).join("") + [0, 1, 2, 3].map(i => `<rect x="${380}" y="${80 + i * 55}" width="${60 + i * 40}" height="20" rx="4" fill="#fff" fill-opacity=".85"/>`).join(""),
    hns: L("40,270 120,150 170,200 260,70 350,200 410,155 480,280 560,300") + D(140, 200, 450, 200) + T(120, 135, "VAI") + T(260, 55, "ĐẦU") + T(410, 140, "VAI"),
    dbl: L("60,60 170,250 260,140 360,250 470,90 560,40") + D(200, 140, 520, 140) + T(170, 285, "ĐÁY 1") + T(360, 285, "ĐÁY 2"),
    cup: L("40,260 110,150 140,90") + `<path d="M140,90 C200,90 220,250 320,250 C420,250 440,95 480,95" fill="none" stroke="#fff" stroke-width="5"/>` + L("480,95 505,130 530,118 560,70 600,40") + D(130, 92, 610, 92),
    tri: `<line x1="80" y1="90" x2="500" y2="90" stroke="#fff" stroke-opacity=".7" stroke-width="3"/><line x1="80" y1="270" x2="500" y2="105" stroke="#fff" stroke-opacity=".7" stroke-width="3"/>` + L("80,270 150,90 200,215 270,90 320,170 380,90 420,135 470,92 540,40 590,25"),
    flag: L("60,290 100,270 150,90") + `<line x1="150" y1="90" x2="420" y2="160" stroke="#fff" stroke-opacity=".7" stroke-width="3"/><line x1="160" y1="160" x2="420" y2="225" stroke="#fff" stroke-opacity=".7" stroke-width="3"/>` + L("150,90 200,160 250,115 300,185 350,140 400,205 460,110 560,40"),
    rect: `<rect x="110" y="100" width="380" height="140" fill="#fff" fill-opacity=".12" stroke="#fff" stroke-opacity=".6" stroke-width="2" stroke-dasharray="9 7"/>` + L("40,40 110,240 170,100 240,240 300,100 370,240 430,100 490,240 560,60 600,30"),
    wedge: `<line x1="70" y1="60" x2="520" y2="210" stroke="#fff" stroke-opacity=".7" stroke-width="3"/><line x1="70" y1="180" x2="520" y2="245" stroke="#fff" stroke-opacity=".7" stroke-width="3"/>` + L("70,60 140,190 200,100 280,210 340,150 410,225 460,190 520,230 580,80"),
    round: `<path d="M60,70 C130,300 470,300 540,90" fill="none" stroke="#fff" stroke-width="5"/>` + L("540,90 570,60 600,40") + D(50, 70, 610, 70),
    gap: [[90, 230, 260], [150, 200, 245], [210, 180, 225]].map(([x, t, b]) => `<rect x="${x - 14}" y="${t}" width="28" height="${b - t}" rx="3" fill="#fff" fill-opacity=".8"/><line x1="${x}" y1="${t - 18}" x2="${x}" y2="${b + 18}" stroke="#fff"/>`).join("") + `<rect x="250" y="120" width="340" height="55" fill="#fff" fill-opacity=".14"/>` + [[340, 60, 115], [400, 40, 100], [460, 30, 85]].map(([x, t, b]) => `<rect x="${x - 14}" y="${t}" width="28" height="${b - t}" rx="3" fill="#fff" fill-opacity=".8"/><line x1="${x}" y1="${t - 15}" x2="${x}" y2="${b + 15}" stroke="#fff"/>`).join("") + T(420, 155, "GAP"),
    misc: [[170, 80, 140, 300], [230, 85, 140, 295], [400, 110, 160, 290], [460, 70, 120, 160], [520, 105, 150, 285]].map(([x, t, bt, lo]) => `<line x1="${x}" y1="${t - 15}" x2="${x}" y2="${lo}" stroke="#fff" stroke-width="3"/><rect x="${x - 16}" y="${t}" width="32" height="${bt - t}" rx="3" fill="#fff" fill-opacity=".85"/>`).join("") + T(200, 50, "PIPE") + T(460, 40, "HORN"),
  };
  if (opt.logo) {
    g += `<rect x="${W / 2 - 95}" y="${H / 2 - 95}" width="190" height="190" rx="26" fill="#fff"/><image href="${opt.logo}" x="${W / 2 - 85}" y="${H / 2 - 85}" width="170" height="170" preserveAspectRatio="xMidYMid meet"/>`;
    if (opt.ticker) g += `<text x="${W / 2 + 120}" y="${H / 2 + 12}" fill="#fff" font-family="Arial" font-weight="800" font-size="40">${esc(opt.ticker)}</text>`;
  } else if (opt.thumb && PT[opt.thumb]) {
    g += PT[opt.thumb];
  } else if (cat === "phan-tich-ky-thuat") {
    let y = 200;
    for (let i = 0; i < 18; i++) {
      const x = 60 + i * 30, o = y, cl = y + (r() - 0.56) * 46, hi = Math.min(o, cl) - r() * 22 - 4, lo = Math.max(o, cl) + r() * 22 + 4;
      const up = cl < o;
      g += `<line x1="${x}" x2="${x}" y1="${hi}" y2="${lo}" stroke="#fff" stroke-opacity=".8" stroke-width="2"/>`;
      g += `<rect x="${x - 8}" y="${Math.min(o, cl)}" width="16" height="${Math.max(3, Math.abs(cl - o))}" rx="2" fill="${up ? "#fff" : "rgba(255,255,255,.35)"}"/>`;
      y = Math.max(80, Math.min(270, cl));
    }
  } else if (cat === "phan-tich-doanh-nghiep") {
    const hs = [60, 85, 95, 110, 170, 230];
    hs.forEach((h, i) => { g += `<rect x="${90 + i * 80}" y="${290 - h - r() * 10}" width="50" height="${h}" rx="4" fill="#fff" fill-opacity="${0.35 + i * 0.12}"/>`; });
    g += `<polyline points="80,250 560,50" stroke="#fff" stroke-width="3" stroke-dasharray="10 8" fill="none"/>`;
  } else if (cat === "mau-hinh-gia") {
    const lift = r() * 20;
    g += `<polyline points="40,290 110,170 150,95" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>`;
    g += `<path d="M150,95 C200,95 220,${240 + lift} 320,${240 + lift} C420,${240 + lift} 440,98 490,98 L515,135 L540,120 L600,45" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>`;
    g += `<line x1="140" y1="95" x2="610" y2="95" stroke="#fff" stroke-opacity=".7" stroke-dasharray="8 6"/>`;
  } else if (cat === "smart-money") {
    const pts = [[60, 250], [150, 150], [200, 200], [300, 95], [345, 140], [430, 60], [470, 110], [580, 40]];
    g += `<rect x="175" y="180" width="420" height="34" fill="#fff" fill-opacity=".22"/>`;
    g += `<line x1="150" y1="150" x2="600" y2="150" stroke="#fff" stroke-opacity=".7" stroke-dasharray="8 6"/>`;
    g += `<polyline points="${pts.map(p => p.join(",")).join(" ")}" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>`;
    g += `<text x="${230 + r() * 40}" y="142" fill="#fff" font-family="Arial" font-weight="700" font-size="22">BOS</text>`;
  } else if (cat === "phan-tich-co-ban") {
    for (let i = 0; i < 8; i++) {
      const h = 50 + i * 22 + r() * 30, x = 80 + i * 62;
      g += `<rect x="${x}" y="${290 - h}" width="38" height="${h}" rx="5" fill="#fff" fill-opacity="${0.35 + i * 0.08}"/>`;
    }
    g += `<polyline points="${Array.from({ length: 8 }, (_, i) => `${99 + i * 62},${270 - 50 - i * 24 - r() * 20}`).join(" ")}" fill="none" stroke="#fff" stroke-width="3"/>`;
  } else if (cat === "nhap-mon") {
    for (let i = 0; i < 5; i++) g += `<rect x="${110 + i * 90}" y="${250 - i * 38}" width="90" height="${40 + i * 38}" fill="#fff" fill-opacity="${0.18 + i * 0.12}"/>`;
    g += `<circle cx="${110 + 4 * 90 + 45}" cy="${250 - 4 * 38 - 26}" r="14" fill="#fff"/>`;
  } else {
    const a = 0.25 + r() * 0.4; const ang = a * 2 * Math.PI; const cx = 320, cy = 175, R = 105;
    const x = cx + R * Math.sin(ang), y = cy - R * Math.cos(ang);
    g += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="#fff" fill-opacity=".25"/>`;
    g += `<path d="M${cx},${cy} L${cx},${cy - R} A${R},${R} 0 ${a > 0.5 ? 1 : 0} 1 ${x},${y} Z" fill="#fff" fill-opacity=".85"/>`;
    g += `<circle cx="${cx}" cy="${cy}" r="48" fill="${c.color}"/>`;
  }
  return `<span class="cover"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.color}"/><stop offset="1" stop-color="#2C2A28"/></linearGradient></defs>
<rect width="${W}" height="${H}" fill="url(#${id})"/>
<g opacity=".12">${Array.from({ length: 6 }, (_, i) => `<line x1="0" x2="${W}" y1="${50 + i * 50}" y2="${50 + i * 50}" stroke="#fff"/>`).join("")}</g>${g}</svg>
${label ? `<span class="lbl">${esc(c.short)}</span>` : ""}${date ? `<span class="date-badge">${fmtDate(date)}</span>` : ""}</span>`;
}

/* ---------- layout ---------- */
function layout({ title, desc, body, active = "", canonical = "/" }) {
  const drop = id => {
    const posts = articles.filter(a => a.category === id).slice(0, 7);
    return `<div class="drop">${posts.map(p => `<a href="/bai-viet/${p.slug}/">${esc(p.title)}</a>`).join("")}${id === "phan-tich-co-ban" ? `<a href="/kien-thuc/phan-tich-co-ban/#video-phan-tich">Video phân tích cổ phiếu</a>` : ""}${id === "ban-tin-ptkt" ? `<a href="${cfg.toolUrl}"${ext(cfg.toolUrl)}>Công cụ PTKT</a>` : ""}${cfg.categories.filter(x => x.parent === id).map(x => `<a class="all" href="/kien-thuc/${x.id}/">Chuỗi bài ${esc(x.name)}</a>`).join("")}<a class="all" href="/kien-thuc/${id}/">Xem tất cả</a></div>`;
  };
  return `<!DOCTYPE html>
<html lang="vi"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${cfg.url}${canonical}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="website">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/style.css">
</head><body>
<div class="topbar"><div class="wrap">
  <span>${esc(cfg.role)}${cfg.company ? " - " + esc(cfg.company) : ""} · Hotline/Zalo: <a href="tel:${cfg.phone.replace(/\s/g, "")}">${esc(cfg.phone)}</a> - <a href="tel:${cfg.phone2.replace(/\s/g, "")}">${esc(cfg.phone2)}</a></span>
  <span class="soc"><a href="${cfg.youtube}"${ext(cfg.youtube)}>YouTube</a><a href="${cfg.facebookPage}"${ext(cfg.facebookPage)}>Fanpage</a><a href="${cfg.facebook}"${ext(cfg.facebook)}>Facebook</a><a href="${cfg.tiktok}"${ext(cfg.tiktok)}>TikTok</a><a href="${cfg.zalo}"${ext(cfg.zalo)}>Zalo</a></span>
</div></div>
<header class="site"><div class="wrap nav">
  <a href="/" class="logo">${esc(cfg.name)}<span>.</span><small>${esc(cfg.brand)}</small></a>
  <ul class="menu">
    ${cfg.categories.filter(c => c.nav !== false).map(c => `<li><a href="/kien-thuc/${c.id}/" class="${active === c.id || CATS[active]?.parent === c.id ? "active" : ""}">${c.id === "quan-tri-von" ? "Quản trị vốn" : esc(c.navLabel || c.name)}</a>${drop(c.id)}</li>`).join("")}
    <li><a href="/#ctv">CTV</a></li>
    <li><a href="/#lien-he">Liên hệ</a></li>
  </ul>
  <div class="nav-right">
    <button class="search-btn" data-search>Tìm bài</button>
    <a href="${openAcc}"${ext(openAcc)} class="btn btn-primary btn-sm">Mở tài khoản</a>
    <button class="burger" data-burger>Menu</button>
  </div>
</div>
<nav class="mnav" data-mnav>
  <a href="/kien-thuc/">Tất cả kiến thức</a>
  ${cfg.categories.map(c => `<a href="/kien-thuc/${c.id}/">${esc(c.name)}</a>`).join("")}
  <a href="/#ctv">Cộng tác viên</a><a href="${cfg.toolUrl}"${ext(cfg.toolUrl)}>Công cụ PTKT</a><a href="/#lien-he">Liên hệ</a><a href="${openAcc}"${ext(openAcc)}>Mở tài khoản</a>
</nav></header>
${body}
<footer class="site"><div class="wrap">
  <div class="fgrid">
    <div><a href="/" class="logo">${esc(cfg.name)}<span>.</span></a><p style="margin-top:12px">${esc(cfg.tagline)}. Chia sẻ phân tích kỹ thuật, phân tích cơ bản và kinh nghiệm quản trị danh mục cho nhà đầu tư cá nhân.</p></div>
    <div><h5>Kiến thức</h5>${cfg.categories.map(c => `<a href="/kien-thuc/${c.id}/">${esc(c.name)}</a>`).join("")}</div>
    <div><h5>Dịch vụ</h5><a href="${openAcc}"${ext(openAcc)}>Mở tài khoản</a><a href="/#lien-he">Review danh mục</a><a href="/#ctv">Cộng tác viên</a><a href="${cfg.toolUrl}"${ext(cfg.toolUrl)}>Công cụ phân tích kỹ thuật</a></div>
    <div><h5>Kết nối</h5><a href="tel:${cfg.phone.replace(/\s/g, "")}">${esc(cfg.phone)}</a><a href="tel:${cfg.phone2.replace(/\s/g, "")}">${esc(cfg.phone2)}</a><a href="${cfg.zalo}"${ext(cfg.zalo)}>Zalo</a><a href="${cfg.youtube}"${ext(cfg.youtube)}>YouTube</a><a href="${cfg.facebookPage}"${ext(cfg.facebookPage)}>Fanpage</a><a href="${cfg.facebook}"${ext(cfg.facebook)}>Facebook</a><a href="${cfg.tiktok}"${ext(cfg.tiktok)}>TikTok</a></div>
  </div>
  <div class="disc">Nội dung trên website mang tính chia sẻ kiến thức, không phải khuyến nghị hay lời mời mua bán chứng khoán. Đầu tư chứng khoán có rủi ro, nhà đầu tư tự chịu trách nhiệm với quyết định của mình. &copy; ${new Date().getFullYear()} ${esc(cfg.name)} - ${esc(cfg.brand)}.</div>
</div></footer>
<div class="sov" data-sov><div class="box"><input placeholder="Tìm bài: RSI, P/E, Fibonacci..." data-sq><div class="res" data-sres></div></div></div>
<script src="/app.js" defer></script>
<script>window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };</script>
<script defer src="/_vercel/insights/script.js"></script>
</body></html>`;
}

const btThumb = a => `<svg class="cover" viewBox="0 0 400 210" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="btg-${a.slug}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#13213b"/><stop offset="1" stop-color="#0b1324"/></linearGradient></defs><rect width="400" height="210" fill="url(#btg-${a.slug})"/>${(() => { const r = rng(a.slug); let y = 150, s = ""; for (let i = 0; i < 16; i++) { const x = 190 + i * 13, o = y, c = y - (r() - 0.42) * 26; s += `<rect x="${x}" y="${Math.min(o, c)}" width="8" height="${Math.max(3, Math.abs(c - o))}" fill="${c < o ? "#22c58b" : "#ef4766"}" opacity=".85"/>`; y = Math.max(60, Math.min(170, c)); } return s; })()}<text x="24" y="44" fill="#8fb0e8" font-size="14" font-weight="700" letter-spacing="3" font-family="Be Vietnam Pro, sans-serif">BẢN TIN PTKT</text><text x="22" y="118" fill="#eef2fb" font-size="58" font-weight="800" font-family="Be Vietnam Pro, sans-serif">${esc(a.ticker || "VNI")}</text><text x="24" y="178" fill="#c39bff" font-size="20" font-weight="700" font-family="Be Vietnam Pro, sans-serif">${esc(a.session || fmtDate(a.date))}</text></svg>`;
const card = a => `<a class="card" href="/bai-viet/${a.slug}/" data-cat="${a.category}" data-text="${esc((a.title + " " + a.excerpt).toLowerCase())}">
${CATS[a.category].daily ? btThumb(a) : cover(a.category, a.slug, true, a.date, a)}
<div class="body"><div class="meta"><span class="cat" style="color:${CATS[a.category].color}">${esc(CATS[a.category].name)}</span><span>${a.minutes} phút đọc</span></div>
<h3>${esc(a.title)}</h3><p>${esc(a.excerpt)}</p></div></a>`;

/* ---------- load content ---------- */
const articles = fs.readdirSync(path.join(ROOT, "content")).filter(f => f.endsWith(".md")).map(f => {
  const { data, content } = matter(fs.readFileSync(path.join(ROOT, "content", f), "utf8"));
  if (!CATS[data.category]) throw new Error(`${f}: category không hợp lệ (${data.category})`);
  const toc = [];
  const renderer = new marked.Renderer();
  renderer.heading = (text, level) => {
    const id = slugify(text.replace(/<[^>]+>/g, ""));
    if (level === 2) toc.push({ id, text: text.replace(/<[^>]+>/g, "") });
    return `<h${level} id="${id}">${text}</h${level}>`;
  };
  renderer.table = (header, body) => `<div style="overflow-x:auto"><table><thead>${header}</thead><tbody>${body}</tbody></table></div>`;
  const html = (data.category === "ban-tin-ptkt" ? tkColor(marked.parse(content, { renderer })) : marked.parse(content, { renderer })).replace(/<!--\s*card:\s*([\w./-]+\.json)\s*-->/g, (_, f) => renderCard(JSON.parse(fs.readFileSync(path.join(ROOT, "data", "ban-tin", path.basename(f)), "utf8"))));
  const words = content.split(/\s+/).length;
  return { ...data, slug: data.slug || f.replace(/\.md$/, ""), html, toc, minutes: Math.max(3, Math.round(words / 220)), order: data.order ?? 99, date: data.date ? new Date(data.date) : new Date() };
}).sort((a, b) => b.date - a.date || a.order - b.order);
const byCat = id => articles.filter(a => a.category === id).sort((a, b) => CATS[id].daily ? b.date - a.date : a.order - b.order);

/* ---------- reset out ---------- */
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
for (const f of fs.readdirSync(path.join(ROOT, "static"))) fs.copyFileSync(path.join(ROOT, "static", f), path.join(OUT, f));


/* ---------- video phân tích cổ phiếu (YouTube) ---------- */
// Cách 1: điền cfg.stockVideos = [{ "id": "<videoId>", "ticker": "FPT", "title": "..." }]
// Cách 2: điền cfg.stockVideoPlaylist = "<playlistId>" (playlist video phân tích cổ phiếu)
// Mặc định: nhúng danh sách video mới nhất của kênh.
function videoSection(compact = false) {
  const vids = cfg.stockVideos || [];
  const list = cfg.stockVideoPlaylist || ("UU" + (cfg.youtubeChannelId || "").slice(2));
  const inner = vids.length
    ? `<div class="vgrid${vids.length === 1 ? " one" : ""}">${vids.slice(0, compact ? 6 : 99).map(v => `<button class="vcard" data-yt="${esc(v.id)}"><span class="vthumb"><img loading="lazy" src="https://i.ytimg.com/vi/${esc(v.id)}/hqdefault.jpg" alt="${esc(v.title)}"><span class="play"></span>${v.ticker ? `<span class="tk">${esc(v.ticker)}</span>` : ""}</span><b>${esc(v.title)}</b></button>`).join("")}</div>`
    : `<div class="vembed"><iframe loading="lazy" src="https://www.youtube.com/embed/videoseries?list=${esc(list)}" title="Video phân tích cổ phiếu" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>`;
  return `<section class="vsec" id="video-phan-tich"><div class="wrap">
  <div class="sec-title"><div><span class="eyebrow" style="color:${CATS["phan-tich-co-ban"].color}">PTCB trên YouTube</span><h2>Video phân tích cổ phiếu</h2><p>Phân tích doanh nghiệp, báo cáo tài chính và định giá từng mã cổ phiếu trên kênh ${esc(cfg.brand)}.</p></div><a class="more" href="${cfg.youtube}/videos"${ext(cfg.youtube)}>Xem tất cả trên YouTube</a></div>
  ${inner}
</div></section>`;
}

/* ---------- home ---------- */
function catBlock(id, i) {
  const c = CATS[id]; const list = byCat(id); if (!list.length) return "";
  const [f, ...rest] = list;
  return `<section class="${i % 2 ? "" : "bg-soft"}"><div class="wrap">
  <div class="sec-title"><div><span class="eyebrow" style="color:${c.color}">${esc(c.short)}</span><h2>${esc(c.name)}</h2><p>${esc(c.desc)}</p></div><a class="more" href="/kien-thuc/${id}/">Xem tất cả ${list.length} bài</a></div>
  <div class="block ${i % 2 ? "rev" : ""}">
    <a class="feat" href="/bai-viet/${f.slug}/">${cover(id, f.slug, true, null, f)}<div class="body"><span class="eyebrow" style="color:${c.color}">Bài nổi bật</span><h3>${esc(f.title)}</h3><p>${esc(f.excerpt)}</p></div></a>
    <div class="list">${rest.slice(0, 5).map((a, k) => `<a href="/bai-viet/${a.slug}/"><span class="n" style="background:${c.color}">${String(k + 2).padStart(2, "0")}</span><div><b>${esc(a.title)}</b><span>${a.minutes} phút đọc · ${esc(a.level || "Cơ bản")}</span></div></a>`).join("")}</div>
  </div></div></section>`;
}

const candleArt = `<svg class="art" width="260" height="150" viewBox="0 0 260 150" aria-hidden="true">${(() => { const r = rng("hero"); let y = 100, s = ""; for (let i = 0; i < 12; i++) { const x = 12 + i * 21, o = y, cl = y - 4 - (r() - 0.35) * 22; const up = cl < o; s += `<line x1="${x}" x2="${x}" y1="${Math.min(o, cl) - 8}" y2="${Math.max(o, cl) + 8}" stroke="${up ? "#B87333" : "#b5a596"}" stroke-width="1.5"/><rect x="${x - 6}" y="${Math.min(o, cl)}" width="12" height="${Math.max(3, Math.abs(cl - o))}" rx="2" fill="${up ? "#B87333" : "#b5a596"}"/>`; y = Math.max(20, cl); } return s; })()}</svg>`;

const home = `
<div class="banners"><div class="wrap banner-grid">
  <div class="banner main">${candleArt}
    <span class="eyebrow">${esc(cfg.brand)}</span>
    <h1>Học đầu tư <em>thực chiến</em>,<br>từ biểu đồ đến báo cáo tài chính.</h1>
    <p>Kiến thức phân tích kỹ thuật và phân tích cơ bản viết cho nhà đầu tư Việt Nam, kèm review danh mục 1-1 miễn phí.</p>
    <div class="cta"><a href="/kien-thuc/" class="btn btn-primary">Bắt đầu học</a><a href="#lien-he" class="btn btn-ghost">Review danh mục miễn phí</a></div>
  </div>
  <div class="banner side">
    <span class="eyebrow">Mở tài khoản</span>
    <h2>Mở tài khoản online trong 5 phút, có người đồng hành 1-1</h2>
    <p>Hướng dẫn cài đặt, đặt lệnh đầu tiên và nhận bản tin thị trường mỗi sáng qua Zalo.</p>
    <div class="cta mtk"><a href="${openAcc}"${ext(openAcc)} class="btn">Mở tài khoản ngay</a><a class="mtk-qr" href="${openAcc}"${ext(openAcc)}><img src="/mtk-qr.png" alt="QR mở tài khoản" width="96" height="96"><span>Quét để mở<br>tài khoản</span></a></div>
  </div>
</div></div>
<div class="strip"><div class="wrap">
  ${cfg.categories.map(c => `<a href="/kien-thuc/${c.id}/"><b>${esc(c.name)}</b><span>${byCat(c.id).length} bài · ${esc(c.desc.split(",")[0].replace(/\.$/, ""))}</span></a>`).join("")}
</div></div>
${cfg.categories.map((c, i) => (c.daily ? "" : catBlock(c.id, i)) + (c.id === "phan-tich-co-ban" ? videoSection(true) : "")).join("")}
<section class="bg-soft"><div class="wrap">
  <div class="sec-title"><div><span class="eyebrow">Mới cập nhật</span><h2>Bài viết mới nhất</h2></div><a class="more" href="/kien-thuc/">Tất cả bài viết</a></div>
  <div class="cards">${articles.filter(a => !CATS[a.category].daily).slice(0, 6).map(card).join("")}</div>
</div></section>
<section class="bg-soft"><div class="wrap"><div class="cta-bar" style="background:linear-gradient(135deg,#2C2A28,#6B5A4D)">
  ${(() => { const b = byCat("ban-tin-ptkt")[0]; return b ? `<div><span class="eyebrow">Bản tin PTKT mới nhất · ${fmtDate(b.date)}</span><h3 style="margin-top:6px">${esc(b.title)}</h3><p>${esc(b.excerpt)}</p></div>
  <div style="display:flex;gap:10px;flex-wrap:wrap"><a href="/bai-viet/${b.slug}/" class="btn btn-primary">Đọc bản tin</a><a href="/kien-thuc/ban-tin-ptkt/" class="btn btn-ghost">Các bản tin trước</a></div>` : `<div><span class="eyebrow">Công cụ miễn phí</span><h3 style="margin-top:6px">Công cụ phân tích kỹ thuật chứng khoán Việt Nam</h3></div><a href="${cfg.toolUrl}"${ext(cfg.toolUrl)} class="btn btn-primary">Mở công cụ PTKT</a>`; })()}
</div></div></section>

<section id="ctv" class="bg-soft"><div class="wrap">
  <div class="sec-title"><div><span class="eyebrow">Chương trình cộng tác viên</span><h2>Giới thiệu khách hàng, nhận hoa hồng hằng tháng</h2><p>Phù hợp với người có sẵn mạng lưới: nhân viên ngân hàng, bảo hiểm, bất động sản, người làm nội dung tài chính.</p></div></div>
  <div class="steps">
    <div class="step"><div class="n">1</div><h3>Đăng ký</h3><p>Nhắn Zalo để nhận mã giới thiệu và bộ tài liệu hướng dẫn.</p></div>
    <div class="step"><div class="n">2</div><h3>Giới thiệu</h3><p>Khách mở tài khoản qua mã của bạn, tôi trực tiếp chăm sóc và tư vấn.</p></div>
    <div class="step"><div class="n">3</div><h3>Nhận hoa hồng</h3><p>Chia sẻ tỷ lệ cao trên phí giao dịch và lãi margin, chi trả định kỳ hằng tháng.</p></div>
  </div>
  <div class="cta-bar"><div><h3>Muốn biết chính sách chi tiết?</h3><p>Nhắn Zalo để nhận bảng tỷ lệ chia sẻ hoa hồng.</p></div><a href="${contactUrl}"${ext(contactUrl)} class="btn btn-primary">Đăng ký làm CTV</a></div>
</div></section>
<section id="lien-he"><div class="wrap">
  <div class="sec-title"><div><span class="eyebrow">Liên hệ</span><h2>Gửi danh mục, nhận nhận xét trong 24 giờ</h2><p>Chụp màn hình danh mục hiện tại gửi qua Zalo. Tôi sẽ phản hồi điểm mạnh, điểm yếu và hướng điều chỉnh.</p></div></div>
  <div class="contact-wrap">
    <a class="qr" href="${cfg.zalo}"${ext(cfg.zalo)}><img src="/zalo-qr.jpg" alt="Mã QR Zalo ${esc(cfg.name)}" width="200" height="200"><span>Quét mã kết bạn Zalo</span></a>
    <a class="qr" href="${openAcc}"${ext(openAcc)}><img src="/mtk-qr.png" alt="Mã QR mở tài khoản" width="200" height="200"><span>Quét mã mở tài khoản</span></a>
    <div class="contact-grid">
    <a class="ct" href="tel:${cfg.phone.replace(/\s/g, "")}"><small>Hotline / Zalo</small><div>${esc(cfg.phone)}</div></a>
    <a class="ct" href="tel:${cfg.phone2.replace(/\s/g, "")}"><small>Hotline 2</small><div>${esc(cfg.phone2)}</div></a>
    <a class="ct hl" href="${openAcc}"${ext(openAcc)}><small>Mở tài khoản online</small><div>Mở ngay</div></a>
    <a class="ct" href="${cfg.zalo}"${ext(cfg.zalo)}><small>Zalo</small><div>Nhắn tin ngay</div></a>
    <a class="ct" href="${cfg.facebookPage}"${ext(cfg.facebookPage)}><small>Fanpage</small><div>${esc(cfg.name)}</div></a>
    <a class="ct" href="${cfg.facebook}"${ext(cfg.facebook)}><small>Facebook cá nhân</small><div>${esc(cfg.facebookName)}</div></a>
    <a class="ct" href="${cfg.youtube}"${ext(cfg.youtube)}><small>YouTube</small><div>${esc(cfg.youtubeHandle)}</div></a>
    <a class="ct" href="${cfg.tiktok}"${ext(cfg.tiktok)}><small>TikTok</small><div>${esc(cfg.tiktokHandle)}</div></a>
    </div>
  </div>
</div></section>`;
write("index.html", layout({ title: `${cfg.tagline} - Kiến thức PTKT, PTCB thực chiến`, desc: "Học phân tích kỹ thuật, phân tích cơ bản và quản trị vốn thực chiến cho nhà đầu tư Việt Nam. Review danh mục 1-1 miễn phí.", body: home }));

/* ---------- listing pages ---------- */
function listing(id) {
  const c = id ? CATS[id] : null;
  const list = id ? byCat(id) : articles;
  const body = `<div class="phead"><div class="wrap">
  <div class="crumbs"><a href="/">Trang chủ</a><span>/</span>${c ? `<a href="/kien-thuc/">Kiến thức</a><span>/</span>${esc(c.name)}` : "Kiến thức"}</div>
  <h1>${c ? esc(c.name) : "Thư viện kiến thức"}</h1><p>${c ? esc(c.desc) : "Toàn bộ bài viết về phân tích kỹ thuật, phân tích cơ bản, nhập môn và quản trị vốn."}</p></div></div>
<section><div class="wrap">
  <div class="filters" data-filters>
    ${c ? "" : `<button class="chip on" data-chip="">Tất cả</button>${cfg.categories.map(x => `<button class="chip" data-chip="${x.id}">${esc(x.name)}</button>`).join("")}`}
    <input class="search" placeholder="Lọc theo từ khóa..." data-filter>
  </div>
  <div class="cards" data-cards>${list.map(card).join("")}</div>
  <p class="empty" data-empty>Không có bài phù hợp.</p>
</div></section>${id === "phan-tich-co-ban" ? videoSection() : ""}`;
  write(id ? `kien-thuc/${id}/index.html` : "kien-thuc/index.html", layout({ title: `${c ? c.name : "Kiến thức chứng khoán"} | ${cfg.name}`, desc: c ? c.desc : "Thư viện kiến thức chứng khoán thực chiến.", body, active: id || "", canonical: id ? `/kien-thuc/${id}/` : "/kien-thuc/" }));
}
listing(null); cfg.categories.forEach(c => listing(c.id));


/* ---------- mini chart giá cổ phiếu (data/<TICKER>.json) ---------- */
function miniChart(t) {
  const f = path.join(ROOT, "data", `${t}.json`);
  if (!fs.existsSync(f)) return "";
  const d = JSON.parse(fs.readFileSync(f, "utf8"));
  const cl = d.close, W = 300, H = 110, P = 4;
  const mn = Math.min(...cl), mx = Math.max(...cl);
  const x = i => P + i * (W - 2 * P) / (cl.length - 1), y = v => P + (mx - v) * (H - 2 * P) / (mx - mn || 1);
  const pts = cl.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const last = cl[cl.length - 1], first = cl[0], chg = (last / first - 1) * 100;
  const col = "#3fa66b";
  const fmt = v => Math.round(v).toLocaleString("vi-VN");
  return `<div class="mini-chart">
  <div class="mc-head"><b>${esc(t)}</b><span>HOSE</span></div>
  <div class="mc-price">${fmt(last)}</div>
  <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-label="Biểu đồ giá ${esc(t)}"><defs><linearGradient id="mcg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity=".35"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs>
  <polygon points="${P},${H} ${pts} ${W - P},${H}" fill="url(#mcg)"/><polyline points="${pts}" fill="none" stroke="${col}" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>
  <div class="mc-foot"><span>Cao nhất ${fmt(mx)}</span><span>Thấp nhất ${fmt(mn)}</span></div>
  <div class="mc-note">Giá đóng cửa ${esc(d.first)} - ${esc(d.updated)} (đồng, giá điều chỉnh)</div>
</div>`;
}

/* ---------- articles ---------- */
for (const a of articles) {
  const c = CATS[a.category];
  const sameCat = byCat(a.category);
  const idx = sameCat.findIndex(x => x.slug === a.slug);
  const related = sameCat.filter(x => x.slug !== a.slug).slice(0, 3);
  const next = sameCat[idx + 1];
  const mini = a.ticker ? miniChart(a.ticker) : "";
  const body = `<div class="phead"><div class="wrap${mini ? " phead-grid" : ""}"><div>
  <div class="crumbs"><a href="/">Trang chủ</a><span>/</span><a href="/kien-thuc/${c.id}/">${esc(c.name)}</a></div>
  <div class="phead-top">${a.logo ? `<span class="co-logo"><img src="${esc(a.logo)}" alt="Logo ${esc(a.ticker || "")}"></span>` : ""}<span class="pill" style="background:${c.color}">${esc(c.name)}${c.series ? ` · Bài ${idx + 1}/${sameCat.length}` : ""}</span>${a.ticker ? `<span class="pill tk-pill">${esc(a.ticker)}</span>` : ""}</div>
  <h1 style="margin-top:12px">${esc(a.title)}</h1><p>${esc(a.excerpt)}</p>
</div>${mini}</div></div>
<div class="wrap art-wrap${c.daily ? " bt-wide" : ""}">
  <article class="prose">${a.html}
    <div class="end-cta"><div><h4>${next ? "Bài tiếp theo: " + esc(next.title) : "Muốn áp dụng vào danh mục của bạn?"}</h4><p>${next ? esc(next.excerpt) : "Gửi danh mục qua Zalo, tôi review miễn phí trong 24 giờ."}</p></div>
    <a class="btn ${next ? "btn-outline" : "btn-primary"}" href="${next ? `/bai-viet/${next.slug}/` : contactUrl}"${next ? "" : ext(contactUrl)}>${next ? "Đọc tiếp" : "Nhắn Zalo"}</a></div>
    <p class="note">Bài viết mang tính chia sẻ kiến thức, không phải khuyến nghị mua bán. Các ví dụ minh họa có thể đã được đơn giản hóa.</p>
  </article>
  <aside><div class="side-box">
    ${c.series ? `<nav class="toc series"><h4>${esc(c.name)}</h4>${sameCat.map((x, k) => `<a href="/bai-viet/${x.slug}/" class="${x.slug === a.slug ? "cur" : ""}">${k + 1}. ${esc(x.title.replace(/^SMC bài \d+:\s*/, ""))}</a>`).join("")}</nav>` : ""}
    ${a.toc.length ? `<nav class="toc"><h4>Nội dung bài</h4>${a.toc.map(t => `<a href="#${t.id}">${esc(t.text)}</a>`).join("")}</nav>` : ""}
    <div class="side-cta"><h4>Review danh mục miễn phí</h4><p>Gửi ảnh chụp danh mục, nhận nhận xét điểm mạnh, điểm yếu và hướng tái cơ cấu.</p><a class="btn btn-primary btn-sm" href="${contactUrl}"${ext(contactUrl)}>Nhắn Zalo ngay</a></div>
  </div></aside>
</div>
${related.length ? `<section class="bg-soft"><div class="wrap"><div class="sec-title"><div><span class="eyebrow">Cùng chuyên mục</span><h2>Đọc thêm</h2></div><a class="more" href="/kien-thuc/${c.id}/">Xem tất cả</a></div><div class="cards">${related.map(card).join("")}</div></div></section>` : ""}`;
  write(`bai-viet/${a.slug}/index.html`, layout({ title: `${a.title} | ${cfg.name}`, desc: a.excerpt, body, active: a.category, canonical: `/bai-viet/${a.slug}/` }));
}

/* ---------- 404, search index, sitemap ---------- */

write("404.html", layout({ title: "Không tìm thấy trang", desc: "", body: `<div class="phead"><div class="wrap"><h1>Không tìm thấy trang</h1><p>Trang bạn tìm không tồn tại hoặc đã đổi địa chỉ.</p><p style="margin-top:20px"><a class="btn btn-primary" href="/kien-thuc/">Về thư viện kiến thức</a></p></div></div><section></section>` }));
write("search.json", JSON.stringify(articles.map(a => ({ t: a.title, e: a.excerpt, s: a.slug, c: CATS[a.category].name, k: (a.keywords || []).join(" ") }))));
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${["/", "/kien-thuc/", ...cfg.categories.map(c => `/kien-thuc/${c.id}/`), ...articles.map(a => `/bai-viet/${a.slug}/`)].map(u => `<url><loc>${cfg.url}${u}</loc></url>`).join("")}</urlset>`);
write("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${cfg.url}/sitemap.xml\n`);
console.log(`Built ${articles.length} articles -> public/`);
