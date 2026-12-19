/**
 * Rollup: a roll-up banner stand, the print shop's own trade-show piece. A
 * cassette on two splayed feet, the banner drawn up out of its slot on a pole,
 * a top bar holding it. The pointer's height pulls the banner up or lets it
 * roll back into the cassette, on a spring. At rest it stands most of the way
 * up, its top bar lit. The slider is how tall the stand reaches.
 */
const {
  Cam, clamp, fit, hull, open, poly, proj, rad, rrect, seg, spring, stepS,
  mk, place, pointer, register, disposer,
} = HL;

const W = 46, CH = 8, CD = 11, TURN = rad(-45 + 24), UX = Math.cos(TURN), UY = Math.sin(TURN), HMIN = 14;
const wx = (u, n) => u * UX - n * UY, wy = (u, n) => u * UY + n * UX;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let hmax = value, over = null;
  const C = Cam(45, 0.5, 2.3);
  fit(C, [[-W / 2 - 6, -16], [W / 2 + 6, -16], [W / 2 + 6, 16], [-W / 2 - 6, 16]].map(([u, n]) => [wx(u, n), wy(u, n), 0]).concat([[wx(-W / 2, 0), wy(-W / 2, 0), 118], [wx(W / 2, 0), wy(W / 2, 0), 118]]), 200, 166);
  const P = proj(C), F = (u, n, z) => P(wx(u, n), wy(u, n), z);
  const g = mk("g", {}, svg);
  // feet, splayed out under the cassette
  for (const s of [-1, 1]) mk("path", { class: "sil", d: poly(rrect(s * 14 - 2.2, -16, s * 14 + 2.2, 16, 2, 3).map((q) => F(q.u, q.v, 0))) + poly(rrect(s * 14 - 2.2, -16, s * 14 + 2.2, 16, 2, 3).map((q) => F(q.u, q.v, 1.4))) }, g);
  // the pole, behind the banner
  const pole = mk("path", { class: "nf lo" }, g);
  // the cassette: a rounded bar lying across, with the slot on top
  const prof = rrect(-CD / 2, 1.4, CD / 2, 1.4 + CH, 3.5, 4);
  const ends = (u) => prof.map((q) => F(u, q.u, q.v));
  mk("path", { class: "sil", d: poly(hull(ends(-W / 2 - 2).concat(ends(W / 2 + 2)))) }, g);
  mk("path", { class: "sil", d: poly(ends(W / 2 + 2)) }, g);
  mk("path", { class: "nf lo", d: open([F(-W / 2, 0.8, 1.4 + CH), F(W / 2, 0.8, 1.4 + CH)]) + open([F(-W / 2, -0.8, 1.4 + CH), F(W / 2, -0.8, 1.4 + CH)]) }, g);
  const banner = mk("path", { class: "sil" }, g), art = mk("path", { class: "nf lo" }, g);
  const dg = mk("g", {}, g), dots = [0, 1, 2].map(() => mk("circle", { r: 1.3, class: "dot off" }, dg));
  const bar = mk("path", { class: "hi" }, g);

  const h = spring(Math.min(96, value), { eps: 0.03 });
  let drawn = NaN;
  function draw() {
    if (h.x === drawn) return;
    drawn = h.x;
    const z0 = 1.4 + CH, top = z0 + h.x, B = (u, t) => F(u, 0, top - t);
    banner.setAttribute("d", poly([F(-W / 2, 0, z0), F(W / 2, 0, z0), F(W / 2, 0, top), F(-W / 2, 0, top)]));
    pole.setAttribute("d", seg(F(0, -2, z0), F(0, -2, top)));
    // the artwork rides with the banner: a header band, three lines, a panel; only what is out of the cassette shows
    const vis = (t) => top - t > z0 + 1;
    let a = "";
    if (vis(16)) a += poly([B(-W / 2 + 5, 6), B(W / 2 - 5, 6), B(W / 2 - 5, 16), B(-W / 2 + 5, 16)]);
    for (const [t, r] of [[24, 8], [29, 14], [34, 20]]) if (vis(t)) a += seg(B(-W / 2 + 6, t), B(W / 2 - r, t));
    if (vis(84)) a += poly([B(-W / 2 + 5, 44), B(W / 2 - 5, 44), B(W / 2 - 5, 84), B(-W / 2 + 5, 84)]);
    art.setAttribute("d", a);
    if (vis(92)) { if (!dg.isConnected) art.after(dg); dots.forEach((d, k) => place(d, B(-6 + k * 6, 92))); } else dg.remove();
    bar.setAttribute("d", poly(rrect(-W / 2 - 1.5, -1.6, W / 2 + 1.5, 1.6, 1.4, 3).map((q) => F(q.u, q.v, top))) + open([F(-W / 2 - 1.5, 1.6, top - 1.6), F(W / 2 + 1.5, 1.6, top - 1.6)]));
  }

  const L = register(stage, (dt) => { const m = stepS(h, dt); draw(); return m; });
  bag.add(L.unregister);
  const base = () => P(0, 0, 1.4 + CH)[1], scale = C.S * Math.sqrt(0.75);
  function retarget() {
    h.t = over === null ? Math.min(96, hmax) : clamp((base() - over) / scale, HMIN, hmax);
    read.textContent = over === null ? "rest" : `${Math.round(h.t / 13.5)} ft`;
    L.wake();
  }
  retarget();
  bag.add(pointer(stage, { move: (p) => { over = p[1]; retarget(); }, leave: () => { over = null; retarget(); } }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { hmax = v; retarget(); }, destroy: bag.dispose };
}

hairline({
  name: "rollup",
  means: "A roll-up banner stand: the pointer's height draws the banner up out of its cassette, or lets it roll back.",
  rules: [3, 5, 8, 9],
  range: [70, 90, 106],
  tour: [[200, 230], [200, 60], [200, 140], null],
  mount,
});
