import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "PrintFlow",
    short_name: "PrintFlow",
    description: "Quoting & GST billing for print and signage shops",
    start_url: "/app",
    display: "standalone",
    background_color: "#f7f8fa",
    theme_color: "#2a56e0",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
