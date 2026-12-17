import { useRef } from 'react';
import { useCalculator } from "../context/CalculatorContext";
import AidEstimator from "./AidEstimatorWithJavelinaPromise";
import PaymentPlanCalculator from "./PaymentPlanCalculator";
import IndirectCosts from "./IndirectCosts";
import Tooltip from "./Tooltip";

// const tabList = [
//   { id: "attendance", title: "Cost of Attendance" },
//   { id: "aid", title: "Financial Aid" },
//   { id: "plan", title: "Payment Plan" },
// ];

export default function Tabs() {
  // const [activeTab, setActiveTab] = useState(tabList[0].id);

  const {
    breakdown,
    housing,
    directTotal,
    selectedHall,
    selectedSuite,
    selectedMeal,
    formatCurrency,
    tabList,
    activeTab,
    setActiveTab
  } = useCalculator();

  const tabRefs = useRef([]);

  if (!breakdown) return null; // Wait for calculation

  const handleKeyDown = (e, idx) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const dir = e.key === "ArrowRight" ? 1 : -1;
      let newIdx = (idx + dir + tabList.length) % tabList.length;
      tabRefs.current[newIdx].focus();
    }
    if (e.key === "Home") {
      tabRefs.current[0].focus();
    }
    if (e.key === "End") {
      tabRefs.current[tabList.length - 1].focus();
    }
    if (e.key === "Enter" || e.key === " ") {
      setActiveTab(tabList[idx].id);
    }
  };

  return (
    <div>
      <div className="tabs-nav" role="tablist" aria-label="Cost and Aid Tabs">
        {tabList.map((tab, idx) => (
          <button
            key={tab.id}
            ref={el => tabRefs.current[idx] = el}
            className={`tab-btn${activeTab === tab.id ? " active" : ""}`}
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-controls={`panel-${tab.id}`}
            id={`tab-${tab.id}`}
            tabIndex={activeTab === tab.id ? 0 : -1}
            onClick={() => setActiveTab(tab.id)}
            onKeyDown={e => handleKeyDown(e, idx)}
            type="button"
          >
            {tab.title}
          </button>
        ))}
      </div>
      <div className="tabs-content">
        {/* Cost of Attendance Tab */}
        <div
          role="tabpanel"
          id="panel-attendance"
          aria-labelledby="tab-attendance"
          className={`tab-panel${activeTab === "attendance" ? " active" : ""}`}
          tabIndex="0"
          hidden={activeTab !== "attendance"}
        >
          <h2>Cost of Attendance</h2>
          <div className="cost-columns">
            {/* Direct Costs */}
            <div className="cost-column">
              <div className="cost-heading">
                <h3>Direct Costs</h3>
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
                        <span>{formatCurrency(value)}</span>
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
                        {formatCurrency(breakdown.residenceHall)}
                      </span>
                    </li>
                    {selectedMeal !== "none" && (
                      <li>
                        <span>Meal Plan - {selectedMeal}</span>
                        <span>
                          {formatCurrency(breakdown.mealPlan)}
                        </span>
                      </li>
                    )}
                    <li className="subtotals">
                      <span>Housing Total (subject to change):</span>
                      <span>{formatCurrency(breakdown.residenceHall + breakdown.mealPlan)}</span>
                    </li>
                  </ul>
                </>
              )}
              <div className="cost-total">
                <strong>Total Direct Costs:</strong>
                <span>{formatCurrency(directTotal)}</span>
              </div>
            </div>
            {/* Indirect Costs */}
            <IndirectCosts />
          </div>
        </div>
        {/* Financial Aid Tab */}

        <div
          className={`tab-panel${activeTab === "aid" ? " active" : ""}`}
          tabIndex="0"
          hidden={activeTab !== "aid"}
        >
          <h2>Estimated Financial Aid Offer</h2>
          <AidEstimator />
        </div>
        {/* Payment Plan Tab */}
        <div role="tabpanel"
          id="panel-plan"
          aria-labelledby="tab-plan"
          className={`tab-panel${activeTab === "plan" ? " active" : ""}`}
          tabIndex="0"
          hidden={activeTab !== "plan"}
        >
          <h2>Payment Plan</h2>
          <PaymentPlanCalculator mode={"outOfPocket"} />
        </div>
      </div>
    </div>
  );
};