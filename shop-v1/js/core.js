/* هسته‌ی مشترک صفحه‌ها: داده، قیمت فارسی، کارت کالا، سبد خرید در localStorage و پیام کوتاه.
   همه‌ی صفحه‌ها (فهرست، جزئیات، صفحه‌ی اصلی) از همین‌جا می‌خوانند؛ برای اتصال به بک‌اند کافی است
   توابع Shop.cart و Shop.find را با درخواست به سرور عوض کنید. */
(() => {
  const D = window.SHOP_DATA || { cats: [], brands: [], products: [], reviews: {} };
  const EXT = window.IMG_EXT || "webp";
  const FA = "۰۱۲۳۴۵۶۷۸۹";
  const fa = n => String(n).replace(/\d/g, d => FA[d]);
  const money = n => fa(Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, "٬"));
  const toEn = s => String(s).replace(/[۰-۹]/g, d => FA.indexOf(d)).replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
  const norm = s => toEn(s).toLowerCase().replace(/ي/g, "ی").replace(/ك/g, "ک").replace(/[\u200c\u200f\u064b-\u0652ـ]/g, "").replace(/\s+/g, " ").trim();
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const cats = new Map(D.cats.map(c => [c.slug, c]));
  const brands = new Map(D.brands.map(b => [b.slug, b]));
  const products = D.products.map(p => {
    const c = cats.get(p.cat), s = c && c.subs.find(x => x.slug === p.sub), b = brands.get(p.brand);
    return Object.assign({}, p, {
      off: p.old ? Math.round((p.old - p.price) * 100 / p.old) : 0,
      avail: p.stock > 0,
      _s: norm([p.name, c && c.name, s && s.name, b && b.name, b && b.en].filter(Boolean).join(" "))
    });
  });
  const byId = new Map(products.map(p => [p.id, p]));
  const img = n => `img/${n}.${EXT}`;

  const I = {
    heart: '<path d="M19 14c1.5-1.4 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.1 3 5.5l7 7z"/>',
    star: '<path d="M11.5 2.8a.6.6 0 0 1 1 0l2.6 5.4 5.9.8a.6.6 0 0 1 .3 1l-4.3 4.1 1 5.8a.6.6 0 0 1-.8.6L12 17.8l-5.3 2.8a.6.6 0 0 1-.8-.6l1-5.8-4.3-4.1a.6.6 0 0 1 .3-1l5.9-.8z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
    cl: '<path d="m15 18-6-6 6-6"/>', cr: '<path d="m9 18 6-6-6-6"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>', check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    cart: '<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2.5 3h2.6l2.4 11.6a2 2 0 0 0 2 1.6h8.1a2 2 0 0 0 1.9-1.5L21.5 7H6"/>',
    filter: '<path d="M3 5h18M6 12h12M10 19h4"/>', sort: '<path d="M7 4v16m0 0-3-3m3 3 3-3M17 20V4m0 0-3 3m3-3 3 3"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    truck: '<path d="M14 18V6a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h1"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.6a1 1 0 0 0-.2-.6l-3.5-4.4A1 1 0 0 0 17.5 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
    shield: '<path d="M20 13c0 5-3.5 7.5-7.7 9a1 1 0 0 1-.6 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.2-2.7a1.2 1.2 0 0 1 1.6 0C14.5 3.8 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
    ret: '<path d="M3 12a9 9 0 1 0 9-9 9.8 9.8 0 0 0-6.7 2.7L3 8"/><path d="M3 3v5h5"/>',
    store: '<path d="M4 9.5V20h16V9.5"/><path d="M3 4h18l1 5.5a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0z"/>',
    zoom: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M11 8v6M8 11h6"/>',
    box: '<path d="m21 8-9-5-9 5v8l9 5 9-5z"/><path d="m3.3 7.5 8.7 5 8.7-5M12 22V12.5"/>'
  };
  const ic = (n, cls = "ico") => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

  const card = p => {
    const price = `<span class="price">${money(p.price)}</span><span class="toman">تومان</span>`;
    const badge = p.off ? `<span class="off">${fa(p.off)}٪</span>` : "";
    const old = p.old ? `<del class="old">${money(p.old)}</del>` : "";
    const c = cats.get(p.cat);
    return `<article class="card${p.avail ? "" : " is-out"}" data-product-id="${p.id}" data-price="${p.price}">
  <a class="card-img" href="product.html?id=${p.id}"><img src="${img(p.img)}" alt="${esc(p.name)}" width="640" height="640" loading="lazy" decoding="async">${p.avail ? "" : '<span class="out-tag">ناموجود</span>'}</a>
  <button class="fav" type="button" aria-label="افزودن به علاقه‌مندی‌ها" aria-pressed="false">${ic("heart")}</button>
  <div class="card-body">
    <div class="card-meta"><span>${esc(c ? c.short : "")}</span><span class="rate">${ic("star")}${fa(p.rating).replace(".", "٫")}</span></div>
    <h3 class="card-title"><a href="product.html?id=${p.id}">${esc(p.name)}</a></h3>
    <div class="card-buy">
      <div class="price-box"><div class="old-row">${badge}${old}</div><div class="price-line">${price}</div></div>
      <button class="add" type="button" data-action="add-to-cart" aria-label="افزودن ${esc(p.name)} به سبد"${p.avail ? "" : " disabled"}>${ic("plus")}</button>
    </div>
  </div>
</article>`;
  };

  /* ---------- سبد خرید (localStorage؛ صفحه‌ی سبد از همین کلید می‌خواند) ---------- */
  const KEY = "shop.cart.v1";
  let mem = [];
  const read = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return mem; } };
  const write = list => { mem = list; try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { /* حالت خصوصی */ } };
  const same = (a, b) => a.id === b.id && (a.color || "") === (b.color || "") && (a.size || "") === (b.size || "");
  const cart = {
    items: () => read().filter(i => byId.has(i.id)),
    count: () => cart.items().reduce((s, i) => s + i.qty, 0),
    add(id, o = {}) {
      const p = byId.get(Number(id)); if (!p || !p.avail) return false;
      const list = read(), it = { id: p.id, qty: 0, color: o.color || "", size: o.size || "" };
      const f = list.find(x => same(x, it));
      const max = Math.min(10, p.stock);
      if (f) f.qty = Math.min(max, f.qty + (o.qty || 1)); else list.push(Object.assign(it, { qty: Math.min(max, o.qty || 1) }));
      write(list); cart.render(true); return true;
    },
    // کلید هر ردیف سبد: شناسه + رنگ + سایز (صفحه‌ی سبد با همین کلید تعداد را عوض یا ردیف را حذف می‌کند)
    key: i => [i.id, i.color || "", i.size || ""].join("|"),
    set(key, qty) {
      const list = read(), f = list.find(x => cart.key(x) === key); if (!f) return;
      const p = byId.get(f.id), max = p ? Math.min(10, p.stock) : 10;
      f.qty = Math.max(1, Math.min(max, qty)); write(list); cart.render();
    },
    remove(key) { write(read().filter(x => cart.key(x) !== key)); cart.render(); },
    clear() { write([]); cart.render(); },
    render(bump) {
      const n = cart.count();
      document.querySelectorAll("[data-cart-count]").forEach(b => {
        b.textContent = fa(n); b.hidden = n === 0;
        if (bump) { b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump"); }
      });
      document.querySelector(".cart-btn")?.setAttribute("aria-label", `سبد خرید، ${fa(n)} کالا`);
    }
  };
  addEventListener("storage", e => { if (e.key === KEY) cart.render(); });

  let toastT;
  const say = msg => {
    const t = document.getElementById("toast"); if (!t) return;
    t.textContent = msg; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2400);
  };

  /* ---------- حساب کاربر (نشست نمایشی در localStorage با کلید shop.user که js/auth.js می‌سازد) ----------
     برای بک‌اند: user() را با نشست/توکن واقعی عوض کنید. */
  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* حالت خصوصی */ } }
  };
  const user = () => { const u = store.get("shop.user", null); return u && u.phone ? u : null; };
  const logout = () => { try { localStorage.removeItem("shop.user"); } catch (e) {} location.href = "index.html"; };
  // صفحه‌هایی که data-guard دارند فقط برای کاربر واردشده‌اند؛ بقیه به ورود فرستاده می‌شوند و بعد برمی‌گردند
  const guard = () => {
    if (!document.querySelector("[data-guard]") || user()) return true;
    location.replace("login.html?next=" + encodeURIComponent(location.pathname.split("/").pop() + location.search));
    return false;
  };
  // آیکن کاربر در هدر و منوی پایین موبایل: بعد از ورود به پنل کاربری می‌رود
  if (user()) {
    const lb = document.querySelector(".login-btn");
    if (lb) { lb.href = "panel.html"; const t = lb.querySelector("span"); if (t) t.textContent = "حساب من"; }
    document.querySelectorAll('.mnav a[href="login.html"], .m-nav a[href="login.html"], nav a[href="login.html"]').forEach(a => { if (!a.closest(".ac")) a.href = "panel.html"; });
  }

  window.Shop = { data: D, cats, brands, products, byId, img, ic, icons: I, card, cart, say, fa, money, toEn, norm, esc, store, user, logout, guard };
  cart.render();
})();
