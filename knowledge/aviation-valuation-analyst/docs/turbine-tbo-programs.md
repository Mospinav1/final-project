# Turbine TBOs and engine programs

Checked 2026-12-14.

## Williams FJ44 (Citation CJ series and other light jets)
Source: AOPA, 2014-10-21, https://aopa.org/news-and-media/all-news/2014/october/21/williams-extends-fj44-inspection-interval
- Williams extended all FJ44 models to the FJ44-4 overhaul interval of **5,000 h**, HSI **2,500 h** (often on wing).
- The extension applies to engines enrolled in **TAP** (Total Assurance Program).
- Off-program intervals (4,000 h TBO / 2,000 h HSI) appear only in owner forums (beechtalk), not an official source.

## Safran Arriel 2D (Airbus H125 / H130)
Source: AIN, 2018-06-27, https://ainonline.com/aviation-news/business-aviation/2018-06-27/safran-boosts-arriel-2d-tbo-25-percent
- TBO raised 25 % to **5,000 h** for new and in-service helicopters (implies ~4,000 h before).
- Warranty 3 years / 2,000 h.

## Not found (open)
- No official published overhaul price for FJ44, Arriel or RR M250. Program (TAP, Power-by-the-Hour) hourly rates are not public.

## How AeroPrice uses it
- `jet.engine_tbo_hours = 4000`: ASSUMPTION (off-program; on-program engines carry no reserve anyway).
- `helicopter-turbine`: 3,500 h and $350,000 are ASSUMPTIONS; 3,500 h is conservative for Arriel 2D.
