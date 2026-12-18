/**
 * Billbook: a bill book lying open, six invoices bound at a stitched spine,
 * each ruled, with a dot code for the UPI payment in its near corner. At rest
 * one page is caught mid-turn. The pointer, read on the ground, thumbs through
 * the book: the further left, the more pages turned, on a spring, and the page
 * in the air takes the bright stroke. The slider is how many pages are in the
 * air at once.
 */
const {
  Cam, clamp, fit, poly, proj, rings, seg, prism, facing, unproj,
  spring, stepS, mk, place, pointer, put, register, disposer, solid,
} = HL;

const N = 6, W = 54, D = 66, GAP = 1.6, T = 0.9, REST = 2.42;
const CODE = "1101011010110111";
const ease = (t) => t * t * (3 - 2 * t);

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let spread = value, over = null;
  const C = Cam(45, 0.5, 2.02);
  fit(C, [[-W - 3, -3, 0], [W + 3, D + 3, 0], [W + 3, -3, 0], [-W - 3, D + 3, 0], [0, -3, W + 6], [0, D, W + 6]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  for (const [x0, x1] of [[-W - 3, 0], [0, W + 3]]) {
    const [r, n] = rings(x0, -3, x1, D + 3, 2.2, 1);
    put(solid(g), prism(P, front, r, n, 0, 2.5));
  }
  const [sr, si] = rings(-2.5, -3, 2.5, D + 3, 1.2, 0.6);
  put(solid(g), prism(P, front, sr, si, 2.5, 3));
  for (let k = 0; k < 7; k++) place(mk("circle", { r: 1, class: "dot off" }, g), P(0, 4 + k * 9.6, 3));

  const pages = [];
  for (let i = 0; i < N; i++) {
    const grp = mk("g", {}, g);
    const plate = mk("path", { class: "sil" }, grp), lines = mk("path", { class: "nf lo" }, grp), box = mk("path", { class: "nf lo" }, grp);
    const dg = mk("g", {}, grp), dots = [...CODE].map((b) => (b === "1" ? mk("circle", { r: 0.95, class: "dot off" }, dg) : null));
    pages.push({ i, grp, plate, lines, box, dg, dots, drawn: NaN, lit: false });
  }

  const k = spring(REST, { eps: 0.003 });
  let order = "";
  function drawPage(pg, s) {
    if (s === pg.drawn) return;
    pg.drawn = s;
    const th = Math.PI * s, c = Math.cos(th), sn = Math.sin(th);
    const z = 3 + (1 - s) * (N - 1 - pg.i) * T + s * pg.i * T;
    const w = (u, v) => P(u * c, v, z + u * sn);
    pg.plate.setAttribute("d", poly([w(GAP, 0), w(W - 2, 0), w(W, 2), w(W, D - 2), w(W - 2, D), w(GAP, D)]));
    const up = c > 0;
    let l = up ? seg(w(8, 7), w(26, 7)) + seg(w(8, 11), w(20, 11)) : "";
    if (up) for (let r = 0; r < 6; r++) l += seg(w(8, 19 + r * 6), w(W - 8 - ((r * 7) % 15), 19 + r * 6));
    pg.lines.setAttribute("d", l);
    pg.box.setAttribute("d", up ? poly([w(W - 22, D - 20), w(W - 6, D - 20), w(W - 6, D - 4), w(W - 22, D - 4)]) : "");
    if (!up) { pg.dg.remove(); return; }
    if (!pg.dg.isConnected) pg.grp.append(pg.dg);
    pg.dots.forEach((d, j) => d && place(d, w(W - 19.5 + (j % 4) * 3.7, D - 17.5 + Math.floor(j / 4) * 3.7)));
  }

  function draw() {
    const s = pages.map((pg) => ease(clamp((k.x - pg.i) / spread, 0, 1)));
    pages.forEach((pg, i) => drawPage(pg, s[i]));
    const key = pages.map((pg, i) => [s[i] >= 0.5 ? i : 100 + (N - 1 - i), pg]).sort((a, b) => a[0] - b[0]);
    const sig = key.map((e) => e[1].i).join("");
    if (sig !== order) { order = sig; key.forEach(([, pg]) => g.append(pg.grp)); }
    const cur = pages.reduce((a, pg, i) => (Math.abs(s[i] - 0.5) < Math.abs(s[a.i] - 0.5) ? pg : a), pages[0]);
    pages.forEach((pg) => {
      const on = pg === cur;
      if (on === pg.lit) return;
      pg.lit = on;
      pg.plate.classList.toggle("hi", on);
      pg.dots.forEach((d) => d && d.setAttribute("class", on ? "dot" : "dot off"));
    });
    return cur;
  }

  const B = register(stage, (dt) => { const m = stepS(k, dt); draw(); return m; });
  bag.add(B.unregister);
  function retarget() {
    k.t = over ? (N * (W - clamp(over[0], -W, W))) / (2 * W) : REST;
    read.textContent = over ? `inv ${String(clamp(Math.floor(k.t), 0, N - 1) + 1).padStart(2, "0")}` : "rest";
    B.wake();
  }
  retarget();
  bag.add(pointer(stage, {
    move: (p) => { over = unproj(C, p[0], p[1], 0); retarget(); },
    leave: () => { over = null; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { spread = v; pages.forEach((pg) => (pg.drawn = NaN)); B.wake(); }, destroy: bag.dispose };
}

hairline({
  name: "billbook",
  means: "A bill book of GST invoices, each with a UPI dot code: the pointer thumbs through it, a page at a time.",
  rules: [1, 5, 6, 8],
  range: [0.6, 1, 1.8],
  tour: [[270, 210], [200, 200], [130, 170], null],
  mount,
});
