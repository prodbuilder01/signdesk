/**
 * Scale: a counter balance. The left pan holds the job's cost, three uneven
 * blocks; the right pan holds the price, a stack of coins. At rest the beam
 * tips toward the price: the shop is earning, 38%. The pointer, read on the
 * ground, piles cost on the left (blocks grow, on a spring) and the beam comes
 * back toward level; the read-out is the margin. The slider is the beam's swing.
 */
const {
  Cam, circ, clamp, facing, fit, hull, open, poly, prism, proj, rad, rings, rrect,
  spring, stepS, unproj, mk, pointer, put, register, disposer, solid,
} = HL;

const ZB = 80, LB = 50, DH = 30, RP = 16, PH = 3, XMIN = -55, XMAX = 55;
const BLOCKS = [[-9, -7, -1, 3, 8, 0], [0, -5, 8, 4, 5.5, 0], [-7, -4, 2, 5, 4.5, 1]];
const COINS = [[0.4, 0.2], [-0.6, 0.5], [0.3, -0.4], [-0.2, 0.1], [0.7, 0.3], [0, -0.2]];
const shift = (ring, x, y) => ring.map((q) => ({ ...q, u: q.u + x, v: q.v + y }));
/** The beam runs across the screen: u along it, d toward the viewer. */
const K = Math.SQRT1_2, wx = (u, d) => (u + d) * K, wy = (u, d) => (d - u) * K;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let swing = value, over = null;
  const C = Cam(45, 0.5, 1.72);
  const low = ZB - DH - LB * Math.sin(rad(20));
  const e = LB + RP;
  fit(C, [[wx(-e, 0), wy(-e, 0), low], [wx(e, 0), wy(e, 0), low], [20, 14, 0], [-20, -14, 0], [20, -14, 0], [-20, 14, 0], [0, 0, ZB + 26], [wx(-LB, 0), wy(-LB, 0), ZB + 20]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);

  const side = (s) => {
    const grp = mk("g", {}, g), back = mk("path", { class: "nf lo" }, grp), pan = solid(grp);
    const items = (s < 0 ? BLOCKS : COINS).map(() => solid(grp));
    return { s, grp, back, pan, items, fr: mk("path", { class: "nf lo" }, grp) };
  };
  const L = side(-1);
  const [br, bi] = rings(-20, -14, 20, 14, 6, 1.6), [pr, pi] = rings(-3, -3, 3, 3, 2, 0.7);
  put(solid(g), prism(P, front, br, bi, 0, 5));
  put(solid(g), prism(P, front, pr, pi, 5, ZB));
  const dial = Array.from({ length: 13 }, (_, k) => rad(-40 + (80 * k) / 12));
  mk("path", { class: "sil", d: poly([P(wx(0, -1.5), wy(0, -1.5), ZB), ...dial.map((t) => P(wx(24 * Math.sin(t), -1.5), wy(24 * Math.sin(t), -1.5), ZB + 24 * Math.cos(t)))]) }, g);
  mk("path", { class: "nf lo", d: open(dial.map((t) => P(wx(20 * Math.sin(t), -1.5), wy(20 * Math.sin(t), -1.5), ZB + 20 * Math.cos(t)))) }, g);
  const beam = mk("path", { class: "hi" }, g), crease = mk("path", { class: "nf lo" }, g), needle = mk("path", { class: "hi" }, g);
  mk("path", { class: "sil", d: poly(circ(2.6, 16).map((q) => P(wx(q.u, 2.6), wy(q.u, 2.6), ZB + q.v))) }, g);
  const R = side(1);

  const c = spring(1, { eps: 0.002 });
  let drawn = NaN;
  function hang(sd, ue, ze, k) {
    const xe = wx(ue, 0), ye = wy(ue, 0), zp = ze - DH, ring = shift(circ(RP, 32), xe, ye), inner = shift(circ(RP - 1.6, 32), xe, ye);
    const rim = (t) => P(xe + RP * Math.cos(rad(t)), ye + RP * Math.sin(rad(t)), zp + PH), top = P(xe, ye, ze);
    sd.back.setAttribute("d", open([rim(-135), top]));
    put(sd.pan, prism(P, front, ring, inner, zp, zp + PH));
    if (sd.s < 0) BLOCKS.forEach(([x0, y0, x1, y1, h, on], i) => {
      const z0 = zp + PH + (on ? BLOCKS[0][4] * k : 0), [r, n] = rings(xe + x0, ye + y0, xe + x1, ye + y1, 1.6, 0.7);
      put(sd.items[i], prism(P, front, r, n, z0, z0 + h * k));
    });
    else COINS.forEach(([dx, dy], i) => {
      const z0 = zp + PH + i * 2;
      put(sd.items[i], prism(P, front, shift(circ(7, 24), xe + dx, ye + dy), shift(circ(5.8, 24), xe + dx, ye + dy), z0, z0 + 2));
    });
    sd.fr.setAttribute("d", open([rim(-15), top, rim(105)]));
  }
  function draw() {
    if (c.x === drawn) return;
    drawn = c.x;
    const m = 1 - 0.62 * c.x, a = rad(clamp((swing * m) / 0.38, -swing, swing)), ca = Math.cos(a), sa = Math.sin(a);
    const pt = (u, v, d) => P(wx(u * ca, d), wy(u * ca, d), ZB - u * sa + v);
    const outline = rrect(-LB - 2, -1.8, LB + 2, 1.8, 1.8, 3);
    beam.setAttribute("d", poly(hull(outline.map((q) => pt(q.u, q.v, -2)).concat(outline.map((q) => pt(q.u, q.v, 2))))));
    crease.setAttribute("d", open([pt(-LB, 1.8, 2), pt(LB, 1.8, 2)]));
    needle.setAttribute("d", poly([[-1.6, 0], [1.6, 0], [0.4, 21], [-0.4, 21]].map(([u, v]) => P(wx(u * ca + v * sa, 2.2), wy(u * ca + v * sa, 2.2), ZB - u * sa + v * ca))));
    hang(L, -LB * ca, ZB + LB * sa, c.x);
    hang(R, LB * ca, ZB - LB * sa, 1);
  }

  const B = register(stage, (dt) => { const m = stepS(c, dt); draw(); return m; });
  bag.add(B.unregister);
  function retarget() {
    c.t = over ? 0.3 + (1.3 * (clamp((over[0] - over[1]) * K, XMIN, XMAX) - XMIN)) / (XMAX - XMIN) : 1;
    read.textContent = over ? `${Math.round((1 - 0.62 * c.t) * 100)}%` : "rest";
    drawn = NaN;
    B.wake();
  }
  retarget();
  bag.add(pointer(stage, {
    move: (p) => { over = unproj(C, p[0], p[1], 0); retarget(); },
    leave: () => { over = null; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { swing = v; retarget(); }, destroy: bag.dispose };
}

hairline({
  name: "scale",
  means: "A balance with the job's cost against its price: the pointer piles on cost, and the beam shows the margin.",
  rules: [3, 4, 5, 8],
  range: [6, 12, 20],
  tour: [[130, 230], [200, 220], [290, 210], null],
  mount,
});
