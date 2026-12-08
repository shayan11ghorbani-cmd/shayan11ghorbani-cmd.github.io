/* ورود و ثبت‌نام با شماره موبایل و کد پیامکی (login.html و signup.html؛ هر دو همین اسکریپت)
   فقط ظاهر و رفتار صفحه ساخته شده؛ سرور وصل نیست. برای اتصال دو تابع زیر را عوض کنید. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const FA = "۰۱۲۳۴۵۶۷۸۹", AR = "٠١٢٣٤٥٦٧٨٩";
  const toEn = s => String(s).replace(/[۰-۹]/g, d => FA.indexOf(d)).replace(/[٠-٩]/g, d => AR.indexOf(d));
  const fa = s => String(s).replace(/\d/g, d => FA[d]);
  const pad = n => fa(String(n).padStart(2, "0"));

  const CODE_LEN = 5;
  const RESEND_SECONDS = 120;

  /* ===== نقطه‌ی اتصال به بک‌اند =====
     ۱) sendCode: POST /auth/send-otp  با بدنه‌ی { phone: "09123456789" } → پیامک کد ۵ رقمی
     ۲) verifyCode: POST /auth/verify-otp با { phone, code } → اگر درست بود نشست/توکن را ست کنید و ریدایرکت کنید
     هر دو باید Promise برگردانند؛ برای خطا reject کنید و پیام فارسی را در Error بدهید (مثلاً new Error("کد اشتباه است")).
     نسخه‌ی نمایشی: هر کد ۵ رقمی قبول می‌شود. */
  const sendCode = phone => new Promise(res => setTimeout(res, 500));
  const verifyCode = (phone, code) => new Promise(res => setTimeout(() => {
    try { localStorage.setItem("shop.user", JSON.stringify({ phone })); } catch (e) { /* حالت خصوصی */ }
    res({ ok: true });
  }, 600));

  const root = $("[data-auth]"); if (!root) return;
  const mode = root.dataset.auth;             // "login" یا "signup"
  const steps = { phone: $("#stepPhone"), code: $("#stepCode"), done: $("#stepDone") };
  const phoneIn = $("#phone"), phoneErr = $("#phoneErr"), codeErr = $("#codeErr");
  const boxes = $$(".otp input"), otp = $(".otp");
  const say = msg => window.Shop && Shop.say(msg);
  let phone = "", timer = 0, busy = false;

  const show = name => {
    Object.entries(steps).forEach(([k, el]) => { el.hidden = k !== name; });
    const h = $("h1", steps[name]); if (h) { h.setAttribute("tabindex", "-1"); }
  };
  const setErr = (p, input, msg) => { p.textContent = msg; (Array.isArray(input) ? input : [input]).forEach(i => i.setAttribute("aria-invalid", msg ? "true" : "false")); };
  const loading = (btn, on) => { busy = on; btn.disabled = on; btn.classList.toggle("is-busy", on); };

  /* شماره: ارقام فارسی/عربی را لاتین می‌کنیم؛ +98 و 0098 و 98 اول شماره هم به ۰۹… تبدیل می‌شود */
  const normPhone = v => {
    let d = toEn(v).replace(/\D/g, "");
    if (d.startsWith("0098")) d = "0" + d.slice(4); else if (d.startsWith("98") && d.length === 12) d = "0" + d.slice(2);
    else if (d.startsWith("9") && d.length === 10) d = "0" + d;
    return d;
  };
  const phoneOk = v => /^09\d{9}$/.test(v);
  const phoneMsg = v => !v ? "شماره موبایل را وارد کنید." : "شماره باید با ۰۹ شروع شود و ۱۱ رقم باشد، مثل ۰۹۱۲۳۴۵۶۷۸۹.";

  phoneIn.addEventListener("input", () => {
    const pos = phoneIn.selectionStart;
    const cleaned = toEn(phoneIn.value).replace(/[^\d+]/g, "").slice(0, 14);
    if (cleaned !== phoneIn.value) { phoneIn.value = cleaned; try { phoneIn.setSelectionRange(pos, pos); } catch (e) { /* نوع tel */ } }
    if (phoneErr.textContent) setErr(phoneErr, phoneIn, "");
  });
  phoneIn.addEventListener("blur", () => {
    const v = normPhone(phoneIn.value);
    if (phoneIn.value && !phoneOk(v)) setErr(phoneErr, phoneIn, phoneMsg(v));
  });

  /* ---------- مرحله‌ی ۱: شماره ---------- */
  $("#phoneForm").addEventListener("submit", async e => {
    e.preventDefault(); if (busy) return;
    const v = normPhone(phoneIn.value);
    if (!phoneOk(v)) { setErr(phoneErr, phoneIn, phoneMsg(v)); phoneIn.focus(); return; }
    setErr(phoneErr, phoneIn, "");
    const btn = $("button[type=submit]", e.target); loading(btn, true);
    try { await sendCode(v); } catch (err) { loading(btn, false); setErr(phoneErr, phoneIn, err.message || "ارسال کد انجام نشد. دوباره تلاش کنید."); return; }
    loading(btn, false);
    phone = v; phoneIn.value = v;
    $$("[data-phone]").forEach(x => { x.textContent = fa(v); });
    clearBoxes(); setErr(codeErr, boxes, ""); show("code"); startTimer(); boxes[0].focus();
  });

  /* ---------- مرحله‌ی ۲: کد ---------- */
  const code = () => boxes.map(b => b.value).join("");
  const clearBoxes = () => boxes.forEach(b => { b.value = ""; });
  const fill = (from, digits) => {
    digits.slice(0, CODE_LEN - from).split("").forEach((d, i) => { boxes[from + i].value = d; });
    boxes[Math.min(from + digits.length, CODE_LEN - 1)].focus();
  };
  boxes.forEach((b, i) => {
    b.addEventListener("input", e => {
      let d = toEn(b.value).replace(/\D/g, "");
      if (e.inputType === "insertText" && d.length > 1) d = d.slice(-1);   // تایپ روی خانه‌ی پر: آخرین رقم
      b.value = "";
      if (!d) return;
      if (d.length > 1) { fill(i, d); } else { b.value = d; if (i < CODE_LEN - 1) boxes[i + 1].focus(); }
      if (codeErr.textContent) setErr(codeErr, boxes, "");
    });
    b.addEventListener("keydown", e => {
      if (e.key === "Backspace" && !b.value && i > 0) { e.preventDefault(); boxes[i - 1].value = ""; boxes[i - 1].focus(); }
      else if (e.key === "ArrowLeft" && i > 0) { e.preventDefault(); boxes[i - 1].focus(); }
      else if (e.key === "ArrowRight" && i < CODE_LEN - 1) { e.preventDefault(); boxes[i + 1].focus(); }
    });
    b.addEventListener("paste", e => {
      const d = toEn((e.clipboardData || window.clipboardData).getData("text")).replace(/\D/g, "");
      if (!d) return;
      e.preventDefault(); fill(d.length >= CODE_LEN ? 0 : i, d);
      if (codeErr.textContent) setErr(codeErr, boxes, "");
    });
    b.addEventListener("focus", () => b.select());
  });

  $("#codeForm").addEventListener("submit", async e => {
    e.preventDefault(); if (busy) return;
    const c = code();
    if (c.length < CODE_LEN) {
      setErr(codeErr, boxes, `کد ${fa(CODE_LEN)} رقمی را کامل وارد کنید.`);
      otp.classList.remove("shake"); void otp.offsetWidth; otp.classList.add("shake");
      boxes[boxes.findIndex(b => !b.value)].focus(); return;
    }
    const btn = $("button[type=submit]", e.target); loading(btn, true);
    try { await verifyCode(phone, c); }
    catch (err) { loading(btn, false); setErr(codeErr, boxes, err.message || "کد درست نیست. دوباره امتحان کنید."); otp.classList.remove("shake"); void otp.offsetWidth; otp.classList.add("shake"); boxes[0].focus(); return; }
    loading(btn, false); clearInterval(timer);
    show("done"); $("h1", steps.done).focus();
  });

  $("#editPhone").addEventListener("click", () => { clearInterval(timer); show("phone"); phoneIn.focus(); phoneIn.select(); });

  const startTimer = () => {
    const end = Date.now() + RESEND_SECONDS * 1000, out = $("#timer"), wait = $("#resendWait"), again = $("#resend");
    wait.hidden = false; again.hidden = true; clearInterval(timer);
    const tick = () => {
      const s = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      out.textContent = `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
      if (s === 0) { clearInterval(timer); wait.hidden = true; again.hidden = false; }
    };
    tick(); timer = setInterval(tick, 500);
  };
  $("#resend").addEventListener("click", async () => {
    if (busy) return;
    try { await sendCode(phone); } catch (err) { setErr(codeErr, boxes, err.message || "ارسال کد انجام نشد."); return; }
    clearBoxes(); setErr(codeErr, boxes, ""); startTimer(); boxes[0].focus(); say("کد تأیید دوباره فرستاده شد");
  });

  /* ---------- بعد از ورود: برگشت به صفحه‌ای که کاربر از آن آمده (?next=cart.html) یا فروشگاه ---------- */
  const next = new URLSearchParams(location.search).get("next") || "";
  const go = $("#goNext");
  if (/^[\w-]+\.html(\?[\w=&%.-]*)?$/.test(next)) { go.setAttribute("href", next); }
})();
