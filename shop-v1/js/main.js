/* اسکریپت صفحه‌ی اصلی — بدون کتابخانه
   بخش‌های نمایشی (سبد، ورود) را بعداً به API بک‌اند وصل کنید. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const faNum = n => String(n).replace(/\d/g, d => "۰۱۲۳۴۵۶۷۸۹"[d]);
  const pad = n => faNum(String(n).padStart(2, "0"));
  const toEn = s => s.replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
  const body = document.body;

  /* ---------- مگامنو (دسکتاپ) و کشوی منو (موبایل) ---------- */
  const megaBtn = $("#megaBtn"), scrim = $("#scrim"), drawerBtn = $("#drawerBtn");
  const megaWrap = $(".mega-wrap"), catnav = $("#catnav"), mega = $("#mega");
  const desktop = matchMedia("(min-width:1024px)");
  const closeAll = () => {
    body.classList.remove("mega-open", "drawer-open");
    megaBtn?.setAttribute("aria-expanded", "false");
    drawerBtn?.setAttribute("aria-expanded", "false");
    scrim.hidden = true;
  };
  const openMega = () => { body.classList.add("mega-open"); megaBtn.setAttribute("aria-expanded", "true"); scrim.hidden = false; };
  megaBtn?.addEventListener("click", () => body.classList.contains("mega-open") ? closeAll() : openMega());
  const openDrawer = e => { e?.preventDefault(); body.classList.add("drawer-open"); drawerBtn.setAttribute("aria-expanded", "true"); scrim.hidden = false; };
  drawerBtn?.addEventListener("click", () => body.classList.contains("drawer-open") ? closeAll() : openDrawer());
  $$("[data-open-drawer]").forEach(a => a.addEventListener("click", openDrawer));
  $$("[data-close-menu]").forEach(b => b.addEventListener("click", closeAll));
  scrim?.addEventListener("click", closeAll);
  // بستن با کلیک بیرون از منو (حتی روی قسمت‌های هدر که روی پرده هستند)
  document.addEventListener("click", e => {
    if (body.classList.contains("mega-open") && desktop.matches && !megaWrap.contains(e.target)) closeAll();
    else if (body.classList.contains("drawer-open") && !desktop.matches && !catnav.contains(e.target) && !e.target.closest("#drawerBtn,[data-open-drawer]")) closeAll();
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && (body.classList.contains("mega-open") || body.classList.contains("drawer-open"))) { closeAll(); (desktop.matches ? megaBtn : drawerBtn)?.focus(); } });
  // دسکتاپ: بستن با بیرون رفتن موس (با کمی مکث تا بین دکمه و منو بسته نشود)
  if (megaWrap) {
    let leaveT;
    const arm = () => { clearTimeout(leaveT); leaveT = setTimeout(() => { if (desktop.matches && !megaWrap.matches(":hover")) { const hadFocus = megaWrap.contains(document.activeElement); closeAll(); if (hadFocus) megaBtn.blur(); } }, 280); };
    megaWrap.addEventListener("pointerleave", e => { if (e.pointerType === "mouse" && body.classList.contains("mega-open")) arm(); });
    megaWrap.addEventListener("pointerenter", () => clearTimeout(leaveT));
  }

  // جابه‌جایی پنل زیر‌دسته‌ها با هاور یا فوکوس
  const tabs = $$(".mega-tabs a");
  const showPanel = a => {
    tabs.forEach(t => t.setAttribute("aria-current", t === a));
    $$(".mega-panel").forEach(p => p.hidden = p.id !== a.dataset.panel);
  };
  tabs.forEach(a => { a.addEventListener("mouseenter", () => showPanel(a)); a.addEventListener("focus", () => showPanel(a)); });

  /* ---------- اسلایدر (اسکرول بومی + scroll-snap + تغییر خودکار هر ۵ ثانیه) ---------- */
  const track = $("#slides");
  if (track) {
    const slider = track.closest(".slider");
    const n = track.children.length, dots = $$(".dots button");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const idx = () => Math.round(Math.abs(track.scrollLeft) / track.clientWidth);
    // در RTL مقدار scrollLeft منفی است
    const go = i => track.scrollTo({ left: -((i + n) % n) * track.clientWidth, behavior: reduce.matches ? "auto" : "smooth" });
    const sync = () => dots.forEach((d, k) => d.setAttribute("aria-current", k === idx()));
    const DELAY = 5000;
    let auto, hover = false, focus = false;
    const stop = () => { clearInterval(auto); auto = null; };
    const start = () => { stop(); if (n > 1 && !reduce.matches && !hover && !focus && !document.hidden) auto = setInterval(() => go(idx() + 1), DELAY); };
    const manual = i => { go(i); start(); };
    dots.forEach((d, k) => d.addEventListener("click", () => manual(k)));
    $$(".arrows button", slider).forEach(b => b.addEventListener("click", () => manual(idx() + (b.dataset.dir === "next" ? 1 : -1))));
    let t; track.addEventListener("scroll", () => { clearTimeout(t); t = setTimeout(sync, 100); }, { passive: true });
    // سوایپ/کشیدن با دست یا موس: بعد از رها کردن، زمان از نو شمرده می‌شود
    track.addEventListener("pointerdown", stop);
    ["pointerup", "pointercancel", "touchend"].forEach(ev => track.addEventListener(ev, start, { passive: true }));
    if (matchMedia("(hover:hover)").matches) {
      slider.addEventListener("pointerenter", () => { hover = true; stop(); });
      slider.addEventListener("pointerleave", () => { hover = false; start(); });
    }
    // فقط فوکوس کیبورد اسلایدر را نگه می‌دارد؛ کلیک موس روی فلش/نقطه زمان را از نو شروع می‌کند
    slider.addEventListener("focusin", e => { focus = e.target.matches(":focus-visible"); if (focus) stop(); });
    slider.addEventListener("focusout", e => { if (!slider.contains(e.relatedTarget)) { focus = false; start(); } });
    document.addEventListener("visibilitychange", () => document.hidden ? stop() : start());
    start();
  }

  /* ---------- شمارش معکوس شگفت‌انگیزها ----------
     زمان پایان را بک‌اند در data-end بگذارد (ISO)، وگرنه تا پایان امشب */
  const cd = $("#countdown");
  if (cd) {
    const end = cd.dataset.end ? new Date(cd.dataset.end) : (() => { const d = new Date(); d.setHours(23, 59, 59, 0); return d; })();
    const u = k => cd.querySelector(`[data-u="${k}"]`);
    const tick = () => {
      const s = Math.max(0, Math.floor((end - Date.now()) / 1000));
      u("h").textContent = pad(Math.floor(s / 3600));
      u("m").textContent = pad(Math.floor(s % 3600 / 60));
      u("s").textContent = pad(s % 60);
    };
    tick(); setInterval(tick, 1000);
  }

  /* ---------- سبد خرید (نمایشی) ----------
     هر کارت data-product-id و data-price دارد؛ اینجا به API افزودن به سبد وصل شود. */
  const toast = $("#toast");
  let toastT;
  const say = msg => { toast.textContent = msg; toast.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove("show"), 2200); };
  let count = 0;
  document.addEventListener("click", e => {
    const add = e.target.closest('[data-action="add-to-cart"]');
    if (add) {
      const item = add.closest("[data-product-id]");
      // fetch("/cart/add", {method:"POST", body: JSON.stringify({id: item.dataset.productId})})
      count++;
      $$("[data-cart-count]").forEach(b => { b.textContent = faNum(count); b.hidden = false; b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump"); });
      $(".cart-btn")?.setAttribute("aria-label", `سبد خرید، ${faNum(count)} کالا`);
      add.classList.add("done");
      say("به سبد خرید اضافه شد");
      return;
    }
    const fav = e.target.closest(".fav");
    if (fav) fav.setAttribute("aria-pressed", fav.getAttribute("aria-pressed") !== "true");
  });

  /* ---------- ورود / ثبت‌نام با موبایل و کد تأیید ---------- */
  const dlg = $("#authDialog");
  if (dlg && typeof dlg.showModal === "function") {
    const fPhone = $("#otpPhone"), fCode = $("#otpCode");
    const phoneIn = $("#authPhone"), codeIn = $("#authCode");
    const err = (f, m) => { const p = $(".field-err", f), i = $("input", f); p.textContent = m; i.setAttribute("aria-invalid", m ? "true" : "false"); };
    const step = s => { fPhone.hidden = s !== 1; fCode.hidden = s !== 2; (s === 1 ? phoneIn : codeIn).focus(); };
    let timer;
    const startTimer = () => {
      let s = 120; const out = $("[data-timer]"), again = $("[data-resend]");
      const wait = $("[data-wait]"); again.hidden = true; wait.hidden = false;
      clearInterval(timer);
      const t = () => { out.textContent = `${pad(Math.floor(s / 60))}:${pad(s % 60)}`; if (s-- <= 0) { clearInterval(timer); wait.hidden = true; again.hidden = false; } };
      t(); timer = setInterval(t, 1000);
    };
    $$('[data-open="authDialog"]').forEach(a => a.addEventListener("click", e => { e.preventDefault(); closeAll(); step(1); dlg.showModal(); phoneIn.focus(); }));
    $("[data-close]", dlg).addEventListener("click", () => dlg.close());
    // light-dismiss برای مرورگرهایی که closedby را ندارند
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      dlg.addEventListener("click", e => {
        if (e.target !== dlg) return;
        const r = dlg.getBoundingClientRect();
        if (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right) dlg.close();
      });
    }
    fPhone.addEventListener("submit", e => {
      e.preventDefault();
      const v = toEn(phoneIn.value).replace(/\D/g, "");
      if (!/^09\d{9}$/.test(v)) return err(fPhone, "شماره را با ۰۹ و به‌صورت ۱۱ رقمی وارد کنید.");
      err(fPhone, "");
      // اینجا: POST به /auth/send-otp
      $("[data-phone]", fCode).textContent = faNum(v);
      codeIn.value = ""; err(fCode, ""); step(2); startTimer();
    });
    fCode.addEventListener("submit", e => {
      e.preventDefault();
      const v = toEn(codeIn.value).replace(/\D/g, "");
      if (v.length !== 5) return err(fCode, "کد ۵ رقمی را کامل وارد کنید.");
      err(fCode, "");
      // اینجا: POST به /auth/verify-otp و در صورت موفقیت ریدایرکت
      dlg.close(); say("نسخه‌ی نمایشی: ورود بعد از اتصال به سرور فعال می‌شود");
    });
    $("[data-edit]", fCode).addEventListener("click", () => { clearInterval(timer); step(1); });
    $("[data-resend]", fCode).addEventListener("click", startTimer);
  }

  /* ---------- خبرنامه ---------- */
  const nf = $("#newsForm");
  nf?.addEventListener("submit", e => {
    e.preventDefault();
    const msg = $(".form-msg", nf), v = toEn($("input", nf).value).replace(/\D/g, "");
    const ok = /^09\d{9}$/.test(v);
    msg.className = "form-msg " + (ok ? "ok" : "err");
    // اینجا: POST به action فرم
    msg.textContent = ok ? "شماره ثبت شد (نسخه‌ی نمایشی، هنوز به سرور وصل نیست)." : "شماره موبایل را با ۰۹ و ۱۱ رقم وارد کنید.";
  });

  /* ---------- شگفت‌انگیزها: فلش‌ها، کشیدن با موس، محو لبه‌ها ---------- */
  const deals = $(".deals");
  if (deals) {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const prev = $(".deals-nav.prev"), next = $(".deals-nav.next");
    const max = () => deals.scrollWidth - deals.clientWidth;
    const pos = () => Math.abs(deals.scrollLeft);          // در RTL از ۰ (راست) به سمت مقدار مثبت
    const step = () => { const d = $(".deal", deals); return d ? (d.offsetWidth + 10) * Math.max(1, Math.floor(deals.clientWidth / (d.offsetWidth + 10)) - 1) : deals.clientWidth * .8; };
    const update = () => {
      const p = pos(), m = max();
      deals.classList.toggle("fade-start", p > 4);
      deals.classList.toggle("fade-end", p < m - 4);
      if (prev) prev.disabled = p <= 4;
      if (next) next.disabled = p >= m - 4;
    };
    const by = dir => deals.scrollBy({ left: -dir * step(), behavior: reduce.matches ? "auto" : "smooth" });
    prev?.addEventListener("click", () => by(-1));
    next?.addEventListener("click", () => by(1));
    deals.addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    update();
    // کشیدن با موس
    let down = false, sx = 0, sl = 0, moved = false;
    deals.addEventListener("pointerdown", e => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      down = true; moved = false; sx = e.clientX; sl = deals.scrollLeft;
    });
    deals.addEventListener("pointermove", e => {
      if (!down) return;
      const dx = e.clientX - sx;
      if (!moved && Math.abs(dx) > 5) { moved = true; deals.classList.add("dragging"); deals.setPointerCapture(e.pointerId); }
      if (moved) deals.scrollLeft = sl + dx;   // محتوا همراه موس حرکت می‌کند
    });
    const end = () => { if (!down) return; down = false; if (moved) { deals.classList.remove("dragging"); setTimeout(() => moved = false, 0); } };
    deals.addEventListener("pointerup", end);
    deals.addEventListener("pointercancel", end);
    deals.addEventListener("click", e => { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
    deals.addEventListener("dragstart", e => e.preventDefault());
  }

  // کلید / برای رفتن به جستجو
  document.addEventListener("keydown", e => { if (e.key === "/" && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); $("#q")?.focus(); } });
})();
