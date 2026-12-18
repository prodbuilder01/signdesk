/**
 * Belt: a shop-floor conveyor running under a print gate, carrying four jobs:
 * a banner roll, a stack of boards, a carton and a standee. Four stations are
 * notched on the belt's edge in one to four dots. The belt never stops while it
 * is on screen; the pointer slows it so a job can be read, and the job nearest
 * the pointer takes the bright stroke. At rest it is the job under the gate.
 * The slider is the belt's speed.
 */
const {
  Cam, clamp, facing, fit, hull, poly, prism, proj, rings, seg, unproj,
  spring, stepS, mk, place, pointer, put, register, disposer, solid,
} = HL;

const BL = 156, BW = 30, BZ = 26, XS = 10, XE = BL - 10, GX = 78, GH = 40, CY = BW / 2;
const START = [16, 52, 74, 118];
const circ = (P, x, y, cz, r) => Array.from({ length: 24 }, (_, k) => P(x + r * Math.cos((k / 24) * 2 * Math.PI), y, cz + r * Math.sin((k / 24) * 2 * Math.PI)));
const box = (P, front, x0, y0, x1, y1, z0, z1) => { const [r, n] = rings(x0, y0, x1, y1, 1.8, 0.8); return prism(P, front, r, n, z0, z1); };

/** Each job: how many paths it keeps, and how to draw it at x with height factor h. */
const JOBS = [
  { n: 3, draw: (P, f, x, h) => { const r = 6 * h; return [[poly(hull(circ(P, x, 4, BZ + r, r).concat(circ(P, x, BW - 4, BZ + r, r)))), "sil"], [poly(circ(P, x, BW - 4, BZ + r, r)), "sil"], [poly(circ(P, x, BW - 4, BZ + r, 2.2 * h)), "nf lo"]]; } },
  { n: 6, draw: (P, f, x, h) => [0, 1, 2].flatMap((k) => { const b = box(P, f, x - 10 + k, 5 - k, x + 10 + k, 25 - k, BZ + k * 2.6 * h, BZ + (k * 2.6 + 2) * h); return [[b.sil, "sil"], [b.crease, "nf lo"]]; }) },
  { n: 3, draw: (P, f, x, h) => { const b = box(P, f, x - 8, 6, x + 8, 24, BZ, BZ + 14 * h); return [[b.sil, "sil"], [b.crease, "nf lo"], [seg(P(x - 8, CY, BZ + 14 * h), P(x + 8, CY, BZ + 14 * h)), "nf lo"]]; } },
  { n: 4, draw: (P, f, x, h) => {
    const b = box(P, f, x - 7, 10, x + 7, 20, BZ, BZ + 3 * h), z0 = BZ + 3 * h, z1 = z0 + 24 * h, L = 3 * h;
    const pane = (y) => poly([P(x - 6, y, z0), P(x + 6, y, z0), P(x + 6 + L, y, z1), P(x - 6 + L, y, z1)]);
    return [[b.sil, "sil"], [b.crease, "nf lo"], [pane(CY - 1.2), "lo"], [pane(CY), "sil"]];
  } },
];

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let speed = value, over = null;
  const C = Cam(45, 0.5, 1.84);
  fit(C, [[-2, -8, 0], [BL + 2, BW + 8, 0], [BL + 2, -8, 0], [-2, BW + 8, 0], [GX, -8, BZ + GH + 4], [GX, BW + 8, BZ + GH + 4]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  for (const x of [12, BL - 18]) put(solid(g), box(P, front, x, 6, x + 6, BW - 6, 0, BZ - 6));
  const [br, bi] = rings(0, 0, BL, BW, 7, 1.4);
  put(solid(g), prism(P, front, br, bi, BZ - 6, BZ));
  for (const x of [7, BL - 7]) place(mk("circle", { r: 1.3, class: "dot m" }, g), P(x, BW, BZ - 3));
  [20, 50, 108, 138].forEach((x, s) => { for (let k = 0; k <= s; k++) place(mk("circle", { r: 0.9, class: "dot off" }, g), P(x + k * 3.2, BW - 3, BZ)); });

  const layer = mk("g", {}, g);
  const farPost = mk("g", {}, layer), nearPost = mk("g", {}, layer);
  put(solid(farPost), box(P, front, GX - 3, -7, GX + 3, -2, BZ, BZ + GH));
  put(solid(nearPost), box(P, front, GX - 3, BW + 2, GX + 3, BW + 7, BZ - 6, BZ + GH));
  const jobs = JOBS.map((j, i) => {
    const grp = mk("g", {}, layer), els = Array.from({ length: j.n }, () => mk("path", {}, grp));
    return { ...j, id: i + 1, grp, els, x: START[i], lit: false };
  });
  const top = mk("g", {}, g);
  put(solid(top), box(P, front, GX - 6, CY - 7, GX + 6, CY + 7, BZ + GH - 8, BZ + GH));
  put(solid(top), box(P, front, GX - 5, -8, GX + 5, BW + 8, BZ + GH, BZ + GH + 4));

  const rate = spring(speed, { eps: 0.01 });
  let order = "";
  function draw() {
    const pick = over ? over[0] : GX;
    const lit = jobs.reduce((a, j) => (Math.abs(j.x - pick) < Math.abs(a.x - pick) ? j : a));
    for (const j of jobs) {
      const h = clamp(Math.min((j.x - XS) / 12, (XE - j.x) / 12), 0.05, 1);
      j.draw(P, front, j.x, h).forEach(([d, cls], k) => { j.els[k].setAttribute("d", d); j.els[k].setAttribute("class", cls === "sil" && j === lit ? "hi" : cls); });
    }
    const items = [[GX - 4, farPost, 0], [GX + BW + 4, nearPost, 9], ...jobs.map((j) => [j.x + CY, j.grp, j.id])].sort((a, b) => a[0] - b[0]);
    const sig = items.map((e) => e[2]).join();
    if (sig !== order) { order = sig; items.forEach(([, el]) => layer.append(el)); }
    read.textContent = over ? `job ${lit.id}` : "rest";
  }

  const B = register(stage, (dt) => {
    stepS(rate, dt);
    for (const j of jobs) j.x = XS + ((((j.x - XS) + rate.x * dt) % (XE - XS)) + (XE - XS)) % (XE - XS);
    draw();
    return true;
  });
  bag.add(B.unregister);
  const retarget = () => { rate.t = over ? speed * 0.1 : speed; B.wake(); };
  bag.add(pointer(stage, {
    move: (p) => { over = unproj(C, p[0], p[1], BZ); retarget(); },
    leave: () => { over = null; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { speed = v; retarget(); }, destroy: bag.dispose };
}

hairline({
  name: "belt",
  means: "Jobs ride a conveyor through the print gate: the pointer slows the belt so a job can be read.",
  rules: [4, 5, 7, 8],
  range: [4, 9, 16],
  tour: [[140, 140], [210, 170], [280, 210], null],
  mount,
});
