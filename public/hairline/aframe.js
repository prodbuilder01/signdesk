/**
 * Aframe: a pavement A-frame sign, two boards hinged at the top, the shop's
 * first sign out on the street. The pointer, read across the figure, opens the
 * frame on a spring: from nearly shut to standing wide, the stay chain pulled
 * taut between the legs. At rest it stands just open, its front board lit.
 * The slider is how wide the frame can open, in degrees.
 */
const {
  Cam, clamp, fit, open, poly, proj, rad, seg, spring, stepS,
  mk, place, pointer, register, disposer,
} = HL;

const W = 52, L = 82, TURN = rad(-45 + 28), UX = Math.cos(TURN), UY = Math.sin(TURN), REST = 17;
const wx = (u, n) => u * UX - n * UY, wy = (u, n) => u * UY + n * UX;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let wide = value, over = null;
  const C = Cam(45, 0.5, 2.55);
  const pts = [];
  for (const s of [-1, 1]) for (const u of [-W / 2, W / 2]) pts.push([wx(u, s * L * Math.sin(rad(34))), wy(u, s * L * Math.sin(rad(34))), 0], [wx(u, 0), wy(u, 0), L]);
  fit(C, pts, 200, 166);
  const P = proj(C), F = (u, n, z) => P(wx(u, n), wy(u, n), z);
  const g = mk("g", {}, svg);
  const shadow = mk("path", { class: "nf lo dash" }, g);
  const back = mk("path", { class: "sil" }, g), backIn = mk("path", { class: "nf lo" }, g);
  const chain = mk("path", { class: "nf lo" }, g);
  const face = mk("path", { class: "sil" }, g), faceIn = mk("path", { class: "nf lo" }, g), rules = mk("path", { class: "nf lo" }, g);
  const hinge = mk("path", { class: "sil" }, g), studs = [0, 1, 2].map(() => mk("circle", { r: 1.2, class: "dot m" }, g));

  const ang = spring(REST, { eps: 0.02 });
  let drawn = NaN;
  function draw() {
    const a = ang.x;
    if (a === drawn) return;
    drawn = a;
    const H = L * Math.cos(rad(a)), fb = (u, t) => F(u, L * Math.sin(rad(a)) * (1 - t / L), (H * t) / L), bb = (u, t) => F(u, -L * Math.sin(rad(a)) * (1 - t / L), (H * t) / L);
    const frame = (b) => poly([b(-W / 2 + 2, 0), b(W / 2 - 2, 0), b(W / 2, 2), b(W / 2, L - 3), b(W / 2 - 3, L), b(-W / 2 + 3, L), b(-W / 2, L - 3), b(-W / 2, 2)]);
    const inner = (b) => poly([b(-W / 2 + 5, 8), b(W / 2 - 5, 8), b(W / 2 - 5, L - 8), b(-W / 2 + 5, L - 8)]);
    back.setAttribute("d", frame(bb)); backIn.setAttribute("d", inner(bb));
    face.setAttribute("d", frame(fb)); faceIn.setAttribute("d", inner(fb));
    rules.setAttribute("d", [0.64, 0.54, 0.44].map((k, i) => seg(fb(-W / 2 + 11, L * k), fb(W / 2 - 11 - i * 6, L * k))).join(""));
    chain.setAttribute("d", seg(bb(-W / 2 + 4, L * 0.3), fb(-W / 2 + 4, L * 0.3)) + seg(bb(W / 2 - 4, L * 0.3), fb(W / 2 - 4, L * 0.3)));
    hinge.setAttribute("d", poly([F(-W / 2 - 1, -1.6, H - 1), F(W / 2 + 1, -1.6, H - 1), F(W / 2 + 1, 1.6, H + 1.6), F(-W / 2 - 1, 1.6, H + 1.6)]));
    studs.forEach((d, k) => place(d, F(-W / 4 + k * (W / 4), 1.6, H + 1.6)));
    const S = L * Math.sin(rad(a));
    shadow.setAttribute("d", open([F(-W / 2, -S, 0), F(-W / 2, S, 0)]) + open([F(W / 2, -S, 0), F(W / 2, S, 0)]));
  }
  face.classList.add("hi");

  const B = register(stage, (dt) => { const m = stepS(ang, dt); draw(); return m; });
  bag.add(B.unregister);
  function retarget() {
    ang.t = over === null ? Math.min(REST, wide) : clamp(4 + ((over - 60) / 280) * (wide - 4), 4, wide);
    read.textContent = over === null ? "rest" : `${Math.round(ang.t * 2)}°`;
    B.wake();
  }
  retarget();
  bag.add(pointer(stage, { move: (p) => { over = p[0]; retarget(); }, leave: () => { over = null; retarget(); } }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { wide = v; retarget(); }, destroy: bag.dispose };
}

hairline({
  name: "aframe",
  means: "An A-frame pavement sign, a shop's first sign out front: the pointer opens it wide or folds it shut.",
  rules: [3, 5, 8, 9],
  range: [20, 28, 34],
  tour: [[110, 170], [320, 170], [220, 160], null],
  mount,
});
