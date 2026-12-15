import React, { useState } from "react";
import { useCalculator } from "../context/CalculatorContext";
import AidEstimator from "./AidEstimatorWithJavelinaPromise";
import PaymentPlanCalculator from "./PaymentPlanCalculator";
import IndirectCosts from "./IndirectCosts";
import Tooltip from "./Tooltip";
import "../assets/css/Tabs.css"; // Make sure this exists!

const tabList = [
  { id: "attendance", title: "Cost of Attendance" },
  { id: "aid", title: "Financial Aid" },
  { id: "plan", title: "Payment Plan" },
];

const Tabs = () => {
  const [activeTab, setActiveTab] = useState(tabList[0].id);

  const {
    breakdown,
    housing,
    directTotal,
    selectedHall,
    selectedSuite,
    selectedMeal,
    removeDecimalAndFormat,
  } = useCalculator();

  if (!breakdown) return null; // Wait for calculation

  return (
    <div>
      <div className="tabs-nav">
        {tabList.map(tab => (
          <button
            key={tab.id}
            className={`tab-btn${activeTab === tab.id ? " active" : ""}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.title}
          </button>
        ))}
      </div>
      <div className="tabs-content">
        {/* Cost of Attendance Tab */}
        {activeTab === "attendance" && (
          <div className="tab-panel active">
            <h2>Cost of Attendance</h2>
            <div className="cost-columns">
              {/* Direct Costs */}
              <div className="cost-column">
                <div className="cost-heading">
                  <p><strong>Direct Costs</strong></p>
                  <Tooltip text="Direct costs may include tuition and fees, and on-campus food and housing. These are all items you pay directly to TAMUK">
                    <span className="tooltip-icon">ⓘ</span>
                  </Tooltip>
                </div>
                <ul>
                  {Object.entries(breakdown.tuition).map(([key, value]) => {
                    if (key === "hours") return null;
                    if (key === "total") {
                      return (
                        <li className="subtotals" key={key}>
                          <span>Tuition & Fees</span>
                          <span>${removeDecimalAndFormat(value)}</span>
                        </li>
                      );
                    }
                    return null;
                  })}
                </ul>
                {housing === "dorm" && (
                  <>
                    <ul>
                      <li>
                        <span>
                          Residence Hall - {selectedHall} (
                          {selectedSuite === "2 suite" ? "2 Suite" : "4 Suite"})
                        </span>
                        <span>
                          ${removeDecimalAndFormat(breakdown.residenceHall)}
                        </span>
                      </li>
                      {selectedMeal !== "none" && (
                        <li>
                          <span>Meal Plan - {selectedMeal}</span>
                          <span>
                            ${removeDecimalAndFormat(breakdown.mealPlan)}
                          </span>
                        </li>
                      )}
                      <li className="subtotals">
                        <span>Housing Total (subject to change):</span>
                        <span>${removeDecimalAndFormat(breakdown.residenceHall + breakdown.mealPlan)}</span>
                      </li>
                    </ul>
                  </>
                )}
                <div className="cost-total">
                  <strong>Total Direct Costs:</strong>
                  <span>${removeDecimalAndFormat(directTotal)}</span>
                </div>
              </div>
              {/* Indirect Costs */}
              <IndirectCosts />
            </div>
          </div>
        )}
        {/* Financial Aid Tab */}
        {activeTab === "aid" && (
          <div className="tab-panel active">
            <h2>TAMUK Estimated Financial Aid Offer</h2>
            <AidEstimator />
          </div>
        )}
        {/* Payment Plan Tab */}
        {activeTab === "plan" && (
          <div className="tab-panel active">
            <h2>Payment Plan</h2>
            <PaymentPlanCalculator/>
          </div>
        )}
      </div>
    </div>
  );
};

export default Tabs;