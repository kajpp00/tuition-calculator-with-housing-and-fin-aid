import React from "react";
import "../assets/css/payment-plan-calculator.css";
import { useCalculator } from "../context/CalculatorContext";

// const formatCurrency = amt => `$${Math.round(Number(amt)).toLocaleString()}`;

function PaymentPlanCalculator({ mode, balanceAfterLoans }) {
  const {
    breakdown,
    housing,
    paymentPlanForm,
    setPaymentPlanForm,
    formatCurrency
  } = useCalculator();

  // Use the payment percentage from context, or default to 15
  const downPayment = paymentPlanForm.downPayment || 15;
  const setupFee = 30;

  // Calculate plan balance
  let planBalance = mode === "finaid"
    ? Number(balanceAfterLoans)
    : Number(breakdown?.tuition?.total || 0)
    + Number(breakdown?.residenceHall || 0)
    + Number(breakdown?.mealPlan || 0);

  // STOP calculation/render if balance is missing or <=0 for financial aid mode
  if (mode === "finaid" && (!planBalance || planBalance <= 0)) {
    return (
      <div className="payment-plan-calculator finaid">
        <div className="payment-plan-results">
          <h4>Payment Plan</h4>
          <p>
            Congratulations! No payment plan needed.<br />
            Your financial aid and loans cover your direct costs.
          </p>
        </div>
      </div>
    );
  }

  let payments = [];
  let planTotal = planBalance + setupFee;

  // Dorm = 4 equal payments
  if (housing === "dorm") {
    const payment = planBalance * 0.25;
    payments = [payment, payment, payment, payment];
  } else {
    // Off-campus/home: allow 15% or 25% down payment
    if (downPayment === 15) {
      payments = [
        planBalance * 0.15,
        planBalance * 0.30,
        planBalance * 0.30,
        planBalance * 0.25,
      ];
    } else if (downPayment === 25) {
      const payment = planBalance * 0.25;
      payments = [payment, payment, payment, payment];
    }
  }

  return (
    <div className={`payment-plan-calculator ${mode}`}>
      <div className="payment-plan-results">
        <h4>Payment Breakdown{mode === "finaid" ? " (After Financial Aid)" : ""}</h4>
        <div className="payment-plan-form">
          {/* For non-dorm, show payment percentage choice */}
          {housing !== "dorm" && (
            <div style={{ display: 'flex', gap: '1rem', paddingBottom: ".5rem" }}>
              <label htmlFor="payment-percentage">Choose Down Payment Percentage</label>
              <select
                id="payment-percentage"
                value={downPayment}
                onChange={e => setPaymentPlanForm(prev => ({
                  ...prev,
                  downPayment: Number(e.target.value)
                }))}
              >
                <option value={15}>15%</option>
                <option value={25}>25%</option>
              </select>
            </div>
          )}
        </div>
        <div>
          Remaining Balance: <strong>{formatCurrency(planBalance)}</strong>
        </div>
        <ul>
          {payments.map((amt, idx) => (
            <li key={idx}>
              Payment {idx + 1}: {formatCurrency(amt + (idx === 0 ? setupFee : 0))}
              {idx === 0 && <span> Includes $30 Setup Fee</span>}
            </li>
          ))}
        </ul>
        <div className="plan-total">
          <span>TOTAL FOR PLAN:</span>
          <span>{formatCurrency(planTotal)}</span>
        </div>
        <p>
          * Payment plans are set to be paid off by the start of the priority registration period<br />
          * Payment plans are not customizable.
        </p>
        <p className="note">
          For more information about payment plans visit the <a href="https://www.tamuk.edu/finance/financial-services/student/student-payment-plans.html">Student Payment Plan Enrollment</a> website
        </p>
      </div>
    </div>
  );
}

export default PaymentPlanCalculator;