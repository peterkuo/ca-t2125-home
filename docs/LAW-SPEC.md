# LAW-SPEC: Canada CRA Form T2125 Business-Use-of-Home & Meals (`ca-t2125-home`)

## 1. Metadata & Effective Window
- **App Slug**: `ca-t2125-home`
- **Jurisdiction**: Canada (CA — Canada Revenue Agency / CRA)
- **Statute / Scheme**: Income Tax Act Sec. 18(12) & Form T2125 Part 7 — Business-Use-of-Home Area/Time Ratio, Net-Income Loss Cap & Indefinite Carry-Forward, plus Line 8523 50% Meals & Entertainment Limit
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: CAD (C$); rounded half-up to 2 decimal places (`HALF_UP`, exact integer cents).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Canada Revenue Agency (CRA) | Form T2125 Part 7 — Business-Use-of-Home Expenses (Dedicated vs. Shared Space Ratio & Sec. 18(12) Net-Income Cap / Carry-Forward) | https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/sole-proprietorships-partnerships/report-business-income-expenses/completing-form-t2125/business-use-home-expenses.html |
| S2 | Canada Revenue Agency (CRA) | Line 8523 — Meals and Entertainment (50% Statutory Deductible Limit) | https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/sole-proprietorships-partnerships/report-business-income-expenses/completing-form-t2125/line-8523-meals-entertainment.html |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `spaceMode` | enum | `dedicated` \| `shared` | `dedicated` | Defaults to `dedicated` (100% time factor per CRA Part 7 when room is used exclusively for business); `shared` prorates by `hoursPerWeek / 168`. |
| `workspaceSqFt` | decimal (2dp) | `0.01` .. `100000.00` | `150.00` | Home office area (`<= totalHomeSqFt`, cross-field guard rejects `workspaceSqFt > totalHomeSqFt`). |
| `totalHomeSqFt` | decimal (2dp) | `0.01` .. `100000.00` | `1500.00` | Total finished area of the home (`>= workspaceSqFt`). |
| `hoursPerWeek` | integer | `1` .. `168` | `40` | Business hours per week (applied only when `spaceMode = shared`; ignored in `dedicated` mode where time factor is `168/168 = 1`). |
| `annualHomeExpensesCad` | money (CAD, 2dp) | `0.00` .. `10000000.00` | `20000.00` | Eligible annual home expenses (rent or mortgage interest, property tax, heat, electricity, water, insurance, maintenance; excludes mortgage principal). |
| `netBusinessIncomeBeforeHomeCad` | money (CAD, 2dp) | `0.00` .. `100000000.00` | `50000.00` | Net self-employment income before home-office deduction (ITA Sec. 18(12): home expenses cannot create or increase a business loss). |
| `totalBusinessMealsCad` | money (CAD, 2dp) | `0.00` .. `10000000.00` | `1000.00` | Total eligible client/travel meal receipts (50% statutory limit on Form T2125 Line 8523). |

### 3.2 Core Statutory Rules (CRA T2125, S1, S2)
1. **Business-Use Percentage (Part 7, S1)**:
   - Cross-field guard: `workspaceSqFt <= totalHomeSqFt`.
   - `effectiveHours = (spaceMode === 'dedicated') ? 168 : hoursPerWeek`.
   - `areaPctBps = round_half_up(workspaceSqFt * 10000 / totalHomeSqFt)`.
   - `effectiveUseBps = round_half_up((workspaceSqFt * effectiveHours) * 10000 / (totalHomeSqFt * 168))`.
2. **Allowable Home Deduction & Loss Cap (ITA Sec. 18(12), Line 9945, S1)**:
   - `rawHomeDedCad = round_half_up(annualHomeExpensesCad * (workspaceSqFt * effectiveHours) / (totalHomeSqFt * 168))`.
   - `deductibleThisYearCad = min(rawHomeDedCad, netBusinessIncomeBeforeHomeCad)`.
   - `carryForwardCad = max(0, rawHomeDedCad - deductibleThisYearCad)` (carries forward indefinitely against future net income from the same business).
   - `lossCapApplied = (rawHomeDedCad > deductibleThisYearCad)`.
3. **Meals & Entertainment (Line 8523, S2)**:
   - `deductibleMealsCad = round_half_up(totalBusinessMealsCad * 50 / 100)`.
   - `nonDeductibleMealsCad = totalBusinessMealsCad - deductibleMealsCad`.
   - `totalClaimableThisYearCad = deductibleThisYearCad + deductibleMealsCad`.

### 3.3 Exact Calculation Algorithm
```text
require workspaceSqFt <= totalHomeSqFt
effectiveHours = (spaceMode == 'dedicated') ? 168 : hoursPerWeek
effectiveNum = workspaceSqFt * effectiveHours
effectiveDen = totalHomeSqFt * 168
areaPctBps = round_half_up(workspaceSqFt * 10000 / totalHomeSqFt)
effectiveUseBps = round_half_up(effectiveNum * 10000 / effectiveDen)
rawHomeDedCad = round_half_up(annualHomeExpensesCad * effectiveNum / effectiveDen)
deductibleThisYearCad = min(rawHomeDedCad, netBusinessIncomeBeforeHomeCad)
carryForwardCad = max(0, rawHomeDedCad - deductibleThisYearCad)
lossCapApplied = (rawHomeDedCad > deductibleThisYearCad)
deductibleMealsCad = round_half_up(totalBusinessMealsCad * 50 / 100)
nonDeductibleMealsCad = totalBusinessMealsCad - deductibleMealsCad
totalClaimableThisYearCad = deductibleThisYearCad + deductibleMealsCad
```

## 4. Independent Ground-Truth Spot Checks (6 Cases)
1. **Case 1 (Default dedicated 150/1500 sqft = 10%, Home expenses C$20k, Net income C$50k, Meals C$1,000 -> Home C$2,000, Carry-forward C$0, Meals C$500, Total C$2,500)**: `spaceMode=dedicated, workspaceSqFt=150.00, totalHomeSqFt=1500.00, annualHomeExpensesCad=20000.00, netBusinessIncomeBeforeHomeCad=50000.00, totalBusinessMealsCad=1000.00 -> deductibleThisYearCad=2000.00, carryForwardCad=0.00, deductibleMealsCad=500.00, totalClaimableThisYearCad=2500.00` (S1, S2).
2. **Case 2 (Loss cap: Raw home ded C$3,000 > Net income C$1,500 -> Deductible C$1,500, Carry-forward C$1,500)**: `spaceMode=dedicated, workspaceSqFt=300.00, totalHomeSqFt=2000.00, annualHomeExpensesCad=20000.00, netBusinessIncomeBeforeHomeCad=1500.00, totalBusinessMealsCad=0.00 -> rawHomeDedCad=3000.00, deductibleThisYearCad=1500.00, carryForwardCad=1500.00, lossCapApplied=true` (S1).
3. **Case 3 (Zero net income -> Deductible C$0, full raw C$2,000 carried forward)**: `spaceMode=dedicated, workspaceSqFt=150.00, totalHomeSqFt=1500.00, annualHomeExpensesCad=20000.00, netBusinessIncomeBeforeHomeCad=0.00, totalBusinessMealsCad=0.00 -> deductibleThisYearCad=0.00, carryForwardCad=2000.00, lossCapApplied=true` (S1).
4. **Case 4 (Line 8523 Business meals C$1,200 -> 50% deductible = C$600)**: `totalBusinessMealsCad=1200.00 -> deductibleMealsCad=600.00, nonDeductibleMealsCad=600.00` (S2).
5. **Case 5 (Dedicated 200/1000 sqft = 20%, Home expenses C$15,000, Net income C$40,000 -> Deduction C$3,000)**: `spaceMode=dedicated, workspaceSqFt=200.00, totalHomeSqFt=1000.00, annualHomeExpensesCad=15000.00, netBusinessIncomeBeforeHomeCad=40000.00, totalBusinessMealsCad=0.00 -> deductibleThisYearCad=3000.00, carryForwardCad=0.00` (S1).
6. **Case 6 (Shared space 200/1000 sqft = 20% × 42/168 hrs = 5% effective, Home expenses C$20,000 -> Deduction C$1,000)**: `spaceMode=shared, hoursPerWeek=42, workspaceSqFt=200.00, totalHomeSqFt=1000.00, annualHomeExpensesCad=20000.00, netBusinessIncomeBeforeHomeCad=50000.00, totalBusinessMealsCad=0.00 -> effectiveUseBps=500, rawHomeDedCad=1000.00, deductibleThisYearCad=1000.00` (S1).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Canada CRA Form T2125 Part 7 workspace ratio, Sec. 18(12) net-income loss cap/carry-forward, and Line 8523 50% meals limit across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | codex-law-backfill | `implementation-bug` | R0 runtime audit found MISMATCH (MED): app.js implements area ratio and Sec. 18(12) carry-forward but defaults spaceMode to shared (40/168 time factor) and omits Line 8523 50% meals deduction (Case 4). | S1, S2 |
| 2027-01-01 | antigravity-t2-upgrade | `verified-enacted-in-force` | Fixed dedicated default spaceMode, added optional shared hours/168 mode, strict workspaceSqFt <= totalHomeSqFt guard, Sec. 18(12) net-income cap & carry-forward, and Line 8523 50% meals deduction on calculator-kit v1.2 with 34 independent hand-calculated Oracles. | S1, S2 |
