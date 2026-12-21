// The name comparison in the first screen.
// Scores and reasons were produced by IP Agent itself for these invented names.
// "links" joins letter positions: [published letter, record letter, 1 if they differ].
{
  const ar = document.documentElement.lang === "ar";
  const examples = [
    { pub: "فيلتورا", rec: "VELTORA", score: 90,
      links: [[0,0],[1,1],[2,2],[3,3],[4,4],[5,5],[6,6]],
      why: ["نفس الاسم بحروف عربية وإنجليزية", "Same name in Arabic and English letters"],
      say: ["كل حرف له مقابل في اللغة الأخرى. الخطوط تتقاطع لأن العربية تُقرأ من اليمين.", "Every letter has a counterpart. The threads cross because Arabic runs right to left."] },
    { pub: "KORVANA", rec: "CORVANA", score: 92,
      links: [[0,0,1],[1,1],[2,2],[3,3],[4,4],[5,5],[6,6]],
      why: ["نطق واحد", "Sounds the same"],
      say: ["أول حرف مختلف في الكتابة، والاسمان يُنطقان بالطريقة نفسها.", "The first letter is different on paper, but both names are said the same way."] },
    { pub: "زهره الوادى", rec: "زهرة الوادي", score: 98,
      links: [[0,0],[1,1],[2,2],[3,3,1],[5,5],[6,6],[7,7],[8,8],[9,9],[10,10,1]],
      why: ["نفس الاسم بأشكال حروف عربية متقاربة", "Same name, similar Arabic letter forms"],
      say: ["التاء المربوطة كُتبت هاءً، والياء بلا نقطتين.", "Two letters are written in a common alternative form: ه for ة and ى for ي."] },
    { pub: "نوراميد", rec: "نورامد", score: 86,
      links: [[0,0],[1,1],[2,2],[3,3],[4,4],[5,null,1],[6,5]],
      why: ["تشابه في حروف الكتابة", "Similar spelling"],
      say: ["حرف واحد زائد في الاسم المنشور.", "The published name has one extra letter."] },
  ];
  const $ = id => document.getElementById(id);
  const names = $("names"), pub = $("pub"), rec = $("rec"), svg = $("threads"), picks = $("picks");
  const isArabic = s => /[\u0600-\u06ff]/.test(s);
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let now = 0;

  const letterX = (el, i, box) => {
    const r = document.createRange();
    r.setStart(el.firstChild, i); r.setEnd(el.firstChild, i + 1);
    const b = r.getBoundingClientRect();
    return b.left + b.width / 2 - box.left;
  };
  const node = (tag, attrs) => {
    const n = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    svg.append(n);
    return n;
  };

  function draw(animate) {
    const box = names.getBoundingClientRect();
    const y1 = pub.getBoundingClientRect().bottom - box.top + 8;
    const y2 = rec.getBoundingClientRect().top - box.top - 4;
    const mid = (y1 + y2) / 2, drop = y2 - y1;
    svg.replaceChildren();
    // The differing letters go last, so their threads lie on top.
    const links = [...examples[now].links].sort((a, b) => (a[2] || 0) - (b[2] || 0));
    links.forEach(([p, r, odd], i) => {
      const cls = odd ? "odd" : "same", x1 = letterX(pub, p, box);
      node("circle", { class: cls, cx: x1, cy: y1, r: odd ? 7 : 5 });
      let d;
      if (r === null) d = `M${x1} ${y1}V${mid}`;
      else {
        const x2 = letterX(rec, r, box);
        node("circle", { class: cls, cx: x2, cy: y2, r: odd ? 7 : 5 });
        // Each thread bends at its own height, so crossing threads weave instead of meeting in one knot.
        const bend = drop * (.12 + .76 * i / (links.length - 1));
        d = `M${x1} ${y1}C${x1} ${y1 + bend} ${x2} ${y1 + bend} ${x2} ${y2}`;
      }
      const path = node("path", { class: cls, d });
      if (animate && !calm.matches) {
        const len = path.getTotalLength();
        path.animate([{ strokeDasharray: len, strokeDashoffset: len }, { strokeDasharray: len, strokeDashoffset: 0 }],
          { duration: 620, delay: i * 55, easing: "cubic-bezier(.3,0,.2,1)", fill: "backwards" });
      }
    });
  }

  function show(i, animate) {
    now = i;
    const e = examples[i], t = ar ? 0 : 1;
    for (const [el, text] of [[pub, e.pub], [rec, e.rec]]) {
      el.textContent = text;
      el.lang = isArabic(text) ? "ar" : "en";
      el.dir = isArabic(text) ? "rtl" : "ltr";
    }
    $("score").textContent = e.score + "%";
    $("why").textContent = e.why[t];
    $("say").textContent = e.say[t];
    [...picks.children].forEach((b, n) => b.setAttribute("aria-pressed", n === i));
    draw(animate);
  }

  examples.forEach((e, i) => {
    const b = document.createElement("button");
    b.type = "button";
    for (const text of [e.pub, e.rec]) {
      const s = document.createElement("span");
      s.textContent = text; s.dir = isArabic(text) ? "rtl" : "ltr";
      b.append(s);
    }
    b.addEventListener("click", () => show(i, true));
    picks.append(b);
  });

  show(0, false);
  document.fonts.ready.then(() => {
    draw(true);
    const watch = new ResizeObserver(() => draw(false));
    watch.observe(names);
  });
}
