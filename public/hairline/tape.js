/**
 * Tape: a banner unrolled from its roll across the floor, with a measuring
 * tape run out along its near edge to the hook at the end. The pointer, read on
 * the ground, sets how far the banner is unrolled: the roll travels and thins,
 * and the tape follows it out on a spring. The read-out is the length, in feet,
 * one tick a foot. The slider is how far the roll can go.
 */
const {
  Cam, clamp, facing, fit, hull, poly, prism, proj, rings, rrect, seg, unproj,
  spring, stepS, mk, pointer, put, register, disposer, solid,
} = HL;

const FT = 8, BW = 48, LMIN = 24, LCAP = 112, REST = 70, R0 = 10, R1 = 6.5;
const CX0 = -24, CX1 = -6, CY0 = 48, CY1 = 64, CH = 15, TY0 = 52.5, TY1 = 56.5;

const circle = (cx, cz, r, y, P) => Array.from({ length: 28 }, (_, k) => P(cx + r * Math.cos((k / 28) * 2 * Math.PI), y, cz + r * Math.sin((k / 28) * 2 * Math.PI)));

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let lmax = value, over = null;
  const C = Cam(45, 0.5, 2.08);
  fit(C, [[CX0, CY1, 0], [CX0, -2, 0], [LCAP + R0, -2, 0], [LCAP + R0, CY1, 0], [CX0, CY1, CH], [LCAP, -2, 2 * R0]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const banner = solid(g), eyes = mk("path", { class: "nf lo" }, g);
  const roll = mk("path", { class: "sil" }, g), cap = mk("path", { class: "sil" }, g), core = mk("path", { class: "nf lo" }, g);
  const [cr, ci] = rings(CX0, CY0, CX1, CY1, 4.5, 1.3);
  put(solid(g), prism(P, front, cr, ci, 0, CH));
  mk("path", { class: "nf lo", d: poly([[-18, 53], [-11, 53], [-11, 59], [-18, 59]].map(([x, y]) => P(x, y, CH))) }, g);
  mk("path", { class: "nf lo", d: poly([P(CX1, CY0 + 3, 4), P(CX1, CY0 + 3, CH - 3), P(CX1, CY0 + 6, CH - 3), P(CX1, CY0 + 6, 4)]) }, g);
  const blade = mk("path", { class: "hi" }, g), ticks = mk("path", { class: "nf lo" }, g), hook = mk("path", { class: "hi" }, g);

  const sp = spring(REST, { eps: 0.05 });
  let drawn = NaN;
  function draw() {
    const L = sp.x;
    if (L === drawn) return;
    drawn = L;
    const r = R0 - ((R0 - R1) * (L - LMIN)) / (LCAP - LMIN);
    const [br, bi] = rings(0, 0, L, BW, 1.5, 1);
    put(banner, prism(P, front, br, bi, 0, 0.8));
    let e = "";
    for (let x = 5; x < L - r - 3; x += 24) for (const y of [4, BW - 4]) e += poly(circle(x, 0, 1.7, 0, (u, _v, w) => P(u, y + w, 0.8)).map((p) => p));
    eyes.setAttribute("d", e);
    roll.setAttribute("d", poly(hull(circle(L, r, r, -3, P).concat(circle(L, r, r, BW + 2, P)))));
    cap.setAttribute("d", poly(circle(L, r, r, BW + 2, P)));
    core.setAttribute("d", poly(circle(L, r, 2.4, BW + 2, P)));
    blade.setAttribute("d", poly([P(CX1, TY0, 0.6), P(L, TY0, 0.6), P(L, TY1, 0.6), P(CX1, TY1, 0.6)]));
    let t = "";
    for (let x = FT, k = 1; x < L - 1; x += FT, k++) t += seg(P(x, TY0, 0.6), P(x, k % 5 ? TY0 + 2.6 : TY1 - 1, 0.6));
    ticks.setAttribute("d", t);
    hook.setAttribute("d", poly([P(L, TY0 - 0.5, 0), P(L, TY0 - 0.5, 4.5), P(L, TY1 + 0.5, 4.5), P(L, TY1 + 0.5, 0)]));
  }

  const B = register(stage, (dt) => { const m = stepS(sp, dt); draw(); return m; });
  bag.add(B.unregister);

  function retarget() {
    sp.t = over ? clamp(over[0], LMIN, lmax) : Math.min(REST, lmax);
    read.textContent = over ? `ft ${Math.round(sp.t / FT)}` : "rest";
    B.wake();
  }
  retarget();
  bag.add(pointer(stage, {
    move: (p) => { over = unproj(C, p[0], p[1], 0); retarget(); },
    leave: () => { over = null; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { lmax = v; retarget(); }, destroy: bag.dispose };
}

hairline({
  name: "tape",
  means: "A banner unrolled along a measuring tape: the pointer sets how far it runs out, and the tape reads its length.",
  rules: [1, 3, 8, 9],
  range: [72, 92, 112],
  tour: [[150, 170], [250, 200], [300, 220], null],
  mount,
});
