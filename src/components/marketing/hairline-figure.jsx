"use client";

/**
 * A live Hairline figure (isometric line drawing that answers the pointer), drawn by the
 * Hairline kernel (MIT, lucasmarkes/hairline) from /public/hairline/<name>.js.
 * The kernel is a plain script that defines window.HL; each figure file calls
 * hairline({ name, mount, range, … }) once, and is run in its own scope.
 */

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

const figures = {};
let kernel;

function load(name) {
  kernel ||= new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "/hairline/kernel.js";
    s.async = true;
    s.onload = resolve;
    s.onerror = reject;
    document.head.appendChild(s);
  });
  // Each figure runs in its own function scope: they all declare the same top-level names.
  figures[name] ||= kernel
    .then(() => fetch(`/hairline/${name}.js`))
    .then((r) => r.text())
    .then((code) => {
      let fig;
      new Function("HL", "hairline", code)(window.HL, (f) => (fig = f));
      return fig;
    });
  return figures[name];
}

// Site palette: plates match the card, the one highlight is the brand accent tint.
const THEME = {
  "--hairline-plate": "#121212",
  "--hairline-edge": "#6A6A70",
  "--hairline-mid": "#46464C",
  "--hairline-lo": "#2E2E33",
  "--hairline-hi": "#8FA3FF",
  "--hairline-stroke": "1",
};

export function HairlineFigure({ name, label, crop, className }) {
  const stage = useRef(null);

  useEffect(() => {
    let alive = true;
    let handle, io, tour;
    const el = stage.current;
    load(name).then((fig) => {
      if (!alive || !el) return;
      const HL = window.HL;
      HL.inject(document);
      el.setAttribute("data-hairline", fig.name);
      const svg = HL.mk("svg", { viewBox: "0 0 400 320", "aria-hidden": "true" }, el);
      // figures name what is under the pointer here; the site doesn't show it
      const read = { textContent: "rest" };
      handle = fig.mount({ stage: el, svg, read }, fig.range[1]);

      // Touch screens can't hover: while the figure is on screen, an unseen pointer walks
      // its tour on a loop, and a finger still takes over when it touches the figure.
      if (window.matchMedia("(hover: none)").matches) {
        io = new IntersectionObserver(
          ([e]) => {
            if (e.isIntersecting && !tour) tour = HL.tour(el, fig.tour || HL.LAP);
            else if (!e.isIntersecting && tour) {
              tour.stop();
              tour = null;
            }
          },
          { threshold: 0.6 },
        );
        io.observe(el);
      }
    });
    return () => {
      alive = false;
      io?.disconnect();
      tour?.stop();
      handle?.destroy();
      el?.querySelector("svg")?.remove();
    };
  }, [name]);

  // crop = [x, y, w, h] in the figure's 400 × 320 viewBox: shows only that window, scaled to fill
  // the width. The whole stage is still there (clipped), so the pointer maps exactly as before.
  const [cx, cy, cw, ch] = crop || [0, 0, 400, 320];
  return (
    <div className={cn("relative overflow-hidden", className)} style={{ aspectRatio: `${cw} / ${ch}` }}>
      <div
        ref={stage}
        role="img"
        aria-label={label}
        data-hairline-theme="dark"
        className="relative"
        style={{
          width: `${(400 / cw) * 100}%`,
          marginLeft: `${(-cx / cw) * 100}%`,
          marginTop: `${(-cy / cw) * 100}%`,
          aspectRatio: "5 / 4",
          ...THEME,
        }}
      />
    </div>
  );
}
