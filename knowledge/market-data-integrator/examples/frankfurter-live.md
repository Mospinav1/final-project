# Live Frankfurter calls, 2026-12-14
`curl -sS "https://api.frankfurter.dev/v1/latest?base=EUR&symbols=USD"`
`{"amount":1.0,"base":"EUR","date":"2026-12-14","rates":{"USD":1.0754}}`
`curl -sS "https://api.frankfurter.dev/v2/rates?base=EUR&quotes=USD"`
`[{"date":"2026-12-14","base":"EUR","quote":"USD","rate":1.0791}]`
Observation: v1 and v2 differ by about 0.3 % the same day; we use v1 (ECB).
