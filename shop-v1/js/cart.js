/* صفحه‌ی سبد خرید (cart.html)
   داده از Shop.cart (js/core.js، کلید localStorage: shop.cart.v1) می‌آید.
   برای اتصال به بک‌اند: Shop.cart.items / set / remove را با درخواست به سرور عوض کنید و render() را بعد از پاسخ صدا بزنید. */
(() => {
  const S = window.Shop; if (!S) return;
  const { fa, money, esc, ic } = S;
  const $ = (s, r = document) => r.querySelector(s);

  /* حداقل سفارش برای ارسال رایگان (همان عدد نوار بالای سایت). هزینه‌ی ارسال واقعی را بک‌اند در مرحله‌ی پرداخت حساب کند. */
  const FREE_SHIP = 1000000;
  /* مرحله‌ی بعد از سبد: انتخاب آدرس (address.html). اگر کاربر وارد نشده باشد، آن صفحه او را به ورود می‌فرستد و بعد برمی‌گرداند. */
  const CHECKOUT_READY = true;
  const CHECKOUT_URL = "address.html";

  const trash = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg>';
  const layout = $("#cartLayout"), list = $("#cartList"), sum = $("#cartSum"), empty = $("#cartEmpty"), sub = $("#cartSub"), ship = $("#shipBar"), live = $("#cartLive");

  const lines = () => S.cart.items().map(it => {
    const p = S.byId.get(it.id), col = (p.colors || []).find(c => c.n === it.color);
    return { it, p, key: S.cart.key(it), img: (col && col.img) || p.img, max: Math.min(10, p.stock) };
  });

  const rowHTML = ({ it, p, key, img, max }) => {
    const meta = [it.color && `رنگ: <b>${esc(it.color)}</b>`, it.size && `${esc(p.opt ? p.opt.label : "سایز")}: <b>${esc(it.size)}</b>`].filter(Boolean).map(m => `<span>${m}</span>`).join("");
    const low = p.stock <= 5 ? `<p class="ci-low">فقط ${fa(p.stock)} عدد در انبار مانده</p>` : "";
    const disc = p.old ? `<div class="ci-disc"><span class="off">${fa(p.off)}٪</span><del class="old">${money(p.old * it.qty)}</del></div>` : "";
    return `<li class="ci" data-key="${esc(key)}">
  <a class="ci-img" href="product.html?id=${p.id}"><img src="${S.img(img)}" alt="" width="160" height="160" loading="lazy" decoding="async"></a>
  <div class="ci-body">
    <h2 class="ci-title"><a href="product.html?id=${p.id}">${esc(p.name)}</a></h2>
    ${meta ? `<p class="ci-meta">${meta}</p>` : ""}${low}
    <div class="ci-row">
      <div class="stepper ci-step" role="group" aria-label="تعداد ${esc(p.name)}">
        <button type="button" data-q="-1" aria-label="کم کردن تعداد"${it.qty <= 1 ? " disabled" : ""}>${ic("minus")}</button>
        <output aria-live="polite">${fa(it.qty)}</output>
        <button type="button" data-q="1" aria-label="زیاد کردن تعداد"${it.qty >= max ? " disabled" : ""}>${ic("plus")}</button>
      </div>
      <div class="ci-price">${disc}<div class="price-line"><span class="price">${money(p.price * it.qty)}</span><span class="toman">تومان</span></div></div>
    </div>
  </div>
  <button class="ci-del" type="button" data-del aria-label="حذف ${esc(p.name)} از سبد">${trash}</button>
</li>`;
  };

  const row = (k, v, cls = "") => `<div class="sum-row ${cls}"><dt>${k}</dt><dd>${v}</dd></div>`;
  const tmn = n => `<b>${money(n)}</b> <small>تومان</small>`;

  const render = () => {
    const L = lines(), n = L.reduce((s, l) => s + l.it.qty, 0);
    const has = L.length > 0;
    layout.hidden = !has; empty.hidden = has;
    sub.textContent = has ? `${fa(n)} کالا در سبد شماست` : "";
    document.title = (n ? `(${fa(n)}) ` : "") + "سبد خرید | نام فروشگاه";
    if (!has) { suggest(); return; }
    list.innerHTML = L.map(rowHTML).join("");
    const full = L.reduce((s, l) => s + (l.p.old || l.p.price) * l.it.qty, 0);
    const pay = L.reduce((s, l) => s + l.p.price * l.it.qty, 0);
    const off = full - pay;
    sum.querySelector("dl").innerHTML =
      row(`قیمت کالاها (${fa(n)})`, tmn(full)) +
      (off ? row("تخفیف کالاها", `<span class="neg">−${money(off)}</span> <small>تومان</small>`, "disc") : "") +
      row("هزینه‌ی ارسال", pay >= FREE_SHIP ? '<b class="free">رایگان</b>' : "<small>در مرحله‌ی بعد مشخص می‌شود</small>") +
      row("مبلغ قابل پرداخت", tmn(pay), "total");
    const left = FREE_SHIP - pay;
    ship.innerHTML = left > 0
      ? `<p>${ic("truck")}<span>با <b>${money(left)} تومان</b> خرید بیشتر، ارسال سفارش رایگان می‌شود.</span></p><i style="--w:${Math.round(pay * 100 / FREE_SHIP)}%"></i>`
      : `<p class="ok">${ic("check")}<span>ارسال این سفارش رایگان است.</span></p><i style="--w:100%"></i>`;
    $("#saveNote").textContent = off ? `${money(off)} تومان از خرید شما کم شده` : "";
    $("#saveNote").hidden = !off;
  };

  const suggest = () => {
    const box = $("#cartSuggest"); if (!box || box.dataset.done) return;
    box.dataset.done = "1";
    const top = S.products.filter(p => p.avail).sort((a, b) => b.rating - a.rating || b.reviews - a.reviews).slice(0, 4);
    $("#sugGrid").innerHTML = top.map(S.card).join("");
    box.hidden = false;
  };

  list.addEventListener("click", e => {
    const li = e.target.closest(".ci"); if (!li) return;
    const key = li.dataset.key, cur = S.cart.items().find(i => S.cart.key(i) === key); if (!cur) return;
    const q = e.target.closest("[data-q]"), del = e.target.closest("[data-del]");
    if (q) {
      S.cart.set(key, cur.qty + Number(q.dataset.q)); render();
      // فوکوس بعد از بازسازی لیست روی همان دکمه بماند
      const again = list.querySelector(`.ci[data-key="${CSS.escape(key)}"] [data-q="${q.dataset.q}"]`);
      (again && !again.disabled ? again : list.querySelector(`.ci[data-key="${CSS.escape(key)}"] .stepper button:not(:disabled)`))?.focus();
    } else if (del) {
      const name = S.byId.get(cur.id).name, next = li.nextElementSibling || li.previousElementSibling;
      S.cart.remove(key); render();
      live.textContent = `${name} از سبد حذف شد`; S.say("از سبد حذف شد");
      (next && list.querySelector(`.ci[data-key="${CSS.escape(next.dataset.key)}"] .ci-del`) || $("#cartEmpty a"))?.focus();
    }
  });
  $("#cartClear")?.addEventListener("click", () => { S.cart.clear(); render(); live.textContent = "سبد خرید خالی شد"; $("#cartEmpty a")?.focus(); });
  $("#toCheckout").addEventListener("click", e => {
    if (CHECKOUT_READY) return;
    e.preventDefault(); S.say("مرحله‌ی آدرس و پرداخت در بخش بعدی پروژه اضافه می‌شود");
  });
  $("#toCheckout").setAttribute("href", CHECKOUT_URL);
  addEventListener("storage", e => { if (e.key === "shop.cart.v1") render(); });
  addEventListener("pageshow", e => { if (e.persisted) render(); });
  render();
})();
