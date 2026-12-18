export default function manifest() {
  return {
    name: "PrintFlow",
    short_name: "PrintFlow",
    description: "Quoting & GST billing for print and signage shops",
    start_url: "/app",
    display: "standalone",
    background_color: "#f7f8fa",
    theme_color: "#002FFF",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    ],
  };
}
