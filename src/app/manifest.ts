import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Saffron & Ember — Wood-Fired Kitchen",
    short_name: "Saffron & Ember",
    description:
      "Reserve a table or order wood-fired spiced cuisine online from Saffron & Ember.",
    start_url: "/",
    display: "standalone",
    orientation: "portrait-primary",
    background_color: "#FBF7F2",
    theme_color: "#B84A32",
    categories: ["food", "lifestyle", "shopping"],
    icons: [
      {
        src: "/icons/icon-192.svg",
        sizes: "192x192",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.svg",
        sizes: "512x512",
        type: "image/svg+xml",
        purpose: "maskable",
      },
    ],
  };
}
