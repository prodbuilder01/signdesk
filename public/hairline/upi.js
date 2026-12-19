/**
 * UPI: the QR stand on a shop counter, an acrylic card in a weighted base,
 * turned to face you. The code is built like a real one: three finder eyes,
 * the timing rows, and square modules. A scan line rests a third of the way
 * down; the pointer's height moves it, on a spring, and the modules it crosses
 * light. The code always shows whole. The slider is how many rows it lights.
 */
const {
  Cam, clamp, fit, hull, open, poly, proj, rad, rrect,
  spring, stepS, mk, pointer, register, disposer,
} = HL;

const N = 21, M = 2.2, CW = 58, CH = 76, Q0 = 16, QU = -(N * M) / 2, LEAN = 6, TH = 2.4;
const TURN = rad(-45 + 24), UX = Math.cos(TURN), UY = Math.sin(TURN);
/** Card-frame (u across, n toward the viewer) to world x, y. */
const wx = (u, n) => u * UX - n * UY, wy = (u, n) => u * UY + n * UX;
/** The card's plane: u across it, h up it, d through it toward the viewer; leaning back by LEAN degrees. */
const cl = Math.cos(rad(LEAN)), sl = Math.sin(rad(LEAN));
const at = (P, u, h, d = 0) => { const n = d - h * sl; return P(wx(u, n), wy(u, n), 5 + h * cl); };

/** The code: finder eyes in three corners, timing rows, and the rest from a fixed hash. */
function code() {
  const g = [];
  const eye = (r, c) => { const R = r < 7 ? r : r - (N - 7), C = c < 7 ? c : c - (N - 7); return R === 0 || R === 6 || C === 0 || C === 6 || (R > 1 && R < 5 && C > 1 && C < 5); };
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
    const inEye = (r < 8 && c < 8) || (r < 8 && c >= N - 8) || (r >= N - 8 && c < 8);
    let on;
    if (inEye) on = r < 7 || r >= N - 7 ? (c < 7 || c >= N - 7 ? eye(r, c) : false) : false;
    else if (r === 6) on = c % 2 === 0;
    else if (c === 6) on = r % 2 === 0;
    else { let x = Math.imul(r, 374761393) + Math.imul(c, 668265263); x = Math.imul(x ^ (x >>> 13), 1274126177); on = ((x ^ (x >>> 16)) >>> 0) % 100 < 48; }
    if (on) g.push([r, c, inEye]);
  }
  return g;
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let band = value;
  const C = Cam(45, 0.5, 2.9);
  const base = rrect(-36, -10, 36, 10, 6, 4);
  fit(C, [[-36, -10], [36, -10], [36, 10], [-36, 10]].map(([u, n]) => [wx(u, n), wy(u, n), 0]).concat([[wx(-CW / 2, -8), wy(-CW / 2, -8), CH + 5], [wx(CW / 2, -8), wy(CW / 2, -8), CH + 5]]), 200, 166);
  const P = proj(C), w = (u, h, d) => at(P, u, h, d);
  const B0 = (z) => base.map((q) => P(wx(q.u, q.v), wy(q.u, q.v), z));
  const onBase = (u, v) => P(wx(u, v), wy(u, v), 7);
  const g = mk("g", {}, svg);
  // the base: a weighted block with the slot the card stands in
  mk("path", { class: "sil", d: poly(hull(B0(0).concat(B0(7)))) }, g);
  mk("path", { class: "nf lo", d: open(rrect(-34.5, -8.5, 34.5, 8.5, 4.6, 4).filter((q) => q.v > -2 || Math.abs(q.u) > 30).map((q) => onBase(q.u, q.v))) }, g);
  mk("path", { class: "nf lo", d: poly([[-31, -1.8], [31, -1.8], [31, 1.8], [-31, 1.8]].map(([u, v]) => onBase(u, v))) }, g);
  // the card: its back edge, then its face, rounded at the corners
  const outline = rrect(-CW / 2, 0, CW / 2, CH, 5, 5);
  mk("path", { class: "lo", d: poly(outline.map((q) => w(q.u, q.v, -TH))) }, g);
  mk("path", { class: "sil", d: poly(outline.map((q) => w(q.u, q.v, 0))) }, g);
  mk("path", { class: "nf lo", d: poly(rrect(-CW / 2 + 3, 3, CW / 2 - 3, CH - 3, 3, 4).map((q) => w(q.u, q.v, 0))) }, g);
  mk("path", { class: "nf lo", d: open([w(-12, CH - 7.5), w(12, CH - 7.5)]) + open([w(-18, 9), w(18, 9)]) + open([w(-11, 5.5), w(11, 5.5)]) }, g);

  // modules, as squares on the face: the code, and the rows under the line
  const cells = code();
  const rest = mk("path", { class: "dot m" }, g), lit = mk("path", { class: "dot" }, g);
  const eyes = mk("path", { class: "dot m" }, g);
  const sq = (r, c, e = 0.14) => { const u0 = QU + c * M + e, h1 = Q0 + (N - r) * M - e, u1 = u0 + M - 2 * e, h0 = h1 - M + 2 * e; return poly([w(u0, h0, 0.2), w(u1, h0, 0.2), w(u1, h1, 0.2), w(u0, h1, 0.2)]); };
  eyes.setAttribute("d", cells.filter((c) => c[2]).map(([r, c]) => sq(r, c, -0.02)).join(""));
  const line = mk("path", { class: "hi" }, g);

  const top = w(0, Q0 + N * M)[1], bot = w(0, Q0)[1];
  const sp = spring(7, { eps: 0.01 });
  let shown = "", drawn = NaN;
  function draw() {
    const row = sp.x;
    if (row !== drawn) {
      drawn = row;
      const h = Q0 + (N - row) * M;
      line.setAttribute("d", open([w(QU - 3, h, 0.6), w(-QU + 3, h, 0.6)]));
    }
    const r0 = Math.round(row), key = r0 + "/" + band;
    if (key === shown) return;
    shown = key;
    let a = "", b = "";
    for (const [r, c, inEye] of cells) if (!inEye) { if (Math.abs(r - r0 + 0.5) <= band) b += sq(r, c); else a += sq(r, c); }
    rest.setAttribute("d", a); lit.setAttribute("d", b);
  }

  const L = register(stage, (dt) => { const m = stepS(sp, dt); draw(); return m; });
  bag.add(L.unregister);
  bag.add(pointer(stage, {
    move: (p) => { sp.t = clamp(((p[1] - top) / (bot - top)) * N, 0, N); read.textContent = `row ${Math.round(sp.t)}`; L.wake(); },
    leave: () => { sp.t = 7; read.textContent = "rest"; L.wake(); },
  }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { band = v; shown = ""; L.wake(); }, destroy: bag.dispose };
}

hairline({
  name: "upi",
  means: "The UPI QR stand on the counter: the pointer runs a scan line down the code, lighting the rows it reads.",
  rules: [1, 4, 5, 10],
  range: [0.5, 1, 2.5],
  tour: [[200, 95], [200, 175], [200, 215], null],
  mount,
});
