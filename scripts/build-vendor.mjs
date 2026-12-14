// Build step: bundle supabase-js from node_modules into public/vendor/supabase.js,
// so the app loads no code from third-party CDNs (ADR-0001 update) and works offline from the service worker cache.
import { build } from "esbuild";
await build({
  stdin: { contents: 'export { createClient } from "@supabase/supabase-js";', resolveDir: process.cwd(), loader: "js" },
  bundle: true, format: "esm", minify: true, platform: "browser", target: "es2020",
  outfile: "public/vendor/supabase.js", legalComments: "linked",
});
console.log("Bundled supabase-js into public/vendor/supabase.js");
