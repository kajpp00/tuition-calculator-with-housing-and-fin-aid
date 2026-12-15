import React, { useState, useEffect } from "react";
import "../assets/css/payment-plan-calculator.css";
import { useCalculator } from "../context/CalculatorContext";

const formatCurrency = amt => `$${Math.round(amt).toLocaleString()}`;

function PaymentPlanCalculator() {
  const {
    breakdown
  } = useCalculator();

  const [onCampus, setOnCampus] = useState(""); // "" | "yes" | "no"
  const [downPayment, setDownPayment] = useState(15); // 15 or 25
  const [planTotal, setPlanTotal] = useState()
  const [payments, setPayments] = useState([])

  console.log(breakdown)

  const tuitionFees = Number(breakdown.tuition.total)
  const dormCost = breakdown.residenceHall
  const mealCost = breakdown.mealPlan

  const setupFee = 30;

  useEffect(() => {

    const housingTotal = (dormCost || 0) + (mealCost || 0);
    const totalOnCampus = tuitionFees + housingTotal;
    // const totalOnCampus = tuitionFees + housingTotal;

    if (onCampus === "yes") {
      const payment = totalOnCampus * 0.25;
      setPayments([payment, payment, payment, payment]);
    } else if (onCampus === "no" && downPayment === 15) {
      setPayments([
        tuitionFees * 0.15,
        tuitionFees * 0.30,
        tuitionFees * 0.30,
        tuitionFees * 0.25,
      ]);
    } else if (onCampus === "no" && downPayment === 25) {
      const payment = tuitionFees * 0.25;
      setPayments([payment, payment, payment, payment]);
    }

    onCampus === "yes"
      ? setPlanTotal(totalOnCampus + setupFee)
      : setPlanTotal(tuitionFees + setupFee);

  }, [mealCost, onCampus, tuitionFees, dormCost, downPayment, planTotal])



  return (
    <>
      <div className="payment-plan-calculator">
        <div className="payment-plan-form">
          <div className="form-group">
            <label htmlFor="on-campus">Are you residing on-campus?</label>
            <select id="on-campus" value={onCampus} onChange={e => setOnCampus(e.target.value)}>
              <option value="">Select...</option>
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
          </div>
          {onCampus === "no" && (
            <div className="form-group">
              <label htmlFor="payment-percentage">Choose Down Payment Percentage</label>
              <select id="payment-percentage" value={downPayment} onChange={e => setDownPayment(Number(e.target.value))}>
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
              <span>Tuition: {formatCurrency(tuitionFees)}</span><br />
              {onCampus === "yes" && (<><span>Housing: {formatCurrency(dormCost)}</span><br /></>)}
              {onCampus === "yes" && (<><span>Meal Plan: {formatCurrency(mealCost)}</span><br /></>)}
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
              <ul className="plan-fine-print">
                <li>
                  * Payment plans are set to be paid off by the <br/>start of the priority registration period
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