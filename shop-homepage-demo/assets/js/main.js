
(() => {
  const fa = n => String(n).padStart(2, "0").replace(/\d/g, d => "۰۱۲۳۴۵۶۷۸۹"[d]);

  const nav = document.getElementById("catnav");
  const btn = document.getElementById("megaBtn");
  const scrim = document.getElementById("scrim");
  const setMega = open => { document.body.classList.toggle("mega-open", open); btn.setAttribute("aria-expanded", open); };
  btn?.addEventListener("click", () => setMega(!document.body.classList.contains("mega-open")));
  scrim?.addEventListener("click", () => setMega(false));
  document.addEventListener("keydown", e => { if (e.key === "Escape") setMega(false); });

  const track = document.getElementById("slides");
  if (track) {
    const slides = [...track.children];
    const dots = [...document.querySelectorAll(".dots button")];
    const status = document.getElementById("slideStatus");
    const current = () => Math.round(Math.abs(track.scrollLeft) / track.clientWidth);
    const go = i => {
      const n = (i + slides.length) % slides.length;
      track.scrollTo({ left: -n * track.clientWidth });
    };
    const sync = () => {
      const i = current();
      dots.forEach((d, k) => d.setAttribute("aria-current", k === i));
      if (status) status.textContent = `بنر ${fa(i + 1)} از ${fa(slides.length)}`;
    };
    dots.forEach((d, k) => d.addEventListener("click", () => go(k)));
    document.querySelectorAll(".arrows button").forEach(b =>
      b.addEventListener("click", () => go(current() + (b.dataset.dir === "-1" ? 1 : -1))));
    let t; track.addEventListener("scroll", () => { clearTimeout(t); t = setTimeout(sync, 120); });
    let auto = setInterval(() => go(current() + 1), 6000);
    track.addEventListener("pointerenter", () => clearInterval(auto));
  }

  const cd = document.getElementById("countdown");
  if (cd) {
    const end = new Date(); end.setHours(23, 59, 59, 0);
    const tick = () => {
      let s = Math.max(0, Math.floor((end - Date.now()) / 1000));
      cd.querySelector('[data-u="h"]').textContent = fa(Math.floor(s / 3600));
      cd.querySelector('[data-u="m"]').textContent = fa(Math.floor(s % 3600 / 60));
      cd.querySelector('[data-u="s"]').textContent = fa(s % 60);
    };
    tick(); setInterval(tick, 1000);
  }

  document.querySelectorAll('.tabs [role="tab"]').forEach(tab => tab.addEventListener("click", () => {
    tab.parentElement.querySelectorAll('[role="tab"]').forEach(x => x.setAttribute("aria-selected", x === tab));
  }));

  const form = document.getElementById("newsForm");
  form?.addEventListener("submit", e => {
    e.preventDefault();
    const inp = form.querySelector("input");
    const v = inp.value.replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d));
    inp.setCustomValidity(/^09\d{9}$/.test(v) ? "" : "شماره موبایل را با ۰۹ و ۱۱ رقم وارد کنید");
    inp.reportValidity();
  });
  document.addEventListener("keydown", e => { if (e.key === "/" && document.activeElement.tagName !== "INPUT") { e.preventDefault(); document.getElementById("q")?.focus(); } });
})();
