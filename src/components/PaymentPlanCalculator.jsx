import React, { useState } from "react";
import '../payment-plan-calculator.css';
// Utility function for formatting currency
const formatCurrency = amt => `$${Math.round(amt).toLocaleString()}`;

function PaymentPlanCalculator({ tuitionFees, dormCost, mealCost }) {
  const [onCampus, setOnCampus] = useState(""); // '' | 'yes' | 'no'
  const [downPayment, setDownPayment] = useState(15); // 15 or 25

  const setupFee = 30;
  const housingTotal = (dormCost || 0) + (mealCost || 0);
  const totalOnCampus = (tuitionFees || 0) + housingTotal;
  let payments = [];

  if (onCampus === "yes") {
    const payment = totalOnCampus * 0.25;
    payments = [payment, payment, payment, payment];
  } else if (onCampus === "no" && downPayment === 15) {
    payments = [
      tuitionFees * 0.15,
      tuitionFees * 0.30,
      tuitionFees * 0.30,
      tuitionFees * 0.25,
    ];
  } else if (onCampus === "no" && downPayment === 25) {
    const payment = tuitionFees * 0.25;
    payments = [payment, payment, payment, payment];
  }

  // If on-campus, apply plan to sum; else, only tuition/fees
  const planTotal =
    onCampus === "yes" ? totalOnCampus + setupFee : tuitionFees + setupFee;

  return (
    <div className="payment-plan-calculator">
  <div className="payment-plan-form">
    {/* Questions and selectors here */}
    <h3>TAMUK Payment Plan Calculator</h3>
    <div className="form-group">
      <label>Are you residing on-campus?</label>
      <select value={onCampus} onChange={e => setOnCampus(e.target.value)}>
        <option value="">Select...</option>
        <option value="yes">Yes</option>
        <option value="no">No</option>
      </select>
    </div>
    {onCampus === "no" && (
      <div className="form-group">
        <label>Choose Down Payment Percentage</label>
        <select value={downPayment} onChange={e => setDownPayment(Number(e.target.value))}>
          <option value={15}>15%</option>
          <option value={25}>25%</option>
        </select>
      </div>
    )}
  </div>
  <div className="payment-plan-results">
    {onCampus && (
      <>
        <h4>Payment Breakdown</h4>
        <ul>
          {payments.map((amt, idx) => (
            <li key={idx}>
              Payment {idx + 1}: {formatCurrency(amt + (idx === 0 ? setupFee : 0))}
              {idx === 0 && <span>Includes $30 Setup Fee</span>}
            </li>
          ))}
        </ul>
        <div className="plan-total">
          <span>TOTAL FOR PLAN:</span>
          <span>{formatCurrency(Number(planTotal) + 30)}</span>
        </div>
      </>
    )}
  </div>
</div>
  );
}

export default PaymentPlanCalculator;