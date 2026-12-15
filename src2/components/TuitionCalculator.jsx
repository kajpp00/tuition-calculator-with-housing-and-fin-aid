import { useState} from "react";
import { useCalculator } from "../context/CalculatorContext";
import Tooltip from "./Tooltip";
import Tabs from "./Tabs";
// This component contains the form, sticky cost summary, and breakdown section.
// All child components (Tabs, IndirectCosts, AidEstimator, PaymentPlanCalculator) access context.

export default function TuitionCalculator() {
  const {
    studentStatus, setStudentStatus,
    level, setLevel,
    residency, setResidency,
    hours, setHours,
    housing, setHousing,
    term, setTerm,
    residenceHalls, selectedHall, setSelectedHall,
    selectedSuite, setSelectedSuite,
    mealPlans, selectedMeal, setSelectedMeal,
    animatedCost, breakdown, removeDecimalAndFormat,
    getAvailableSuites,
  } = useCalculator();

  const [showBreakdown, setShowBreakdown] = useState(false);

  // These are now managed in Tabs, or by context (if needed):
  // const [showAidEstimator, setShowAidEstimator] = useState(false);
  // const [showPaymentPlanCalculator, setShowPaymentPlanCalculator] = useState(false);

  // Keep the selected room type valid when the residence hall changes.
  const handleHallChange = (newHallName) => {
    setSelectedHall(newHallName);
    setSelectedSuite("2 suite");
  };

  const availableSuites = getAvailableSuites();

  return (
    <div className="app-wrapper">
      <div className="calculator-wrapper">
        <form className="calculator-form" onSubmit={(e) => e.preventDefault()}>
          <div className="form-group">
            <label htmlFor="studentStatus">Student Status</label>
            <select
              id="studentStatus"
              value={studentStatus}
              onChange={e => setStudentStatus(e.target.value)}
            >
              <option value="new">New Student</option>
              <option value="current">Current Student</option>
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="level">Level of Study</label>
            <select
              id="level"
              value={level}
              onChange={(e) => setLevel(e.target.value)}
            >
              <option value="undergraduate">Undergraduate (UG)</option>
              <option value="graduate">Masters/Doctoral</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="residency">Residency Status</label>
            <select
              id="residency"
              value={residency}
              onChange={(e) => setResidency(e.target.value)}
            >
              <option value="resident">Resident</option>
              <option value="nonresident">Non-Resident</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="housing">Housing</label>
            <select
              id="housing"
              value={housing}
              onChange={(e) => setHousing(e.target.value)}
            >
              <option value="home">At Home</option>
              <option value="dorm">Dorm</option>
              <option value="off campus">Off Campus</option>
            </select>
          </div>

          {housing === "dorm" && (
            <>
              <div className="form-group">
                <label htmlFor="residenceHall">Residence Hall</label>
                <select
                  id="residenceHall"
                  value={selectedHall}
                  onChange={(e) => handleHallChange(e.target.value)}
                >
                  {residenceHalls.map((hall) => (
                    <option
                      key={hall["residence hall"]}
                      value={hall["residence hall"]}
                    >
                      {hall["residence hall"]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="suite">Bedroom Type
                  <Tooltip text="Bedroom options are subject to availability">
                    <span className="tooltip-icon">ⓘ</span>
                  </Tooltip>
                </label>
                <select
                  id="suite"
                  value={selectedSuite}
                  onChange={(e) => setSelectedSuite(e.target.value)}
                >
                  {availableSuites.map((suite) => (
                    <option key={suite} value={suite}>
                      {suite === "2 suite" ? "2 Suite" : "4 Suite"}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="mealPlan">Meal Plan</label>
                <select
                  id="mealPlan"
                  value={selectedMeal}
                  onChange={(e) => setSelectedMeal(e.target.value)}
                >
                  <option value="none">No Meal Plan Selected</option>
                  {mealPlans.map((meal) => (
                    <option
                      key={meal["meal plan"]}
                      value={meal["meal plan"]}
                    >
                      {meal["meal plan"]} - ${removeDecimalAndFormat(meal.rate)}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}

          <div className="form-group">
            <label htmlFor="term">Enrollment Term</label>
            <select
              id="term"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
            >
              <option value="fallspring">Fall & Spring</option>
              <option value="single">Single Semester</option>
            </select>
          </div>

          <div className="form-group hours-slider">
            <label htmlFor="hours">Number of Hours: {hours}
              <Tooltip text="UG full-time is 12+hours (9+ for Masters/Doctoral)">
                <span className="tooltip-icon">ⓘ</span>
              </Tooltip>
            </label>
            <input
              id="hours"
              type="range"
              value={hours}
              onChange={(e) => setHours(parseInt(e.target.value, 10))}
              min="1"
              max="21"
            />
          </div>
        </form>

        <div className="sticky-result">
          <div className="estimated-cost">
            Tuition & Mandatory Fees
            <br />
          </div>
          <div className="estimated-total">
            <strong>${animatedCost}</strong>
          </div>
          <button
            type="button"
            className="toggle-breakdown"
            onClick={() => setShowBreakdown(!showBreakdown)}
          >
            {showBreakdown ? "Hide Breakdown" : "Show Breakdown"}
          </button>
        </div>
      </div>

      {/* Breakdown Section and Tabs */}
      {showBreakdown && breakdown && (
        <div className="breakdown-section">
          <Tabs />
        </div>
      )}
    </div>
  );
}