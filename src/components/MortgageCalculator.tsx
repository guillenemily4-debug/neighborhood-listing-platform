"use client";

import { useState } from "react";

export default function MortgageCalculator({
  price,
}: {
  price: number;
}) {
  const [downPayment, setDownPayment] = useState("20");
  const [interestRate, setInterestRate] = useState("6.5");
  const [loanTerm, setLoanTerm] = useState("30");

  const down = Number(downPayment);
  const rate = Number(interestRate);
  const years = Number(loanTerm);

  const valid =
    Number.isFinite(price) &&
    price >= 0 &&
    downPayment.trim() !== "" &&
    interestRate.trim() !== "" &&
    Number.isFinite(down) &&
    Number.isFinite(rate) &&
    down >= 0 &&
    down <= 100 &&
    rate >= 0 &&
    rate <= 30 &&
    [15, 20, 30].includes(years);

  const downAmount = price * (down / 100);
  const principal = price - downAmount;
  const monthlyRate = rate / 1200;
  const months = years * 12;

  const monthlyPayment =
    monthlyRate === 0
      ? principal / months
      : principal * monthlyRate /
        (1 - Math.pow(1 + monthlyRate, -months));

  const totalPayments = monthlyPayment * months;
  const totalInterest = Math.max(0, totalPayments - principal);

  function currency(value: number) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(value);
  }

  const inputStyle =
    "mt-1 w-full rounded-lg border border-gray-500 bg-white p-3 text-gray-900";

  return (
    <section
      aria-labelledby="mortgage-heading"
      className="mt-6 rounded-lg bg-white p-6 shadow"
    >
      <h2
        id="mortgage-heading"
        className="text-xl font-semibold"
      >
        Mortgage Payment Calculator
      </h2>

      <p className="mt-3 text-gray-700">
        Property price: {currency(price)}
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="mortgage-down" className="font-medium">
            Down payment (%)
          </label>

          <input
            id="mortgage-down"
            type="number"
            min="0"
            max="100"
            step="0.1"
            value={downPayment}
            onChange={e => setDownPayment(e.target.value)}
            className={inputStyle}
          />
        </div>

        <div>
          <label htmlFor="mortgage-rate" className="font-medium">
            Interest rate (%)
          </label>

          <input
            id="mortgage-rate"
            type="number"
            min="0"
            max="30"
            step="0.01"
            value={interestRate}
            onChange={e => setInterestRate(e.target.value)}
            className={inputStyle}
          />
        </div>

        <div>
          <label htmlFor="mortgage-term" className="font-medium">
            Loan term
          </label>

          <select
            id="mortgage-term"
            value={loanTerm}
            onChange={e => setLoanTerm(e.target.value)}
            className={inputStyle}
          >
            <option value="15">15 years</option>
            <option value="20">20 years</option>
            <option value="30">30 years</option>
          </select>
        </div>
      </div>

      <div
        className="mt-6 rounded-lg border border-green-200 bg-green-50 p-5"
        aria-live="polite"
        aria-atomic="true"
      >
        {valid ? (
          <>
            <p className="font-medium text-green-900">
              Estimated Monthly Payment
            </p>

            <p
              data-testid="mortgage-payment"
              className="mt-2 break-words text-3xl font-bold text-green-900"
            >
              {currency(monthlyPayment)}
            </p>

            <p className="mt-1 text-sm text-green-900">
              Principal and interest only
            </p>

            <dl className="mt-5 space-y-3 text-gray-900">
              <div>
                <dt>Down payment amount</dt>
                <dd className="font-semibold">
                  {currency(downAmount)}
                </dd>
              </div>

              <div>
                <dt>Loan amount</dt>
                <dd className="font-semibold">
                  {currency(principal)}
                </dd>
              </div>

              <div>
                <dt>Total interest</dt>
                <dd className="font-semibold">
                  {currency(totalInterest)}
                </dd>
              </div>

              <div>
                <dt>Total loan payments</dt>
                <dd className="font-semibold">
                  {currency(totalPayments)}
                </dd>
              </div>
            </dl>
          </>
        ) : (
          <p className="text-red-800">
            Enter a down payment between 0 and 100 percent
            and an interest rate between 0 and 30 percent.
          </p>
        )}
      </div>

      <p className="mt-4 text-sm text-gray-600">
        This calculator provides estimates only.
        The default interest rate is illustrative.
        Payments exclude property taxes, homeowners
        insurance, mortgage insurance, HOA fees,
        and closing costs.
      </p>
    </section>
  );
}
