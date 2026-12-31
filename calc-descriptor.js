'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "id-ppn-calc",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "B"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "ID",
    "jurisdiction": "ID-National",
    "taxYear": 2026,
    "effectiveFrom": "2025-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-01",
    "authority": "Direktorat Jenderal Pajak (DJP) · UU HPP No. 7/2021 & PMK No. 131 Tahun 2024",
    "officialUrl": "https://www.pajak.go.id/id/ppn",
    "checkedAt": "2026-12-31",
    "timeZone": "Asia/Jakarta",
    "sources": [
      "UU HPP No. 7 Tahun 2021 (12% statutory VAT rate)",
      "PMK No. 131 Tahun 2024 (11/12 DPP Nilai Lain -> effective 11% for non-luxury goods/services; full 12% for luxury PPnBM goods)",
      "JDIH Kementerian Keuangan: https://jdih.kemenkeu.go.id/"
    ],
    "exclusions": [
      "Excludes PPN Dibebaskan / 0% export regimes, special DPP Nilai Lain sectoral formulas, and specific PPnBM rate schedules",
      "Does not model the January 2025 retail transition window for end-consumer luxury goods under PMK 131/2024"
    ],
    "assumptions": [
      "Single-transaction IDR calculation rounded to whole Rupiah (HALF_UP standard or FLOOR Faktur Pajak truncation)",
      "Inclusive split computes PPN first then Base = Total - PPN to guarantee Base + PPN === Total with zero 1-IDR drift",
      "General goods effective rate uses exact fraction 11/100 (12% x 11/12) before final rounding"
    ]
  },
  "ruleSets": [
    {
      "id": "id-ppn-2025-2026",
      "from": "2025-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "id2025_2026"
    }
  ],
  "format": {
    "currency": "IDR",
    "moneyDigits": 0,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "amount",
      "type": "money",
      "min": "0",
      "max": "1000000000000000",
      "default": "1000000",
      "privacy": "private",
      "required": true
    },
    {
      "id": "mode",
      "type": "enum",
      "options": [
        "excl",
        "incl"
      ],
      "default": "excl",
      "privacy": "public",
      "required": true
    },
    {
      "id": "category",
      "type": "enum",
      "options": [
        "general",
        "luxury"
      ],
      "default": "general",
      "privacy": "public",
      "required": true
    },
    {
      "id": "rounding",
      "type": "enum",
      "options": [
        "round",
        "floor"
      ],
      "default": "round",
      "privacy": "public",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "general-100k",
      "kind": "synthetic",
      "values": {
        "amount": "100000",
        "mode": "excl",
        "category": "general",
        "rounding": "round"
      }
    },
    {
      "id": "general-500k",
      "kind": "synthetic",
      "values": {
        "amount": "500000",
        "mode": "excl",
        "category": "general",
        "rounding": "round"
      }
    },
    {
      "id": "general-1m",
      "kind": "synthetic",
      "values": {
        "amount": "1000000",
        "mode": "excl",
        "category": "general",
        "rounding": "round"
      }
    },
    {
      "id": "general-10m",
      "kind": "synthetic",
      "values": {
        "amount": "10000000",
        "mode": "excl",
        "category": "general",
        "rounding": "round"
      }
    },
    {
      "id": "general-100m-law-spec",
      "kind": "synthetic",
      "values": {
        "amount": "100000000",
        "mode": "excl",
        "category": "general",
        "rounding": "round"
      }
    }
  ],
  "params": {
    "id2025_2026": {
      "maxAmountIdr": "1000000000000000",
      "statutoryRatePct": "12",
      "categories": {
        "general": {
          "dppNum": "11",
          "dppDen": "12",
          "effRateNum": "11",
          "effRateDen": "100",
          "inclDiv": "111"
        },
        "luxury": {
          "dppNum": "12",
          "dppDen": "12",
          "effRateNum": "12",
          "effRateDen": "100",
          "inclDiv": "112"
        }
      }
    }
  },
  "nodes": [
    {
      "id": "checkedAmount",
      "op": "round.clamp",
      "args": [
        "$in.amount"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxAmountIdr"
    },
    {
      "id": "isLuxury",
      "op": "logic.eq",
      "args": [
        "$in.category",
        {
          "literal": "luxury"
        }
      ]
    },
    {
      "id": "isIncl",
      "op": "logic.eq",
      "args": [
        "$in.mode",
        {
          "literal": "incl"
        }
      ]
    },
    {
      "id": "isFloor",
      "op": "logic.eq",
      "args": [
        "$in.rounding",
        {
          "literal": "floor"
        }
      ]
    },
    {
      "id": "altCategory",
      "op": "logic.if",
      "args": [
        "$n.isLuxury",
        {
          "literal": "general"
        },
        {
          "literal": "luxury"
        }
      ]
    },
    {
      "id": "dppNum",
      "op": "lookup.exact",
      "args": [
        "$p.categories",
        "$in.category"
      ],
      "field": "dppNum"
    },
    {
      "id": "dppDen",
      "op": "lookup.exact",
      "args": [
        "$p.categories",
        "$in.category"
      ],
      "field": "dppDen"
    },
    {
      "id": "effRateNum",
      "op": "lookup.exact",
      "args": [
        "$p.categories",
        "$in.category"
      ],
      "field": "effRateNum"
    },
    {
      "id": "effRateDen",
      "op": "lookup.exact",
      "args": [
        "$p.categories",
        "$in.category"
      ],
      "field": "effRateDen"
    },
    {
      "id": "inclDiv",
      "op": "lookup.exact",
      "args": [
        "$p.categories",
        "$in.category"
      ],
      "field": "inclDiv"
    },
    {
      "id": "ppnExclRound",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedAmount",
        "$n.effRateNum",
        "$n.effRateDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "ppnExclFloor",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedAmount",
        "$n.effRateNum",
        "$n.effRateDen"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "ppnExcl",
      "op": "logic.if",
      "args": [
        "$n.isFloor",
        "$n.ppnExclFloor",
        "$n.ppnExclRound"
      ]
    },
    {
      "id": "ppnInclRound",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedAmount",
        "$n.effRateNum",
        "$n.inclDiv"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "ppnInclFloor",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedAmount",
        "$n.effRateNum",
        "$n.inclDiv"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "ppnIncl",
      "op": "logic.if",
      "args": [
        "$n.isFloor",
        "$n.ppnInclFloor",
        "$n.ppnInclRound"
      ]
    },
    {
      "id": "ppn",
      "op": "logic.if",
      "args": [
        "$n.isIncl",
        "$n.ppnIncl",
        "$n.ppnExcl"
      ]
    },
    {
      "id": "baseInclRaw",
      "op": "math.sub",
      "args": [
        "$n.checkedAmount",
        "$n.ppnIncl"
      ]
    },
    {
      "id": "baseIncl",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.baseInclRaw"
      ]
    },
    {
      "id": "base",
      "op": "logic.if",
      "args": [
        "$n.isIncl",
        "$n.baseIncl",
        "$n.checkedAmount"
      ]
    },
    {
      "id": "totalExcl",
      "op": "math.add",
      "args": [
        "$n.checkedAmount",
        "$n.ppnExcl"
      ]
    },
    {
      "id": "total",
      "op": "logic.if",
      "args": [
        "$n.isIncl",
        "$n.checkedAmount",
        "$n.totalExcl"
      ]
    },
    {
      "id": "dppRound",
      "op": "math.mulDivRound",
      "args": [
        "$n.base",
        "$n.dppNum",
        "$n.dppDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "dppFloor",
      "op": "math.mulDivRound",
      "args": [
        "$n.base",
        "$n.dppNum",
        "$n.dppDen"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "dpp",
      "op": "logic.if",
      "args": [
        "$n.isFloor",
        "$n.dppFloor",
        "$n.dppRound"
      ]
    },
    {
      "id": "altDppNum",
      "op": "lookup.exact",
      "args": [
        "$p.categories",
        "$n.altCategory"
      ],
      "field": "dppNum"
    },
    {
      "id": "altDppDen",
      "op": "lookup.exact",
      "args": [
        "$p.categories",
        "$n.altCategory"
      ],
      "field": "dppDen"
    },
    {
      "id": "altEffRateNum",
      "op": "lookup.exact",
      "args": [
        "$p.categories",
        "$n.altCategory"
      ],
      "field": "effRateNum"
    },
    {
      "id": "altEffRateDen",
      "op": "lookup.exact",
      "args": [
        "$p.categories",
        "$n.altCategory"
      ],
      "field": "effRateDen"
    },
    {
      "id": "altInclDiv",
      "op": "lookup.exact",
      "args": [
        "$p.categories",
        "$n.altCategory"
      ],
      "field": "inclDiv"
    },
    {
      "id": "altPpnExclRound",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedAmount",
        "$n.altEffRateNum",
        "$n.altEffRateDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "altPpnExclFloor",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedAmount",
        "$n.altEffRateNum",
        "$n.altEffRateDen"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "altPpnExcl",
      "op": "logic.if",
      "args": [
        "$n.isFloor",
        "$n.altPpnExclFloor",
        "$n.altPpnExclRound"
      ]
    },
    {
      "id": "altPpnInclRound",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedAmount",
        "$n.altEffRateNum",
        "$n.altInclDiv"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "altPpnInclFloor",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedAmount",
        "$n.altEffRateNum",
        "$n.altInclDiv"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "altPpnIncl",
      "op": "logic.if",
      "args": [
        "$n.isFloor",
        "$n.altPpnInclFloor",
        "$n.altPpnInclRound"
      ]
    },
    {
      "id": "altPpn",
      "op": "logic.if",
      "args": [
        "$n.isIncl",
        "$n.altPpnIncl",
        "$n.altPpnExcl"
      ]
    },
    {
      "id": "altBaseInclRaw",
      "op": "math.sub",
      "args": [
        "$n.checkedAmount",
        "$n.altPpnIncl"
      ]
    },
    {
      "id": "altBaseIncl",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.altBaseInclRaw"
      ]
    },
    {
      "id": "altBase",
      "op": "logic.if",
      "args": [
        "$n.isIncl",
        "$n.altBaseIncl",
        "$n.checkedAmount"
      ]
    },
    {
      "id": "altTotalExcl",
      "op": "math.add",
      "args": [
        "$n.checkedAmount",
        "$n.altPpnExcl"
      ]
    },
    {
      "id": "altTotal",
      "op": "logic.if",
      "args": [
        "$n.isIncl",
        "$n.checkedAmount",
        "$n.altTotalExcl"
      ]
    },
    {
      "id": "altDppRound",
      "op": "math.mulDivRound",
      "args": [
        "$n.altBase",
        "$n.altDppNum",
        "$n.altDppDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "altDppFloor",
      "op": "math.mulDivRound",
      "args": [
        "$n.altBase",
        "$n.altDppNum",
        "$n.altDppDen"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "altDpp",
      "op": "logic.if",
      "args": [
        "$n.isFloor",
        "$n.altDppFloor",
        "$n.altDppRound"
      ]
    },
    {
      "id": "altPpnDelta",
      "op": "math.sub",
      "args": [
        "$n.altPpn",
        "$n.ppn"
      ]
    },
    {
      "id": "altTotalDelta",
      "op": "math.sub",
      "args": [
        "$n.altTotal",
        "$n.total"
      ]
    }
  ],
  "outputs": [
    {
      "id": "base",
      "ref": "$n.base",
      "type": "money"
    },
    {
      "id": "dpp",
      "ref": "$n.dpp",
      "type": "money"
    },
    {
      "id": "ppn",
      "ref": "$n.ppn",
      "type": "money"
    },
    {
      "id": "total",
      "ref": "$n.total",
      "type": "money"
    },
    {
      "id": "altBase",
      "ref": "$n.altBase",
      "type": "money"
    },
    {
      "id": "altDpp",
      "ref": "$n.altDpp",
      "type": "money"
    },
    {
      "id": "altPpn",
      "ref": "$n.altPpn",
      "type": "money"
    },
    {
      "id": "altTotal",
      "ref": "$n.altTotal",
      "type": "money"
    },
    {
      "id": "altPpnDelta",
      "ref": "$n.altPpnDelta",
      "type": "money"
    },
    {
      "id": "altTotalDelta",
      "ref": "$n.altTotalDelta",
      "type": "money"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "kpi",
        "refs": [
          "total",
          "ppn"
        ]
      },
      {
        "type": "breakdown"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "input",
      "result",
      "detail"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "ID-PPN-LAW-SPEC-CASE-1",
      "ID-PPN-LAW-SPEC-CASE-2",
      "ID-PPN-LAW-SPEC-CASE-3",
      "ID-PPN-LAW-SPEC-CASE-4",
      "ID-PPN-LAW-SPEC-CASE-5",
      "ID-PPN-HALF-50-FIX",
      "ID-PPN-INCL-GEN-1110K",
      "ID-PPN-INCL-LUX-1120K",
      "ID-PPN-INCL-LUX-1110K",
      "ID-PPN-INCL-GEN-100K-ROUND",
      "ID-PPN-INCL-GEN-100K-FLOOR",
      "ID-PPN-MAX-GEN-EXCL"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": false,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
