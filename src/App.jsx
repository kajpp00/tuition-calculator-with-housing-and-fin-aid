import { useState, useEffect } from "react";
import Papa from "papaparse";
import "./TuitionCalculator.css";
import Tooltip from "./Tooltip";
import AidEstimator from "./components/AidEstimatorWithJavelinaPromise";
import IndirectCosts from "./components/IndirectCosts";
import PaymentPlanCalculator from "./components/PaymentPlanCalculator"
import Tabs from "./components/Tabs"

//new student jpak
import NEW_UNDERGRAD_RES_CSV from "./assets/new-undergraduate-resident.csv?raw";
import NEW_UNDERGRAD_NONRES_CSV from "./assets/new-undergraduate-nonresident.csv?raw";
import NEW_GRAD_RES_CSV from "./assets/new-graduate-resident.csv?raw";
import NEW_GRAD_NONRES_CSV from "./assets/new-graduate-nonresident.csv?raw";

//continuing student jpak
import CURR_UNDERGRAD_RES_CSV from "./assets/current-undergraduate-resident.csv?raw";
import CURR_UNDERGRAD_NONRES_CSV from "./assets/current-undergraduate-nonresident.csv?raw";
import CURR_GRAD_RES_CSV from "./assets/current-graduate-resident.csv?raw";
import CURR_GRAD_NONRES_CSV from "./assets/current-graduate-nonresident.csv?raw";

import ADDITIONAL_COSTS from "./assets/additional-costs.csv?raw";
// import ADDITIONAL_COSTS from "./assets/indirect-cost.csv?raw";
import RESIDENCE_HALLS from "./assets/residence-hall-rates.csv?raw";
import MEAL_PLANS from "./assets/meal-plan-rates.csv?raw";

export default function TuitionCalculator() {
  const [studentStatus, setStudentStatus] = useState("new");
  const [level, setLevel] = useState("undergraduate");
  const [residency, setResidency] = useState("resident");
  const [hours, setHours] = useState(12);
  const [housing, setHousing] = useState("home");
  const [term, setTerm] = useState("single");

  const [cost, setCost] = useState(null);
  const [animatedCost, setAnimatedCost] = useState(null);
  const [breakdown, setBreakdown] = useState(null);
  const [showBreakdown, setShowBreakdown] = useState(false);
  const [showAidEstimator, setShowAidEstimator] = useState(false);
  const [showPaymentPlanCalculator, setShowPaymentPlanCalculator] = useState(false)

  const [tuitionData, setTuitionData] = useState({});
  const [additionalData, setAdditionalData] = useState([]);
  const [directTotal, setDirectTotal] = useState(0);
  const [indirectTotal, setIndirectTotal] = useState(0);

  const [residenceHalls, setResidenceHalls] = useState([]);
  const [selectedHall, setSelectedHall] = useState("Lucio Hall (Co-ed)");
  const [selectedSuite, setSelectedSuite] = useState("2 suite");

  const [mealPlans, setMealPlans] = useState([]);
  const [selectedMeal, setSelectedMeal] = useState("none");

  // Set the initial level of study when this calculator appears
  // on a program detail page.
  useEffect(() => {
    const singlePostNode = document.querySelector(
      '[data-elementor-type="single-post"]'
    );

    if (singlePostNode) {
      if (singlePostNode.classList.contains("program_type-bachelors-degree")) {
        setLevel("undergraduate");
      } else {
        setLevel("graduate");
      }
    }
  }, []);

  const normalizeHeaders = (data) => {
    return data.map((row) => {
      const normalizedRow = {};

      for (const key in row) {
        normalizedRow[key.trim().toLowerCase()] =
          typeof row[key] === "string" ? row[key].trim() : row[key];
      }

      return normalizedRow;
    });
  };

  function removeDecimalAndFormat(input) {
    const num = parseFloat(input?.toString().replace(/[$,]/g, "") || "0");

    if (isNaN(num)) {
      console.error("Invalid value used in removeDecimalAndFormat:", input);
      return "0";
    }

    return Math.trunc(num).toLocaleString();
  }

  // Safely convert CSV values such as "3,820" into numbers.
  // Non-numeric values such as "Not Available" return 0.
  const parseCurrency = (value) => {
    const numeric = parseFloat(
      value?.toString().replace(/[$,]/g, "") || "0"
    );

    return Number.isFinite(numeric) ? numeric : 0;
  };

  const animateValue = (start, end) => {
    let startTimestamp = null;
    const duration = 500;

    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;

      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      const value = Math.floor(progress * (end - start) + start);

      setAnimatedCost(value.toLocaleString());

      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };

    window.requestAnimationFrame(step);
  };

  // Load tuition, additional-cost, residence-hall, and meal-plan CSV data.
  useEffect(() => {
    try {
      const csvFiles = {
        "undergraduate-resident": studentStatus === "new" ? NEW_UNDERGRAD_RES_CSV : CURR_UNDERGRAD_RES_CSV,
        "undergraduate-nonresident": studentStatus === "new" ? NEW_UNDERGRAD_NONRES_CSV : CURR_UNDERGRAD_NONRES_CSV,
        "graduate-resident": studentStatus === "new" ? NEW_GRAD_RES_CSV : CURR_GRAD_RES_CSV,
        "graduate-nonresident": studentStatus === "new" ? NEW_GRAD_NONRES_CSV : CURR_GRAD_NONRES_CSV,
        "residence-hall-rates": RESIDENCE_HALLS,
        "meal-plan-rates": MEAL_PLANS,
      };

      const tuitionResults = {};

      for (const [key, csvRaw] of Object.entries(csvFiles)) {
        const parsed = Papa.parse(csvRaw, {
          header: true,
          skipEmptyLines: true,
        });

        tuitionResults[key] = normalizeHeaders(parsed.data);
      }

      setTuitionData(tuitionResults);
      setResidenceHalls(tuitionResults["residence-hall-rates"] || []);
      setMealPlans(tuitionResults["meal-plan-rates"] || []);

      const additionalParsed = Papa.parse(ADDITIONAL_COSTS, {
        header: true,
        skipEmptyLines: true,
      });

      setAdditionalData(normalizeHeaders(additionalParsed.data));
    } catch (err) {
      console.error("Failed to load tuition calculator CSV files:", err);
    }
  }, [studentStatus]);

  // Recalculate costs whenever a selection or the CSV data changes.
  useEffect(() => {
    const fileKey = `${level}-${residency}`;
    const data = tuitionData[fileKey] || [];

    const match = data.find((row) => parseInt(row.hours, 10) === hours);

    if (!match) {
      setCost("N/A");
      setBreakdown(null);
      setDirectTotal(0);
      setIndirectTotal(0);
      return;
    }

    // Existing estimated living expenses for Home and Off Campus.
    const selectedRow = additionalData.find(
      (row) => row["housing option"] === housing
    );

    const booksKey =
      level === "undergraduate" ? "undergraduate books" : "graduate books";

    let foodAndHousing = parseCurrency(
      selectedRow?.["food and housing"]
    );
    let transportation = parseCurrency(selectedRow?.transportation);
    let miscellaneous = parseCurrency(selectedRow?.miscellaneous);
    let booksCost = parseCurrency(selectedRow?.[booksKey]);

    // Actual residence-hall and meal-plan costs for Dorm selections.
    let residenceHallCost = 0;
    let mealPlanCost = 0;

    if (housing === "dorm") {
      const hall = residenceHalls.find(
        (row) => row["residence hall"] === selectedHall
      );

      residenceHallCost = parseCurrency(hall?.[selectedSuite]);

      if (selectedMeal !== "none") {
        const meal = mealPlans.find(
          (row) => row["meal plan"] === selectedMeal
        );

        mealPlanCost = parseCurrency(meal?.rate);
      }

      // Dorm residents use the selected room and meal-plan rates instead
      // of the generic Food & Housing estimate in additional-costs.csv.
      foodAndHousing = 0;
    }

    // The existing Food & Housing, transportation, miscellaneous, and
    // books estimates are annual estimates, so retain the original
    // single-semester calculation for those items.
    if (term === "single") {
      foodAndHousing /= 2;
      transportation /= 2;
      miscellaneous /= 2;
      booksCost /= 2;
    }

    const baseTuition = parseCurrency(match.total);
    const termMultiplier = term === "fallspring" ? 2 : 1;
    const adjustedTuition = baseTuition * termMultiplier;

    // Apply the selected term to each tuition/fee line.
    const tuitionBreakdown = {};

    for (const [key, value] of Object.entries(match)) {
      if (key === "hours") {
        tuitionBreakdown[key] = value;
      } else {
        tuitionBreakdown[key] = (
          parseCurrency(value) * termMultiplier
        ).toString();
      }
    }

    // Residence hall and meal-plan rates are per semester.
    // Fall & Spring = two semesters; Single Semester = one semester.
    residenceHallCost *= termMultiplier;
    mealPlanCost *= termMultiplier;

    let direct = adjustedTuition;
    let indirect =
      transportation +
      miscellaneous +
      booksCost;

    if (housing === "dorm") {
      direct += residenceHallCost + mealPlanCost;
    } else {
      indirect += foodAndHousing;
    }

    setCost(removeDecimalAndFormat(adjustedTuition));

    setBreakdown({
      tuition: tuitionBreakdown,
      foodHousing: foodAndHousing,
      residenceHall: residenceHallCost,
      mealPlan: mealPlanCost,
      additional: {
        transportation,
        miscellaneous,
        books: booksCost,
      },
    });

    setDirectTotal(direct);
    setIndirectTotal(indirect);
  }, [
    studentStatus,
    level,
    residency,
    hours,
    housing,
    term,
    tuitionData,
    additionalData,
    residenceHalls,
    mealPlans,
    selectedHall,
    selectedSuite,
    selectedMeal,
  ]);

  // Animate the tuition-and-fees figure when it changes.
  useEffect(() => {
    if (cost !== null && cost !== "N/A") {
      const numericCost = parseInt(cost.replace(/,/g, ""), 10);
      animateValue(0, numericCost);
    } else if (cost === "N/A") {
      setAnimatedCost("N/A");
    }
  }, [cost]);

  // Keep the selected room type valid when the residence hall changes.
  const handleHallChange = (newHallName) => {
    setSelectedHall(newHallName);
    setSelectedSuite("2 suite");
  };

  const selectedHallData = residenceHalls.find(
    (hall) => hall["residence hall"] === selectedHall
  );

  const availableSuites = selectedHallData
    ? ["2 suite", "4 suite"].filter(
      (suite) =>
        selectedHallData[suite] &&
        selectedHallData[suite].toLowerCase() !== "not available" &&
        parseCurrency(selectedHallData[suite]) > 0
    )
    : [];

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

          {/* These selections are only displayed for Dorm housing. */}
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
                      {meal["meal plan"]} - $
                      {removeDecimalAndFormat(meal.rate)}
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
            Tuition & Manditory Fees
            <br />
          </div>
          <div className="estimated-total">
            <strong>${animatedCost}</strong>
          </div>

          {/* <p>Indirect Costs: ${removeDecimalAndFormat(indirectTotal)}</p>
          <p>Direct Costs: ${removeDecimalAndFormat(directTotal)}</p> */}
          {/* <p>
            <strong>
              Estimated Total Cost of Attendance: $
              {removeDecimalAndFormat(indirectTotal + directTotal)}
            </strong>
          </p> */}

          <button
            type="button"
            className="toggle-breakdown"
            onClick={() => setShowBreakdown(!showBreakdown)}
          >
            {showBreakdown ? "Hide Breakdown" : "Show Breakdown"}
          </button>
        </div>
      </div>
      {showBreakdown && breakdown && (
        <div className="breakdown-section">
          <Tabs />
          <div className="cost-columns">
            {/* Direct Costs */}
            <div className="cost-column">
              <div className="cost-heading">
                <p>
                  <strong>Direct Costs</strong>
                </p>
                <Tooltip text="Direct costs may include tuition and fees, and on-campus food and housing. These are all items you pay directly to TAMUK">
                  <span className="tooltip-icon">ⓘ</span>
                </Tooltip>
              </div>

              <ul>
                {/* <li>
                  <span>Tuition</span>
                  <span>${removeDecimalAndFormat(Number(breakdown.tuition.tuition) + Number(breakdown.tuition["designated tuition"]))}</span>
                </li> */}
                {Object.entries(breakdown.tuition).map(([key, value]) => {
                  if (key === "hours") return null;

                  if (key === "total") {
                    return (
                      <li className="subtotals" key={key}>
                        <span>Tuition & Fees</span>
                        <span>${removeDecimalAndFormat(value)}</span>
                      </li>
                    );
                  } else {
                    return
                  }

                  // if (key === "tuition" || key === "designated tuition") {
                  //   return 
                  // }

                  // return (
                  //   <li key={key}>
                  //     <span>{key.replace(/_/g, " ")}</span>
                  //     <span>${removeDecimalAndFormat(value)}</span>
                  //   </li>
                  // );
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
            <IndirectCosts
              breakdown={breakdown}
              housing={housing}
              indirectTotal={indirectTotal}
              removeDecimalAndFormat={removeDecimalAndFormat}
            />
          </div>
          <button
            type="button"
            className="toggle-breakdown"
            style={{
              margin: "2rem 0 1rem 0",
              padding: "0.7em 1.5em",
              border: "none",
              cursor: "pointer",
              fontSize: "1rem"
            }}
            onClick={() => setShowAidEstimator(!showAidEstimator)}
          >
            {showAidEstimator ? "Hide Financial Aid Estimator" : "Calculate Financial Aid"}
          </button>
          {showAidEstimator && (
            <AidEstimator
              directTotal={directTotal}
              housingType={housing}
              onCampusHousingCost={breakdown.residenceHall + breakdown.mealPlan}
              tuitionFeeCost={breakdown.tuition.total}
              level={level}
              hours={hours}
              residency={residency}
              removeDecimalAndFormat={removeDecimalAndFormat}
            />
          )}

          <button
            type="button"
            className="toggle-breakdown"
            style={{
              margin: "2rem 0 1rem 0",
              padding: "0.7em 1.5em",
              border: "none",
              cursor: "pointer",
              fontSize: "1rem"
            }}
            onClick={() => setShowPaymentPlanCalculator(!showPaymentPlanCalculator)}
          >
            {showPaymentPlanCalculator ? "Hide Payment Options" : "Not Using Financial Aid? See Available Plan Options"}
          </button>
          {showPaymentPlanCalculator && (
            <PaymentPlanCalculator
              tuitionFees={breakdown.tuition.total}
              dormCost={breakdown.residenceHall}
              mealCost={breakdown.mealPlan}
            />
          )}
        </div>
      )}
    </div>
  );
}
