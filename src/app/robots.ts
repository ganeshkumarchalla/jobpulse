import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://jobpulse-flax.vercel.app";
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/u/", "/apply", "/radar"],
      disallow: ["/api/"],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
