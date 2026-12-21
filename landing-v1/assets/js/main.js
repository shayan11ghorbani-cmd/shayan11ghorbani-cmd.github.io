(function(){
  "use strict";
  var hdr = document.getElementById("hdr");
  var burger = document.getElementById("burger");
  var nav = document.getElementById("nav");
  var mcta = document.getElementById("mcta");
  var consult = document.getElementById("consult");

  function onScroll(){
    var y = window.scrollY || document.documentElement.scrollTop;
    hdr.classList.toggle("is-scrolled", y > 8);
    if (mcta && consult){
      var r = consult.getBoundingClientRect();
      var inConsult = r.top < window.innerHeight * 0.8 && r.bottom > 0;
      var pastHero = y > window.innerHeight * 0.6;
      mcta.classList.toggle("show", pastHero && !inConsult && !nav.classList.contains("is-open"));
    }
  }
  window.addEventListener("scroll", onScroll, {passive:true});
  window.addEventListener("resize", onScroll);
  onScroll();

  function closeMenu(){
    nav.classList.remove("is-open");
    burger.setAttribute("aria-expanded","false");
    burger.setAttribute("aria-label","باز کردن منو");
    onScroll();
  }
  burger.addEventListener("click", function(){
    var open = !nav.classList.contains("is-open");
    nav.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "بستن منو" : "باز کردن منو");
    onScroll();
  });
  nav.addEventListener("click", function(e){ if (e.target.closest("a")) closeMenu(); });
  document.addEventListener("keydown", function(e){ if (e.key === "Escape") closeMenu(); });

  // active nav link
  var links = Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]:not(.nav-cta)'));
  var sections = links.map(function(a){ return document.querySelector(a.getAttribute("href")); }).filter(Boolean);
  if ("IntersectionObserver" in window){
    var spy = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if (!en.isIntersecting) return;
        links.forEach(function(a){ a.classList.toggle("is-active", a.getAttribute("href") === "#" + en.target.id); });
      });
    }, {rootMargin:"-40% 0px -55% 0px"});
    sections.forEach(function(s){ spy.observe(s); });
  }

  // reveal on scroll
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var groups = [".sec-head",".svc",".why-media",".why-copy",".step",".case",".rev",".faq-side",".faq",".consult-box",".contact-photo",".contact-copy",".trust-item"];
  if (!reduce && "IntersectionObserver" in window){
    var items = [];
    groups.forEach(function(sel){
      var els = document.querySelectorAll(sel);
      Array.prototype.forEach.call(els, function(el, i){
        el.classList.add("rv");
        el.style.setProperty("--d", (Math.min(i, 4) * 0.08) + "s");
        items.push(el);
      });
    });
    var ro = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if (en.isIntersecting){ en.target.classList.add("in"); ro.unobserve(en.target); }
      });
    }, {threshold:0.12, rootMargin:"0px 0px -6% 0px"});
    items.forEach(function(el){ ro.observe(el); });
  }

  // FAQ: animated open/close, one open at a time
  var faqs = Array.prototype.slice.call(document.querySelectorAll(".faq"));
  faqs.forEach(function(d){
    var sum = d.querySelector("summary");
    var body = d.querySelector(".faq-a");
    sum.addEventListener("click", function(e){
      if (reduce) {
        if (!d.open) faqs.forEach(function(o){ if (o !== d) o.open = false; });
        return;
      }
      e.preventDefault();
      if (d.dataset.busy) return;
      if (d.open){
        animate(d, body, body.offsetHeight, 0, function(){ d.open = false; });
      } else {
        faqs.forEach(function(o){
          if (o !== d && o.open){
            var ob = o.querySelector(".faq-a");
            animate(o, ob, ob.offsetHeight, 0, function(){ o.open = false; });
          }
        });
        d.open = true;
        animate(d, body, 0, body.offsetHeight, null);
      }
    });
  });
  function animate(d, body, from, to, done){
    d.dataset.busy = "1";
    d.classList.add("is-anim");
    body.style.height = from + "px";
    requestAnimationFrame(function(){
      requestAnimationFrame(function(){ body.style.height = to + "px"; });
    });
    var finished = false;
    function end(){
      if (finished) return; finished = true;
      body.style.height = "";
      d.classList.remove("is-anim");
      delete d.dataset.busy;
      if (done) done();
    }
    body.addEventListener("transitionend", end, {once:true});
    setTimeout(end, 450);
  }

  // form
  var form = document.getElementById("leadForm");
  var done = document.getElementById("formDone");
  var fa = "۰۱۲۳۴۵۶۷۸۹", ar = "٠١٢٣٤٥٦٧٨٩";
  function toEn(s){
    return String(s).replace(/[۰-۹]/g, function(c){ return fa.indexOf(c); }).replace(/[٠-٩]/g, function(c){ return ar.indexOf(c); });
  }
  function toFa(s){ return String(s).replace(/\d/g, function(c){ return fa[+c]; }); }
  function setErr(id, msg){
    var el = document.getElementById(id);
    var field = el.closest(".field");
    el.textContent = msg || "";
    field.classList.toggle("is-invalid", !!msg);
    var input = field.querySelector("input,select");
    if (input) input.setAttribute("aria-invalid", msg ? "true" : "false");
  }
  function validate(){
    var ok = true, first = null;
    var name = form.name.value.trim();
    var phone = toEn(form.phone.value).replace(/[\s\-()]/g, "");
    var service = form.service.value;
    if (name.length < 3){ setErr("e-name", "لطفاً نام و نام خانوادگی را کامل بنویسید."); ok = false; first = first || form.name; }
    else if (/\d/.test(toEn(name))){ setErr("e-name", "نام نباید شامل عدد باشد."); ok = false; first = first || form.name; }
    else setErr("e-name", "");
    if (!phone){ setErr("e-phone", "شماره موبایل را وارد کنید."); ok = false; first = first || form.phone; }
    else if (!/^(\+98|0098|98)?0?9\d{9}$/.test(phone)){ setErr("e-phone", "شماره موبایل درست نیست؛ مثل ۰۹۱۲۳۴۵۶۷۸۹ وارد کنید."); ok = false; first = first || form.phone; }
    else setErr("e-phone", "");
    if (!service){ setErr("e-service", "یک خدمت را انتخاب کنید."); ok = false; first = first || form.service; }
    else setErr("e-service", "");
    if (first) first.focus();
    return ok;
  }
  ["name","phone","service"].forEach(function(n){
    form[n].addEventListener("input", function(){
      var f = form[n].closest(".field");
      if (f.classList.contains("is-invalid")) validate();
    });
    form[n].addEventListener("change", function(){
      var f = form[n].closest(".field");
      if (f.classList.contains("is-invalid")) validate();
    });
  });
  form.addEventListener("submit", function(e){
    e.preventDefault();
    if (!validate()) return;
    var firstName = form.name.value.trim().split(/\s+/)[0];
    var when = form.time.value === "فرقی ندارد" ? "در ساعات کاری" : "در بازه " + form.time.value;
    document.getElementById("doneText").textContent = firstName + " عزیز، درخواست مشاوره شما برای «" + form.service.value + "» ثبت شد. همکاران پذیرش " + when + " برای هماهنگی زمان با شما تماس می‌گیرند.";
    form.hidden = true;
    done.hidden = false;
    done.focus({preventScroll:true});
  });
  document.getElementById("doneBack").addEventListener("click", function(){
    form.reset();
    ["e-name","e-phone","e-service"].forEach(function(id){ setErr(id, ""); });
    done.hidden = true;
    form.hidden = false;
    form.name.focus();
  });
})();
