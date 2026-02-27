"use client";

import { useMemo, useState } from "react";

type RepaymentType = "interest_only" | "principal_and_interest";
type Frequency = "monthly" | "fortnightly" | "weekly";

function periodsPerYear(freq: Frequency) {
  if (freq === "weekly") return 52;
  if (freq === "fortnightly") return 26;
  return 12;
}

function formatNZD(value: number) {
  if (!isFinite(value)) return "—";
  return value.toLocaleString("en-NZ", { style: "currency", currency: "NZD" });
}

function formatWithCommas(raw: string) {
  // Keep digits only; allow empty
  const digits = raw.replace(/[^\d]/g, "");
  if (digits === "") return "";
  // Add commas
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function parseAmount(raw: string) {
  const digits = raw.replace(/[^\d]/g, "");
  if (digits === "") return null;
  const n = Number(digits);
  return Number.isFinite(n) ? n : null;
}

export default function Home() {
  // Store amount as formatted string so it can be empty + show commas
  const [principalText, setPrincipalText] = useState<string>("500,000");
  const [rateText, setRateText] = useState<string>("6.50");
  const [yearsText, setYearsText] = useState<string>("30");

  const [type, setType] = useState<RepaymentType>("principal_and_interest");
  const [freq, setFreq] = useState<Frequency>("monthly");

  const principal = useMemo(() => parseAmount(principalText), [principalText]);
  const annualRatePct = useMemo(() => {
    if (rateText.trim() === "") return null;
    const n = Number(rateText);
    return Number.isFinite(n) ? n : null;
  }, [rateText]);

  const years = useMemo(() => {
    if (yearsText.trim() === "") return null;
    const n = Number(yearsText);
    return Number.isFinite(n) ? n : null;
  }, [yearsText]);

  const result = useMemo(() => {
    const P = principal ?? 0;
    const y = years ?? 0;
    const rPct = annualRatePct ?? 0;

    const ppy = periodsPerYear(freq);
    const n = Math.round(y * ppy);

    if (!principal || !years || years <= 0 || !annualRatePct || annualRatePct < 0 || n <= 0) {
      return {
        payment: NaN,
        totalInterest: NaN,
        totalPaid: NaN,
        endingPrincipal: principal ?? NaN,
        ppy,
      };
    }

    const rAnnual = rPct / 100;
    const i = rAnnual / ppy; // rate per period

    // Interest-only (assume interest-only for full term)
    if (type === "interest_only") {
      const payment = P * i;
      const totalInterest = payment * n;
      return {
        payment,
        totalInterest,
        totalPaid: totalInterest, // total cash paid during term (principal remains)
        endingPrincipal: P,
        ppy,
      };
    }

    // Principal + Interest (amortizing)
    if (i === 0) {
      const payment = P / n;
      return {
        payment,
        totalInterest: 0,
        totalPaid: P,
        endingPrincipal: 0,
        ppy,
      };
    }

    const payment = (P * i) / (1 - Math.pow(1 + i, -n));
    const totalPaid = payment * n;
    const totalInterest = totalPaid - P;

    return {
      payment,
      totalInterest,
      totalPaid,
      endingPrincipal: 0,
      ppy,
    };
  }, [principal, years, annualRatePct, type, freq]);

  const periodLabel =
    freq === "weekly" ? "Weekly" : freq === "fortnightly" ? "Fortnightly" : "Monthly";

  return (
    <main className="min-h-screen bg-gray-100 flex justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-6 space-y-6">
        <h1 className="text-2xl font-bold text-center">Loan Calculator</h1>

        {/* Loan Amount */}
        <div>
          <label className="block text-sm font-medium mb-1">Loan Amount (NZD)</label>
          <input
            type="text"
            inputMode="numeric"
            placeholder="e.g. 500,000"
            value={principalText}
            onChange={(e) => setPrincipalText(formatWithCommas(e.target.value))}
            className="w-full p-3 border rounded-xl text-lg"
          />
          <p className="mt-1 text-xs text-gray-500">Tip: You can clear it completely.</p>
        </div>

        {/* Interest Rate */}
        <div>
          <label className="block text-sm font-medium mb-1">Interest Rate (% p.a.)</label>
          <input
            type="number"
            step="0.01"
            placeholder="e.g. 6.50"
            value={rateText}
            onChange={(e) => setRateText(e.target.value)}
            className="w-full p-3 border rounded-xl text-lg"
          />
        </div>

        {/* Term */}
        <div>
          <label className="block text-sm font-medium mb-1">Loan Term (Years)</label>
          <input
            type="number"
            step="1"
            placeholder="e.g. 30"
            value={yearsText}
            onChange={(e) => setYearsText(e.target.value)}
            className="w-full p-3 border rounded-xl text-lg"
          />
        </div>

        {/* Repayment Type */}
        <div>
          <label className="block text-sm font-medium mb-2">Repayment Type</label>
          <div className="flex gap-3">
            <button
              onClick={() => setType("principal_and_interest")}
              className={`flex-1 p-3 rounded-xl border ${
                type === "principal_and_interest" ? "bg-blue-600 text-white" : "bg-gray-100"
              }`}
            >
              Principal + Interest
            </button>
            <button
              onClick={() => setType("interest_only")}
              className={`flex-1 p-3 rounded-xl border ${
                type === "interest_only" ? "bg-blue-600 text-white" : "bg-gray-100"
              }`}
            >
              Interest Only
            </button>
          </div>
        </div>

        {/* Frequency */}
        <div>
          <label className="block text-sm font-medium mb-2">Payment Frequency</label>
          <div className="grid grid-cols-3 gap-3">
            <button
              onClick={() => setFreq("monthly")}
              className={`p-3 rounded-xl border ${
                freq === "monthly" ? "bg-blue-600 text-white" : "bg-gray-100"
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setFreq("fortnightly")}
              className={`p-3 rounded-xl border ${
                freq === "fortnightly" ? "bg-blue-600 text-white" : "bg-gray-100"
              }`}
            >
              Fortnightly
            </button>
            <button
              onClick={() => setFreq("weekly")}
              className={`p-3 rounded-xl border ${
                freq === "weekly" ? "bg-blue-600 text-white" : "bg-gray-100"
              }`}
            >
              Weekly
            </button>
          </div>
          <p className="mt-1 text-xs text-gray-500">
            Calculations are re-computed using the selected frequency (period rate + periods).
          </p>
        </div>

        {/* Results */}
        <div className="bg-gray-50 p-4 rounded-xl space-y-2">
          <div className="flex justify-between">
            <span>{periodLabel} Payment</span>
            <span className="font-semibold">{formatNZD(result.payment)}</span>
          </div>

          <div className="flex justify-between">
            <span>Total Interest</span>
            <span className="font-semibold">{formatNZD(result.totalInterest)}</span>
          </div>

          <div className="flex justify-between">
            <span>{type === "interest_only" ? "Ending Principal" : "Total Paid"}</span>
            <span className="font-semibold">
              {type === "interest_only" ? formatNZD(result.endingPrincipal) : formatNZD(result.totalPaid)}
            </span>
          </div>
        </div>
      </div>
    </main>
  );
}