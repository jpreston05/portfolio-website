import type { MetadataRoute } from "next";
import { projects } from "@/lib/projects";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ["", "/projects", "/timeline", "/contact"];
  const stories = projects.filter((p) => p.story).map((p) => `/projects/${p.slug}`);
  return [...routes, ...stories].map((path) => ({
    url: `${SITE_URL}${path}`,
    priority: path === "" ? 1 : 0.7,
  }));
}
