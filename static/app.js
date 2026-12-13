(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const norm = s => (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d");

  // mobile menu
  const b = $("[data-burger]"), m = $("[data-mnav]");
  if (b && m) b.addEventListener("click", () => m.classList.toggle("open"));

  // listing filter
  const cards = $$("[data-cards] .card"), input = $("[data-filter]"), empty = $("[data-empty]");
  let cat = "";
  const apply = () => {
    const q = norm(input ? input.value : "");
    let n = 0;
    cards.forEach(c => {
      const ok = (!cat || c.dataset.cat === cat) && (!q || norm(c.dataset.text).includes(q));
      c.style.display = ok ? "" : "none"; if (ok) n++;
    });
    if (empty) empty.style.display = n ? "none" : "block";
  };
  $$("[data-chip]").forEach(ch => ch.addEventListener("click", () => {
    $$("[data-chip]").forEach(x => x.classList.remove("on")); ch.classList.add("on");
    cat = ch.dataset.chip; apply();
  }));
  if (input) input.addEventListener("input", apply);

  // global search overlay
  const ov = $("[data-sov]"), sq = $("[data-sq]"), res = $("[data-sres]");
  let idx = null;
  const open = async () => {
    ov.classList.add("open"); sq.focus();
    if (!idx) { try { idx = await (await fetch("/search.json")).json(); } catch (e) { idx = []; } }
    render();
  };
  const render = () => {
    const q = norm(sq.value).trim();
    const list = (idx || []).filter(a => !q || norm(a.t + " " + a.e + " " + a.k).includes(q)).slice(0, 12);
    res.innerHTML = list.length ? list.map(a => `<a href="/bai-viet/${a.s}/"><b>${a.t}</b><span>${a.c}</span></a>`).join("") : `<p style="padding:14px 6px;color:#6B5A4D">Không có kết quả.</p>`;
  };
  $$("[data-search]").forEach(x => x.addEventListener("click", open));
  if (ov) {
    ov.addEventListener("click", e => { if (e.target === ov) ov.classList.remove("open"); });
    sq.addEventListener("input", render);
    document.addEventListener("keydown", e => {
      if (e.key === "Escape") ov.classList.remove("open");
      if (e.key === "/" && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); open(); }
    });
  }
})();
// YouTube: bấm thumbnail mới tải video
document.querySelectorAll("[data-yt]").forEach(b => b.addEventListener("click", () => {
  const t = b.querySelector(".vthumb"); if (!t || t.querySelector("iframe")) return;
  t.innerHTML = `<iframe src="https://www.youtube.com/embed/${b.dataset.yt}?autoplay=1" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
}));
document.querySelectorAll(".bt-chart").forEach(e => { e.scrollLeft = e.scrollWidth * 0.88 - e.clientWidth; });
