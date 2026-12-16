import React from "react";
import { useCalculator } from "../context/CalculatorContext";
import Tooltip from "./Tooltip";

export default function IndirectCosts() {
  const { breakdown, housing, indirectTotal, formatCurrency } = useCalculator();

  if (!breakdown) return null;

  return (
    <div className="cost-column">
      <div className="cost-heading">
        <p>
          <strong>Indirect Costs</strong>
        </p>
        <Tooltip text="Indirect costs are expenses incurred by you while you attend TAMUK, but not paid to TAMUK. These costs can include transportation, personal expenses, and books and supplies. Actual personal costs may vary.">
          <span className="tooltip-icon">ⓘ</span>
        </Tooltip>
      </div>
      <ul>
        {(housing === "home" || housing === "off campus") && (
          <li>
            <span>Food & Housing</span>
            <span>
              {formatCurrency(breakdown.foodHousing)}
            </span>
          </li>
        )}
        {Object.entries(breakdown.additional).map(([key, value]) => (
          <li key={key}>
            <span>{key.charAt(0).toUpperCase() + key.slice(1)}</span>
            <span>{formatCurrency(value)}</span>
          </li>
        ))}
      </ul>
      <div className="cost-total">
        <strong>Total Indirect Costs:</strong>
        <span>{formatCurrency(indirectTotal)}</span>
      </div>
    </div>
  );
}