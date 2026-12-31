# LAW-SPEC: Canada CRA Form T2125 Business-Use-of-Home & Meals (`ca-t2125-home`)

## 1. Metadata & Effective Window
- **App Slug**: `ca-t2125-home`
- **Jurisdiction**: Canada (CA — Canada Revenue Agency / CRA)
- **Statute / Scheme**: Income Tax Act Sec. 18(12) & Form T2125 Part 7 — Workspace Area Ratio, Net-Income Loss Restriction (Carry-Forward), & Line 8523 50% Meals Limit
- **Active Law Window**: `2020-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: CAD (C$); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `DRAFT`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Canada Revenue Agency (CRA) | Form T2125 Part 7 — Business-Use-of-Home Expenses (Area Ratio & Net Income Cap / Carry-Forward) | https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/sole-proprietorships-partnerships/report-business-income-expenses/completing-form-t2125/business-use-home-expenses.html |
| S2 | Canada Revenue Agency (CRA) | Line 8523 — Meals and Entertainment (50% Statutory Deductible Limit) | https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/sole-proprietorships-partnerships/report-business-income-expenses/completing-form-t2125/line-8523-meals-entertainment.html |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `workspaceSqFt` | number | `> 0` | `150` | Dedicated home office area (`<= totalHomeSqFt`). |
| `totalHomeSqFt` | number | `> 0` | `1500` | Total finished area of the home. |
| `annualHomeExpensesCad` | number | `>= 0` | `20000` | Eligible home expenses (rent or mortgage interest, property tax, heat, electricity, water, insurance, maintenance; excludes mortgage principal). |
| `netBusinessIncomeBeforeHomeCad` | number | `>= 0` | `50000` | Net self-employment income before home-office deduction (home expenses cannot create/increase a business loss). |
| `totalBusinessMealsCad` | number | `>= 0` | `1000` | Total eligible client/travel meal receipts (50% deductible on Line 8523). |

### 3.2 Core Statutory Rules (CRA T2125, S1, S2)
1. **Business-Use Percentage**: `areaPct = min(1, workspaceSqFt / totalHomeSqFt)`.
2. **Allowable Home Deduction & Loss Cap (Sec. 18(12), S1)**:
   - `rawHomeDed = round2(annualHomeExpensesCad * areaPct)`.
   - `deductibleThisYear = round2(min(rawHomeDed, max(0, netBusinessIncomeBeforeHomeCad)))`.
   - `carryForwardCad = round2(max(0, rawHomeDed - deductibleThisYear))`.
3. **Meals & Entertainment (Line 8523, S2)**: `deductibleMealsCad = round2(totalBusinessMealsCad * 0.50)`.

### 3.3 Exact Calculation Algorithm
```text
areaPct = min(1, workspaceSqFt / totalHomeSqFt)
rawHomeDed = round2(annualHomeExpensesCad * areaPct)
deductibleThisYear = round2(min(rawHomeDed, max(0, netBusinessIncomeBeforeHomeCad)))
carryForwardCad = round2(max(0, rawHomeDed - deductibleThisYear))
deductibleMealsCad = round2(totalBusinessMealsCad * 0.50)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (150/1500 sqft = 10%, Home expenses C$20k, Net income C$50k -> Deduction C$2,000, Carry-forward C$0)**: `workspaceSqFt=150, totalHomeSqFt=1500, annualHomeExpensesCad=20000, netBusinessIncomeBeforeHomeCad=50000, deductibleThisYear=2000, carryForwardCad=0` (S1).
2. **Case 2 (Loss cap: Raw home ded C$3,000 > Net income C$1,500 -> Deductible C$1,500, Carry-forward C$1,500)**: `workspaceSqFt=300, totalHomeSqFt=2000, annualHomeExpensesCad=20000, netBusinessIncomeBeforeHomeCad=1500, rawHomeDed=3000, deductibleThisYear=1500, carryForwardCad=1500` (S1).
3. **Case 3 (Zero net income -> Deductible C$0, full raw C$2,000 carried forward)**: `workspaceSqFt=150, totalHomeSqFt=1500, annualHomeExpensesCad=20000, netBusinessIncomeBeforeHomeCad=0, deductibleThisYear=0, carryForwardCad=2000` (S1).
4. **Case 4 (Line 8523 Business meals C$1,200 -> 50% deductible = C$600)**: `totalBusinessMealsCad=1200, deductibleMealsCad=600` (S2).
5. **Case 5 (200/1000 sqft = 20%, Home expenses C$15,000, Net income C$40,000 -> Deduction C$3,000)**: `workspaceSqFt=200, totalHomeSqFt=1000, annualHomeExpensesCad=15000, netBusinessIncomeBeforeHomeCad=40000, deductibleThisYear=3000` (S1).

## 5. Uncertainties & Open Questions
- Runtime audit (`MISMATCH`, `MED`): `app.js` (lines 105-146, `computeT2125`) implements workspace area ratio and Sec. 18(12) net-income cap/carry-forward, but `DEFAULT_STATE` (line 17) defaults `spaceMode` to `shared` (40/168 hrs = `0.2381` time factor vs dedicated `1.0`) and omits Line 8523 50% meals deduction (`$1,200 -> $600` in Case 4).

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Canada CRA Form T2125 Part 7 workspace ratio, Sec. 18(12) net-income loss cap/carry-forward, and Line 8523 50% meals limit across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | codex-law-backfill | `implementation-bug` | R0 runtime audit found MISMATCH (MED): app.js implements area ratio and Sec. 18(12) carry-forward but defaults spaceMode to shared (40/168 time factor) and omits Line 8523 50% meals deduction (Case 4). | S1, S2 |
