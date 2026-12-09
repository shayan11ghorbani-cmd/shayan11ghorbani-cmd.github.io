/* مسیر خرید و شگفت‌انگیزها: amazing.html، address.html، checkout.html، review-order.html، payment.html
   همه‌چیز فعلاً در localStorage است. نقطه‌های اتصال به بک‌اند با «API:» علامت خورده‌اند:
   - آدرس‌ها:  GET/POST/PUT/DELETE /api/addresses        (تابع‌های addr.*)
   - سفارش:    POST /api/orders  → { code }               (تابع createOrder)
   - پرداخت:   POST /api/payments/start → { redirectUrl }  (تابع startPayment) و برگشت از بانک به payment.html?o=کد&status=ok|fail
   - کد تخفیف: POST /api/coupons/check                    (تابع checkCoupon) */
(() => {
  const S = window.Shop; if (!S) return;
  const { fa, money, esc, ic, store } = S;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const page = document.querySelector("main")?.dataset.page;
  if (!S.guard()) return;
  const FREE_SHIP = 1000000;
  const tmn = n => `<b>${money(n)}</b> <small>تومان</small>`;
  const row = (k, v, cls = "") => `<div class="sum-row ${cls}"><dt>${k}</dt><dd>${v}</dd></div>`;
  const toEn = s => S.toEn(s).replace(/[^\d]/g, "");
  const live = msg => { const l = $("#flowLive"); if (l) l.textContent = msg; };

  /* ---------- شگفت‌انگیزها ---------- */
  if (page === "amazing") {
    const all = S.products.filter(p => p.old && p.avail);
    $("#amzCount").textContent = fa(all.length);
    const cats = [...new Set(all.map(p => p.cat))].map(c => S.cats.get(c)).filter(Boolean);
    $("#amzCats").innerHTML = `<button class="chip" type="button" data-cat="" aria-pressed="true">همه <i>${fa(all.length)}</i></button>` +
      cats.map(c => `<button class="chip" type="button" data-cat="${c.slug}" aria-pressed="false">${esc(c.short || c.name)} <i>${fa(all.filter(p => p.cat === c.slug).length)}</i></button>`).join("");
    let sort = "off", cat = "";
    const SORT = { off: (a, b) => b.off - a.off, cheap: (a, b) => a.price - b.price, best: (a, b) => (b.sold || b.reviews) - (a.sold || a.reviews), rate: (a, b) => b.rating - a.rating };
    const draw = () => { $("#amzGrid").innerHTML = all.filter(p => !cat || p.cat === cat).sort(SORT[sort]).map(S.card).join(""); };
    document.addEventListener("click", e => {
      const b = e.target.closest(".amz-tools .chip"); if (!b) return;
      const grp = b.parentElement; $$(".chip", grp).forEach(x => x.setAttribute("aria-pressed", x === b));
      if (b.dataset.sort) sort = b.dataset.sort; else cat = b.dataset.cat; draw();
    });
    draw();
    // موبایل: محوشدگی لبه‌ی چپ فقط وقتی دکمه‌ی دیگری برای اسکرول مانده باشد
    const cc = $("#amzCats"), fade = () => cc.classList.toggle("is-end", cc.scrollWidth - cc.clientWidth - Math.abs(cc.scrollLeft) < 2);
    cc.addEventListener("scroll", fade, { passive: true }); window.addEventListener("resize", fade); fade();
    return;
  }

  /* ---------- داده‌های مشترک مسیر خرید ---------- */
  const lines = () => S.cart.items().map(it => {
    const p = S.byId.get(it.id), col = (p.colors || []).find(c => c.n === it.color);
    return { id: p.id, name: p.name, qty: it.qty, price: p.price, old: p.old || 0, color: it.color, size: it.size, opt: p.opt ? p.opt.label : "سایز", img: (col && col.img) || p.img };
  });
  // API: آدرس‌ها
  const addr = {
    list: () => store.get("shop.addr.v1", []),
    save: list => store.set("shop.addr.v1", list),
    sel: () => { const l = addr.list(), id = store.get("shop.addr.sel", ""); return l.find(a => a.id === id) || l[0] || null; },
    pick: id => store.set("shop.addr.sel", id)
  };
  const co = () => Object.assign({ ship: "post", day: "", slot: "" }, store.get("shop.co.v1", {}));
  const SHIP = {
    post: { t: "پست پیشتاز", d: "تحویل ۳ تا ۵ روز کاری بعد از ثبت؛ همه‌ی شهرها", cost: pay => pay >= FREE_SHIP ? 0 : 49000 },
    express: { t: "پیک فروشگاه", d: "تحویل در روز و ساعتی که انتخاب می‌کنید؛ فقط تهران و کرج", cost: () => 69000, only: ["تهران", "البرز"] }
  };
  const SLOTS = ["۹ تا ۱۲", "۱۲ تا ۱۵", "۱۵ تا ۱۸", "۱۸ تا ۲۱"];
  const dayFmt = new Intl.DateTimeFormat("fa-IR-u-ca-persian", { weekday: "long" });
  const dateFmt = new Intl.DateTimeFormat("fa-IR-u-ca-persian", { day: "numeric", month: "long" });
  const days = from => { const out = []; const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + from);
    while (out.length < 5) { if (d.getDay() !== 5) out.push({ k: d.toISOString().slice(0, 10), w: dayFmt.format(d), t: dateFmt.format(d) }); d.setDate(d.getDate() + 1); } return out; };
  const dayLabel = k => { if (!k) return ""; const d = new Date(k + "T12:00:00"); return `${dayFmt.format(d)} ${dateFmt.format(d)}`; };
  // API: کد تخفیف (نسخه‌ی نمایشی: کد YALDA05 پنج درصد، حداکثر ۱۵۰٬۰۰۰ تومان)
  const checkCoupon = (code, pay) => code === "YALDA05" ? { ok: true, off: Math.min(150000, Math.round(pay * 0.05 / 1000) * 1000), label: "کد یلدا" } : { ok: false };
  const totals = (L, c = co(), a = addr.sel()) => {
    const n = L.reduce((s, l) => s + l.qty, 0), full = L.reduce((s, l) => s + (l.old || l.price) * l.qty, 0), pay = L.reduce((s, l) => s + l.price * l.qty, 0);
    const shipOk = !SHIP[c.ship].only || (a && SHIP[c.ship].only.includes(a.province));
    const ship = SHIP[shipOk ? c.ship : "post"].cost(pay);
    const cp = store.get("shop.coupon", ""), cc = cp ? checkCoupon(cp, pay) : { ok: false };
    const coupon = cc.ok ? cc.off : 0;
    return { n, full, pay, off: full - pay, ship, coupon, couponCode: cc.ok ? cp : "", total: pay + ship - coupon };
  };
  const sumHTML = (T, { ship = true } = {}) =>
    row(`قیمت کالاها (${fa(T.n)})`, tmn(T.full)) +
    (T.off ? row("تخفیف کالاها", `<span class="neg">−${money(T.off)}</span> <small>تومان</small>`, "disc") : "") +
    (T.coupon ? row("کد تخفیف", `<span class="neg">−${money(T.coupon)}</span> <small>تومان</small>`, "disc") : "") +
    row("هزینه‌ی ارسال", !ship ? "<small>در مرحله‌ی بعد</small>" : T.ship ? tmn(T.ship) : '<b class="free">رایگان</b>') +
    row("مبلغ قابل پرداخت", tmn(ship ? T.total : T.pay - T.coupon), "total");
  const miniHTML = L => L.map(l => `<li class="mi"><img src="${S.img(l.img)}" alt="" width="64" height="64" loading="lazy" decoding="async">
    <div class="mi-t"><b>${esc(l.name)}</b><small>${[l.color && "رنگ: " + esc(l.color), l.size && esc(l.opt) + ": " + esc(l.size), fa(l.qty) + " عدد"].filter(Boolean).join(" · ")}</small></div>
    <div class="mi-p">${money(l.price * l.qty)}<small>تومان</small></div></li>`).join("");
  const addrHTML = a => `<div class="addr-card"><b>${esc(a.name)}</b><p>${esc(a.province)}، ${esc(a.city)}، ${esc(a.addr)}</p><small>کد پستی ${fa(a.postal)} · موبایل <span dir="ltr">${fa(a.mobile)}</span></small></div>`;
  const emptyCart = () => {
    const m = $("main .cart-layout"); if (!m) return;
    m.outerHTML = `<div class="empty"><span class="empty-ico">${ic("cart")}</span><h2>سبد خرید خالی است</h2><p>برای ادامه‌ی خرید، اول چند کالا به سبد اضافه کنید.</p><div class="empty-actions"><a class="btn" href="products.html">دیدن کالاها</a></div></div>`;
  };
  const sumBox = (T, btn, opt) => {
    $("#flowSum").innerHTML = `<h2>خلاصه‌ی سفارش</h2><dl>${sumHTML(T, opt)}</dl>${T.off + T.coupon ? `<p class="save-note">${money(T.off + T.coupon)} تومان در این خرید صرفه‌جویی کردید</p>` : ""}${btn}`;
  };

  /* ---------- انتخاب آدرس ---------- */
  if (page === "address") {
    if (!lines().length && !new URLSearchParams(location.search).has("manage")) { /* از پنل هم می‌شود آدرس‌ها را مدیریت کرد */ }
    const dlg = $("#addrSheet"), form = $("#addrForm"); let editing = "";
    const F = { name: $("#aName"), mobile: $("#aMobile"), province: $("#aProv"), city: $("#aCity"), addr: $("#aAddr"), postal: $("#aPostal") };
    const draw = () => {
      const L = addr.list(), cur = addr.sel(), items = lines();
      $("#addrEmpty").hidden = L.length > 0;
      $("#addrList").innerHTML = L.map(a => `<li><label class="addr"><input type="radio" name="addr" value="${a.id}"${cur && cur.id === a.id ? " checked" : ""}>
        <span class="addr-txt"><b>${esc(a.name)}</b><p>${esc(a.province)}، ${esc(a.city)}، ${esc(a.addr)}</p><small>کد پستی ${fa(a.postal)} · <span dir="ltr">${fa(a.mobile)}</span></small></span>
        <span class="addr-act"><button type="button" data-edit="${a.id}">ویرایش</button><button type="button" class="del" data-del="${a.id}">حذف</button></span></label></li>`).join("");
      if (!items.length) { $("#flowSum").innerHTML = `<h2>سبد خرید خالی است</h2><p class="sum-hint">آدرس‌ها ذخیره می‌شوند و در خرید بعدی آماده‌اند.</p><a class="btn wide ghost" href="products.html">دیدن کالاها</a>`; return; }
      sumBox(totals(items), `<a class="btn wide" id="toNext" href="checkout.html"${cur ? "" : ' aria-disabled="true" tabindex="-1"'}>ادامه و انتخاب زمان ارسال${ic("cl")}</a><p class="sum-hint">${cur ? "سفارش به آدرس انتخاب‌شده فرستاده می‌شود." : "برای ادامه یک آدرس اضافه کنید."}</p>`, { ship: false });
    };
    const open = a => {
      editing = a ? a.id : ""; form.reset(); Object.values(F).forEach(f => f.setAttribute("aria-invalid", "false")); $$(".field-err", form).forEach(p => p.textContent = "");
      $("#addrTitle").textContent = a ? "ویرایش آدرس" : "آدرس جدید";
      if (a) Object.keys(F).forEach(k => F[k].value = k === "postal" || k === "mobile" ? fa(a[k]) : a[k]);
      else { const u = S.user(); if (u) F.mobile.value = fa(u.phone); if (u && u.name) F.name.value = u.name; }
      dlg.showModal(); F.name.focus();
    };
    const err = (f, m) => { f.setAttribute("aria-invalid", m ? "true" : "false"); $("#" + f.id + "Err").textContent = m; return !m; };
    form.addEventListener("submit", e => {
      e.preventDefault();
      const v = { name: F.name.value.trim(), mobile: toEn(F.mobile.value).replace(/^(0098|98)/, "0"), province: F.province.value, city: F.city.value.trim(), addr: F.addr.value.trim(), postal: toEn(F.postal.value) };
      if (/^9\d{9}$/.test(v.mobile)) v.mobile = "0" + v.mobile;
      const ok = [err(F.name, v.name.length < 3 ? "نام تحویل‌گیرنده را کامل بنویسید." : ""),
        err(F.mobile, /^09\d{9}$/.test(v.mobile) ? "" : "شماره باید با ۰۹ شروع شود و ۱۱ رقم باشد."),
        err(F.province, v.province ? "" : "استان را انتخاب کنید."),
        err(F.city, v.city.length < 2 ? "شهر را بنویسید." : ""),
        err(F.addr, v.addr.length < 10 ? "نشانی را کامل‌تر بنویسید؛ خیابان، کوچه و پلاک." : ""),
        err(F.postal, /^\d{10}$/.test(v.postal) ? "" : "کد پستی ۱۰ رقم است.")];
      if (ok.includes(false)) { form.querySelector('[aria-invalid="true"]').focus(); return; }
      const L = addr.list();
      if (editing) Object.assign(L.find(a => a.id === editing), v); else { v.id = "a" + Date.now().toString(36); L.unshift(v); addr.pick(v.id); }
      addr.save(L); dlg.close(); draw(); S.say(editing ? "آدرس ویرایش شد" : "آدرس ذخیره و انتخاب شد"); live(editing ? "آدرس ویرایش شد" : "آدرس جدید انتخاب شد");
    });
    $$("[data-close]", dlg).forEach(b => b.addEventListener("click", () => dlg.close()));
    $("#addrNew").addEventListener("click", () => open());
    $("#addrList").addEventListener("click", e => {
      const ed = e.target.closest("[data-edit]"), del = e.target.closest("[data-del]");
      if (ed) { e.preventDefault(); open(addr.list().find(a => a.id === ed.dataset.edit)); }
      if (del) { e.preventDefault(); if (!confirm("این آدرس حذف شود؟")) return; addr.save(addr.list().filter(a => a.id !== del.dataset.del)); draw(); S.say("آدرس حذف شد"); }
    });
    $("#addrList").addEventListener("change", e => { if (e.target.name === "addr") { addr.pick(e.target.value); draw(); live("آدرس انتخاب شد"); $(`input[value="${e.target.value}"]`)?.focus(); } });
    draw(); if (!addr.list().length && lines().length) setTimeout(() => open(), 50);
    return;
  }

  const L = lines();
  if (page !== "payment" && !L.length) { emptyCart(); return; }
  const A = addr.sel();
  if ((page === "checkout" || page === "review") && !A) { location.replace("address.html"); return; }

  /* ---------- تکمیل خرید ---------- */
  if (page === "checkout") {
    $("#coAddr").innerHTML = addrHTML(A);
    $("#itemCount").textContent = `(${fa(L.reduce((s, l) => s + l.qty, 0))} کالا)`;
    $("#coItems").innerHTML = miniHTML(L);
    const c = co();
    if (SHIP[c.ship].only && !SHIP[c.ship].only.includes(A.province)) c.ship = "post";
    const draw = () => {
      const T = totals(L, c);
      $("#shipOpts").innerHTML = Object.entries(SHIP).map(([k, m]) => {
        const off = m.only && !m.only.includes(A.province), cost = m.cost(T.pay);
        return `<label class="opt"><input type="radio" name="ship" value="${k}"${c.ship === k ? " checked" : ""}${off ? " disabled" : ""}>
          <span class="opt-t"><b>${m.t}</b><small>${off ? "برای آدرس انتخاب‌شده فعال نیست؛ " : ""}${m.d}</small></span><span class="opt-p${cost ? "" : " free"}">${cost ? money(cost) + " تومان" : "رایگان"}</span></label>`;
      }).join("");
      const D = days(c.ship === "express" ? 1 : 3);
      if (!D.some(d => d.k === c.day)) c.day = D[0].k;
      $("#days").innerHTML = D.map(d => `<button type="button" class="day" role="radio" aria-checked="${d.k === c.day}" data-day="${d.k}" tabindex="${d.k === c.day ? 0 : -1}">${d.w}<b>${d.t}</b></button>`).join("");
      const today = new Date().toISOString().slice(0, 10), h = new Date().getHours();
      $("#slots").hidden = c.ship !== "express";
      $("#slotSet legend").textContent = c.ship === "express" ? "روز و ساعت تحویل" : "روز تقریبی تحویل";
      $("#slots").innerHTML = SLOTS.map((s, k) => { const past = c.day === today && h >= 9 + k * 3 - 2;
        return `<button type="button" class="slot" role="radio" aria-checked="${c.slot === s}" data-slot="${s}"${past ? " disabled" : ""}>ساعت ${s}</button>`; }).join("");
      sumBox(T, `<a class="btn wide" id="toNext" href="review-order.html">ادامه و ثبت سفارش${ic("cl")}</a><p class="sum-hint">در مرحله‌ی بعد سفارش را مرور و ثبت می‌کنید.</p>`);
      store.set("shop.co.v1", c);
    };
    $("#shipOpts").addEventListener("change", e => { c.ship = e.target.value; c.slot = ""; $("#slotErr").textContent = ""; draw(); $(`input[value="${c.ship}"]`).focus(); });
    $("#slotSet").addEventListener("click", e => {
      const d = e.target.closest("[data-day]"), s = e.target.closest("[data-slot]");
      if (d) { c.day = d.dataset.day; c.slot = ""; draw(); $(`[data-day="${c.day}"]`).focus(); }
      if (s && !s.disabled) { c.slot = s.dataset.slot; $("#slotErr").textContent = ""; draw(); $(`[data-slot="${c.slot}"]`).focus(); }
    });
    $("#days").addEventListener("keydown", e => {
      if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return; e.preventDefault();
      const b = $$(".day"), k = b.indexOf(document.activeElement), n = b[(k + (e.key === "ArrowLeft" ? 1 : b.length - 1)) % b.length]; n.click();
    });
    $("#flowSum").addEventListener("click", e => {
      if (!e.target.closest("#toNext")) return;
      if (c.ship === "express" && !c.slot) { e.preventDefault(); $("#slotErr").textContent = "ساعت تحویل را انتخاب کنید."; $("#slots button:not([disabled])")?.focus(); }
    });
    draw(); return;
  }

  /* ---------- ثبت سفارش ---------- */
  // API: ساخت سفارش؛ سرور کد سفارش برمی‌گرداند
  const createOrder = o => new Promise(res => setTimeout(() => {
    o.code = String(Date.now()).slice(-7); const all = store.get("shop.orders.v1", []); all.unshift(o); store.set("shop.orders.v1", all); res(o);
  }, 400));
  if (page === "review") {
    const c = co();
    if (c.ship === "express" && !c.slot) { location.replace("checkout.html"); return; }
    $("#rvShip").innerHTML = `<div><dt>تحویل‌گیرنده</dt><dd>${esc(A.name)} · <span dir="ltr">${fa(A.mobile)}</span></dd></div>
      <div><dt>نشانی</dt><dd>${esc(A.province)}، ${esc(A.city)}، ${esc(A.addr)} · کد پستی ${fa(A.postal)}</dd></div>
      <div><dt>روش ارسال</dt><dd>${SHIP[c.ship].t}</dd></div>
      <div><dt>زمان تحویل</dt><dd>${c.ship === "express" ? `${dayLabel(c.day)}، ساعت ${c.slot}` : `حدود ${dayLabel(c.day)}`}</dd></div>`;
    $("#itemCount").textContent = `(${fa(L.reduce((s, l) => s + l.qty, 0))} کالا)`;
    $("#coItems").innerHTML = miniHTML(L);
    const draw = () => {
      const T = totals(L, c);
      sumBox(T, `<label class="terms"><input type="checkbox" id="agree"><span><a href="#">قوانین فروشگاه</a> و شرایط مرجوعی را خواندم و قبول دارم.</span></label>
        <p class="field-err" id="agreeErr" role="alert"></p><button class="btn wide" type="button" id="submitOrder">ثبت سفارش و پرداخت${ic("cl")}</button>`);
    };
    const cp = store.get("shop.coupon", "");
    if (cp) { $("#coupon").value = cp; $("#couponMsg").className = "coupon-msg ok"; $("#couponMsg").textContent = "کد تخفیف روی سفارش اعمال شده است."; }
    $("#couponForm").addEventListener("submit", e => {
      e.preventDefault(); const code = $("#coupon").value.trim().toUpperCase(), msg = $("#couponMsg");
      if (!code) { store.set("shop.coupon", ""); msg.textContent = ""; draw(); return; }
      const r = checkCoupon(code, totals(L, c).pay);
      if (r.ok) { store.set("shop.coupon", code); msg.className = "coupon-msg ok"; msg.textContent = `${money(r.off)} تومان از مبلغ سفارش کم شد.`; }
      else { store.set("shop.coupon", ""); msg.className = "coupon-msg bad"; msg.textContent = "این کد معتبر نیست یا تاریخش گذشته."; }
      draw();
    });
    $("#flowSum").addEventListener("click", async e => {
      const b = e.target.closest("#submitOrder"); if (!b) return;
      if (!$("#agree").checked) { $("#agreeErr").textContent = "برای ثبت سفارش، تیک قوانین را بزنید."; $("#agree").focus(); return; }
      b.disabled = true; b.firstChild.textContent = "در حال ثبت سفارش…";
      const T = totals(L, c);
      const o = await createOrder({ status: "pending", date: new Date().toISOString(), items: L, totals: T, addr: A, ship: SHIP[c.ship].t, when: c.ship === "express" ? `${dayLabel(c.day)}، ساعت ${c.slot}` : `حدود ${dayLabel(c.day)}`, note: $("#note").value.trim() });
      location.href = "payment.html?o=" + o.code;
    });
    draw(); return;
  }

  /* ---------- پرداخت ---------- */
  if (page === "payment") {
    const q = new URLSearchParams(location.search), code = q.get("o") || "";
    const all = store.get("shop.orders.v1", []), o = all.find(x => x.code === code);
    const saveO = () => store.set("shop.orders.v1", all);
    const res = $("#payResult"), choose = $("#payChoose");
    const result = (ok, ref) => {
      choose.hidden = true; res.hidden = false; res.className = "pay-result " + (ok ? "pr-ok" : "pr-bad");
      res.innerHTML = ok ? `<span class="pr-ico">${ic("check")}</span><h1>پرداخت انجام شد</h1><p>سفارش شما ثبت شد و برای آماده‌سازی به انبار رفت. وضعیتش را از بخش سفارش‌ها دنبال کنید.</p>
        <dl class="pr-kv">${row("کد سفارش", `<b>${fa(o.code)}</b>`)}${row("کد پیگیری پرداخت", `<b dir="ltr">${fa(ref)}</b>`)}${row("مبلغ پرداخت‌شده", tmn(o.totals.total))}${row("زمان تحویل", esc(o.when))}</dl>
        <div class="pr-act"><a class="btn" href="orders.html?o=${o.code}">پیگیری سفارش</a><a class="btn ghost" href="index.html">بازگشت به فروشگاه</a></div>`
        : `<span class="pr-ico">${ic("x")}</span><h1>پرداخت انجام نشد</h1><p>اگر مبلغی از حسابتان کم شده، بانک تا ۷۲ ساعت آن را برمی‌گرداند. سفارش هنوز برایتان نگه داشته شده و می‌توانید دوباره پرداخت کنید.</p>
        <dl class="pr-kv">${row("کد سفارش", `<b>${fa(o.code)}</b>`)}${row("مبلغ", tmn(o.totals.total))}</dl>
        <div class="pr-act"><button class="btn" type="button" id="retry">پرداخت دوباره</button><a class="btn ghost" href="cart.html">بازگشت به سبد</a></div>`;
      res.focus({ preventScroll: true }); scrollTo(0, 0); document.title = (ok ? "پرداخت موفق" : "پرداخت ناموفق") + " | نام فروشگاه";
      $("#retry")?.addEventListener("click", () => { history.replaceState(null, "", "payment.html?o=" + o.code); showChoose(); });
    };
    if (!o) { choose.hidden = true; res.hidden = false; res.innerHTML = `<span class="pr-ico" style="background:var(--bg);color:var(--mute)">${ic("box")}</span><h1>سفارشی برای پرداخت پیدا نشد</h1><p>ممکن است این سفارش قبلاً پرداخت یا لغو شده باشد.</p><div class="pr-act"><a class="btn" href="orders.html">سفارش‌های من</a><a class="btn ghost" href="cart.html">سبد خرید</a></div>`; return; }
    const GW = [["mellat", "به‌پرداخت ملت", "کارت‌های عضو شتاب", "#C8102E", "ملت"], ["saman", "سامان کیش (سپ)", "کارت‌های عضو شتاب", "#1B4F9C", "سپ"], ["zarin", "زرین‌پال", "پرداخت با همه‌ی کارت‌ها و کیف پول زرین‌پال", "#F5B400", "ZP"]];
    // API: شروع پرداخت. سرور باید آدرس درگاه را برگرداند و بعد از پرداخت کاربر را به payment.html?o=کد&status=ok|fail بفرستد.
    // نسخه‌ی نمایشی: پرداخت همیشه موفق است (برای دیدن حالت ناموفق: payment.html?o=کد&status=fail).
    const startPayment = (order, gw) => new Promise(r => setTimeout(() => r({ ok: true, ref: String(Math.floor(1e11 + Math.random() * 9e11)) }), 900));
    const showChoose = () => {
      res.hidden = true; choose.hidden = false;
      $("#payCode").textContent = fa(o.code);
      $("#gwOpts").innerHTML = GW.map(([k, t, d, col, lg], n) => `<label class="opt"><input type="radio" name="gw" value="${k}"${n ? "" : " checked"}><span class="gw-logo" style="background:${col}" aria-hidden="true">${lg}</span><span class="opt-t"><b>${t}</b><small>${d}</small></span></label>`).join("");
      const T = o.totals;
      $("#flowSum").innerHTML = `<h2>مبلغ قابل پرداخت</h2><dl>${sumHTML(T)}</dl><button class="btn wide" type="button" id="payBtn">پرداخت ${money(T.total)} تومان</button><p class="sum-hint">بعد از زدن دکمه به صفحه‌ی بانک می‌روید.</p>`;
      $("#payBtn").onclick = async () => {
        const b = $("#payBtn"); b.disabled = true; b.textContent = "در حال اتصال به درگاه…";
        try {
          const r = await startPayment(o, $('input[name="gw"]:checked').value);
          if (!r.ok) throw new Error();
          o.status = "current"; o.stage = 1; o.payRef = r.ref; o.paidAt = new Date().toISOString(); saveO();
          S.cart.clear(); store.set("shop.coupon", "");
          const msgs = store.get("shop.msgs.extra", []); msgs.unshift({ id: "o" + o.code, type: "order", t: `سفارش ${fa(o.code)} ثبت شد`, b: `پرداخت سفارش با موفقیت انجام شد. سفارش شما در حال آماده‌سازی است و زمان تحویل: ${o.when}.`, at: o.paidAt, link: "orders.html?o=" + o.code }); store.set("shop.msgs.extra", msgs);
          history.replaceState(null, "", "payment.html?o=" + o.code + "&status=ok");
          result(true, r.ref);
        } catch (e) { result(false); }
      };
    };
    if (o.status !== "pending") result(true, o.payRef || "—");
    else if (q.get("status") === "fail") result(false);
    else showChoose();
  }
})();
