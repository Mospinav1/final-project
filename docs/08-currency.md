# 8. Currency: everything in US dollars

Decision D-05: results are in **USD only**.

1. If a listing already states a USD price, use it. Always keep the original amount and currency as evidence.
2. Otherwise convert with **Frankfurter** (free, no key, European Central Bank reference rates, updated each working day):
   `GET https://api.frankfurter.dev/v1/latest?base=EUR&symbols=USD`
   → `{"amount":1.0,"base":"EUR","date":"2026-12-14","rates":{"USD":1.0754}}` (live call, 2026-12-14).
3. Cache the rate for 24 hours. Store the **rate and its date** with each valuation, and show them under the result ("€1 = $1.0754, ECB rate of 14 Dec 2026").
4. Round displayed prices to the nearest $1,000; keep full precision internally.
5. If the rate service is down, use the last cached rate and mark it `frankfurter-stale`; never convert with a hard-coded number. With no cached rate the listing is rejected ("Could not convert"), not guessed.
6. After a failure the service is not called again for that currency for 60 s, and a batch looks each currency up once (`src/lib/fx.ts`, `src/lib/normalise.ts`).
7. Currency codes must be 3 letters; a response without a positive numeric USD rate counts as a failure.

Sources: https://frankfurter.dev/ · ECB reference rates: https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html
