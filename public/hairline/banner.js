/**
 * Banner: the worked example, a 10 × 4 ft flex banner laid out on the floor,
 * ruled into its forty square feet, eyelets every two feet round the hem, and
 * dimension guides along two edges. At rest the flex lies in a soft wave. The
 * pointer is read on the ground: the cloth lifts in a bump under it, each node
 * on its own spring, falling off with distance, and the square foot under it is
 * lit. The slider is the bump's reach, in feet.
 */
const {
  Cam, clamp, fit, open, poly, proj, seg, unproj, spring, stepS,
  mk, place, pointer, register, disposer,
} = HL;

const NX = 10, NY = 4, FT = 10, LMAX = 17;
const falloff = (u) => (u <= 0 ? 1 : u <= 0.42 ? 1 - (u / 0.42) * 0.69 : u <= 1 ? 0.31 - ((u - 0.42) / 0.58) * 0.22 : 0.09);
const wave = (i, j) => 1 + 7 * Math.exp(-((i / NX - 0.68) ** 2) / 0.02 - ((j / NY - 0.45) ** 2) / 0.25) + 3 * Math.exp(-((i / NX - 0.2) ** 2) / 0.012 - ((j / NY - 0.8) ** 2) / 0.08);

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let R = value * FT, over = null;
  const C = Cam(45, 0.5, 2.55);
  fit(C, [[-12, -12, 0], [NX * FT, NY * FT, 0], [NX * FT, -12, 0], [-12, NY * FT, 0], [NX * FT * 0.6, 0, LMAX + 4]], 200, 166);
  const P = proj(C);
  const g = mk("g", {}, svg);
  // dimension guides, behind the cloth: 10 ft along the far edge, 4 ft along the left
  const tick = (a, b) => seg(P(...a), P(...b));
  mk("path", { class: "nf lo dash", d: open([P(0, -7, 0), P(NX * FT, -7, 0)]) + open([P(-7, 0, 0), P(-7, NY * FT, 0)]) }, g);
  let t = "";
  for (let i = 0; i <= NX; i += NX) t += tick([i * FT, -4, 0], [i * FT, -10, 0]);
  for (let j = 0; j <= NY; j += NY) t += tick([-4, j * FT, 0], [-10, j * FT, 0]);
  mk("path", { class: "nf lo", d: t }, g);

  const node = [];
  for (let i = 0; i <= NX; i++) { node[i] = []; for (let j = 0; j <= NY; j++) node[i][j] = spring(wave(i, j), { eps: 0.03 }); }
  const cells = [];
  for (let s = 0; s <= NX + NY - 2; s++) for (let i = 0; i < NX; i++) {
    const j = s - i;
    if (j >= 0 && j < NY) cells.push({ i, j, el: mk("path", { class: "lo" }, g) });
  }
  const hem = mk("path", { class: "nf sil" }, g), mark = mk("path", { class: "nf hi" }, g);
  const eyes = [];
  for (let i = 0; i <= NX; i += 2) for (const j of [0, NY]) eyes.push([i, j]);
  for (let j = 2; j < NY; j += 2) for (const i of [0, NX]) eyes.push([i, j]);
  const eyeEls = eyes.map(() => mk("circle", { r: 1.2, class: "dot m" }, g));

  const Q = (i, j) => P(i * FT, j * FT, node[i][j].x);
  // the lit square foot is outlined over the cloth, so its far edges are not lost under the near cells
  let lit = [6, 1];
  const light = (i, j) => { lit = [i, j]; };
  function draw() {
    for (const c of cells) c.el.setAttribute("d", poly([Q(c.i, c.j), Q(c.i + 1, c.j), Q(c.i + 1, c.j + 1), Q(c.i, c.j + 1)]));
    const ring = [];
    for (let i = 0; i <= NX; i++) ring.push(Q(i, 0));
    for (let j = 1; j <= NY; j++) ring.push(Q(NX, j));
    for (let i = NX - 1; i >= 0; i--) ring.push(Q(i, NY));
    for (let j = NY - 1; j > 0; j--) ring.push(Q(0, j));
    hem.setAttribute("d", poly(ring));
    const [li, lj] = lit;
    mark.setAttribute("d", poly([Q(li, lj), Q(li + 1, lj), Q(li + 1, lj + 1), Q(li, lj + 1)]));
    eyes.forEach(([i, j], k) => place(eyeEls[k], Q(i, j)));
  }

  const B = register(stage, (dt) => {
    let m = false;
    for (const col of node) for (const sp of col) if (stepS(sp, dt)) m = true;
    draw();
    return m;
  });
  bag.add(B.unregister);
  function retarget() {
    for (let i = 0; i <= NX; i++) for (let j = 0; j <= NY; j++) {
      node[i][j].t = over ? 0.6 + LMAX * falloff(Math.hypot(i * FT - over[0], j * FT - over[1]) / R) : wave(i, j);
    }
    if (over) {
      const i = clamp(Math.floor(over[0] / FT), 0, NX - 1), j = clamp(Math.floor(over[1] / FT), 0, NY - 1);
      light(i, j);
      read.textContent = `sq ft ${i * NY + j + 1}`;
    } else { light(6, 1); read.textContent = "rest"; }
    B.wake();
  }
  retarget();
  bag.add(pointer(stage, { move: (p) => { over = unproj(C, p[0], p[1], 0); retarget(); }, leave: () => { over = null; retarget(); } }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { R = v * FT; if (over) retarget(); }, destroy: bag.dispose };
}

hairline({
  name: "banner",
  means: "A 10 × 4 ft flex banner ruled into its forty square feet: the cloth lifts under the pointer.",
  rules: [1, 3, 5, 6],
  range: [1.5, 2.5, 4],
  tour: [[130, 150], [230, 180], [290, 160], null],
  mount,
});
