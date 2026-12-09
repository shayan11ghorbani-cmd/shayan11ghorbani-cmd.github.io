/* پنل کاربری: panel.html، orders.html، messages.html، chat.html (فقط برای کاربر واردشده؛ نگهبان در js/core.js)
   داده‌ها فعلاً در localStorage است. نقطه‌های اتصال به بک‌اند با «API:» علامت خورده‌اند:
   - پروفایل:  GET/PUT /api/me                 - سفارش‌ها: GET /api/orders و GET /api/orders/:code
   - پیام‌ها:  GET /api/notifications و POST /api/notifications/read
   - چت:      GET /api/chat و POST /api/chat (یا WebSocket) — تابع sendToAdmin */
(() => {
  const S = window.Shop; if (!S) return;
  if (!S.guard()) return;
  const { fa, money, esc, ic, store } = S;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const page = document.querySelector("main")?.dataset.page;
  const u = S.user();
  const I = {
    box: '<path d="m21 8-9-5-9 5v8l9 5 9-5z"/><path d="m3.3 7.5 8.7 5 8.7-5M12 22V12.5"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
    tag: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    done: '<path d="M20 6 9 17l-5-5"/>', dd: '<path d="M18 6 7 17l-5-5"/><path d="m22 10-7.5 7.5L13 16"/>'
  };
  const svg = n => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
  const dfmt = new Intl.DateTimeFormat("fa-IR-u-ca-persian", { day: "numeric", month: "long", year: "numeric" });
  const tfmt = new Intl.DateTimeFormat("fa-IR", { hour: "2-digit", minute: "2-digit" });
  const ago = n => new Date(Date.now() - n * 864e5).toISOString();

  /* ---------- سفارش‌ها ---------- */
  // نمونه‌ی سفارش‌های قبلی برای نمایش پنل (یک بار ساخته می‌شود؛ در نسخه‌ی واقعی از API می‌آید)
  if (!store.get("shop.seeded", false)) {
    const it = (id, qty = 1) => { const p = S.byId.get(id) || S.products[0]; return { id: p.id, name: p.name, qty, price: p.price, old: p.old || 0, img: p.img }; };
    const mk = (code, st, stage, days, items, extra = {}) => { const pay = items.reduce((s, x) => s + x.price * x.qty, 0), ship = pay >= 1e6 ? 0 : 49000;
      return Object.assign({ code, status: st, stage, date: ago(days), items, totals: { n: items.reduce((s, x) => s + x.qty, 0), pay, ship, coupon: 0, total: pay + ship }, ship: "پست پیشتاز", when: "۳ تا ۵ روز کاری", addr: null }, extra); };
    const P = S.products;
    const seed = [
      mk("4829103", "current", 2, 2, [it(P[3].id), it(P[8].id, 2)], { ship: "پست پیشتاز", track: "۲۵۴۸۷۱۰۰۹۶۳۴۱" }),
      mk("4710582", "delivered", 4, 19, [it(P[1].id)]),
      mk("4655027", "delivered", 4, 41, [it(P[5].id), it(P[12].id)]),
      mk("4590314", "cancelled", 0, 63, [it(P[10].id)], { why: "به درخواست خودتان، پیش از ارسال لغو شد. مبلغ به کارتتان برگشت." })
    ];
    store.set("shop.orders.v1", store.get("shop.orders.v1", []).concat(seed)); store.set("shop.seeded", true);
  }
  const orders = () => store.get("shop.orders.v1", []);
  const ST = { pending: "در انتظار پرداخت", current: "در حال پردازش", delivered: "تحویل شد", cancelled: "لغو شد" };
  const tab = o => o.status === "pending" ? "current" : o.status;

  /* ---------- پیام‌ها ---------- */
  const BASE_MSGS = [
    { id: "m1", type: "offer", t: "تخفیف شب یلدا شروع شد", b: 'تا پایان ۳۰ آذر روی کالاهای منتخب تا ۴۰٪ تخفیف داریم. با کد YALDA05 هم ۵٪ دیگر از سفارشتان کم می‌شود. <a href="amazing.html">دیدن شگفت‌انگیزها</a>', at: ago(1) },
    { id: "m2", type: "order", t: "سفارش ۴۸۲۹۱۰۳ تحویل پست شد", b: "سفارش شما امروز تحویل پست شد. کد رهگیری مرسوله: ۲۵۴۸۷۱۰۰۹۶۳۴۱. معمولاً ۲ تا ۴ روز کاری بعد به دستتان می‌رسد.", at: ago(1.4), link: "orders.html?o=4829103" },
    { id: "m3", type: "order", t: "نظرتان درباره‌ی خرید قبلی چیست؟", b: 'سفارش ۴۷۱۰۵۸۲ چند روز پیش به دستتان رسید. اگر چند خط درباره‌ی کالا بنویسید، به بقیه‌ی خریدارها خیلی کمک می‌کند. <a href="orders.html?o=4710582">رفتن به سفارش</a>', at: ago(15) },
    { id: "m4", type: "info", t: "ساعت کاری پشتیبانی تغییر کرد", b: "از اول آذر، پشتیبانی تلفنی و چت شنبه تا پنجشنبه از ۹ صبح تا ۹ شب جواب می‌دهد.", at: ago(22) },
    { id: "m5", type: "offer", t: "ارسال رایگان برای خریدهای بالای ۱ میلیون", b: "از این هفته، هزینه‌ی ارسال سفارش‌های بالای ۱ میلیون تومان با ماست؛ به همه‌ی شهرها.", at: ago(30) }
  ];
  const msgs = () => store.get("shop.msgs.extra", []).concat(BASE_MSGS);
  const readSet = () => new Set(store.get("shop.msgs.read", ["m4", "m5"]));
  const unread = () => { const r = readSet(); return msgs().filter(m => !r.has(m.id)).length; };
  const badge = () => $$("[data-unread]").forEach(b => { const n = unread(); b.textContent = fa(n); b.hidden = !n; });

  /* ---------- قاب پنل ---------- */
  $("#pnName").textContent = u.name || "کاربر فروشگاه";
  $("#pnPhone").textContent = fa(u.phone);
  /* خروج از حساب: به‌جای confirm مرورگر، پنجره‌ی سفارشی #logoutDlg (در HTML همین صفحه‌ها).
     API: پیش از پاک‌کردن نشست، POST /api/auth/logout را صدا بزنید تا نشست سمت سرور هم بسته شود؛ بعد S.logout(). */
  const loBtn = $("#logout"), loDlg = $("#logoutDlg");
  if (loBtn && loDlg) {
    const loCancel = $("[data-logout-cancel]", loDlg);
    loBtn.addEventListener("click", () => { loDlg.showModal(); loCancel.focus({ preventScroll: true }); });
    loCancel.addEventListener("click", () => loDlg.close());
    $("[data-logout-ok]", loDlg).addEventListener("click", () => S.logout());
    // کلیک روی پس‌زمینه (بیرون از کادر پنجره) = انصراف
    loDlg.addEventListener("click", e => { if (e.target !== loDlg) return; const r = loDlg.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) loDlg.close(); });
    loDlg.addEventListener("close", () => loBtn.focus({ preventScroll: true }));
    // Tab فقط بین دو دکمه‌ی پنجره بچرخد (در کروم فوکوس یک دور روی body می‌افتد)
    loDlg.addEventListener("keydown", e => {
      if (e.key !== "Tab") return;
      const f = [...loDlg.querySelectorAll("button")], i = f.indexOf(document.activeElement);
      e.preventDefault();
      f[i < 0 ? 0 : (i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    });
  } else if (loBtn) loBtn.addEventListener("click", () => S.logout());
  badge();

  const imgs = o => o.items.slice(0, 5).map(x => `<img src="${S.img(x.img)}" alt="${esc(x.name)}" width="58" height="58" loading="lazy">`).join("");
  const stBadge = o => `<span class="st ${o.status}">${ST[o.status]}</span>`;

  /* ---------- داشبورد ---------- */
  if (page === "panel") {
    const O = orders(), cnt = s => O.filter(o => tab(o) === s).length;
    $("#tiles").innerHTML = [["orders.html", "box", cnt("current"), "سفارش جاری"], ["orders.html#delivered", "done", cnt("delivered"), "سفارش تحویل‌شده"], ["messages.html", "bell", unread(), "پیام خوانده‌نشده"], ["cart.html", "tag", S.cart.count(), "کالا در سبد خرید"]]
      .map(([h, i, n, t]) => `<a class="tile" href="${h}">${svg(i)}<b>${fa(n)}</b><span>${t}</span></a>`).join("");
    $("#lastOrders").innerHTML = O.length ? O.slice(0, 4).map(o => `<li><a href="orders.html?o=${o.code}"><b>سفارش ${fa(o.code)}</b>${stBadge(o)}<small>${dfmt.format(new Date(o.date))} · ${money(o.totals.total)} تومان</small></a></li>`).join("") : '<li class="ord-empty">هنوز سفارشی ثبت نکرده‌اید.</li>';
    const f = $("#pfForm"); $("#pfName").value = u.name || ""; $("#pfPhone").value = fa(u.phone); $("#pfEmail").value = u.email || ""; $("#pfBirth").value = u.birth || "";
    f.addEventListener("submit", e => {
      e.preventDefault(); const em = $("#pfEmail").value.trim();
      const bad = em && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em);
      $("#pfEmail").setAttribute("aria-invalid", bad); $("#pfEmailErr").textContent = bad ? "ایمیل درست نیست؛ مثل name@example.com" : "";
      if (bad) { $("#pfEmail").focus(); return; }
      // API: PUT /api/me
      Object.assign(u, { name: $("#pfName").value.trim(), email: em, birth: $("#pfBirth").value.trim() }); store.set("shop.user", u);
      $("#pnName").textContent = u.name || "کاربر فروشگاه"; S.say("اطلاعات حساب ذخیره شد");
    });
    return;
  }

  /* ---------- سفارش‌ها ---------- */
  if (page === "orders") {
    const list = $("#ordList"), det = $("#ordDetail"), panel = $("#ordPanel"), tabs = $$('[role="tab"]');
    const card = o => `<article class="ord"><div class="ord-top"><b>سفارش ${fa(o.code)}</b><span>${dfmt.format(new Date(o.date))}</span>${stBadge(o)}</div>
      <div class="ord-imgs">${imgs(o)}</div>
      <div class="ord-bot"><span>مبلغ: <b>${money(o.totals.total)}</b> تومان</span>${o.status === "pending" ? `<a class="btn" style="margin:0;height:40px" href="payment.html?o=${o.code}">پرداخت سفارش</a>` : `<a class="link" href="orders.html?o=${o.code}">جزئیات سفارش${ic("cl")}</a>`}</div></article>`;
    const showTab = (st, focus) => {
      const O = orders();
      tabs.forEach(t => { const on = t.dataset.st === st; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; t.querySelector("i").textContent = fa(O.filter(o => tab(o) === t.dataset.st).length); if (on) { panel.setAttribute("aria-labelledby", t.id); if (focus) t.focus(); } });
      const L = O.filter(o => tab(o) === st);
      panel.innerHTML = L.length ? L.map(card).join("") : `<p class="ord-empty-box">${{ current: "سفارش در جریانی ندارید.", delivered: "هنوز سفارشی تحویل نگرفته‌اید.", cancelled: "سفارش لغوشده‌ای ندارید." }[st]}</p>`;
    };
    const detail = code => {
      const o = orders().find(x => x.code === code); if (!o) return false;
      list.hidden = true; det.hidden = false;
      const steps = ["ثبت سفارش", "آماده‌سازی", "تحویل به پست", "تحویل شد"];
      const a = o.addr;
      det.innerHTML = `<a class="link od-back" href="orders.html">${ic("cr")}همه‌ی سفارش‌ها</a>
        <section class="box"><div class="box-head"><h2>سفارش ${fa(o.code)}</h2>${stBadge(o)}</div>
          ${o.status === "cancelled" ? `<p class="hint" style="font-size:13.5px">${esc(o.why || "این سفارش لغو شده است.")}</p>` : o.status === "pending" ? `<p class="hint" style="font-size:13.5px">این سفارش هنوز پرداخت نشده. <a class="link" href="payment.html?o=${o.code}">پرداخت سفارش</a></p>` : `<ol class="track" aria-label="مراحل ارسال">${steps.map((s, k) => `<li class="${k < (o.stage || 1) ? "on" : ""}"${k === (o.stage || 1) - 1 ? ' aria-current="step"' : ""}><i></i>${s}</li>`).join("")}</ol>`}
          <dl class="kv" style="margin-top:16px">
            <div><dt>تاریخ ثبت</dt><dd>${dfmt.format(new Date(o.date))}</dd></div>
            <div><dt>روش ارسال</dt><dd>${esc(o.ship)}${o.track ? ` · کد رهگیری <span dir="ltr">${o.track}</span>` : ""}</dd></div>
            <div><dt>زمان تحویل</dt><dd>${esc(o.when || "—")}</dd></div>
            ${a ? `<div><dt>تحویل‌گیرنده</dt><dd>${esc(a.name)} · <span dir="ltr">${fa(a.mobile)}</span></dd></div><div><dt>نشانی</dt><dd>${esc(a.province)}، ${esc(a.city)}، ${esc(a.addr)}</dd></div>` : ""}
            ${o.payRef ? `<div><dt>کد پیگیری پرداخت</dt><dd dir="ltr" style="text-align:right">${fa(o.payRef)}</dd></div>` : ""}
          </dl></section>
        <section class="box"><div class="box-head"><h2>کالاها <small>(${fa(o.totals.n)} کالا)</small></h2></div>
          <ul class="mini-list">${o.items.map(x => `<li class="mi"><img src="${S.img(x.img)}" alt="" width="64" height="64" loading="lazy"><div class="mi-t"><b><a href="product.html?id=${x.id}">${esc(x.name)}</a></b><small>${fa(x.qty)} عدد</small></div><div class="mi-p">${money(x.price * x.qty)}<small>تومان</small></div></li>`).join("")}</ul>
          <dl class="pr-kv" style="max-width:none;margin:14px 0 0">
            <div class="sum-row"><dt>جمع کالاها</dt><dd>${money(o.totals.pay)} <small>تومان</small></dd></div>
            ${o.totals.coupon ? `<div class="sum-row disc"><dt>کد تخفیف</dt><dd><span class="neg">−${money(o.totals.coupon)}</span> <small>تومان</small></dd></div>` : ""}
            <div class="sum-row"><dt>هزینه‌ی ارسال</dt><dd>${o.totals.ship ? money(o.totals.ship) + " <small>تومان</small>" : '<b class="free">رایگان</b>'}</dd></div>
            <div class="sum-row total"><dt>مبلغ کل</dt><dd><b>${money(o.totals.total)}</b> <small>تومان</small></dd></div></dl>
        </section>
        <a class="btn ghost" style="justify-self:start;margin-top:0" href="chat.html">سؤالی درباره‌ی این سفارش دارید؟ چت با پشتیبانی</a>`;
      document.title = `سفارش ${fa(o.code)} | نام فروشگاه`; det.focus({ preventScroll: true }); return true;
    };
    tabs.forEach(t => t.addEventListener("click", () => { showTab(t.dataset.st); history.replaceState(null, "", "#" + t.dataset.st); }));
    $(".ord-tabs").addEventListener("keydown", e => {
      const k = tabs.indexOf(document.activeElement); if (k < 0) return;
      if (e.key === "ArrowLeft") { e.preventDefault(); showTab(tabs[(k + 1) % 3].dataset.st, true); }
      if (e.key === "ArrowRight") { e.preventDefault(); showTab(tabs[(k + 2) % 3].dataset.st, true); }
    });
    const code = new URLSearchParams(location.search).get("o");
    if (!(code && detail(code))) showTab(["current", "delivered", "cancelled"].includes(location.hash.slice(1)) ? location.hash.slice(1) : "current");
    return;
  }

  /* ---------- پیام‌ها ---------- */
  if (page === "messages") {
    let f = "all";
    const draw = () => {
      const r = readSet(), L = msgs().filter(m => f === "all" || (f === "unread" ? !r.has(m.id) : m.type === f));
      $("#unreadN").textContent = fa(unread());
      $("#msgList").innerHTML = L.length ? L.map(m => `<li class="msg ${m.type}${r.has(m.id) ? "" : " unread"}" data-id="${m.id}">
        <button type="button" class="msg-h" aria-expanded="false" aria-controls="b-${m.id}"><span class="msg-ic">${svg(m.type === "order" ? "box" : m.type === "offer" ? "tag" : "info")}</span>
        <span class="msg-t"><b>${esc(m.t)}</b><span>${m.b.replace(/<[^>]+>/g, "")}</span></span><time datetime="${m.at}">${dfmt.format(new Date(m.at)).replace(/ ?\d{4}$|\s[۰-۹]{4}$/, "")}</time></button>
        <div class="msg-b" id="b-${m.id}" hidden>${m.b}${m.link && !m.b.includes("<a") ? ` <a href="${m.link}">مشاهده</a>` : ""}</div></li>`).join("") : '<li class="ord-empty-box">پیامی در این بخش نیست.</li>';
      badge();
    };
    $(".msg-tools .chips").addEventListener("click", e => { const b = e.target.closest(".chip"); if (!b) return; $$(".msg-tools .chip").forEach(x => x.setAttribute("aria-pressed", x === b)); f = b.dataset.f; draw(); });
    $("#msgList").addEventListener("click", e => {
      const h = e.target.closest(".msg-h"); if (!h) return;
      const li = h.closest(".msg"), b = $(".msg-b", li), open = h.getAttribute("aria-expanded") !== "true";
      h.setAttribute("aria-expanded", open); b.hidden = !open; li.toggleAttribute("aria-expanded", open);
      if (open && li.classList.contains("unread")) { const r = readSet(); r.add(li.dataset.id); store.set("shop.msgs.read", [...r]); li.classList.remove("unread"); $("#unreadN").textContent = fa(unread()); badge(); } // API: POST /api/notifications/read
    });
    $("#readAll").addEventListener("click", () => { store.set("shop.msgs.read", msgs().map(m => m.id)); draw(); S.say("همه‌ی پیام‌ها خوانده شد"); });
    draw(); return;
  }

  /* ---------- چت با مدیریت ---------- */
  if (page === "chat") {
    const KEY = "shop.chat.v1", list = $("#chatList"), form = $("#chatForm"), input = $("#chatIn");
    const get = () => store.get(KEY, null) || [{ from: "them", text: `سلام${u.name ? " " + u.name.split(" ")[0] : ""}\nهر سؤالی درباره‌ی سفارش، ارسال یا کالاها دارید همین‌جا بپرسید؛ پیام‌ها مستقیم به مدیریت فروشگاه می‌رسد.`, at: ago(0.02) }];
    let M = get();
    // API: فرستادن پیام به مدیریت. در نسخه‌ی واقعی پاسخ‌ها از سرور (یا WebSocket) می‌آیند؛ اینجا یک پاسخ خودکار نمایشی داریم.
    const sendToAdmin = text => new Promise(r => setTimeout(() => r({ ok: true }), 300));
    const dayK = d => new Date(d).toDateString();
    const draw = () => {
      let last = "";
      list.innerHTML = M.map(m => { const dk = dayK(m.at), sep = dk !== last ? `<li class="chat-day">${dk === new Date().toDateString() ? "امروز" : dfmt.format(new Date(m.at))}</li>` : ""; last = dk;
        return sep + `<li class="bub ${m.from}"><span class="sr-only">${m.from === "me" ? "شما:" : "پشتیبانی:"}</span>${esc(m.text)}<time datetime="${m.at}">${tfmt.format(new Date(m.at))}${m.from === "me" ? svg(m.seen ? "dd" : "done") : ""}</time></li>`; }).join("");
      list.scrollTop = list.scrollHeight;
    };
    const save = () => store.set(KEY, M);
    const grow = () => { input.style.height = "auto"; input.style.height = Math.min(140, input.scrollHeight + 2) + "px"; };
    form.addEventListener("submit", async e => {
      e.preventDefault(); const text = input.value.trim(); if (!text) { input.focus(); return; }
      const m = { from: "me", text, at: new Date().toISOString() }; M.push(m); save(); draw(); input.value = ""; grow(); input.focus();
      await sendToAdmin(text);
      if (!M.some(x => x.auto)) {
        setTimeout(() => { list.insertAdjacentHTML("beforeend", '<li class="typing" aria-label="پشتیبانی در حال نوشتن"><span></span><span></span><span></span></li>'); list.scrollTop = list.scrollHeight; }, 700);
        setTimeout(() => { M.forEach(x => { if (x.from === "me") x.seen = true; }); M.push({ from: "them", auto: true, text: "پیامتان رسید، ممنون. همکارمان پیگیری می‌کند و همین‌جا جواب می‌دهد؛ اگر درباره‌ی سفارش است، کد سفارش را هم بنویسید.", at: new Date().toISOString() }); save(); draw(); }, 2200);
      }
    });
    input.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); } });
    input.addEventListener("input", grow);
    draw();
  }
})();
