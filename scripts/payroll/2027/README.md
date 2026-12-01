# 2027 payroll and thresholds — internal candidate, 29 November 2026
The separate JSON is deliberately under scripts/ (excluded from Cloudflare production). 2026 JSON, public pages and payroll engine are unchanged. Confirmed items carry dates and official sources; draft and pending values cannot be consumed by payroll. Unverified amounts are null.

Release blockers: binding BMF PAP 2027 and source revision/hash; promulgated social insurance ceilings and care rates; official tax and family law; independently compare at least 10 scenarios with the official BMF tool (classes I–VI, factor IV, children, Saxony, church tax, ceiling boundaries), plus independent social-insurance references. Only after passing the checks implement and enable 2027 payroll, with localized explicit year selection and unchanged URLs. Do not fall back to 2026 for 2027.

Run: node --test scripts/payroll/test-net.mjs scripts/payroll/2027/year-gate.test.mjs
