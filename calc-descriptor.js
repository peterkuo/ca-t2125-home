'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "ca-t2125-home",
  "revision": "1.2.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "CA",
    "jurisdiction": "Canada (CRA Form T2125 Part 7, ITA Sec. 18(12) & Line 8523)",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "Canada Revenue Agency (CRA)",
    "officialUrl": "https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/sole-proprietorships-partnerships/report-business-income-expenses/completing-form-t2125/business-use-home-expenses.html",
    "checkedAt": "2027-01-01",
    "timeZone": "America/Toronto",
    "sources": [
      "CRA Form T2125 Part 7 & ITA Sec. 18(12) — Business-Use-of-Home Expenses: dedicated room area ratio (workspaceSqFt / totalHomeSqFt) or shared space area × (hoursPerWeek / 168); cannot create or increase a business loss, with excess carried forward indefinitely.",
      "CRA Form T2125 Line 8523 — Meals and Entertainment: 50% statutory deductible limit on eligible business meals."
    ],
    "exclusions": [
      "Excludes mortgage principal repayments (only mortgage interest is eligible), Capital Cost Allowance (CCA) on the home, and long-haul truck driver 80% meal exceptions.",
      "Excludes provincial-specific Quebec TP-80-V filing forms and GST/HST input tax credit (ITC) splits."
    ],
    "assumptions": [
      "All CAD amounts are computed in exact integer cents with HALF_UP rounding.",
      "Dedicated workspace defaults to 100% time factor (168/168 hrs); shared workspace multiplies area ratio by hoursPerWeek / 168 in a single exact rational step."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "ca-t2125-home-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "ca2026"
    }
  ],
  "format": {
    "currency": "CAD",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "spaceMode",
      "type": "enum",
      "options": [
        "dedicated",
        "shared"
      ],
      "default": "dedicated",
      "privacy": "private",
      "required": true
    },
    {
      "id": "workspaceSqFt",
      "type": "decimal",
      "scale": 2,
      "min": "1",
      "max": "10000000",
      "default": "150.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "totalHomeSqFt",
      "type": "decimal",
      "scale": 2,
      "min": "1",
      "max": "10000000",
      "default": "1500.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "hoursPerWeek",
      "type": "integer",
      "min": "1",
      "max": "168",
      "default": "40",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "annualHomeExpensesCad",
      "type": "money",
      "min": "0",
      "max": "1000000000",
      "default": "20000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "netBusinessIncomeBeforeHomeCad",
      "type": "money",
      "min": "0",
      "max": "10000000000",
      "default": "50000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "totalBusinessMealsCad",
      "type": "money",
      "min": "0",
      "max": "1000000000",
      "default": "1000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "params": {
    "ca2026": {
      "zero": "0",
      "one": "1",
      "fifty": "50",
      "hundred": "100",
      "hours168": "168",
      "tenThousand": "10000",
      "spaceModeValidTable": {
        "dedicated": "1",
        "shared": "1"
      },
      "spaceModeCodeTable": {
        "dedicated": "1",
        "shared": "0"
      }
    }
  },
  "nodes": [
    {
      "id": "spaceModeValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.spaceModeValidTable",
        "$in.spaceMode"
      ]
    },
    {
      "id": "guardSpaceMode",
      "op": "round.clamp",
      "args": [
        "$n.spaceModeValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "spaceMode"
    },
    {
      "id": "guardWorkspace",
      "op": "round.clamp",
      "args": [
        "$in.workspaceSqFt"
      ],
      "hardMin": "1",
      "hardMax": "10000000",
      "errorField": "workspaceSqFt"
    },
    {
      "id": "guardTotalHome",
      "op": "round.clamp",
      "args": [
        "$in.totalHomeSqFt"
      ],
      "hardMin": "1",
      "hardMax": "10000000",
      "errorField": "totalHomeSqFt"
    },
    {
      "id": "areaDiffRaw",
      "op": "math.sub",
      "args": [
        "$in.totalHomeSqFt",
        "$in.workspaceSqFt"
      ],
      "requires": [
        "$n.guardWorkspace",
        "$n.guardTotalHome"
      ]
    },
    {
      "id": "guardAreaLeq",
      "op": "round.clamp",
      "args": [
        "$n.areaDiffRaw"
      ],
      "hardMin": "0",
      "hardMax": "10000000",
      "errorField": "workspaceSqFt"
    },
    {
      "id": "guardHours",
      "op": "round.clamp",
      "args": [
        "$in.hoursPerWeek"
      ],
      "hardMin": "1",
      "hardMax": "168",
      "errorField": "hoursPerWeek"
    },
    {
      "id": "guardHomeExp",
      "op": "round.clamp",
      "args": [
        "$in.annualHomeExpensesCad"
      ],
      "hardMin": "0",
      "hardMax": "1000000000",
      "errorField": "annualHomeExpensesCad"
    },
    {
      "id": "guardNetIncome",
      "op": "round.clamp",
      "args": [
        "$in.netBusinessIncomeBeforeHomeCad"
      ],
      "hardMin": "0",
      "hardMax": "10000000000",
      "errorField": "netBusinessIncomeBeforeHomeCad"
    },
    {
      "id": "guardMeals",
      "op": "round.clamp",
      "args": [
        "$in.totalBusinessMealsCad"
      ],
      "hardMin": "0",
      "hardMax": "1000000000",
      "errorField": "totalBusinessMealsCad"
    },
    {
      "id": "zeroVal",
      "op": "math.add",
      "args": [
        "$p.zero",
        "$p.zero"
      ]
    },
    {
      "id": "spaceModeCode",
      "op": "lookup.exact",
      "args": [
        "$p.spaceModeCodeTable",
        "$in.spaceMode"
      ],
      "requires": [
        "$n.guardSpaceMode"
      ]
    },
    {
      "id": "isDedicated",
      "op": "logic.eq",
      "args": [
        "$n.spaceModeCode",
        "$p.one"
      ]
    },
    {
      "id": "effectiveHours",
      "op": "logic.if",
      "args": [
        "$n.isDedicated",
        "$p.hours168",
        "$in.hoursPerWeek"
      ],
      "requires": [
        "$n.guardHours"
      ]
    },
    {
      "id": "effectiveNum",
      "op": "math.mul",
      "args": [
        "$in.workspaceSqFt",
        "$n.effectiveHours"
      ],
      "requires": [
        "$n.guardAreaLeq"
      ]
    },
    {
      "id": "effectiveDen",
      "op": "math.mul",
      "args": [
        "$in.totalHomeSqFt",
        "$p.hours168"
      ],
      "requires": [
        "$n.guardAreaLeq"
      ]
    },
    {
      "id": "areaPctBps",
      "op": "math.mulDivRound",
      "args": [
        "$in.workspaceSqFt",
        "$p.tenThousand",
        "$in.totalHomeSqFt"
      ],
      "requires": [
        "$n.guardAreaLeq"
      ]
    },
    {
      "id": "effectiveUseBps",
      "op": "math.mulDivRound",
      "args": [
        "$n.effectiveNum",
        "$p.tenThousand",
        "$n.effectiveDen"
      ]
    },
    {
      "id": "rawHomeDedCad",
      "op": "math.mulDivRound",
      "args": [
        "$in.annualHomeExpensesCad",
        "$n.effectiveNum",
        "$n.effectiveDen"
      ],
      "requires": [
        "$n.guardHomeExp"
      ]
    },
    {
      "id": "deductibleThisYearCad",
      "op": "math.min",
      "args": [
        "$n.rawHomeDedCad",
        "$in.netBusinessIncomeBeforeHomeCad"
      ],
      "requires": [
        "$n.guardNetIncome"
      ]
    },
    {
      "id": "carryForwardRaw",
      "op": "math.sub",
      "args": [
        "$n.rawHomeDedCad",
        "$n.deductibleThisYearCad"
      ]
    },
    {
      "id": "carryForwardCad",
      "op": "math.max",
      "args": [
        "$n.zeroVal",
        "$n.carryForwardRaw"
      ]
    },
    {
      "id": "lossCapApplied",
      "op": "logic.gt",
      "args": [
        "$n.rawHomeDedCad",
        "$n.deductibleThisYearCad"
      ]
    },
    {
      "id": "deductibleMealsCad",
      "op": "math.mulDivRound",
      "args": [
        "$in.totalBusinessMealsCad",
        "$p.fifty",
        "$p.hundred"
      ],
      "requires": [
        "$n.guardMeals"
      ]
    },
    {
      "id": "nonDeductibleMealsCad",
      "op": "math.sub",
      "args": [
        "$in.totalBusinessMealsCad",
        "$n.deductibleMealsCad"
      ]
    },
    {
      "id": "totalClaimableThisYearCad",
      "op": "math.add",
      "args": [
        "$n.deductibleThisYearCad",
        "$n.deductibleMealsCad"
      ]
    }
  ],
  "outputs": [
    {
      "id": "areaPctBps",
      "ref": "$n.areaPctBps",
      "type": "integer",
      "primary": false
    },
    {
      "id": "effectiveUseBps",
      "ref": "$n.effectiveUseBps",
      "type": "integer",
      "primary": false
    },
    {
      "id": "rawHomeDedCad",
      "ref": "$n.rawHomeDedCad",
      "type": "money",
      "primary": false
    },
    {
      "id": "deductibleThisYearCad",
      "ref": "$n.deductibleThisYearCad",
      "type": "money",
      "primary": true
    },
    {
      "id": "carryForwardCad",
      "ref": "$n.carryForwardCad",
      "type": "money",
      "primary": false
    },
    {
      "id": "lossCapApplied",
      "ref": "$n.lossCapApplied",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "deductibleMealsCad",
      "ref": "$n.deductibleMealsCad",
      "type": "money",
      "primary": false
    },
    {
      "id": "nonDeductibleMealsCad",
      "ref": "$n.nonDeductibleMealsCad",
      "type": "money",
      "primary": false
    },
    {
      "id": "totalClaimableThisYearCad",
      "ref": "$n.totalClaimableThisYearCad",
      "type": "money",
      "primary": false
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "advanced"
      },
      {
        "type": "kpi"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "oracles": {
    "file": "tools/oracles/index.json"
  },
  "acceptance": {
    "desktopMaxWidth": 1280,
    "mobileMinWidth": 360,
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
