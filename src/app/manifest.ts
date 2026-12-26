import type { MetadataRoute } from "next";
import { PRODUCT_NAME, SITE_DESCRIPTION } from "@/config/brand";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: PRODUCT_NAME,
    short_name: PRODUCT_NAME,
    description: SITE_DESCRIPTION,
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#0b1830",
    theme_color: "#0b1830",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
