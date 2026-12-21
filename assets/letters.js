// The letter field: thousands of points that write a name in one script, then fly
// letter by letter to the same name in the other script. Plain WebGL, no library.
{
  const AR = {
    "ا": "a", "أ": "ao", "إ": "ie", "آ": "a", "ب": "bp", "ت": "t", "ث": "t", "ج": "gj", "ح": "h", "خ": "k", "د": "d",
    "ذ": "zd", "ر": "r", "ز": "z", "س": "sc", "ش": "s", "ص": "s", "ض": "d", "ط": "t", "ظ": "z", "ع": "ao", "غ": "g",
    "ف": "fvp", "ق": "qkg", "ك": "kc", "ل": "l", "م": "m", "ن": "n", "ه": "h", "و": "wou", "ي": "yie", "ى": "aiy",
    "ة": "aht", "ء": "a", "ئ": "eiy", "ؤ": "ou", "پ": "p", "ڤ": "v", "چ": "j",
  };
  const TO_LATIN = {
    "ا": "A", "أ": "A", "إ": "I", "آ": "A", "ب": "B", "ت": "T", "ث": "TH", "ج": "G", "ح": "H", "خ": "KH", "د": "D",
    "ذ": "Z", "ر": "R", "ز": "Z", "س": "S", "ش": "SH", "ص": "S", "ض": "D", "ط": "T", "ظ": "Z", "ع": "A", "غ": "GH",
    "ف": "F", "ق": "Q", "ك": "K", "ل": "L", "م": "M", "ن": "N", "ه": "H", "ى": "A", "ة": "A", "ء": "", "ئ": "E",
    "ؤ": "O", "پ": "P", "ڤ": "V", "چ": "J",
  };
  const TO_ARABIC = [
    ["sh", "ش"], ["ch", "تش"], ["th", "ث"], ["kh", "خ"], ["gh", "غ"], ["ph", "ف"], ["oo", "و"], ["ou", "و"], ["ee", "ي"],
    ["ck", "ك"], ["a", "ا"], ["b", "ب"], ["c", "ك"], ["d", "د"], ["e", ""], ["f", "ف"], ["g", "ج"], ["h", "ه"], ["i", "ي"],
    ["j", "ج"], ["k", "ك"], ["l", "ل"], ["m", "م"], ["n", "ن"], ["o", "و"], ["p", "ب"], ["q", "ق"], ["r", "ر"], ["s", "س"],
    ["t", "ت"], ["u", "و"], ["v", "ف"], ["w", "و"], ["x", "كس"], ["y", "ي"], ["z", "ز"],
  ];
  const KNOWN = {
    "محمد": "MOHAMED", "أحمد": "AHMED", "احمد": "AHMED", "محمود": "MAHMOUD", "مصطفى": "MOSTAFA", "علي": "ALI", "على": "ALI",
    "عمر": "OMAR", "عمرو": "AMR", "سارة": "SARA", "ساره": "SARA", "فاطمة": "FATMA", "فاطمه": "FATMA", "يوسف": "YOUSSEF",
    "نور": "NOUR", "مريم": "MARIAM", "خالد": "KHALED", "حسن": "HASSAN", "حسين": "HUSSEIN", "إبراهيم": "IBRAHIM",
    "ابراهيم": "IBRAHIM", "مهدي": "MAHDI", "مهدى": "MAHDI", "كريم": "KARIM", "طارق": "TAREK", "هدى": "HODA", "منى": "MONA",
    "ياسمين": "YASMIN", "سلمى": "SALMA", "عبدالله": "ABDULLAH", "زياد": "ZIAD",
  };
  const isArabic = s => /[\u0600-\u06ff]/.test(s);

  // A rough spelling in the other script, for the visitor's own name.
  function rewrite(name) {
    if (KNOWN[name]) return KNOWN[name];
    if (isArabic(name)) {
      let out = "";
      const s = [...name];
      s.forEach((c, i) => {
        const before = s[i - 1], after = s[i + 1];
        const vowel = x => !x || x === " " || "اأإآويىةع".includes(x);
        if (c === " ") out += " ";
        else if (c === "و") out += !before || before === " " ? "W" : vowel(after) && after && after !== " " ? "W" : "O";
        else if (c === "ي") out += !before || before === " " || (after && "اأو".includes(after)) ? "Y" : "I";
        else {
          out += TO_LATIN[c] ?? "";
          if (!vowel(c) && after && !vowel(after) && before === undefined) out += "A";
        }
      });
      return out;
    }
    const low = name.toLowerCase();
    let out = "";
    for (let i = 0; i < low.length;) {
      const start = i === 0 || low[i - 1] === " ";
      if (low[i] === " ") { out += " "; i++; continue; }
      if (low[i] === "e") { out += start ? "إ" : ""; i++; continue; }
      if (low[i] === low[i + 1] && !"aeou".includes(low[i])) { i++; continue; }
      const hit = TO_ARABIC.find(([k]) => low.startsWith(k, i));
      if (hit) { out += hit[1]; i += hit[0].length; } else i++;
    }
    const known = Object.entries(KNOWN).find(([, v]) => v === name.toUpperCase());
    return known ? known[0] : out;
  }

  // Which letters belong together: groups of [Arabic positions, Latin positions], by edit alignment.
  function align(arabic, latin) {
    const a = [...arabic], l = [...latin.toLowerCase()], n = a.length, m = l.length;
    const D = Array.from({ length: n + 1 }, () => new Float32Array(m + 1));
    for (let i = 1; i <= n; i++) D[i][0] = i * .7;
    for (let j = 1; j <= m; j++) D[0][j] = j * .6;
    const cost = (i, j) => a[i] === l[j] ? 0 : (AR[a[i]] || "").includes(l[j]) ? 0 : 1.4;
    for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++)
      D[i][j] = Math.min(D[i - 1][j - 1] + cost(i - 1, j - 1), D[i - 1][j] + .7, D[i][j - 1] + .6);
    const pairs = [];
    for (let i = n, j = m; i || j;) {
      if (i && j && Math.abs(D[i][j] - D[i - 1][j - 1] - cost(i - 1, j - 1)) < 1e-4) pairs.unshift([--i, --j]);
      else if (j && Math.abs(D[i][j] - D[i][j - 1] - .6) < 1e-4) pairs.unshift([null, --j]);
      else pairs.unshift([--i, null]);
    }
    const groups = [];
    for (const [i, j] of pairs) {
      const last = groups[groups.length - 1];
      if (i !== null && j !== null) groups.push({ ar: [i], la: [j] });
      else if (last) { if (i !== null) last.ar.push(i); else last.la.push(j); }
      else groups.push({ ar: i !== null ? [i] : [], la: j !== null ? [j] : [] });
    }
    if (groups.length > 1 && (!groups[0].ar.length || !groups[0].la.length)) {
      const first = groups.shift();
      groups[0].ar.unshift(...first.ar); groups[0].la.unshift(...first.la);
    }
    return groups;
  }

  const VERT = `
attribute vec2 a; attribute vec2 b; attribute vec4 r; attribute vec3 c0; attribute vec3 c1;
uniform vec2 res; uniform float t; uniform float time; uniform float dpr; uniform float scat; uniform vec3 mouse;
varying vec3 col; varying float al;
float ease(float x){ return x < .5 ? 4.*x*x*x : 1. - pow(-2.*x + 2., 3.) / 2.; }
void main(){
  float p = ease(clamp(t*1.7 - r.x*.7, 0., 1.));
  float s = sin(p*3.14159);
  vec2 d = b - a;
  vec2 q = mix(a, b, p) + vec2(-d.y, d.x)*s*(r.y - .5)*.42;
  q += vec2(sin(time*.9 + r.z*40.), cos(time*.8 + r.w*40.))*(.7 + s*12.);
  q += vec2(r.z - .5, r.w - .35)*scat*vec2(res.x*1.1, res.y*1.2);
  vec2 m = q - mouse.xy; float l = max(length(m), 1.);
  q += m/l*mouse.z*smoothstep(130., 0., l)*54.;
  gl_Position = vec4(q/res*vec2(2., -2.) + vec2(-1., 1.), 0., 1.);
  gl_PointSize = dpr*mix(1.4, 3.1, r.y)*(1. + s*.7);
  col = mix(mix(c0, c1, p), vec3(1.), .16*(1. - s));
  al = (1. - scat*.75)*mix(.82, 1., r.w);
}`;
  const FRAG = `
precision mediump float; varying vec3 col; varying float al;
void main(){ vec2 u = gl_PointCoord - .5; if (dot(u,u) > .25) discard; gl_FragColor = vec4(col*al, al); }`;
  const HUES = [[1, .85, .29], [.62, .97, .9], [1, .67, .58], [1, 1, 1], [.74, .86, 1]];

  class LetterField {
    constructor(canvas, area) {
      this.canvas = canvas; this.area = area;
      this.calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const gl = canvas.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true });
      // Without WebGL the same points are drawn on an ordinary canvas, with fewer of them.
      this.flat = gl ? null : canvas.getContext("2d");
      this.ok = !!(gl || this.flat);
      if (!this.ok) return;
      this.gl = gl;
      this.count = gl ? (innerWidth < 700 ? 9000 : 26000) : (innerWidth < 700 ? 4500 : 9000);
      const n = this.count;
      this.a = new Float32Array(n * 2); this.b = new Float32Array(n * 2);
      this.c0 = new Float32Array(n * 3).fill(1); this.c1 = new Float32Array(n * 3).fill(1);
      const r = new Float32Array(n * 4).map(Math.random);
      this.r = r;
      if (gl && !this.program(gl)) { this.ok = false; return; }
      this.t = 1; this.scat = 0; this.mouse = [0, 0, 0];
      this.probe = document.createElement("span");
      this.probe.style.cssText = "position:absolute;visibility:hidden;white-space:pre;left:0;top:0;line-height:1;pointer-events:none";
      this.probe.setAttribute("aria-hidden", "true");
      canvas.parentNode.append(this.probe);
      this.pad = document.createElement("canvas");
      this.resize();
      for (let i = 0; i < n; i++) { this.b[i * 2] = Math.random() * this.w; this.b[i * 2 + 1] = Math.random() * this.h; }
      this.a.set(this.b);
      this.send("a", "b");
      canvas.parentNode.addEventListener("pointermove", e => {
        const k = canvas.getBoundingClientRect();
        this.mouse = [e.clientX - k.left, e.clientY - k.top, e.pointerType === "touch" ? .7 : 1];
      });
      canvas.parentNode.addEventListener("pointerleave", () => { this.mouse[2] = 0; });
      let seen = false;
      const watch = new IntersectionObserver(([e]) => {
        const was = seen; seen = e.isIntersecting;
        if (seen && !was) { this.last = performance.now(); this.loop(); }
      });
      watch.observe(canvas);
      this.visible = () => seen && !document.hidden;
      document.addEventListener("visibilitychange", () => { if (this.visible()) { this.last = performance.now(); this.loop(); } });
      this.clock = 0; this.last = performance.now(); this.running = false;
    }

    program(gl) {
      const make = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
      const prog = gl.createProgram();
      gl.attachShader(prog, make(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, make(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
      gl.useProgram(prog);
      this.u = {};
      for (const k of ["res", "t", "time", "dpr", "scat", "mouse"]) this.u[k] = gl.getUniformLocation(prog, k);
      this.buf = {};
      for (const [k, size] of [["a", 2], ["b", 2], ["r", 4], ["c0", 3], ["c1", 3]]) {
        const loc = gl.getAttribLocation(prog, k), id = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, id); gl.bufferData(gl.ARRAY_BUFFER, this[k], gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
        this.buf[k] = id;
      }
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      return true;
    }

    send(...keys) {
      const gl = this.gl;
      if (!gl) return;
      for (const k of keys) { gl.bindBuffer(gl.ARRAY_BUFFER, this.buf[k]); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this[k]); }
    }

    resize() {
      const k = this.canvas.getBoundingClientRect();
      this.w = k.width; this.h = k.height;
      this.dpr = Math.min(devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(this.w * this.dpr); this.canvas.height = Math.round(this.h * this.dpr);
      const z = this.area.getBoundingClientRect();
      this.box = { x: z.left - k.left, y: z.top - k.top, w: z.width, h: z.height };
      this.gl?.viewport(0, 0, this.canvas.width, this.canvas.height);
    }

    // Points that fill each letter of a word, one list per letter.
    letters(text) {
      const rtl = isArabic(text), p = this.probe, box = this.box;
      p.style.font = "700 100px Display, sans-serif"; p.dir = rtl ? "rtl" : "ltr"; p.textContent = text;
      const wide = p.getBoundingClientRect().width || 1;
      const size = Math.min(box.w * .97 / wide * 100, box.h * (rtl ? .66 : .8), 330);
      p.style.fontSize = size + "px";
      const from = p.getBoundingClientRect(), node = p.firstChild, W = Math.ceil(from.width) + 8, H = Math.ceil(size * 1.9);
      const spans = [...text].map((_, i) => {
        const g = document.createRange(); g.setStart(node, i); g.setEnd(node, i + 1);
        const q = g.getBoundingClientRect();
        return [q.left - from.left + 4, q.right - from.left + 4];
      });
      const pad = this.pad, x = pad.getContext("2d", { willReadFrequently: true });
      pad.width = W; pad.height = H;
      x.font = `700 ${size}px Display, sans-serif`; x.direction = rtl ? "rtl" : "ltr"; x.textAlign = "left"; x.textBaseline = "alphabetic";
      x.fillText(text, 4, size * 1.25);
      const d = x.getImageData(0, 0, W, H).data, step = Math.max(1, Math.round(size / 90));
      const lists = spans.map(() => []);
      let top = H, bottom = 0;
      for (let yy = 0; yy < H; yy += step) for (let xx = 0; xx < W; xx += step) {
        if (d[(yy * W + xx) * 4 + 3] < 130) continue;
        let best = 0, gap = 1e9;
        spans.forEach(([l, r], i) => { const o = xx < l ? l - xx : xx > r ? xx - r : 0; if (text[i] !== " " && o < gap) { gap = o; best = i; } });
        lists[best].push(xx, yy);
        if (yy < top) top = yy; if (yy > bottom) bottom = yy;
      }
      const ox = box.x + (box.w - W) / 2, oy = box.y + box.h / 2 - (top + bottom) / 2;
      for (const l of lists) for (let i = 0; i < l.length; i += 2) { l[i] += ox + Math.random() * step; l[i + 1] += oy + Math.random() * step; }
      return lists;
    }

    // Move every point to a new place. groups: [{pts:[x,y,...], hue}]
    aim(groups) {
      const n = this.count, e = x => x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
      for (let i = 0; i < n; i++) {
        const p = e(Math.min(1, Math.max(0, this.t * 1.7 - this.r[i * 4] * .7)));
        for (const o of [0, 1]) this.a[i * 2 + o] += (this.b[i * 2 + o] - this.a[i * 2 + o]) * p;
        for (const o of [0, 1, 2]) this.c0[i * 3 + o] += (this.c1[i * 3 + o] - this.c0[i * 3 + o]) * p;
      }
      groups = groups.filter(g => g.pts.length);
      const total = groups.reduce((s, g) => s + g.weight, 0);
      let i = 0;
      groups.forEach((g, k) => {
        const end = k === groups.length - 1 ? n : Math.min(n, i + Math.round(n * g.weight / total)), hue = HUES[g.hue % HUES.length], m = g.pts.length / 2;
        for (; i < end; i++) {
          const q = Math.floor(Math.random() * m) * 2;
          this.b[i * 2] = g.pts[q]; this.b[i * 2 + 1] = g.pts[q + 1];
          this.c1.set(hue, i * 3);
        }
      });
      this.t = this.calm ? 1 : 0;
      this.send("a", "b", "c0", "c1");
      this.loop();
    }

    // One name in two scripts. side 0 shows the first, 1 the second; the same points write both.
    pair(first, second) {
      const [ar, la] = isArabic(first) ? [first, second] : [second, first];
      const same = isArabic(first) === isArabic(second);
      const A = this.letters(ar), L = this.letters(la);
      const links = same ? [...ar].map((_, i) => ({ ar: [i], la: [Math.min(i, la.length - 1)] })) : align(ar, la);
      const flat = (src, idx) => idx.flatMap(i => src[i]);
      const make = (src, key) => links.map((g, k) => ({ pts: flat(src, g[key]), hue: k, weight: flat(A, g.ar).length + flat(L, g.la).length + 60 }));
      const sides = { [ar]: make(A, "ar"), [la]: make(L, "la") };
      // A letter with nothing on one side borrows its neighbour's place, so no point is left over.
      for (const s of Object.values(sides)) s.forEach((g, k) => { if (!g.pts.length) g.pts = (s[k - 1] || s[k + 1] || g).pts; });
      return [sides[first], sides[second]];
    }

    // The IP Agent falcon beside its name.
    emblem(img, text) {
      const keep = this.box, { x, y, w, h } = keep, tall = h * (w < 500 ? .74 : .96), lw = tall * img.naturalWidth / img.naturalHeight, gap = w * .035;
      const tw = Math.min(w * .97 - lw - gap, h * 2.7), left = x + (w - lw - gap - tw) / 2, pad = this.pad, step = tall > 150 ? 2 : 1;
      pad.width = Math.ceil(lw); pad.height = Math.ceil(tall);
      const c = pad.getContext("2d", { willReadFrequently: true });
      c.drawImage(img, 0, 0, pad.width, pad.height);
      const d = c.getImageData(0, 0, pad.width, pad.height).data, body = [], leaf = [];
      for (let yy = 0; yy < pad.height; yy += step) for (let xx = 0; xx < pad.width; xx += step) {
        const i = (yy * pad.width + xx) * 4;
        if (d[i + 3] < 140 || d[i] + d[i + 1] + d[i + 2] > 600) continue;
        (d[i + 1] > 85 ? leaf : body).push(left + xx + Math.random() * step, y + (h - tall) / 2 + yy + Math.random() * step);
      }
      this.box = { x: left + lw + gap, y, w: tw, h };
      const name = this.letters(text).map(pts => ({ pts, hue: 1, weight: pts.length + 1 }));
      this.box = keep;
      const ink = name.reduce((s, g) => s + g.weight, 0);
      return [{ pts: body, hue: 3, weight: ink * 1.1 }, { pts: leaf, hue: 0, weight: ink * .16 }, ...name];
    }

    paper() {
      const { x, y, w, h } = this.box, W = Math.min(w * .96, h * 2.3), H = h * .94, ox = x + (w - W) / 2, oy = y + (h - H) / 2;
      const cols = W > 520 ? 3 : 2, gap = W * .05, cw = (W - gap * (cols - 1)) / cols, groups = [];
      const bar = (bx, by, bw, bh, hue, dense = 1) => {
        const pts = [];
        for (let k = 0; k < 160; k++) pts.push(bx + Math.random() * bw, by + Math.random() * bh);
        groups.push({ pts, hue, weight: bw * bh * dense + 20 });
      };
      for (let c = 0; c < cols; c++) for (let r = 0; r < 3; r++) {
        const bx = ox + c * (cw + gap), rh = H / 3, by = oy + r * rh, hot = (c === 0 && r === 1) || (c === cols - 1 && r === 2), hue = hot ? 0 : 3, s = Math.min(rh * .66, cw * .3);
        const frame = [[bx, by, s, 2], [bx, by + s, s, 2], [bx, by, 2, s], [bx + s, by, 2, s]];
        frame.forEach(f => bar(...f, hue, 3));
        bar(bx + s * .28, by + s * .28, s * .44, s * .44, hue, .8);
        [[.95, 5], [.7, 3], [.86, 3], [.5, 3]].forEach(([k, t], i) => bar(bx + s + 14, by + 3 + i * rh * .17, (cw - s - 14) * k, t, hue, hot ? 2.6 : 1.7));
      }
      return groups;
    }

    paint() {
      const gl = this.gl, u = this.u;
      gl.uniform2f(u.res, this.w, this.h); gl.uniform1f(u.t, this.t); gl.uniform1f(u.time, this.calm ? 0 : this.clock);
      gl.uniform1f(u.dpr, this.dpr); gl.uniform1f(u.scat, this.scat);
      gl.uniform3f(u.mouse, ...(this.calm ? [0, 0, 0] : this.mouse));
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.POINTS, 0, this.count);
    }

    paintFlat() {
      const c = this.flat, { a, b, r, c0, c1, t, w, h, dpr, scat } = this, time = this.calm ? 0 : this.clock, [mx, my, pull] = this.calm ? [0, 0, 0] : this.mouse;
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h);
      c.globalAlpha = 1 - scat * .75;
      let shade = "";
      for (let i = 0; i < this.count; i++) {
        const j = i * 2, k = i * 3, q = i * 4, x = Math.min(1, Math.max(0, t * 1.7 - r[q] * .7));
        const p = x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2, s = Math.sin(p * Math.PI), dx = b[j] - a[j], dy = b[j + 1] - a[j + 1], bend = s * (r[q + 1] - .5) * .42, sway = .7 + s * 12;
        let X = a[j] + dx * p - dy * bend + Math.sin(time * .9 + r[q + 2] * 40) * sway + (r[q + 2] - .5) * scat * w * 1.1;
        let Y = a[j + 1] + dy * p + dx * bend + Math.cos(time * .8 + r[q + 3] * 40) * sway + (r[q + 3] - .35) * scat * h * 1.2;
        if (pull) { const ux = X - mx, uy = Y - my, l = Math.max(1, Math.hypot(ux, uy)); if (l < 130) { const o = (1 - l / 130) * 54 * pull / l; X += ux * o; Y += uy * o; } }
        const lift = .16 * (1 - s), mix = o => Math.round((c0[k + o] + (c1[k + o] - c0[k + o]) * p) * (1 - lift) * 255 + lift * 255);
        const ink = `rgb(${mix(0)},${mix(1)},${mix(2)})`, size = 1.8 + r[q + 1] * 1.9;
        if (ink !== shade) c.fillStyle = shade = ink;
        c.fillRect(X, Y, size, size);
      }
    }

    loop() {
      if (this.running || !this.ok) return;
      this.running = true;
      const step = now => {
        if (this.visible && !this.visible()) { this.running = false; return; }
        const dt = Math.min(.05, (now - this.last) / 1000 || 0); this.last = now;
        if (!this.paused) this.clock += dt;
        this.t = Math.min(1, this.t + dt / 2.1);
        this.gl ? this.paint() : this.paintFlat();
        if (this.calm && this.t >= 1) { this.running = false; return; }
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }
  }

  window.LetterField = LetterField;
  window.nameTools = { rewrite, align, isArabic };
}
