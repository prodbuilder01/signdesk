/**
 * Tags: a tag stand, a rail on two posts, with three card price tags hanging
 * from it: walk-in, dealer and corporate, told by one, two or three punched
 * dots. At rest they hang fanned at different turns, the dealer's lit. The tag
 * under the pointer turns to face us and swings forward; the others turn away,
 * staggered outwards from it. The slider is the stagger, in ms.
 */
const {
  Cam, clamp, facing, fillet, fit, hull, open, poly, prism, proj, rad, ringAt, rings, seg,
  tdone, tset, tval, tween, mk, place, pointer, put, register, disposer, solid,
} = HL;

const ZR = 92, RR = 2.4, XA = -8, XB = 128, DROP = 9;
const TAGS = [
  { hx: 26, W: 30, H: 40, rest: -66, sw: 4 },
  { hx: 62, W: 36, H: 50, rest: -26, sw: 0 },
  { hx: 98, W: 28, H: 36, rest: -14, sw: 7 },
];
const FACE = -45, AWAY_L = -80, AWAY_R = 18, SWING = 26;

/** A horizontal round bar along x, from x0 to x1, at height z: its silhouette and its near end. */
function bar(P, x0, x1, z, r) {
  const ring = (x) => Array.from({ length: 24 }, (_, k) => P(x, r * Math.cos((k / 24) * 2 * Math.PI), z + r * Math.sin((k / 24) * 2 * Math.PI)));
  return { sil: poly(hull(ring(x0).concat(ring(x1)))), end: poly(ring(x1)) };
}

/** Tag t turned th degrees and swung sw degrees: a point on its face at (u across, v down from its top). */
function frame(P, t, th, sw, off = 0) {
  const c = Math.cos(rad(th)), s = Math.sin(rad(th)), cs = Math.cos(rad(sw)), ss = Math.sin(rad(sw));
  const n = [-s, c], top = ZR - DROP;
  return (u, v) => P(t.hx + u * c + v * ss * n[0] + off * n[0], u * s + v * ss * n[1] + off * n[1], top - v * cs);
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let stag = value;
  const C = Cam(45, 0.5, 1.7);
  fit(C, [[XA - 10, -12, 0], [XB + 10, 12, 0], [XA, 0, ZR + 4], [XB, 0, ZR + 4], [26, 22, ZR - 52], [98, -20, ZR - 50]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const stand = (x) => {
    const [fr, fi] = rings(x - 9, -12, x + 9, 12, 5, 1.4), [pr, pi] = rings(x - 2.2, -2.2, x + 2.2, 2.2, 1.6, 0.6);
    put(solid(g), prism(P, front, fr, fi, 0, 3.5));
    put(solid(g), prism(P, front, pr, pi, 3.5, ZR + 3));
  };
  stand(XA);
  const rail = bar(P, XA + 2, XB - 2, ZR, RR);
  mk("path", { d: rail.sil, class: "sil" }, g);

  const tags = TAGS.map((t, i) => {
    const shape = fillet([[-t.W / 2 + 7, 0], [t.W / 2 - 7, 0], [t.W / 2, 7], [t.W / 2, t.H], [-t.W / 2, t.H], [-t.W / 2, 7]], [2, 2, 2, 3, 3, 2]);
    const grp = mk("g", {}, g);
    const loop = mk("path", { class: "nf" }, grp);
    const back = mk("path", { class: "lo" }, grp), face = mk("path", { class: "sil" }, grp);
    const eye = mk("path", { class: "nf lo" }, grp), hole = mk("path", { class: "nf" }, grp), lines = mk("path", { class: "nf lo" }, grp);
    const dots = Array.from({ length: i + 1 }, () => mk("circle", { r: 1.3, class: "dot off" }, grp));
    return { ...t, shape, loop, back, face, eye, hole, lines, dots, a: tween(t.rest), s: tween(t.sw) };
  });
  stand(XB);
  mk("path", { d: rail.end, class: "sil" }, g);

  const circle = (R, cv) => Array.from({ length: 18 }, (_, k) => [R * Math.cos((k / 18) * 2 * Math.PI), cv + R * Math.sin((k / 18) * 2 * Math.PI)]);
  function draw(t, th, sw) {
    const w = frame(P, t, th, sw), wb = frame(P, t, th, sw, -1.3), top = P(t.hx, 0, ZR - DROP + 5);
    t.back.setAttribute("d", poly(t.shape.map((p) => wb(p[0], p[1]))));
    t.face.setAttribute("d", poly(t.shape.map((p) => w(p[0], p[1]))));
    t.eye.setAttribute("d", poly(circle(3.6, 5.5).map((p) => w(p[0], p[1]))));
    t.hole.setAttribute("d", poly(circle(1.8, 5.5).map((p) => w(p[0], p[1]))));
    t.lines.setAttribute("d", seg(w(-t.W / 2 + 6, t.H * 0.42), w(t.W / 2 - 6, t.H * 0.42)) + seg(w(-t.W / 2 + 6, t.H * 0.54), w(t.W / 2 - 12, t.H * 0.54)));
    t.loop.setAttribute("d", open([P(t.hx - 2.6, 0, ZR + RR * 0.6), w(0, 3.7), P(t.hx + 2.6, 0, ZR + RR * 0.6)]) + seg(top, top));
    t.dots.forEach((d, k) => place(d, w((k - (t.dots.length - 1) / 2) * 4.6, t.H - 6)));
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    for (const t of tags) { draw(t, tval(t.a, now), tval(t.s, now)); if (!tdone(t.a, now) || !tdone(t.s, now)) moving = true; }
    return moving;
  });
  bag.add(B.unregister);

  // hit: the tag whose resting centre is nearest the pointer's x, inside the band the tags hang in
  const centres = tags.map((t) => frame(P, t, t.rest, t.sw)(0, t.H / 2));
  const yTop = P(XA, 0, ZR + 6)[1] - 10, yBot = Math.max(...tags.map((t) => frame(P, t, t.rest, t.sw)(0, t.H)[1])) + 14;
  function hit([x, y]) {
    if (y < Math.min(yTop, P(XB, 0, ZR)[1] - 16) || y > yBot) return -1;
    let best = -1, d = 1e9;
    centres.forEach((c, i) => { const e = Math.abs(c[0] - x); if (e < d) { d = e; best = i; } });
    return d < 40 ? best : -1;
  }

  let act = -2;
  function setActive(a) {
    if (a === act) return;
    const now = performance.now(), from = a >= 0 ? a : Math.max(act, 0);
    act = a;
    tags.forEach((t, i) => {
      const delay = Math.abs(i - from) * stag;
      const th = a < 0 ? t.rest : i < a ? AWAY_L : i > a ? AWAY_R : FACE;
      tset(t.a, th, now, delay); tset(t.s, a === i ? SWING : a < 0 ? t.sw : 2, now, delay);
      const on = a < 0 ? i === 1 : i === a;
      t.face.classList.toggle("hi", on); t.loop.classList.toggle("hi", on);
      t.dots.forEach((d) => d.setAttribute("class", on ? "dot" : "dot off"));
    });
    read.textContent = a < 0 ? "rest" : `list ${a + 1}`;
    B.wake();
  }
  setActive(-1);

  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { stag = v; }, destroy: bag.dispose };
}

hairline({
  name: "tags",
  means: "Three price tags on a rail, one per kind of customer: the one under the pointer turns to face you.",
  rules: [1, 2, 4, 10],
  range: [0, 50, 110],
  tour: [[150, 190], [210, 200], [270, 200], null],
  mount,
});
