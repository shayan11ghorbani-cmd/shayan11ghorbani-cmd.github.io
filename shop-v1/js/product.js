/* جزئیات کالا: product.html?id=شماره — همه‌چیز از js/data.js ساخته می‌شود */
(() => {
  const S = window.Shop; if (!S) return;
  const { fa, money, esc, ic } = S;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = $("#pdp"), crumbsEl = $("#crumbs");
  const reduce = matchMedia("(prefers-reduced-motion:reduce)");
  const id = parseInt(S.toEn(new URLSearchParams(location.search).get("id") || ""), 10);
  const p = S.byId.get(id);

  if (!p) {
    document.title = "کالا پیدا نشد | نام فروشگاه";
    crumbsEl.innerHTML = '<li><a href="index.html">خانه</a></li><li><span aria-current="page">کالا پیدا نشد</span></li>';
    root.innerHTML = `<div class="wrap"><div class="empty"><svg class="empty-art" viewBox="0 0 160 120" aria-hidden="true"><rect x="22" y="44" width="92" height="62" rx="10" fill="#EFEAE4"/><path d="M22 58h92" stroke="#E6E4DD" stroke-width="2"/><circle cx="106" cy="42" r="26" fill="#fff" stroke="#0F7656" stroke-width="5"/><path d="m125 61 18 18" stroke="#0F7656" stroke-width="7" stroke-linecap="round"/></svg><h1 class="h2like">این کالا پیدا نشد</h1><p>ممکن است از فروشگاه حذف شده باشد یا نشانی ناقص باشد.</p><div class="empty-actions"><a class="btn" href="products.html">دیدن همه‌ی کالاها</a></div></div></div>`;
    return;
  }

  const cat = S.cats.get(p.cat), sub = cat.subs.find(x => x.slug === p.sub), brand = S.brands.get(p.brand);
  const colors = p.colors || [], sizes = p.opt ? p.opt.items : [];
  const st = { color: 0, size: 0, qty: 1, gal: 0 };
  const baseImg = () => (colors[st.color] && colors[st.color].img) || p.img;
  // نماهای نزدیک از همان عکس: [بزرگ‌نمایی، نقطه‌ی مرکز]
  const VIEWS = [[1, "50% 50%"], [1.5, "50% 45%"], [1.95, "50% 58%"]];
  const maxQty = Math.min(10, p.stock);
  const guarantee = ["digital", "appliances", "tools"].includes(p.cat) ? "۱۸ ماه گارانتی تعویض" : "ضمانت اصالت و سلامت فیزیکی کالا";

  document.title = `${p.name} | نام فروشگاه`;
  $('meta[name="description"]')?.setAttribute("content", `${p.name}؛ قیمت، مشخصات فنی و نظر خریداران`);
  crumbsEl.innerHTML = `<li><a href="index.html">خانه</a></li><li><a href="category.html?c=${cat.slug}">${esc(cat.name)}</a></li><li><a href="category.html?c=${cat.slug}&s=${sub.slug}">${esc(sub.name)}</a></li><li><span aria-current="page">${esc(p.name)}</span></li>`;
  const ld = document.createElement("script"); ld.type = "application/ld+json";
  ld.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "Product", name: p.name, brand: { "@type": "Brand", name: brand.en || brand.name }, aggregateRating: { "@type": "AggregateRating", ratingValue: p.rating, reviewCount: p.reviews }, offers: { "@type": "Offer", priceCurrency: "IRR", price: p.price * 10, availability: p.avail ? "https://schema.org/InStock" : "https://schema.org/OutOfStock" } });
  document.head.appendChild(ld);

  /* ---------- قالب ---------- */
  const slideHTML = (i, src) => `<div class="g-slide" role="group" aria-roledescription="اسلاید" aria-label="تصویر ${fa(i + 1)} از ${fa(VIEWS.length)}"><button class="g-btn" type="button" data-open="${i}" aria-label="بزرگ‌نمایی تصویر ${fa(i + 1)}"><span class="zoomer"><img src="${src}" alt="${i === 0 ? esc(p.name) : ""}" width="640" height="640" style="--z:${VIEWS[i][0]};--o:${VIEWS[i][1]}"${i ? ' loading="lazy"' : ' fetchpriority="high"'}></span></button></div>`;
  const thumbHTML = (i, src) => `<button class="g-thumb" type="button" data-thumb="${i}" aria-label="نمایش تصویر ${fa(i + 1)}" aria-current="${i === 0}"><img src="${src}" alt="" width="96" height="96" style="--z:${VIEWS[i][0]};--o:${VIEWS[i][1]}" loading="lazy"></button>`;
  const priceHTML = qty => `${p.off ? `<div class="pb-old"><span class="off">${fa(p.off)}٪</span><del class="old">${money(p.old)}</del></div>` : ""}<div class="pb-price"><span class="price">${money(p.price)}</span><span class="toman">تومان</span></div>${qty > 1 ? `<p class="pb-sum">جمع ${fa(qty)} عدد: <b>${money(p.price * qty)}</b> تومان</p>` : ""}`;

  const dist = (() => { // توزیع ستاره‌ها طوری که میانگین برابر امتیاز کالا شود
    const mean = l => { const w = [1, 2, 3, 4, 5].map(k => Math.exp(l * k)), t = w.reduce((a, b) => a + b); return w.reduce((a, x, i) => a + x * (i + 1), 0) / t; };
    let a = 0, b = 6; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; mean(m) < p.rating ? a = m : b = m; }
    const w = [1, 2, 3, 4, 5].map(k => Math.exp(((a + b) / 2) * k)), t = w.reduce((x, y) => x + y);
    return w.map(x => x / t).reverse();   // ۵ تا ۱
  })();
  const KEYR = "shop.reviews." + p.id;
  const userRev = () => { try { return JSON.parse(localStorage.getItem(KEYR) || "[]"); } catch (e) { return []; } };
  const stars = n => `<span class="stars" role="img" aria-label="${fa(n)} از ۵">${[1, 2, 3, 4, 5].map(k => `<svg class="ico${k <= n ? " on" : ""}" viewBox="0 0 24 24" aria-hidden="true">${S.icons.star}</svg>`).join("")}</span>`;
  const reviewHTML = ([name, date, rate, text, mine]) => `<li class="rv"><div class="rv-top"><b>${esc(name)}</b>${mine ? '<span class="rv-mine">نظر شما</span>' : ""}<time>${esc(date)}</time>${stars(rate)}</div><p>${esc(text)}</p></li>`;

  const related = S.products.filter(x => x.id !== p.id && x.cat === p.cat).sort((a, b) => ((b.sub === p.sub) - (a.sub === p.sub)) || b.views - a.views).slice(0, 10);
  const sample = S.data.reviews[p.cat] || [];

  root.innerHTML = `<div class="wrap">
<section class="pdp" aria-labelledby="pdpTitle" data-pdp data-product-id="${p.id}">
  <div class="pdp-gallery">
    <div class="gal">
      <div class="g-thumbs" id="gThumbs" role="group" aria-label="تصویرهای کالا">${VIEWS.map((v, i) => thumbHTML(i, S.img(baseImg()))).join("")}</div>
      <div class="g-main">
        <div class="g-track" id="gTrack" tabindex="0" role="region" aria-roledescription="گالری" aria-label="تصویرهای ${esc(p.name)}">${VIEWS.map((v, i) => slideHTML(i, S.img(baseImg()))).join("")}</div>
        ${p.off ? `<span class="off g-off">${fa(p.off)}٪ تخفیف</span>` : ""}
        <button class="fav g-fav" type="button" aria-label="افزودن به علاقه‌مندی‌ها" aria-pressed="false">${ic("heart")}</button>
        <span class="g-hint" aria-hidden="true">${ic("zoom")}برای بزرگ‌نمایی کلیک کنید</span>
        <div class="g-dots" id="gDots" aria-hidden="true">${VIEWS.map((v, i) => `<i${i ? "" : ' class="on"'}></i>`).join("")}</div>
      </div>
    </div>
  </div>

  <div class="pdp-info">
    <p class="pdp-top"><a href="category.html?c=${cat.slug}">${esc(cat.name)}</a><span aria-hidden="true">/</span><a href="products.html?brand=${brand.slug}">${esc(brand.name)}${brand.en ? ` <span dir="ltr">${esc(brand.en)}</span>` : ""}</a></p>
    <h1 id="pdpTitle">${esc(p.name)}</h1>
    <div class="pdp-meta">
      <a class="pdp-rate" href="#tab-reviews" data-goto="reviews">${ic("star")}<b>${fa(p.rating).replace(".", "٫")}</b><span>(${fa(p.reviews)} نظر)</span></a>
      <span class="pdp-sku">کد کالا: ${fa(p.id)}</span>
      <span class="pdp-stock ${p.avail ? (p.stock <= 5 ? "low" : "ok") : "out"}">${p.avail ? (p.stock <= 5 ? `فقط ${fa(p.stock)} عدد مانده` : "موجود در انبار") : "ناموجود"}</span>
    </div>
    ${colors.length > 1 ? `<fieldset class="opt-group"><legend>رنگ: <b id="colorName">${esc(colors[0].n)}</b></legend><div class="swatches" role="radiogroup" aria-label="رنگ">${colors.map((c, i) => `<button type="button" role="radio" class="sw" data-color="${i}" aria-checked="${i === 0}" aria-label="${esc(c.n)}" style="--c:${c.h}"><span></span></button>`).join("")}</div></fieldset>` : ""}
    ${sizes.length ? `<fieldset class="opt-group"><legend>${esc(p.opt.label)}: <b id="sizeName">${sizes[0]}</b></legend><div class="sizes" role="radiogroup" aria-label="${esc(p.opt.label)}">${sizes.map((z, i) => `<button type="button" role="radio" class="sz" data-size="${i}" aria-checked="${i === 0}">${z}</button>`).join("")}</div></fieldset>` : ""}
    <ul class="pdp-points">${p.points.map(x => `<li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${S.icons.check}</svg>${esc(x)}</li>`).join("")}</ul>
  </div>

  <aside class="buybox" aria-label="خرید">
    <div class="bb-buy">
      <div class="bb-price" id="bbPrice" aria-live="polite">${priceHTML(1)}</div>
      ${p.avail ? `<div class="bb-row">
        <div class="stepper" role="group" aria-label="تعداد">
          <button type="button" id="qMinus" aria-label="کم کردن تعداد" disabled>${ic("minus")}</button>
          <output id="qVal" aria-live="polite">۱</output>
          <button type="button" id="qPlus" aria-label="زیاد کردن تعداد"${maxQty <= 1 ? " disabled" : ""}>${ic("plus")}</button>
        </div>
        <button class="btn add-main" type="button" id="addMain">${ic("cart")}<span>افزودن به سبد</span></button>
      </div>` : `<div class="bb-out"><b>موجودی این کالا تمام شده</b><p>کالاهای مشابه در همین دسته را ببینید.</p><a class="btn" href="category.html?c=${cat.slug}">کالاهای ${esc(cat.name)}</a></div>`}
    </div>
    <ul class="bb-list">
      <li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${S.icons.store}</svg><div><b>فروشنده: نام فروشگاه</b><span>ارسال از انبار تهران</span></div></li>
      <li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${S.icons.shield}</svg><div><b>${guarantee}</b><span>با فاکتور رسمی</span></div></li>
      <li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${S.icons.truck}</svg><div><b>تهران همان روز، شهرستان ۲ تا ۴ روز کاری</b><span id="shipNote"></span></div></li>
      <li><svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${S.icons.ret}</svg><div><b>۷ روز ضمانت بازگشت</b><span>اگر کالا با توضیحات نخواند</span></div></li>
    </ul>
  </aside>
</section>

<section class="pdp-tabs" aria-label="اطلاعات کالا">
  <div class="tabs" role="tablist" aria-label="بخش‌های اطلاعات">
    <button type="button" role="tab" id="tab-intro" aria-controls="panel-intro" aria-selected="true">معرفی</button>
    <button type="button" role="tab" id="tab-specs" aria-controls="panel-specs" aria-selected="false" tabindex="-1">مشخصات فنی</button>
    <button type="button" role="tab" id="tab-reviews" aria-controls="panel-reviews" aria-selected="false" tabindex="-1">نظرات کاربران <i>${fa(p.reviews + userRev().length)}</i></button>
  </div>
  <div class="panel" id="panel-intro" role="tabpanel" aria-labelledby="tab-intro" tabindex="0">
    <p class="lead">${esc(p.intro)}</p>
    <ul class="intro-pts">${p.points.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
  </div>
  <div class="panel" id="panel-specs" role="tabpanel" aria-labelledby="tab-specs" tabindex="0" hidden>
    <table class="specs"><caption class="sr-only">مشخصات فنی ${esc(p.name)}</caption><tbody>${[["برند", brand.name + (brand.en ? " (" + brand.en + ")" : "")], ...p.specs].map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join("")}</tbody></table>
  </div>
  <div class="panel" id="panel-reviews" role="tabpanel" aria-labelledby="tab-reviews" tabindex="0" hidden>
    <div class="rv-wrap">
      <div class="rv-side">
        <form class="rv-form" id="rvForm" novalidate>
          <h3>نظر خودتان را بنویسید</h3>
          <div class="rv-rate-row"><span id="rateLbl">امتیاز شما</span>
            <div class="rv-rate" role="radiogroup" aria-labelledby="rateLbl">${[5, 4, 3, 2, 1].map(n => `<input type="radio" name="rate" id="rt${n}" value="${n}"><label for="rt${n}" title="${fa(n)} ستاره"><span class="sr-only">${fa(n)} ستاره</span><svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${S.icons.star}</svg></label>`).join("")}</div>
          </div>
          <div class="fld"><label for="rvName">نام</label><input id="rvName" name="name" maxlength="40" autocomplete="given-name" placeholder="مثلاً علی"></div>
          <div class="fld"><label for="rvText">نظر شما</label><textarea id="rvText" name="text" rows="4" maxlength="600" placeholder="از کیفیت، بسته‌بندی یا ارسال بنویسید"></textarea></div>
          <p class="field-err" id="rvErr" role="alert"></p>
          <button class="btn" type="submit">ثبت نظر</button>
        </form>
      <div class="rv-sum">
        <div class="rv-big"><b>${fa(p.rating).replace(".", "٫")}</b><span>از ۵</span></div>
        ${stars(Math.round(p.rating))}<p>بر اساس ${fa(p.reviews)} نظر</p>
        <ul class="rv-bars">${dist.map((v, i) => `<li><span>${fa(5 - i)}</span>${ic("star")}<i style="--w:${Math.round(v * 100)}%"></i><em>${fa(Math.round(v * 100))}٪</em></li>`).join("")}</ul>
      </div>
      </div>
      <div class="rv-main">
        <ul class="rv-list" id="rvList">${userRev().map(r => reviewHTML([...r, true])).join("")}${sample.map(reviewHTML).join("")}</ul>
      </div>
    </div>
  </div>
</section>

${related.length ? `<section class="rel" aria-labelledby="relH">
  <div class="sec-head"><div><h2 id="relH">کالاهای مرتبط</h2><p>از همین دسته‌ی ${esc(cat.name)}</p></div><div class="rel-nav"><button type="button" class="deals-nav prev" aria-label="قبلی">${ic("cr")}</button><button type="button" class="deals-nav next" aria-label="بعدی">${ic("cl")}</button></div></div>
  <div class="rel-track" id="relTrack" tabindex="0" aria-label="فهرست کالاهای مرتبط">${related.map(S.card).join("")}</div>
</section>` : ""}
</div>
<div class="buy-bar" id="buyBar" role="region" aria-label="خرید سریع">
  <div class="bar-price" id="barPrice"></div>
  ${p.avail ? `<button class="btn" type="button" id="addBar">${ic("cart")}<span>افزودن به سبد</span></button>` : `<span class="bar-out">ناموجود</span>`}
</div>`;

  /* ---------- قیمت و تعداد ---------- */
  const bbPrice = $("#bbPrice"), barPrice = $("#barPrice"), ship = $("#shipNote");
  const paintPrice = () => {
    bbPrice.innerHTML = priceHTML(st.qty);
    barPrice.innerHTML = `${p.off ? `<del class="old">${money(p.old)}</del>` : ""}<span><span class="price">${money(p.price * st.qty)}</span><span class="toman">تومان</span></span>`;
    ship.textContent = p.price * st.qty >= 1000000 ? "ارسال این سفارش رایگان است" : "هزینه‌ی ارسال هنگام تسویه حساب مشخص می‌شود";
  };
  paintPrice();
  const qVal = $("#qVal"), qMinus = $("#qMinus"), qPlus = $("#qPlus");
  const setQty = n => { st.qty = Math.min(maxQty, Math.max(1, n)); qVal.textContent = fa(st.qty); qMinus.disabled = st.qty <= 1; qPlus.disabled = st.qty >= maxQty; paintPrice(); };
  qMinus?.addEventListener("click", () => setQty(st.qty - 1));
  qPlus?.addEventListener("click", () => setQty(st.qty + 1));

  const addBtns = [$("#addMain"), $("#addBar")].filter(Boolean);
  const add = () => {
    const ok = S.cart.add(p.id, { qty: st.qty, color: colors.length > 1 ? colors[st.color].n : "", size: sizes.length ? sizes[st.size] : "" });
    if (!ok) return;
    S.say(st.qty > 1 ? `${fa(st.qty)} عدد به سبد خرید اضافه شد` : "به سبد خرید اضافه شد");
    addBtns.forEach(b => { b.classList.add("done"); const t = $("span", b); t.dataset.t = t.dataset.t || t.textContent; t.textContent = "به سبد اضافه شد"; });
    clearTimeout(add.t); add.t = setTimeout(() => addBtns.forEach(b => { b.classList.remove("done"); const t = $("span", b); t.textContent = t.dataset.t; }), 1800);
  };
  addBtns.forEach(b => b.addEventListener("click", add));

  /* ---------- رنگ و سایز ---------- */
  const track = $("#gTrack"), thumbs = $$(".g-thumb"), dots = $$("#gDots i");
  const radio = (sel, attr, cb) => $$(sel).forEach(b => b.addEventListener("click", () => { $$(sel).forEach(x => x.setAttribute("aria-checked", x === b)); cb(Number(b.dataset[attr])); }));
  const arrowRadios = grp => grp?.addEventListener("keydown", e => {
    if (!["ArrowRight", "ArrowLeft"].includes(e.key)) return;
    const r = $$('[role="radio"]', grp), i = r.indexOf(document.activeElement); if (i < 0) return;
    e.preventDefault(); const n = r[(i + (e.key === "ArrowLeft" ? 1 : -1) + r.length) % r.length]; n.focus(); n.click();
  });
  $$('[role="radiogroup"]').forEach(arrowRadios);
  radio(".sw", "color", i => {
    st.color = i; $("#colorName").textContent = colors[i].n;
    const src = S.img(baseImg());
    $$("img", track).forEach(im => im.src = src); thumbs.forEach(t => $("img", t).src = src);
  });
  radio(".sz", "size", i => { st.size = i; $("#sizeName").textContent = sizes[i]; });

  /* ---------- گالری ---------- */
  const slides = $$(".g-slide", track);
  const mark = i => { st.gal = i; thumbs.forEach((t, k) => t.setAttribute("aria-current", k === i)); dots.forEach((d, k) => d.classList.toggle("on", k === i)); };
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && e.intersectionRatio > .6) mark(slides.indexOf(e.target)); }), { root: track, threshold: [.6] });
  slides.forEach(s => io.observe(s));
  const goTo = i => { mark(i); slides[i].scrollIntoView({ behavior: reduce.matches ? "auto" : "smooth", inline: "center", block: "nearest" }); };
  thumbs.forEach((t, i) => t.addEventListener("click", () => goTo(i)));
  track.addEventListener("keydown", e => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); goTo(Math.min(slides.length - 1, Math.max(0, st.gal + (e.key === "ArrowLeft" ? 1 : -1)))); } });
  // ذره‌بین هنگام هاور (فقط ماوس)
  if (matchMedia("(hover:hover) and (pointer:fine)").matches) {
    track.addEventListener("pointermove", e => {
      const s = e.target.closest(".g-slide"); if (!s) return; const z = $(".zoomer", s), r = s.getBoundingClientRect();
      z.style.setProperty("--hx", ((e.clientX - r.left) / r.width * 100).toFixed(1) + "%"); z.style.setProperty("--hy", ((e.clientY - r.top) / r.height * 100).toFixed(1) + "%"); s.classList.add("lens");
    });
    track.addEventListener("pointerleave", () => $$(".lens", track).forEach(s => s.classList.remove("lens")));
  }

  /* ---------- لایت‌باکس ---------- */
  const lb = $("#lightbox"), lbImg = $("#lbImg"), lbStage = $("#lbStage"), lbCount = $("#lbCount"), lbZoom = $("#lbZoom");
  let li = 0, lzoom = false;
  const lbShow = i => {
    li = (i + VIEWS.length) % VIEWS.length; lzoom = false; lbStage.classList.remove("zoomed");
    lbImg.src = S.img(baseImg()); lbImg.alt = `${p.name}، تصویر ${fa(li + 1)}`;
    lbImg.style.setProperty("--z", VIEWS[li][0]); lbImg.style.setProperty("--o", VIEWS[li][1]);
    lbImg.style.removeProperty("--hx"); lbImg.style.removeProperty("--hy");
    lbCount.textContent = `${fa(li + 1)} از ${fa(VIEWS.length)}`; lbZoom.setAttribute("aria-pressed", "false");
  };
  let opener;
  track.addEventListener("click", e => { const b = e.target.closest("[data-open]"); if (!b) return; opener = b; lbShow(Number(b.dataset.open)); lb.showModal(); lb.focus({ preventScroll: true }); });
  $(".lb-close", lb).addEventListener("click", () => lb.close());
  $(".lb-prev", lb).addEventListener("click", () => lbShow(li - 1));   // در RTL پیکان راست = قبلی
  $(".lb-next", lb).addEventListener("click", () => lbShow(li + 1));
  lb.addEventListener("close", () => { goTo(li); opener?.focus({ preventScroll: true }); });
  lb.addEventListener("keydown", e => { if (e.key === "ArrowRight") lbShow(li - 1); if (e.key === "ArrowLeft") lbShow(li + 1); });
  const toggleZoom = () => { lzoom = !lzoom; lbStage.classList.toggle("zoomed", lzoom); lbZoom.setAttribute("aria-pressed", lzoom); };
  lbStage.addEventListener("click", toggleZoom); lbZoom.addEventListener("click", toggleZoom);
  lbStage.addEventListener("pointermove", e => { if (!lzoom) return; const r = lbStage.getBoundingClientRect(); lbImg.style.setProperty("--hx", ((e.clientX - r.left) / r.width * 100) + "%"); lbImg.style.setProperty("--hy", ((e.clientY - r.top) / r.height * 100) + "%"); });
  if (!("closedBy" in HTMLDialogElement.prototype)) lb.addEventListener("click", e => { if (e.target === lb) lb.close(); });

  /* ---------- تب‌ها ---------- */
  const tabs = $$('[role="tab"]');
  const showTab = (t, focus) => {
    tabs.forEach(x => { const on = x === t; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1; $("#" + x.getAttribute("aria-controls")).hidden = !on; });
    if (focus) t.focus();
  };
  tabs.forEach(t => t.addEventListener("click", () => showTab(t)));
  $(".tabs").addEventListener("keydown", e => {
    const i = tabs.indexOf(document.activeElement); if (i < 0) return;
    if (e.key === "ArrowLeft") { e.preventDefault(); showTab(tabs[(i + 1) % tabs.length], true); }
    if (e.key === "ArrowRight") { e.preventDefault(); showTab(tabs[(i + tabs.length - 1) % tabs.length], true); }
    if (e.key === "Home") { e.preventDefault(); showTab(tabs[0], true); }
    if (e.key === "End") { e.preventDefault(); showTab(tabs[tabs.length - 1], true); }
  });
  $("[data-goto]")?.addEventListener("click", e => { e.preventDefault(); showTab($("#tab-reviews")); $("#tab-reviews").scrollIntoView({ behavior: reduce.matches ? "auto" : "smooth", block: "start" }); });
  if (location.hash === "#tab-reviews") showTab($("#tab-reviews"));

  /* ---------- فرم نظر ---------- */
  const form = $("#rvForm"), err = $("#rvErr");
  form.addEventListener("submit", e => {
    e.preventDefault();
    const rate = form.rate.value, text = form.text.value.trim(), name = form.name.value.trim() || "کاربر";
    if (!rate) { err.textContent = "یک امتیاز از ۱ تا ۵ انتخاب کنید."; return; }
    if (text.length < 5) { err.textContent = "چند کلمه درباره‌ی کالا بنویسید."; form.text.focus(); return; }
    err.textContent = "";
    const rec = [name, "همین حالا", Number(rate), text];
    try { localStorage.setItem(KEYR, JSON.stringify([rec, ...userRev()])); } catch (x) { /* حالت خصوصی */ }
    $("#rvList").insertAdjacentHTML("afterbegin", reviewHTML([...rec, true]));
    form.reset(); S.say("نظر شما ثبت شد");
  });

  /* ---------- اسلایدر مرتبط‌ها ---------- */
  const rel = $("#relTrack");
  if (rel) {
    const by = d => rel.scrollBy({ left: -d * rel.clientWidth * .8, behavior: reduce.matches ? "auto" : "smooth" });
    $(".rel-nav .prev").addEventListener("click", () => by(-1)); $(".rel-nav .next").addEventListener("click", () => by(1));
    const upd = () => { const m = rel.scrollWidth - rel.clientWidth, p0 = Math.abs(rel.scrollLeft); $(".rel-nav .prev").disabled = p0 <= 4; $(".rel-nav .next").disabled = p0 >= m - 4; };
    rel.addEventListener("scroll", upd, { passive: true }); addEventListener("resize", upd); upd();
  }
})();
