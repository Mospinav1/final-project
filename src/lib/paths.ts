/** Paths agents may change from the Agent Console (skill: secure-by-design, rule 6). */
const ALLOWED = [/^public\/[\w\-./]+$/, /^src\/[\w\-./]+$/, /^config\/pricing-settings\.json$/, /^knowledge\/[\w\-./]+$/, /^docs\/[\w\-./]+$/];
const FORBIDDEN = [/\.\./, /^\//, /\\/, /(^|\/)\./, /^src\/lib\/(server|paths|github)\.ts$/];

export function isAllowedPath(p: string): boolean {
  if (typeof p !== "string" || p.length === 0 || p.length > 200) return false;
  if (FORBIDDEN.some((r) => r.test(p))) return false;
  return ALLOWED.some((r) => r.test(p));
}
