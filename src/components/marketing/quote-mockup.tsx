/** Static CSS mockup of the PrintFlow quote screen (illustrative only). */
export function QuoteMockup() {
  return (
    <div className="relative mx-auto w-full max-w-[340px]" aria-label="Illustration of the PrintFlow quote screen on a phone">
      <div className="absolute -inset-6 -z-10 rounded-[3rem] bg-gradient-to-br from-brand-500/25 via-sky-300/20 to-emerald-300/20 blur-2xl" />
      <div className="rounded-[2.25rem] border border-slate-800 bg-slate-900 p-2.5 shadow-2xl shadow-slate-900/30">
        <div className="overflow-hidden rounded-[1.75rem] bg-slate-50">
          {/* status bar */}
          <div className="flex items-center justify-between bg-brand-600 px-5 pb-1 pt-3 text-[10px] text-white/80">
            <span>10:42</span>
            <span className="h-1.5 w-12 rounded-full bg-white/30" />
            <span>4G</span>
          </div>
          <div className="bg-brand-600 px-4 pb-4 text-white">
            <p className="text-[11px] uppercase tracking-wider text-white/70">New quote · Q-0142</p>
            <p className="mt-0.5 text-base font-semibold">Sri Sai Medicals</p>
            <div className="mt-2 flex gap-1.5 text-[10px] font-medium">
              <span className="rounded-full bg-white px-2 py-0.5 text-brand-700">Walk-in</span>
              <span className="rounded-full bg-white/15 px-2 py-0.5">Dealer</span>
              <span className="rounded-full bg-white/15 px-2 py-0.5">Corporate</span>
            </div>
          </div>

          <div className="space-y-2.5 p-3">
            <div className="rounded-xl border border-slate-200 bg-white p-3">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[13px] font-semibold text-ink">Flex banner · Star 340gsm</p>
                  <p className="text-[11px] text-slate-500">10ft Polaris · High quality</p>
                </div>
                <span className="badge bg-brand-50 text-brand-700">sq ft</span>
              </div>
              <div className="mt-2 grid grid-cols-3 gap-1.5 text-center text-[11px]">
                <div className="rounded-md bg-slate-50 py-1"><p className="text-slate-400">W</p><p className="font-semibold">10 ft</p></div>
                <div className="rounded-md bg-slate-50 py-1"><p className="text-slate-400">H</p><p className="font-semibold">4 ft</p></div>
                <div className="rounded-md bg-slate-50 py-1"><p className="text-slate-400">Rate</p><p className="font-semibold">₹12</p></div>
              </div>
              <div className="mt-2 flex items-center justify-between text-[12px]">
                <span className="text-slate-500">40 sq ft</span>
                <span className="font-semibold text-ink">₹480.00</span>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-3">
              <div className="flex items-center justify-between text-[12px]">
                <div>
                  <p className="font-semibold text-ink">+ Eyelets (all sides)</p>
                  <p className="text-[11px] text-slate-500">28 running ft × ₹2</p>
                </div>
                <span className="font-semibold text-ink">₹56.00</span>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-emerald-50 px-3 py-2 text-[12px]">
              <span className="font-medium text-emerald-800">Est. margin</span>
              <span className="font-semibold text-emerald-700">₹274 · 51%</span>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-3 text-[12px]">
              <div className="flex justify-between text-slate-500"><span>Subtotal</span><span>₹536.00</span></div>
              <div className="flex justify-between text-slate-500"><span>CGST 9%</span><span>₹48.24</span></div>
              <div className="flex justify-between text-slate-500"><span>SGST 9%</span><span>₹48.24</span></div>
              <div className="mt-1.5 flex justify-between border-t border-dashed border-slate-200 pt-1.5 text-sm font-bold text-ink">
                <span>Total</span><span>₹632</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pb-1">
              <div className="flex items-center justify-center gap-1.5 rounded-lg bg-[#25D366] py-2 text-[12px] font-semibold text-white">
                <WhatsAppGlyph /> Share
              </div>
              <div className="flex items-center justify-center rounded-lg bg-ink py-2 text-[12px] font-semibold text-white">
                Make invoice
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* floating UPI card */}
      <div className="absolute -right-3 bottom-24 hidden w-28 rotate-3 rounded-xl border border-slate-200 bg-white p-2 shadow-lg sm:block lg:-right-10">
        <QrGlyph />
        <p className="mt-1 text-center text-[9px] font-medium text-slate-600">Scan to pay via UPI</p>
      </div>
    </div>
  );
}

function WhatsAppGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-3.3-.8-2.8-1.1-4.5-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9 0-1.4.7-2 1-2.3.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.1.1.3 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.7 1.2 1.6 2 1.1 1 2 1.3 2.3 1.4.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.1.1.7-.1 1.4Z" />
    </svg>
  );
}

/** Decorative QR-like pattern (not a real code). */
function QrGlyph() {
  const cells = [
    "1111111010111",
    "1000001001001",
    "1011101011101",
    "1011101000101",
    "1011101011101",
    "1000001010001",
    "1111111010111",
    "0000000011000",
    "1101011100110",
    "0110100101011",
    "1011011010110",
    "0100110110101",
    "1110101011011",
  ];
  return (
    <svg viewBox="0 0 13 13" className="h-auto w-full" aria-hidden="true" shapeRendering="crispEdges">
      {cells.flatMap((row, y) =>
        row.split("").map((c, x) => (c === "1" ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#0f172a" /> : null)),
      )}
    </svg>
  );
}
