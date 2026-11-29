# 2026 BMF wage-tax prototype comparison — 29 November 2026

Reference: https://www.bmf-steuerrechner.de/bl/bl2026/eingabeformbl2026.xhtml
Method: public calculator HTML form, synthetic inputs only, verified result page values against local SHA-pinned XML PAP prototype. Monthly amounts in EUR. All three outcomes match to the cent in all ten cases.

| Case | Gross | Class | ZKF | PV surcharge | Saxony | PV discount count | Church state | KVZ % | Wage tax | Soli | Church tax | Result |
|---|---:|---:|---:|---:|---:|---:|---|---:|---:|---:|---:|---|
| I-basic | 4000 | 1 | 0 | 1 | 0 | 0 | WAHL | 2.90 | 524.50 | 0.00 | 0.00 | PASS |
| II-parent | 3400 | 2 | 1 | 0 | 0 | 0 | WAHL | 2.90 | 288.91 | 0.00 | 0.00 | PASS |
| III-married | 5200 | 3 | 1 | 0 | 0 | 0 | WAHL | 2.90 | 451.66 | 0.00 | 0.00 | PASS |
| IV-married | 4200 | 4 | 0.5 | 0 | 0 | 0 | WAHL | 2.90 | 581.83 | 0.00 | 0.00 | PASS |
| V-married | 3600 | 5 | 0 | 0 | 0 | 0 | WAHL | 2.90 | 820.50 | 0.00 | 0.00 | PASS |
| VI-second-job | 3000 | 6 | 0 | 1 | 0 | 0 | WAHL | 2.90 | 665.00 | 0.00 | 0.00 | PASS |
| I-Saxony | 4500 | 1 | 0 | 1 | 1 | 0 | WAHL | 3.20 | 640.75 | 0.00 | 0.00 | PASS |
| I-two-children | 4700 | 1 | 1 | 0 | 0 | 1 | NRW | 2.90 | 715.41 | 0.00 | 41.38 | PASS |
| IV-three-children | 5500 | 4 | 1.5 | 0 | 1 | 2 | SACHSEN | 3.20 | 930.08 | 0.00 | 64.80 | PASS |
| I-high-income | 11000 | 1 | 0 | 1 | 0 | 0 | BAYERN | 2.90 | 3052.75 | 161.47 | 244.22 | PASS |

10/10 scenarios passed for wage tax, solidarity surcharge and church tax only. Not validation of net salary or social-insurance calculations. The IV factor procedure, browser port and input edge cases remain unverified. No production deployment.
