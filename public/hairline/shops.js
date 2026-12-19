/**
 * Shops: a row of three print shops on a street, each with a signboard over a
 * rolling shutter, a step out front and a counter inside. At rest the middle
 * shop is open with its sign lit and the others half up, at different heights.
 * The shop under the pointer rolls its shutter up and takes the bright sign;
 * the others roll down, staggered outwards from it. The slider is the stagger.
 */
const {
  Cam, clamp, facing, fit, hull, open, poly, prism, proj, rad, rrect,
  tdone, tset, tval, tween, mk, pointer, put, register, disposer, solid,
} = HL;

const SW = 50, DEPTH = 34, TURN = rad(-45 + 16), UX = Math.cos(TURN), UY = Math.sin(TURN);
const SHOPS = [{ H: 62, rest: 0.3 }, { H: 74, rest: 1 }, { H: 56, rest: 0.55 }];
const wx = (u, n) => u * UX - n * UY, wy = (u, n) => u * UY + n * UX;
/** A rounded footprint in the street's frame (u along the row, n toward the street), turned into the world. */
const ring = (u0, n0, u1, n1, r) => rrect(u0, n0, u1, n1, r, 4).map((q) => ({ u: wx(q.u, q.v), v: wy(q.u, q.v), nu: q.nu * UX - q.nv * UY, nv: q.nu * UY + q.nv * UX }));

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let stag = value;
  const U0 = (-SW * SHOPS.length) / 2;
  const C = Cam(45, 0.5, 2.05);
  const corners = [[U0 - 4, -DEPTH], [-U0 + 4, -DEPTH], [-U0 + 4, 12], [U0 - 4, 12]];
  fit(C, corners.map(([u, n]) => [wx(u, n), wy(u, n), 0]).concat(corners.map(([u, n]) => [wx(u, n), wy(u, n), 78])), 200, 170);
  const P = proj(C), front = facing(C), F = (u, z, n = 0) => P(wx(u, n), wy(u, n), z);
  const g = mk("g", {}, svg);
  const quad = (u0, u1, z0, z1, n = 0) => poly([F(u0, z0, n), F(u1, z0, n), F(u1, z1, n), F(u0, z1, n)]);

  // the pavement the row stands on
  put(solid(g), prism(P, front, ring(U0 - 6, -DEPTH - 4, -U0 + 6, 14, 6), ring(U0 - 4.5, -DEPTH - 2.5, -U0 + 4.5, 12.5, 4.5), -3, 0));

  // paint back to front: the row is turned, so the shop at the far end comes first
  const order = SHOPS.map((s, i) => i).sort((a, b) => wx(U0 + (b + 0.5) * SW, 0) + wy(U0 + (b + 0.5) * SW, 0) < wx(U0 + (a + 0.5) * SW, 0) + wy(U0 + (a + 0.5) * SW, 0) ? 1 : -1);
  const shops = [];
  for (const i of order) {
    const s = SHOPS[i], u0 = U0 + i * SW + 1, u1 = u0 + SW - 2, top = s.H - 24;
    put(solid(g), prism(P, front, ring(u0, -DEPTH, u1, 0, 3), ring(u0 + 1.4, -DEPTH + 1.4, u1 - 1.4, -1.4, 1.8), 0, s.H));
    put(solid(g), prism(P, front, ring(u0 + 4, 0, u1 - 4, 7, 1.5), ring(u0 + 5, 1, u1 - 5, 6, 1), 0, 2.2));
    mk("path", { class: "nf lo", d: quad(u0 + 5, u1 - 5, 2.2, top) }, g);
    mk("path", { class: "nf lo", d: quad(u0 + 10, u1 - 10, 2.2, 15, -6) + open([F(u0 + 10, 15, -6), F(u0 + 12, 17, -10), F(u1 - 8, 17, -10), F(u1 - 10, 15, -6)]) }, g);
    const shutter = mk("path", { class: "sil" }, g), slats = mk("path", { class: "nf lo" }, g);
    mk("path", { class: "sil", d: quad(u0 + 4, u1 - 4, top, top + 4, 1.5) }, g);
    const sign = mk("path", { class: "sil" }, g), edge = mk("path", { class: "nf lo" }, g);
    sign.setAttribute("d", quad(u0 + 3, u1 - 3, s.H - 18, s.H - 5, 2.5));
    edge.setAttribute("d", open([F(u0 + 3, s.H - 5, 2.5), F(u0 + 3, s.H - 5, 0.5), F(u1 - 3, s.H - 5, 0.5)]) + quad(u0 + 7, u1 - 7, s.H - 14, s.H - 9, 2.5));
    shops[i] = { ...s, u0, u1, top, shutter, slats, sign, up: tween(s.rest), drawn: NaN };
  }

  function draw(s, up) {
    if (up === s.drawn) return;
    s.drawn = up;
    const zb = 2.2 + (s.top - 2.2) * clamp(up, 0, 1);
    s.shutter.setAttribute("d", zb >= s.top - 0.3 ? "" : quad(s.u0 + 5, s.u1 - 5, zb, s.top, 0.8));
    let d = "";
    for (let z = zb + 3.2; z < s.top - 1; z += 3.2) d += open([F(s.u0 + 5, z, 0.8), F(s.u1 - 5, z, 0.8)]);
    s.slats.setAttribute("d", d);
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    for (const s of shops) { draw(s, tval(s.up, now)); if (!tdone(s.up, now)) moving = true; }
    return moving;
  });
  bag.add(B.unregister);

  // hit: the shop whose resting front is nearest the pointer's x, within the height of the row
  const mids = shops.map((s) => F((s.u0 + s.u1) / 2, s.H / 2)[0]);
  const yTop = Math.min(...shops.map((s) => F(s.u0, s.H)[1], 0)) - 10, yBot = Math.max(...shops.map((s) => F(s.u1, 0, 8)[1])) + 10;
  const hit = ([x, y]) => {
    if (y < yTop || y > yBot) return -1;
    let best = -1, d = 1e9;
    mids.forEach((m, i) => { if (Math.abs(m - x) < d) { d = Math.abs(m - x); best = i; } });
    return d < SW * C.S * 0.75 ? best : -1;
  };

  let act = -2;
  function setActive(a) {
    if (a === act) return;
    const now = performance.now(), from = a >= 0 ? a : 1;
    act = a;
    shops.forEach((s, i) => {
      tset(s.up, a < 0 ? s.rest : i === a ? 1 : 0.12, now, Math.abs(i - from) * stag);
      s.sign.classList.toggle("hi", a < 0 ? i === 1 : i === a);
    });
    read.textContent = a < 0 ? "rest" : `shop ${a + 1}`;
    B.wake();
  }
  setActive(-1);
  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { stag = v; }, destroy: bag.dispose };
}

hairline({
  name: "shops",
  means: "A row of print shops: the one under the pointer rolls its shutter up and lights its sign.",
  rules: [1, 2, 4, 5],
  range: [0, 60, 130],
  tour: [[110, 160], [200, 150], [290, 175], null],
  mount,
});
