/** Paths agents may change from the Agent Console (skill: secure-by-design, rule 6). */
const ALLOWED = [/^public\/[\w\-./]+$/, /^src\/[\w\-./]+$/, /^config\/pricing-settings\.json$/, /^knowledge\/[\w\-./]+$/, /^docs\/[\w\-./]+$/];
const FORBIDDEN = [
  /\.\./, /^\//, /\\/, /(^|\/)\./, /\/\//, /%/,
  // Server code that enforces auth, limits, the commit allow-list, the data-source policy and prompt-injection defences.
  /^src\/lib\/(server|paths|github|agentchat|claude|normalise)\.ts$/i,
  // Netlify reads these from the publish dir: they could weaken security headers (CSP) or add proxies/redirects.
  /^public\/(_headers|_redirects)$/i,
];

export function isAllowedPath(p: string): boolean {
  if (typeof p !== "string" || p.length === 0 || p.length > 200) return false;
  if (FORBIDDEN.some((r) => r.test(p))) return false;
  return ALLOWED.some((r) => r.test(p));
}
