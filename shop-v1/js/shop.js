/* فهرست کالا: صفحه‌های products.html، category.html?c=slug و search.html?q=متن
   فیلتر، مرتب‌سازی، جستجو و صفحه‌بندی همه سمت مرورگر و از js/data.js انجام می‌شود.
   برای اتصال به بک‌اند، تابع visible() را با درخواست به API عوض کنید. */
(() => {
  const S = window.Shop; if (!S) return;
  const { fa, money, esc, norm, ic } = S;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const main = $("main"), page = main.dataset.page;
  const PER = 12;
  const SORTS = { view: "پربازدیدترین", new: "جدیدترین", best: "پرفروش‌ترین", cheap: "ارزان‌ترین", exp: "گران‌ترین" };
  const params = new URLSearchParams(location.search);
  const desktop = matchMedia("(min-width:1024px)");

  /* ---------- وضعیت ---------- */
  const st = {
    q: page === "search" ? (params.get("q") || "").trim() : "",
    c: params.get("c") || "",
    s: params.get("s") || "",
    brands: new Set((params.get("brand") || "").split(",").filter(b => S.brands.has(b))),
    min: params.get("min") ? Number(S.toEn(params.get("min"))) : null,
    max: params.get("max") ? Number(S.toEn(params.get("max"))) : null,
    avail: params.get("avail") === "1",
    disc: params.get("disc") === "1",
    sort: SORTS[params.get("sort")] ? params.get("sort") : "view",
    page: Math.max(1, parseInt(params.get("page"), 10) || 1)
  };
  const cat = S.cats.get(st.c);
  if (st.c && !cat) st.c = "";
  if (st.s && !(cat && cat.subs.some(x => x.slug === st.s))) st.s = "";
  const bad = page === "category" && !cat;           // slug ناشناخته
  const tokens = norm(st.q).split(" ").filter(Boolean);
  const base = S.products.filter(p => tokens.every(t => p._s.includes(t)));

  const pass = (p, skip) =>
    (skip === "c" || !st.c || p.cat === st.c) &&
    (skip === "s" || !st.s || p.sub === st.s) &&
    (skip === "brand" || !st.brands.size || st.brands.has(p.brand)) &&
    (skip === "price" || ((st.min == null || p.price >= st.min) && (st.max == null || p.price <= st.max))) &&
    (!st.avail || p.avail) && (!st.disc || p.off > 0);
  const visible = skip => base.filter(p => pass(p, skip));

  // بازه‌ی قیمت: از کالاهای دسته/زیردسته‌ی فعلی
  const priceScope = base.filter(p => (!st.c || p.cat === st.c) && (!st.s || p.sub === st.s));
  const STEP = 50000;
  const lo = priceScope.length ? Math.floor(Math.min(...priceScope.map(p => p.price)) / STEP) * STEP : 0;
  const hi = priceScope.length ? Math.ceil(Math.max(...priceScope.map(p => p.price)) / STEP) * STEP : STEP;
  if (st.min != null) st.min = Math.min(Math.max(st.min, lo), hi);
  if (st.max != null) st.max = Math.min(Math.max(st.max, lo), hi);
  if (st.min != null && st.max != null && st.min > st.max) [st.min, st.max] = [st.max, st.min];
  if (st.min === lo) st.min = null;
  if (st.max === hi) st.max = null;

  const sorters = {
    view: (a, b) => b.views - a.views, new: (a, b) => b.added - a.added, best: (a, b) => b.sold - a.sold,
    cheap: (a, b) => a.price - b.price, exp: (a, b) => b.price - a.price
  };

  /* ---------- نشانی (بدون ریلود) ---------- */
  const sync = () => {
    const u = new URLSearchParams();
    if (page === "search" && st.q) u.set("q", st.q);
    if (st.c) u.set("c", st.c);
    if (st.s) u.set("s", st.s);
    if (st.brands.size) u.set("brand", [...st.brands].join(","));
    if (st.min != null) u.set("min", st.min);
    if (st.max != null) u.set("max", st.max);
    if (st.avail) u.set("avail", "1");
    if (st.disc) u.set("disc", "1");
    if (st.sort !== "view") u.set("sort", st.sort);
    if (st.page > 1) u.set("page", st.page);
    const qs = u.toString();
    try { history.replaceState(null, "", location.pathname + (qs ? "?" + qs : "")); } catch (e) { /* file:// در بعضی مرورگرها */ }
  };

  /* ---------- نان‌ریز و عنوان ---------- */
  const crumbs = () => {
    const items = [["خانه", "index.html"]];
    if (page === "products") items.push([cat ? cat.name : "همه‌ی کالاها", null]);
    else if (page === "category") { items.push(["همه‌ی کالاها", "products.html"]); if (cat) { if (st.s) { items.push([cat.name, "category.html?c=" + cat.slug]); items.push([cat.subs.find(x => x.slug === st.s).name, null]); } else items.push([cat.name, null]); } else items.push(["دسته‌بندی ناشناخته", null]); }
    else items.push(["نتایج جستجو", null]);
    $("#crumbs").innerHTML = items.map(([n, h]) => h ? `<li><a href="${h}">${esc(n)}</a></li>` : `<li><span aria-current="page">${esc(n)}</span></li>`).join("");
  };
  const heading = () => {
    let t, sub = "";
    if (page === "search") { t = st.q ? `نتایج جستجو برای "${st.q}"` : "جستجو در فروشگاه"; }
    else if (page === "category") t = cat ? cat.name : "این دسته‌بندی پیدا نشد";
    else { t = cat ? cat.name : "همه‌ی کالاها"; sub = cat ? "" : "کالاهای همه‌ی دسته‌ها، با فیلتر کنار صفحه محدودشان کنید."; }
    $("#listTitle").textContent = t;
    $("#listSub").textContent = sub; $("#listSub").hidden = !sub;
    document.title = `${t} | نام فروشگاه`;
  };

  /* ---------- چیپ‌های زیردسته (یا برندها، اگر دسته فقط یک زیردسته دارد) ---------- */
  const renderChips = () => {
    const box = $("#chips");
    if (page !== "category" || !cat) { box.hidden = true; return; }
    const list = visible("s");
    let html;
    if (cat.subs.length >= 2) {
      html = `<button type="button" class="chip" data-sub="" aria-pressed="${!st.s}">همه<i>${fa(list.length)}</i></button>` +
        cat.subs.map(x => { const n = list.filter(p => p.sub === x.slug).length; return `<button type="button" class="chip" data-sub="${x.slug}" aria-pressed="${st.s === x.slug}"${n ? "" : " disabled"}>${esc(x.name)}<i>${fa(n)}</i></button>`; }).join("");
      box.setAttribute("aria-label", "زیردسته‌ها");
    } else {
      const bs = [...new Set(priceScope.map(p => p.brand))];
      const cnt = b => visible("brand").filter(p => p.brand === b).length;
      html = `<button type="button" class="chip" data-brandchip="" aria-pressed="${!st.brands.size}">همه‌ی برندها</button>` +
        bs.map(b => `<button type="button" class="chip" data-brandchip="${b}" aria-pressed="${st.brands.has(b) && st.brands.size === 1}">${esc(S.brands.get(b).name)}<i>${fa(cnt(b))}</i></button>`).join("");
      box.setAttribute("aria-label", "برندها");
    }
    box.innerHTML = html; box.hidden = false;
  };

  /* ---------- سایدبار ---------- */
  const fCats = $("#fCats"), fBrands = $("#fBrands"), brandMore = $("#brandMore");
  let brandsOpen = false;
  const renderCats = () => {
    const grp = $("#fCatGroup");
    if (page === "category") { grp.hidden = true; return; }
    const list = visible("c");
    const row = (slug, name, n, on) => `<li><label class="chk"><input type="radio" name="fcat" value="${slug}"${on ? " checked" : ""}${n || on ? "" : " disabled"}><span class="chk-box" aria-hidden="true"></span><span class="chk-txt">${esc(name)}</span><em>${fa(n)}</em></label></li>`;
    fCats.innerHTML = row("", "همه‌ی دسته‌ها", list.length, !st.c) + S.data.cats.map(c => row(c.slug, c.name, list.filter(p => p.cat === c.slug).length, st.c === c.slug)).join("");
  };
  const renderBrands = () => {
    const list = visible("brand");
    let bs = S.data.brands.map(b => ({ b, n: list.filter(p => p.brand === b.slug).length })).filter(x => x.n || st.brands.has(x.b.slug));
    bs.sort((a, c) => (st.brands.has(c.b.slug) - st.brands.has(a.b.slug)) || c.n - a.n);
    const LIM = 6, hidden = bs.length - LIM;
    const shown = brandsOpen || hidden <= 1 ? bs : bs.slice(0, LIM);
    fBrands.innerHTML = shown.map(({ b, n }) => `<li><label class="chk"><input type="checkbox" value="${b.slug}"${st.brands.has(b.slug) ? " checked" : ""}><span class="chk-box" aria-hidden="true"></span><span class="chk-txt">${esc(b.name)}${b.en ? `<small dir="ltr">${esc(b.en)}</small>` : ""}</span><em>${fa(n)}</em></label></li>`).join("");
    brandMore.hidden = hidden <= 1;
    brandMore.textContent = brandsOpen ? "نمایش کمتر" : `نمایش همه‌ی برندها (${fa(bs.length)})`;
  };
  const pMin = $("#pMin"), pMax = $("#pMax"), fill = $("#rangeFill"), range = $("#range");
  const renderPrice = () => {
    [pMin, pMax].forEach(i => { i.min = lo; i.max = hi; i.step = STEP; });
    pMin.value = st.min == null ? lo : st.min; pMax.value = st.max == null ? hi : st.max;
    const span = Math.max(hi - lo, 1), a = (pMin.value - lo) / span, b = (pMax.value - lo) / span;
    fill.style.setProperty("--a", a); fill.style.setProperty("--b", b);
    $("#pMinOut").textContent = money(pMin.value); $("#pMaxOut").textContent = money(pMax.value);
    pMin.setAttribute("aria-valuetext", money(pMin.value) + " تومان"); pMax.setAttribute("aria-valuetext", money(pMax.value) + " تومان");
    range.closest(".fgroup").hidden = hi - lo < STEP * 2;
  };
  // کشیدن دسته‌ها با ماوس/لمس: نزدیک‌ترین دسته به نقطه‌ی لمس حرکت می‌کند (inputها خودشان کیبورد را دارند)
  let dragging = null;
  const valAt = e => { const r = range.getBoundingClientRect(), pad = 11; const t = Math.min(1, Math.max(0, (r.right - e.clientX - pad) / (r.width - pad * 2))); return Math.round((lo + t * (hi - lo)) / STEP) * STEP; };
  range.addEventListener("pointerdown", e => {
    if (e.button !== 0) return;
    const v = valAt(e), dMin = Math.abs(v - pMin.value), dMax = Math.abs(v - pMax.value);
    dragging = dMin < dMax || (dMin === dMax && v < pMin.value) ? pMin : pMax;
    range.setPointerCapture(e.pointerId); dragging.focus({ preventScroll: true }); move(e);
  });
  const move = e => {
    if (!dragging) return;
    let v = valAt(e);
    if (dragging === pMin) v = Math.min(v, Number(pMax.value)); else v = Math.max(v, Number(pMin.value));
    dragging.value = v; setPrice();
  };
  range.addEventListener("pointermove", move);
  ["pointerup", "pointercancel"].forEach(ev => range.addEventListener(ev, () => { dragging = null; }));
  const setPrice = () => {
    let a = Number(pMin.value), b = Number(pMax.value);
    if (a > b) { if (document.activeElement === pMin) a = b; else b = a; pMin.value = a; pMax.value = b; }
    st.min = a <= lo ? null : a; st.max = b >= hi ? null : b; st.page = 1; update(true);
  };
  [pMin, pMax].forEach(i => i.addEventListener("input", setPrice));

  /* ---------- نتایج ---------- */
  const grid = $("#grid"), empty = $("#empty"), pager = $("#pager");
  const emptyArt = '<svg class="empty-art" viewBox="0 0 160 120" aria-hidden="true"><rect x="22" y="44" width="92" height="62" rx="10" fill="#EFEAE4"/><path d="M22 58h92" stroke="#E6E4DD" stroke-width="2"/><rect x="36" y="70" width="34" height="8" rx="4" fill="#E3EBE4"/><rect x="36" y="84" width="52" height="8" rx="4" fill="#E6E4DD"/><circle cx="106" cy="42" r="26" fill="#fff" stroke="#0F7656" stroke-width="5"/><path d="m125 61 18 18" stroke="#0F7656" stroke-width="7" stroke-linecap="round"/><path d="M97 42h18" stroke="#F2B33D" stroke-width="5" stroke-linecap="round"/></svg>';
  const POPULAR = ["هدفون", "قهوه", "کفش", "زعفران", "کتری", "دریل", "کوله‌پشتی"];
  const catLinks = () => S.data.cats.map(c => `<a class="chip" href="category.html?c=${c.slug}">${esc(c.name)}</a>`).join("");
  const renderEmpty = (n) => {
    if (n) { empty.hidden = true; empty.innerHTML = ""; return; }
    const filtered = st.brands.size || st.min != null || st.max != null || st.avail || st.disc || st.s || (page !== "category" && st.c);
    let h;
    if (bad) h = `${emptyArt}<h2>این دسته‌بندی پیدا نشد</h2><p>شاید نشانی را اشتباه وارد کرده‌اید. از دسته‌های زیر یکی را انتخاب کنید.</p><div class="chips-row">${catLinks()}</div>`;
    else if (page === "search" && !st.q) h = `${emptyArt}<h2>چه کالایی می‌خواهید؟</h2><p>نام کالا یا برند را در کادر بالای صفحه بنویسید، یا از این پیشنهادها شروع کنید.</p><div class="chips-row">${POPULAR.map(w => `<a class="chip" href="search.html?q=${encodeURIComponent(w)}">${w}</a>`).join("")}</div>`;
    else if (page === "search" && !filtered) h = `${emptyArt}<h2>برای "${esc(st.q)}" چیزی پیدا نشد</h2><p>املای کلمه را یک بار نگاه کنید یا عبارت کوتاه‌تری بنویسید، مثلاً فقط نام کالا یا برند.</p><div class="empty-actions"><a class="btn" href="products.html">دیدن همه‌ی کالاها</a></div><h3>جستجوهای پرتکرار</h3><div class="chips-row">${POPULAR.map(w => `<a class="chip" href="search.html?q=${encodeURIComponent(w)}">${w}</a>`).join("")}</div><h3>یا از دسته‌ها شروع کنید</h3><div class="chips-row">${catLinks()}</div>`;
    else h = `${emptyArt}<h2>با این فیلترها کالایی پیدا نشد</h2><p>یکی دو فیلتر را بردارید یا بازه‌ی قیمت را بازتر کنید.</p><div class="empty-actions"><button class="btn" type="button" data-reset>حذف همه‌ی فیلترها</button></div>`;
    empty.innerHTML = h; empty.hidden = false;
  };
  const pageList = (cur, total) => {
    const s = new Set([1, total, cur - 1, cur, cur + 1]); const a = [...s].filter(x => x >= 1 && x <= total).sort((x, y) => x - y);
    const out = []; a.forEach((x, i) => { if (i && x - a[i - 1] > 1) out.push("…"); out.push(x); }); return out;
  };
  const renderPager = total => {
    if (total <= 1) { pager.hidden = true; pager.innerHTML = ""; return; }
    const b = (n, label, cls = "", dis = false) => `<button type="button" class="pg ${cls}" data-page="${n}"${dis ? " disabled" : ""}${n === st.page && !cls ? ' aria-current="page"' : ""} aria-label="${label}">${cls ? "" : fa(n)}${cls === "pg-prev" ? ic("cr") : cls === "pg-next" ? ic("cl") : ""}</button>`;
    pager.innerHTML = b(st.page - 1, "صفحه‌ی قبل", "pg-prev", st.page <= 1) + pageList(st.page, total).map(x => x === "…" ? '<span class="pg-gap" aria-hidden="true">…</span>' : b(x, `صفحه‌ی ${fa(x)}`)).join("") + b(st.page + 1, "صفحه‌ی بعد", "pg-next", st.page >= total);
    pager.hidden = false;
  };
  const activeChips = () => {
    const box = $("#active"), c = [];
    const add = (k, label) => c.push(`<button type="button" class="tag" data-rm="${k}">${esc(label)}${ic("x")}</button>`);
    if (st.s) add("s", cat.subs.find(x => x.slug === st.s).name);
    if (page !== "category" && st.c) add("c", S.cats.get(st.c).name);
    st.brands.forEach(b => add("b:" + b, S.brands.get(b).name));
    if (st.min != null || st.max != null) add("price", `قیمت ${st.min != null ? "از " + money(st.min) : ""} ${st.max != null ? "تا " + money(st.max) : ""}`.replace(/\s+/g, " ").trim());
    if (st.avail) add("avail", "فقط موجود");
    if (st.disc) add("disc", "تخفیف‌دار");
    box.innerHTML = c.length ? c.join("") + '<button type="button" class="tag clear" data-reset>حذف همه</button>' : "";
    box.hidden = !c.length;
    const n = c.length; const dot = $("#filterN"); dot.hidden = !n; dot.textContent = fa(n);
  };

  if (page === "search" && st.q) $("#q").value = st.q;        // عبارت جستجو در کادر هدر بماند
  let first = true;
  function update(keepScroll) {
    const list = bad ? [] : visible().sort(sorters[st.sort]);
    list.sort((a, b) => (b.avail - a.avail) || 0);          // ناموجودها آخر (ترتیب بقیه حفظ می‌شود)
    const total = Math.max(1, Math.ceil(list.length / PER));
    st.page = Math.min(st.page, total);
    const items = list.slice((st.page - 1) * PER, st.page * PER);
    crumbs(); heading(); renderChips(); renderCats(); renderBrands(); renderPrice(); activeChips();
    $("#fAvail").checked = st.avail; $("#fDisc").checked = st.disc;
    grid.innerHTML = items.map(S.card).join(""); grid.hidden = !items.length;
    $("#resCount").textContent = list.length ? `${fa(list.length)} کالا${total > 1 ? "، صفحه‌ی " + fa(st.page) + " از " + fa(total) : ""}` : "۰ کالا";
    $$("[data-sort]").forEach(b => b.setAttribute("aria-pressed", b.dataset.sort === st.sort));
    $("#sortLabel").textContent = SORTS[st.sort];
    $$('input[name="sortRadio"]').forEach(r => r.checked = r.value === st.sort);
    $("#fApply").textContent = list.length ? `نمایش ${fa(list.length)} کالا` : "کالایی پیدا نشد";
    $(".list-layout").classList.toggle("no-hit", page === "search" && !base.length);   // هیچ کالایی با این عبارت نیست: سایدبار و نوار ابزار بی‌معنی است
    renderEmpty(list.length); renderPager(list.length ? total : 0); sync();
    if (!first && !keepScroll) { const top = $(".toolbar").getBoundingClientRect().top + scrollY - (document.getElementById("header").offsetHeight + 12); if (scrollY > top) scrollTo({ top, behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }); }
    first = false;
  }
  const reset = () => { st.s = ""; if (page !== "category") st.c = ""; st.brands.clear(); st.min = st.max = null; st.avail = st.disc = false; st.page = 1; update(); };

  /* ---------- رویدادها ---------- */
  document.addEventListener("click", e => {
    const t = e.target;
    const sort = t.closest("[data-sort]"); if (sort) { st.sort = sort.dataset.sort; st.page = 1; update(true); return; }
    const pg = t.closest(".pg[data-page]"); if (pg && !pg.disabled) { st.page = Number(pg.dataset.page); update(); return; }
    const sub = t.closest("[data-sub]"); if (sub) { st.s = sub.dataset.sub; st.page = 1; update(true); return; }
    const bc = t.closest("[data-brandchip]"); if (bc) { st.brands.clear(); if (bc.dataset.brandchip) st.brands.add(bc.dataset.brandchip); st.page = 1; update(true); return; }
    if (t.closest("[data-reset]")) { reset(); return; }
    const rm = t.closest("[data-rm]");
    if (rm) {
      const k = rm.dataset.rm;
      if (k === "s") st.s = ""; else if (k === "c") st.c = ""; else if (k === "price") st.min = st.max = null;
      else if (k === "avail") st.avail = false; else if (k === "disc") st.disc = false; else if (k.startsWith("b:")) st.brands.delete(k.slice(2));
      st.page = 1; update(true);
    }
  });
  fCats.addEventListener("change", e => { st.c = e.target.value; st.s = ""; st.page = 1; update(true); });
  fBrands.addEventListener("change", e => { e.target.checked ? st.brands.add(e.target.value) : st.brands.delete(e.target.value); st.page = 1; update(true); });
  brandMore.addEventListener("click", () => { brandsOpen = !brandsOpen; renderBrands(); });
  $("#fAvail").addEventListener("change", e => { st.avail = e.target.checked; st.page = 1; update(true); });
  $("#fDisc").addEventListener("change", e => { st.disc = e.target.checked; st.page = 1; update(true); });
  $("#fReset").addEventListener("click", reset);

  /* ---------- شیت‌های موبایل (dialog) ---------- */
  const fSheet = $("#filterSheet"), sSheet = $("#sortSheet");
  const lightDismiss = d => { if (!("closedBy" in HTMLDialogElement.prototype)) d.addEventListener("click", e => { if (e.target !== d) return; const r = d.getBoundingClientRect(); if (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right) d.close(); }); };
  [fSheet, sSheet].forEach(d => { lightDismiss(d); $$("[data-close]", d).forEach(b => b.addEventListener("click", () => d.close())); });
  let opener;
  $("#openFilters").addEventListener("click", e => { opener = e.currentTarget; fSheet.showModal(); fSheet.focus({ preventScroll: true }); });
  $("#openSort").addEventListener("click", e => { opener = e.currentTarget; sSheet.showModal(); sSheet.focus({ preventScroll: true }); });
  [fSheet, sSheet].forEach(d => d.addEventListener("close", () => opener?.focus({ preventScroll: true })));
  $$('input[name="sortRadio"]').forEach(r => r.addEventListener("change", () => { st.sort = r.value; st.page = 1; sSheet.close(); update(true); }));
  desktop.addEventListener("change", () => { if (fSheet.open) fSheet.close(); if (sSheet.open) sSheet.close(); });
  // هدر چسبان: ارتفاعش را برای نوار ابزار موبایل بخوانیم
  const hh = () => document.documentElement.style.setProperty("--hh", document.getElementById("header").offsetHeight + "px");
  hh(); addEventListener("resize", hh);
  // دسکتاپ: دیالوگ فیلتر همیشه باز دیده می‌شود، پس گروه‌ها در موبایل بسته شروع نمی‌شوند
  update();
})();
