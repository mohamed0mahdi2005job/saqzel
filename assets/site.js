{
  const ar = document.documentElement.lang === "ar";
  const say = (a, e) => ar ? a : e;
  const $ = id => document.getElementById(id);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const { rewrite, isArabic } = window.nameTools;
  const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
  const later = (fn, ms) => setTimeout(fn, calm ? 0 : ms);

  /* ---------- Opening: names, voice and paper from the same points ---------- */
  document.fonts.load("700 100px Display", "Aأ").then(() => document.fonts.ready).then(async () => {
    const falcon = new Image();
    falcon.src = document.querySelector(".logo img").src;
    await falcon.decode().catch(() => 0);
    const field = new LetterField($("field"), $("area")), scene = $("scene");
    if (!field.ok) { $("area").innerHTML = ""; $("area").append(el("p", { className: "plain", textContent: "فيلتورا  VELTORA" })); return; }
    const name = (first, second) => {
      const [one, two] = field.pair(first, second);
      return { steps: [one, two], text: say("الاسم نفسه، والحروف نفسها، بلغتين", "One name, letter for letter, in two alphabets") };
    };
    const reel = [
      () => name("فيلتورا", "VELTORA"),
      () => ({ steps: [field.emblem(falcon, "IP Agent")], text: say("العملاء والمواعيد والعلامات في مكان واحد", "Clients, deadlines and marks in one place") }),
      () => name("KORVANA", "كورفانا"),
      () => ({ steps: [field.paper()], text: say("نشرة كاملة، والمهم فيها ظاهر", "A whole gazette, with what matters showing") }),
    ];
    if (!falcon.naturalWidth) reel.splice(1, 1);
    let at = 0, timer = 0, current = null, own = null;
    const play = (what, next) => {
      clearTimeout(timer); current = what;
      const s = what();
      scene.textContent = s.text;
      const go = i => {
        field.aim(s.steps[i]);
        if (i + 1 < s.steps.length) timer = setTimeout(() => go(i + 1), calm ? 1500 : 3300);
        else if (next && !calm) timer = setTimeout(next, 5200);
      };
      go(0);
    };
    const roll = () => { play(reel[at % reel.length], roll); at++; };
    roll();

    $("try").addEventListener("submit", e => {
      e.preventDefault();
      const raw = $("name").value.trim().replace(/[\u064b-\u0652\u0640]/g, "").replace(/\s+/g, " ");
      const okay = /^[\u0621-\u064a پڤچ]+$/.test(raw) || /^[A-Za-z ]+$/.test(raw);
      if (raw.length < 2 || !okay) {
        $("hint").textContent = say("اكتب حرفين على الأقل، بالعربية فقط أو بالإنجليزية فقط.", "Write at least two letters, all in English or all in Arabic.");
        return;
      }
      const from = isArabic(raw) ? raw : raw.toUpperCase(), to = rewrite(raw);
      own = () => ({ ...name(from, to), text: `${from}  ⇄  ${to}` });
      $("name").blur();
      play(own, () => { timer = setTimeout(roll, 6000); });
      $("hint").textContent = say("كتابة تقريبية للعرض. محرك Publication Watch يقارن بالنطق والكتابة والمعنى.", "An approximate spelling for show. The Publication Watch engine compares sound, spelling and meaning.");
      if (innerWidth < 900) $("top").scrollIntoView({ behavior: "smooth" });
    });

    $("still").addEventListener("click", () => {
      const off = !field.paused;
      field.paused = off; $("still").setAttribute("aria-pressed", off);
      $("still").textContent = off ? say("شغّل الحركة", "Play motion") : say("أوقف الحركة", "Pause motion");
      if (off) clearTimeout(timer); else roll();
    });

    const end = new LetterField($("field2"), $("area2"));
    let side = 0, closing = null;
    if (end.ok) {
      const flip = () => { end.aim(closing[side % 2]); side++; };
      new IntersectionObserver(([e]) => {
        clearInterval(end.beat);
        if (!e.isIntersecting) return;
        end.resize(); closing = end.pair("نبدأ", "START"); flip();
        if (!calm) end.beat = setInterval(flip, 4600);
      }, { threshold: .15 }).observe($("area2"));
    }

    addEventListener("scroll", () => {
      field.scat = calm ? 0 : Math.min(1, Math.max(0, scrollY / (innerHeight * .95)));
    }, { passive: true });
    let wide = innerWidth, wait = 0;
    addEventListener("resize", () => {
      if (innerWidth === wide) return; // a phone's address bar only changes the height
      wide = innerWidth; clearTimeout(wait);
      wait = setTimeout(() => {
        field.resize(); play(current, roll);
        if (end.ok && closing) { end.resize(); closing = end.pair("نبدأ", "START"); end.aim(closing[side % 2]); }
      }, 250);
    });
  });

  /* ---------- Publication Watch: results calculated by the engine for invented names ---------- */
  const DATA = /*DATA*/{"marks": [["VELTORA", "5"], ["GOLDEN SUN", "30"], ["CORVANA", "25"], ["زهرة الوادي", "3"], ["NORAMED", "5"]], "notices": [["فيلتورا", "5"], ["KORVANA", "25"], ["الشمس الذهبية", "30"], ["نوراميد", "5"], ["BLUE HARBOR", "39"], ["زهره الوادى", "3"], ["مرسال", "9"], ["VELTURA", "5"], ["QUANTRIX", "42"], ["بيت الياسمين", "24"], ["كورفانا", "12"], ["NOURAMED", "37"], ["LUMIPAD", "9"], ["شمس الذهب", "30"], ["DESERT PINE", "20"], ["WADI FLOWER", "3"], ["تمرينا", "29"], ["SKYLARK", "12"], ["مدار الرياح", "37"], ["FELTORA", "19"], ["PEARL ROUTE", "35"], ["سنابل", "30"], ["GOLDAN SUN", "12"], ["TERRABIX", "19"], ["قطن النيل", "25"], ["OAKLINE", "20"], ["كورال بلو", "41"], ["ZAHRA WADY", "3"], ["NIMBUS TEA", "30"], ["رحال", "18"]], "results": [[0, 7, 1.0, "alert", "sound"], [0, 19, 1.0, "review", "sound"], [0, 0, 0.979, "alert", "script"], [1, 22, 1.0, "review", "spell"], [1, 2, 0.96, "alert", "mean"], [1, 13, 0.96, "alert", "mean"], [2, 1, 1.0, "alert", "sound"], [2, 10, 1.0, "review", "script"], [3, 5, 0.979, "alert", "spell"], [3, 27, 0.928, "alert", "script"], [4, 3, 1.0, "alert", "script"], [4, 11, 1.0, "review", "sound"]]}/*END*/;
  const WHY = {
    same: say("الاسم نفسه", "Same name"), script: say("الاسم نفسه بحروف أخرى", "Same name, other alphabet"),
    sound: say("نطق متقارب", "Sounds alike"), spell: say("كتابة متقاربة", "Spelled alike"), mean: say("المعنى نفسه", "Same meaning"),
  };
  const list = $("notices"), beam = document.querySelector(".beam"), sheet = $("gazette");
  DATA.notices.forEach(([n, c]) => {
    const ltr = !isArabic(n);
    list.append(el("li", {}, el("b", { textContent: n, lang: ltr ? "en" : "ar", dir: ltr ? "ltr" : "rtl" }), el("small", { textContent: say("الفئة ", "Class ") + c })));
  });
  let runs = [];
  function scan(k) {
    runs.forEach(clearTimeout); runs = [];
    [...$("marks").children].forEach((b, i) => b.setAttribute("aria-pressed", i === k));
    const found = new Map(DATA.results.filter(r => r[0] === k).map(r => [r[1], r])), items = [...list.children];
    items.forEach((li, i) => {
      li.className = ""; li.querySelector(".seal")?.remove();
      li.querySelector("small").textContent = say("الفئة ", "Class ") + DATA.notices[i][1];
    });
    $("tally").textContent = say("يقرأ النشرة…", "Reading the gazette…");
    const tall = sheet.offsetHeight, time = calm ? 0 : 2300;
    if (!calm) beam.animate([{ transform: "none", opacity: 1 }, { transform: `translateY(${tall + 90}px)`, opacity: 1 }], { duration: time, easing: "linear" });
    items.forEach((li, i) => runs.push(setTimeout(() => {
      const r = found.get(i);
      if (!r) { li.className = "miss"; return; }
      li.className = "hit " + r[3];
      const pct = Math.round(r[2] * 100), seal = el("span", { className: "seal" });
      seal.innerHTML = `<svg viewBox="0 0 80 80" aria-hidden="true" fill="none" stroke="currentColor"><circle cx="40" cy="40" r="36" stroke-width="1.5" opacity=".35"/><circle cx="40" cy="40" r="29" stroke-width="1.2" stroke-dasharray="1.5 3" opacity=".7"/><circle cx="40" cy="40" r="36" stroke-width="4" pathLength="100" stroke-dasharray="${pct} 100" transform="rotate(-90 40 40)"/></svg>`;
      seal.append(el("strong", { textContent: pct }), el("em", { textContent: r[3] === "alert" ? say("تنبيه", "Alert") : say("راجع", "Review") }));
      li.append(seal);
      li.querySelector("small").textContent = WHY[r[4]] + (r[3] === "review" ? say("، والفئة بعيدة", ", different goods") : "");
    }, calm ? 0 : time * (li.offsetTop + li.offsetHeight * .6 + (i % 5) * 12) / tall)));
    runs.push(setTimeout(() => {
      const all = [...found.values()], a = all.filter(r => r[3] === "alert").length, v = all.length - a;
      $("tally").textContent = say(`من 30 علامة: ${a} تنبيه و${v} للمراجعة. الباقي بعيد عنها.`, `Out of 30 marks: ${a} ${a === 1 ? "alert" : "alerts"} and ${v} to review. The rest are not close.`);
    }, time + 200));
  }
  DATA.marks.forEach(([n, c], k) => {
    const ltr = !isArabic(n), b = el("button", { type: "button" }, el("b", { textContent: n, dir: ltr ? "ltr" : "rtl" }), el("span", { textContent: say("الفئة ", "Class ") + c }));
    b.setAttribute("aria-pressed", "false");
    b.addEventListener("click", () => { scan(k); if (innerWidth < 900) sheet.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" }); });
    $("marks").append(b);
  });
  const once = (target, fn, threshold = .3) => {
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { o.disconnect(); fn(); } }, { threshold });
    o.observe(target);
  };
  once(sheet, () => scan(0), .2);

  /* ---------- IP Agent: opposition date ---------- */
  const pad = n => String(n).padStart(2, "0"), today = new Date(new Date().setHours(0, 0, 0, 0));
  $("day").value = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;
  const count = () => {
    const [y, m, d] = $("day").value.split("-").map(Number), rule = $("land").value;
    if (!y) { $("due").textContent = say("اختر تاريخ النشر.", "Choose the publication date."); return; }
    const from = new Date(y, m - 1, d);
    let due;
    if (rule === "3m") { due = new Date(y, m + 2, 1); due.setDate(Math.min(d, new Date(y, m + 3, 0).getDate())); }
    else due = new Date(y, m - 1, d + Number(rule));
    const day = 864e5, whole = Math.round((due - from) / day), left = Math.round((due - today) / day);
    const text = new Intl.DateTimeFormat(ar ? "ar-EG-u-nu-latn" : "en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(due);
    const rest = left < 0 ? say("انتهت المدة.", "The period has ended.") : left === 0 ? say("اليوم هو آخر يوم.", "Today is the last day.") : say(`باقي ${left} يومًا من ${whole}.`, `${left} of ${whole} days left.`);
    $("due").replaceChildren(text, el("small", { textContent: rest }));
    $("calc").querySelector(".left b").style.setProperty("--w", Math.max(0, Math.min(1, left / whole)) * 100 + "%");
  };
  $("land").addEventListener("change", count); $("day").addEventListener("input", count);
  $("calc").addEventListener("submit", e => e.preventDefault());
  count();

  /* ---------- The WhatsApp button steps aside when the contact section is on screen ---------- */
  new IntersectionObserver(([e]) => $("fab").classList.toggle("away", e.isIntersecting), { threshold: .3 }).observe($("contact"));
  // On a phone it starts in the header, so it never covers the name form.
  new IntersectionObserver(([e]) => $("fab").classList.toggle("up", e.isIntersecting), { rootMargin: "0px 0px -25% 0px" }).observe($("try"));
}
