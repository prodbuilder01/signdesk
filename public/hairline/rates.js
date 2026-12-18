/**
 * Rates: a printer's sample tray holding a 4 × 3 grid of material tiles. Each
 * column is one material, told by its thickness; each row is one machine, told
 * by the dots punched on the lid. At rest the tiles stand in a dune with one
 * tile lifted clear: the rate being used. The pointer is projected onto a fixed
 * plane and the tiles near it rise, each on its own spring, falling off with
 * distance. The slider is the reach, in cells.
 */
const {
  Cam, clamp, facing, fit, hull, open, poly, prism, proj, ringAt, rings, rrect, run, unproj,
  spring, stepS, mk, place, pointer, put, register, disposer, solid,
} = HL;

const NI = 4, NJ = 3, CELL = 30, FOOT = 23, LMAX = 24, FLOOR = 2.5;
const THICK = [2, 3.4, 5.2, 7.5];
const REST = [[4, 7, 21, 9], [FLOOR, 4.5, 9, 5.5], [FLOOR, FLOOR, 4, 3]];
const EX = NI * CELL, EY = NJ * CELL, X0 = -7, Y0 = -7, X1 = EX + 7, Y1 = EY + 7, WH = 7, WR = 7, WT = 2.4;

const falloff = (u) =>
  u <= 0 ? 1 : u <= 0.417 ? 1 - (u / 0.417) * 0.6875 : u <= 1 ? 0.3125 - ((u - 0.417) / 0.583) * 0.2185 : 0.094;
const LR = (pts) => (pts[0][0] <= pts[pts.length - 1][0] ? pts : pts.slice().reverse());

/** The tray, which never moves: `far` is painted before the tiles, `near` after them. */
function tray(P, front) {
  const outer = rrect(X0, Y0, X1, Y1, WR, 6), inner = rrect(X0 + WT, Y0 + WT, X1 - WT, Y1 - WT, WR - WT, 6);
  const far = [
    [poly(hull(ringAt(P, outer, 0).concat(ringAt(P, outer, WH)))), "sil"],
    [poly(ringAt(P, inner, WH)), "nf"],
    [open(ringAt(P, run(inner, (q) => !front(q)), FLOOR)), "nf lo"],
  ];
  const iF = LR(ringAt(P, run(inner, front), WH)), oT = LR(ringAt(P, run(outer, front), WH)), oB = LR(ringAt(P, run(outer, front), 0));
  const hx = (X0 + X1) / 2, onFront = (ring) => ring.map((q) => P(q.u, Y1, q.v));
  const near = [
    [poly([...iF, oT[oT.length - 1], ...oB.slice().reverse(), oT[0]]), "fo"],
    [open(oT), "nf lo"],
    [open(iF), "nf"],
    [open([oT[0], ...oB, oT[oT.length - 1]]), "nf sil"],
    [poly(onFront(rrect(hx - 10, 2, hx + 10, 5, 1.5, 5))), "nf lo"],
  ];
  return { far, near };
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let R = value * CELL, over = null;
  const C = Cam(45, 0.5, 1.62);
  fit(C, [[X0, Y0, 0], [X1, Y1, 0], [X1, Y0, 0], [X0, Y1, 0], [X0, Y0, LMAX + 12]], 200, 166);
  const P = proj(C), front = facing(C);
  const paths = tray(P, front);
  const g = mk("g", {}, svg);
  for (const [d, cls] of paths.far) mk("path", { d, class: cls }, g);

  const tiles = [];
  for (let s = 0; s <= NI + NJ - 2; s++) for (let i = 0; i < NI; i++) {
    const j = s - i;
    if (j < 0 || j >= NJ) continue;
    const x0 = i * CELL + (CELL - FOOT) / 2, y0 = j * CELL + (CELL - FOOT) / 2;
    const [ring, inner] = rings(x0, y0, x0 + FOOT, y0 + FOOT, 3, 1.1);
    const el = solid(g), dots = [];
    for (let k = 0; k <= j; k++) dots.push(mk("circle", { r: 1.25, class: "dot off" }, el.g));
    tiles.push({ i, j, ring, inner, el, dots, h0: REST[j][i], sp: spring(REST[j][i], { eps: 0.04 }), drawn: NaN });
  }
  for (const [d, cls] of paths.near) mk("path", { d, class: cls }, g);
  const peak = tiles.reduce((a, b) => (b.h0 > a.h0 ? b : a));
  let lit = null;

  function light(t) {
    if (t === lit) return;
    if (lit) { lit.el.sil.classList.remove("hi"); lit.dots.forEach((d) => d.setAttribute("class", "dot off")); }
    lit = t;
    t.el.sil.classList.add("hi");
    t.dots.forEach((d) => d.setAttribute("class", "dot"));
  }

  function draw(t) {
    const z = Math.max(FLOOR, t.sp.x);
    if (z === t.drawn) return;
    t.drawn = z;
    put(t.el, prism(P, front, t.ring, t.inner, z, z + THICK[t.i]));
    const cx = (t.i + 0.5) * CELL, cy = (t.j + 0.5) * CELL;
    t.dots.forEach((d, k) => place(d, P(cx + (k - t.j / 2) * 4.6, cy, z + THICK[t.i])));
  }

  const B = register(stage, (dt) => {
    let m = false;
    for (const t of tiles) { if (stepS(t.sp, dt)) m = true; draw(t); }
    return m;
  });
  bag.add(B.unregister);

  function retarget() {
    for (const t of tiles) {
      if (!over) { t.sp.t = t.h0; continue; }
      const dx = (t.i + 0.5) * CELL - over[0], dy = (t.j + 0.5) * CELL - over[1];
      t.sp.t = FLOOR + LMAX * falloff(Math.hypot(dx, dy) / R);
    }
    if (over) {
      const i = clamp(Math.floor(over[0] / CELL), 0, NI - 1), j = clamp(Math.floor(over[1] / CELL), 0, NJ - 1);
      light(tiles.find((t) => t.i === i && t.j === j));
      read.textContent = `tile ${i + 1}·${j + 1}`;
    } else { light(peak); read.textContent = "rest"; }
    B.wake();
  }
  retarget();

  bag.add(pointer(stage, {
    move: (p) => { over = unproj(C, p[0], p[1], 8); retarget(); },
    leave: () => { over = null; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { R = v * CELL; if (over) retarget(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "rates",
  means: "A tray of material tiles, one per machine and material: the tiles near the pointer rise to show the rate.",
  rules: [1, 3, 5, 9],
  range: [0.8, 1.4, 2.2],
  tour: [[150, 150], [250, 140], [220, 200], null],
  mount,
});
