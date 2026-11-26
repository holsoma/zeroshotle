import { site } from "@/lib/catalogue";
export default function sitemap() {
  return ["", "/about", "/stats"].map((path) => ({ url: site.url + path }));
}
