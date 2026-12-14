# Example: signing background job triggers (run 2026-12-14, Node v22.23.5)

Script (scratch file; dummy key, never a real one):
```ts
process.env.SUPABASE_SECRET_KEY = "demo-only-not-a-real-key";
const { signJob, verifyJob } = await import("/home/user/final-project/src/lib/server.ts");
const id = "0b0e7c1e-1234-4abc-9def-0123456789ab";
const sig = signJob("valuation", id);
console.log("signature length:", sig.length);
console.log("right kind+id :", verifyJob("valuation", id, sig));
console.log("wrong kind    :", verifyJob("agent", id, sig));
console.log("no header     :", verifyJob("valuation", id, null));
```
Command: `node --experimental-transform-types --no-warnings hmac-demo.ts`
(plain `node` fails on `server.ts`: "TypeScript parameter property is not supported in strip-only mode"; esbuild/vitest handle it.)

Real output:
```
signature length: 64
right kind+id : true
wrong kind    : false
no header     : false
```
