/**
 * Phone: a phone lying on the counter, its chat lifted off the screen in three
 * bubbles: the customer's message, the shop's link card with the UPI dot code,
 * and the customer's reply that it is paid, a row of dots. At rest the link
 * card floats highest and is lit. The bubble under the pointer rises and takes
 * the bright stroke; the others settle toward the glass, staggered outwards
 * from it. The slider is the stagger, in ms.
 */
const {
  Cam, clamp, facing, fit, poly, prism, proj, rings, rrect, seg, unproj,
  tdone, tset, tval, tween, mk, place, pointer, put, register, disposer, solid,
} = HL;

const PW = 44, PL = 86, PT = 5, TOP = 34, LOW = 9;
const CODE = "1011011101101101";
const BUBBLES = [
  { x0: 5, y0: 10, x1: 30, y1: 24, rest: 14, lines: [[9, 15, 26], [9, 19, 20]] },
  { x0: 12, y0: 30, x1: 39, y1: 58, rest: 26, lines: [[16, 54, 26]], code: true },
  { x0: 5, y0: 64, x1: 28, y1: 75, rest: 18, dots: 4 },
];

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let stag = value;
  const C = Cam(45, 0.5, 3);
  fit(C, [[0, 0, 0], [PW, PL, 0], [PW, 0, 0], [0, PL, 0], [5, 10, TOP + 2], [39, 30, TOP + 2]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const [pr, pi] = rings(0, 0, PW, PL, 8, 1.6);
  put(solid(g), prism(P, front, pr, pi, 0, PT));
  mk("path", { class: "nf lo", d: poly(rrect(3.5, 5, PW - 3.5, PL - 5, 5, 4).map((q) => P(q.u, q.v, PT))) }, g);
  mk("path", { class: "nf lo", d: poly(rrect(PW / 2 - 6, 1.8, PW / 2 + 6, 3.6, 0.9, 3).map((q) => P(q.u, q.v, PT))) }, g);
  mk("path", { class: "nf lo", d: poly([P(PW, 20, 1.6), P(PW, 30, 1.6), P(PW, 30, 3.4), P(PW, 20, 3.4)]) }, g);

  const bubbles = BUBBLES.map((b) => {
    const el = solid(g), marks = mk("path", { class: "nf lo" }, el.g);
    const dots = b.code ? [...CODE].map((c) => (c === "1" ? mk("circle", { r: 0.9, class: "dot off" }, el.g) : null)) : Array.from({ length: b.dots || 0 }, () => mk("circle", { r: 1.1, class: "dot off" }, el.g));
    const [ring, inner] = rings(b.x0, b.y0, b.x1, b.y1, 3.4, 1);
    return { ...b, el, marks, dots, ring, inner, z: tween(b.rest), drawn: NaN };
  });

  function draw(b, z) {
    if (z === b.drawn) return;
    b.drawn = z;
    const t = z + 1.4, w = (x, y) => P(x, y, t);
    put(b.el, prism(P, front, b.ring, b.inner, z, t));
    let m = b.lines ? b.lines.map(([x, y, x1]) => seg(w(x, y), w(x1, y))).join("") : "";
    if (b.code) m += poly([w(16, 34), w(32, 34), w(32, 50), w(16, 50)]);
    b.marks.setAttribute("d", m);
    b.dots.forEach((d, k) => d && place(d, b.code ? w(18.4 + (k % 4) * 3.8, 36.4 + Math.floor(k / 4) * 3.8) : w(9 + k * 4, 69.5)));
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    for (const b of bubbles) { draw(b, tval(b.z, now)); if (!tdone(b.z, now)) moving = true; }
    return moving;
  });
  bag.add(B.unregister);

  // hit: the pointer read on each bubble's own resting top; the bubble it lands nearest the middle of
  function hit([sx, sy]) {
    let best = -1, bd = 1.15;
    bubbles.forEach((b, i) => {
      const [x, y] = unproj(C, sx, sy, b.rest + 1.4);
      const d = Math.max(Math.abs(x - (b.x0 + b.x1) / 2) / ((b.x1 - b.x0) / 2 + 3), Math.abs(y - (b.y0 + b.y1) / 2) / ((b.y1 - b.y0) / 2 + 3));
      if (d < bd) { bd = d; best = i; }
    });
    return best;
  }

  let act = -2;
  function setActive(a) {
    if (a === act) return;
    const now = performance.now(), from = a >= 0 ? a : 1;
    act = a;
    bubbles.forEach((b, i) => {
      tset(b.z, a < 0 ? b.rest : i === a ? TOP : LOW + i * 2, now, Math.abs(i - from) * stag);
      const on = a < 0 ? i === 1 : i === a;
      b.el.sil.classList.toggle("hi", on);
      b.dots.forEach((d) => d && d.setAttribute("class", on ? "dot" : "dot off"));
    });
    read.textContent = a < 0 ? "rest" : `msg ${a + 1}`;
    B.wake();
  }
  setActive(-1);

  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { stag = clamp(v, 0, 200); }, destroy: bag.dispose };
}

hairline({
  name: "phone",
  means: "A phone on the counter: the chat lifts off its screen, the payment link with its UPI code floating highest.",
  rules: [1, 2, 5, 10],
  range: [0, 50, 110],
  tour: [[245, 133], [204, 141], [130, 178], null],
  mount,
});
