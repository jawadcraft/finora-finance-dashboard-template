/* Post-build SEO fix for the static export.
   Writes a self-referencing canonical + og:url into every exported
   page so no page inherits the homepage canonical. */
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

const SITE = "https://finora.jawadiftikhar.com";
const root = process.cwd();
const outDir = [".next-export", "out", "dist"].map((d) => join(root, d)).find((d) => existsSync(join(d, "index.html")));
if (!outDir) {
  console.error("seo-postbuild: no static export folder (.next-export / out / dist) found");
  process.exit(1);
}

const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    if (name === "_next" || name === "_not-found") continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (name === "index.html") files.push(p);
  }
})(outDir);

let changed = 0;
const routes = [];
for (const file of files) {
  const rel = relative(outDir, file).split(sep).join("/");
  const dir = rel.replace(/index\.html$/, "").replace(/\/$/, "");
  if (/(^|\/)(404|500)$/.test(dir)) continue;
  const route = dir ? `/${dir}/` : "/";
  const canonical = SITE + route;
  let html = readFileSync(file, "utf8");
  const before = html;

  if (/<link\b[^>]*rel=["']canonical["'][^>]*>/i.test(html)) {
    html = html.replace(/<link\b[^>]*rel=["']canonical["'][^>]*>/i, `<link rel="canonical" href="${canonical}"/>`);
  } else {
    html = html.replace(/<\/head>/i, `<link rel="canonical" href="${canonical}"/></head>`);
  }
  if (/<meta\b[^>]*property=["']og:url["'][^>]*>/i.test(html)) {
    html = html.replace(/<meta\b[^>]*property=["']og:url["'][^>]*>/i, `<meta property="og:url" content="${canonical}"/>`);
  } else {
    html = html.replace(/<\/head>/i, `<meta property="og:url" content="${canonical}"/></head>`);
  }
  if (html !== before) {
    writeFileSync(file, html, "utf8");
    changed++;
  }
  routes.push(route);
}
console.log(`seo-postbuild: canonical + og:url set on ${changed}/${routes.length} exported pages (${SITE})`);
