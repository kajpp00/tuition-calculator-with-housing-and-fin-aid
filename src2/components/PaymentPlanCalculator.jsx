import React, { useState, useEffect } from "react";
import "../assets/css/payment-plan-calculator.css";
import { useCalculator } from "../context/CalculatorContext";

const formatCurrency = amt => `$${Math.round(amt).toLocaleString()}`;

function PaymentPlanCalculator({ mode, balanceAfterLoans }) {
  const {
    breakdown,
    housing,
    payments,
    downPayment,
    setDownPayment,
    setupFee,
    planTotal
  } = useCalculator();

  // const [onCampus, setOnCampus] = useState(""); // "" | "yes" | "no"
  // const [downPayment, setDownPayment] = useState(15); // 15 or 25
  // const [planTotal, setPlanTotal] = useState()
  // const [payments, setPayments] = useState([])

  // const tuitionFees = Number(breakdown.tuition.total)
  // const dormCost = breakdown.residenceHall
  // const mealCost = breakdown.mealPlan

  // const setupFee = 30;

  // useEffect(() => {

  //   const housingTotal = (dormCost || 0) + (mealCost || 0);
  //   const totalOnCampus = tuitionFees + housingTotal;
  //   // const totalOnCampus = tuitionFees + housingTotal;

  //   if (onCampus === "yes") {
  //     const payment = totalOnCampus * 0.25;
  //     setPayments([payment, payment, payment, payment]);
  //   } else if (onCampus === "no" && downPayment === 15) {
  //     setPayments([
  //       tuitionFees * 0.15,
  //       tuitionFees * 0.30,
  //       tuitionFees * 0.30,
  //       tuitionFees * 0.25,
  //     ]);
  //   } else if (onCampus === "no" && downPayment === 25) {
  //     const payment = tuitionFees * 0.25;
  //     setPayments([payment, payment, payment, payment]);
  //   }

  //   onCampus === "yes"
  //     ? setPlanTotal(totalOnCampus + setupFee)
  //     : setPlanTotal(tuitionFees + setupFee);

  // }, [mealCost, onCampus, tuitionFees, dormCost, downPayment, planTotal])





  return (
    <>
      <div className={`payment-plan-calculator ${mode}`}>
        <div className="payment-plan-results">
          {housing && (
            <>
              <h4>Payment Breakdown (Per Semester)</h4>
              {mode === "finaid" && (
                <div>
                  Balance: {balanceAfterLoans}
                </div>
              )}

              {mode !== "finaid" && (
                <p>Remaining Balance: {formatCurrency(breakdown.tuition.total)}</p>
              )}

              {housing !== "dorm" && (
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <label htmlFor="payment-percentage">Choose Down Payment Percentage</label>
                  <select id="payment-percentage" value={downPayment} onChange={e => setDownPayment(Number(e.target.value))}>
                    <option value={15}>15%</option>
                    <option value={25}>25%</option>
                  </select>
                </div>
              )}
              {/* <p>Remaining Balance: {formatCurrency(planTotal)}</p> */}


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
                <span>{formatCurrency(planTotal)}</span>
              </div>
              <ul className="note">
                <li>
                  * Payment plans are set to be paid off by the start of the priority registration period
                </li>
                <li>
                  * Payment plans are not customizable.
                </li>
              </ul>
            </>
          )}
        </div>
      </div>
    </>
  );
}

export default PaymentPlanCalculator;