/**
 * Pylon: a roadside pylon sign, a frame on a post carrying three tenant panels,
 * one per branch, told by one, two or three dots. At rest the panels stand
 * unevenly in the frame, the middle one forward and lit. The panel under the
 * pointer slides out of the frame and takes the bright edge; the others slide
 * home, staggered outwards from it. The slider is the stagger, in ms.
 */
const {
  Cam, clamp, facing, fit, poly, prism, proj, rad, rrect, seg,
  tdone, tset, tval, tween, mk, place, pointer, put, register, disposer, solid,
} = HL;

const PW = 24, PH = 21, GAP = 3.5, Z0 = 34, TURN = rad(-45 + 22), UX = Math.cos(TURN), UY = Math.sin(TURN);
const REST = [2, 8, 0], OUT = 14;
const wx = (u, n) => u * UX - n * UY, wy = (u, n) => u * UY + n * UX;
const ring = (u0, n0, u1, n1, r) => rrect(u0, n0, u1, n1, r, 4).map((q) => ({ u: wx(q.u, q.v), v: wy(q.u, q.v), nu: q.nu * UX - q.nv * UY, nv: q.nu * UY + q.nv * UX }));

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let stag = value;
  const ZT = Z0 + 3 * PH + 2 * GAP;
  const C = Cam(45, 0.5, 2.35);
  fit(C, [[-PW - 6, -12], [PW + 6, -12], [PW + 6, OUT + 4], [-PW - 6, OUT + 4]].map(([u, n]) => [wx(u, n), wy(u, n), 0]).concat([[wx(-PW - 6, 0), wy(-PW - 6, 0), ZT + 9], [wx(PW + 6, 0), wy(PW + 6, 0), ZT + 9]]), 200, 166);
  const P = proj(C), front = facing(C), F = (u, n, z) => P(wx(u, n), wy(u, n), z);
  const g = mk("g", {}, svg);
  const block = (u0, n0, u1, n1, z0, z1, r = 2, b = 0.9) => put(solid(g), prism(P, front, ring(u0, n0, u1, n1, r), ring(u0 + b, n0 + b, u1 - b, n1 - b, Math.max(0.3, r - b)), z0, z1));
  block(-16, -12, 16, 12, 0, 6, 4, 1.4);
  block(-4, -3, 4, 3, 6, Z0 - 2, 2);
  const farSide = UX < 0 ? 1 : -1;
  block(farSide * (PW + 1) - 2.5, -4, farSide * (PW + 1) + 2.5, 4, Z0 - 3, ZT + 3, 1.4, 0.6);

  const panels = [0, 1, 2].map((i) => {
    const el = solid(g), marks = mk("path", { class: "nf lo" }, el.g);
    const dots = Array.from({ length: i + 1 }, () => mk("circle", { r: 1.2, class: "dot off" }, el.g));
    const z0 = Z0 + i * (PH + GAP);
    return { i, el, marks, dots, z0, z1: z0 + PH, n: tween(REST[i]), drawn: NaN };
  });
  block(-farSide * (PW + 1) - 2.5, -4, -farSide * (PW + 1) + 2.5, 4, Z0 - 3, ZT + 3, 1.4, 0.6);
  block(-PW - 5, -5.5, PW + 5, 5.5, ZT + 3, ZT + 8, 2.5, 1);

  function draw(p, n) {
    if (n === p.drawn) return;
    p.drawn = n;
    put(p.el, prism(P, front, ring(-PW, n - 2.2, PW, n + 2.2, 1.6), ring(-PW + 0.8, n - 1.4, PW - 0.8, n + 1.4, 0.8), p.z0, p.z1));
    const f = n + 2.2, zc = (p.z0 + p.z1) / 2;
    p.marks.setAttribute("d", seg(F(-PW + 6, f, zc + 4), F(PW - 14, f, zc + 4)) + seg(F(-PW + 6, f, zc - 1), F(PW - 22, f, zc - 1)));
    p.dots.forEach((d, k) => place(d, F(PW - 5 - k * 4, f, p.z0 + 4.5)));
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    for (const p of panels) { draw(p, tval(p.n, now)); if (!tdone(p.n, now)) moving = true; }
    return moving;
  });
  bag.add(B.unregister);

  // hit: the panel whose resting front is nearest the pointer, inside the frame's width
  const mids = panels.map((p) => F(0, REST[p.i] + 2.2, (p.z0 + p.z1) / 2));
  const xl = Math.min(F(-PW - 4, 0, Z0)[0], F(PW + 4, 0, Z0)[0]), xr = Math.max(F(-PW - 4, 0, Z0)[0], F(PW + 4, 0, Z0)[0]);
  const hit = ([x, y]) => {
    if (x < xl || x > xr) return -1;
    let best = -1, d = 1e9;
    mids.forEach((m, i) => { if (Math.abs(m[1] - y) < d) { d = Math.abs(m[1] - y); best = i; } });
    return d < (PH + GAP) * C.S ? best : -1;
  };

  let act = -2;
  function setActive(a) {
    if (a === act) return;
    const now = performance.now(), from = a >= 0 ? a : 1;
    act = a;
    panels.forEach((p, i) => {
      tset(p.n, a < 0 ? REST[i] : i === a ? OUT : -1, now, Math.abs(i - from) * stag);
      const on = a < 0 ? i === 1 : i === a;
      p.el.sil.classList.toggle("hi", on);
      p.dots.forEach((d) => d.setAttribute("class", on ? "dot" : "dot off"));
    });
    read.textContent = a < 0 ? "rest" : `branch ${a + 1}`;
    B.wake();
  }
  setActive(-1);
  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { stag = clamp(v, 0, 200); }, destroy: bag.dispose };
}

hairline({
  name: "pylon",
  means: "A pylon sign with a panel for each branch: the one under the pointer slides out of the frame.",
  rules: [1, 2, 4, 9],
  range: [0, 60, 130],
  tour: [[200, 200], [200, 140], [200, 90], null],
  mount,
});
