import React, { createContext, useContext, useState, useEffect } from "react";
import Papa from "papaparse";

import {
  normalizeHeaders,
  removeDecimalAndFormat,
  parseCurrency
} from "../components/utils";

// CSV imports
import NEW_UNDERGRAD_RES_CSV from "../assets/data/new-undergraduate-resident.csv?raw";
import NEW_UNDERGRAD_NONRES_CSV from "../assets/data/new-undergraduate-nonresident.csv?raw";
import NEW_GRAD_RES_CSV from "../assets/data/new-graduate-resident.csv?raw";
import NEW_GRAD_NONRES_CSV from "../assets/data/new-graduate-nonresident.csv?raw";
import CURR_UNDERGRAD_RES_CSV from "../assets/data/current-undergraduate-resident.csv?raw";
import CURR_UNDERGRAD_NONRES_CSV from "../assets/data/current-undergraduate-nonresident.csv?raw";
import CURR_GRAD_RES_CSV from "../assets/data/current-graduate-resident.csv?raw";
import CURR_GRAD_NONRES_CSV from "../assets/data/current-graduate-nonresident.csv?raw";
import ADDITIONAL_COSTS from "../assets/data/additional-costs.csv?raw";
import RESIDENCE_HALLS from "../assets/data/residence-hall-rates.csv?raw";
import MEAL_PLANS from "../assets/data/meal-plan-rates.csv?raw";

const CalculatorContext = createContext();

export const useCalculator = () => useContext(CalculatorContext);

export const CalculatorProvider = ({ children }) => {
  const [studentStatus, setStudentStatus] = useState("new");
  const [level, setLevel] = useState("undergraduate");
  const [residency, setResidency] = useState("resident");
  const [hours, setHours] = useState(12);
  const [housing, setHousing] = useState("home");
  const [term, setTerm] = useState("single");

  const [cost, setCost] = useState(null);
  const [animatedCost, setAnimatedCost] = useState(null);
  const [breakdown, setBreakdown] = useState(null);

  const [tuitionData, setTuitionData] = useState({});
  const [additionalData, setAdditionalData] = useState([]);
  const [directTotal, setDirectTotal] = useState(0);
  const [indirectTotal, setIndirectTotal] = useState(0);

  const [residenceHalls, setResidenceHalls] = useState([]);
  const [selectedHall, setSelectedHall] = useState("Lucio Hall (Co-ed)");
  const [selectedSuite, setSelectedSuite] = useState("2 suite");
  const [mealPlans, setMealPlans] = useState([]);
  const [selectedMeal, setSelectedMeal] = useState("none");

  // Normalize CSV headers
  // const normalizeHeaders = (data) =>
  //   data.map((row) => {
  //     const normalizedRow = {};
  //     for (const key in row) {
  //       normalizedRow[key.trim().toLowerCase()] =
  //         typeof row[key] === "string" ? row[key].trim() : row[key];
  //     }
  //     return normalizedRow;
  //   });

  // function removeDecimalAndFormat(input) {
  //   const num = parseFloat(input?.toString().replace(/[$,]/g, "") || "0");
  //   if (isNaN(num)) return "0";
  //   return Math.trunc(num).toLocaleString();
  // }

  // const parseCurrency = (value) => {
  //   const numeric = parseFloat(value?.toString().replace(/[$,]/g, "") || "0");
  //   return Number.isFinite(numeric) ? numeric : 0;
  // };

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
        const parsed = Papa.parse(csvRaw, { header: true, skipEmptyLines: true });
        tuitionResults[key] = normalizeHeaders(parsed.data);
      }
      setTuitionData(tuitionResults);
      setResidenceHalls(tuitionResults["residence-hall-rates"] || []);
      setMealPlans(tuitionResults["meal-plan-rates"] || []);
      const additionalParsed = Papa.parse(ADDITIONAL_COSTS, { header: true, skipEmptyLines: true });
      setAdditionalData(normalizeHeaders(additionalParsed.data));
    } catch (err) {
      console.error("Failed to load tuition calculator CSV files:", err);
    }
  }, [studentStatus]);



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

    const selectedRow = additionalData.find((row) => row["housing option"] === housing);
    const booksKey = level === "undergraduate" ? "undergraduate books" : "graduate books";
    let foodAndHousing = parseCurrency(selectedRow?.["food and housing"]);
    let transportation = parseCurrency(selectedRow?.transportation);
    let miscellaneous = parseCurrency(selectedRow?.miscellaneous);
    let booksCost = parseCurrency(selectedRow?.[booksKey]);

    let residenceHallCost = 0;
    let mealPlanCost = 0;

    if (housing === "dorm") {
      const hall = residenceHalls.find((row) => row["residence hall"] === selectedHall);
      residenceHallCost = parseCurrency(hall?.[selectedSuite]);
      if (selectedMeal !== "none") {
        const meal = mealPlans.find((row) => row["meal plan"] === selectedMeal);
        mealPlanCost = parseCurrency(meal?.rate);
      }
      foodAndHousing = 0;
    }

    if (term === "single") {
      foodAndHousing /= 2;
      transportation /= 2;
      miscellaneous /= 2;
      booksCost /= 2;
    }

    const baseTuition = parseCurrency(match.total);
    const termMultiplier = term === "fallspring" ? 2 : 1;
    const adjustedTuition = baseTuition * termMultiplier;
    const tuitionBreakdown = {};
    for (const [key, value] of Object.entries(match)) {
      if (key === "hours") {
        tuitionBreakdown[key] = value;
      } else {
        tuitionBreakdown[key] = (parseCurrency(value) * termMultiplier).toString();
      }
    }

    residenceHallCost *= termMultiplier;
    mealPlanCost *= termMultiplier;

    let direct = adjustedTuition;
    let indirect = transportation + miscellaneous + booksCost;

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
    studentStatus, level, residency, hours, housing, term,
    tuitionData, additionalData, residenceHalls, mealPlans,
    selectedHall, selectedSuite, selectedMeal,
  ]);

  // Available Suites
  const getAvailableSuites = () => {
    const selectedHallData = residenceHalls.find(
      (hall) => hall["residence hall"] === selectedHall
    );
    return selectedHallData
      ? ["2 suite", "4 suite"].filter(
        (suite) =>
          selectedHallData[suite] &&
          selectedHallData[suite].toLowerCase() !== "not available" &&
          parseCurrency(selectedHallData[suite]) > 0
      )
      : [];
  };

  // Animate the tuition-and-fees figure when it changes.
  useEffect(() => {
    if (cost !== null && cost !== "N/A") {
      const numericCost = parseInt(cost.replace(/,/g, ""), 10);
      animateValue(0, numericCost);
    } else if (cost === "N/A") {
      setAnimatedCost("N/A");
    }
  }, [cost]);


  return (
    <CalculatorContext.Provider
      value={{
        studentStatus, setStudentStatus, level, setLevel,
        residency, setResidency, hours, setHours,
        housing, setHousing, term, setTerm,
        residenceHalls, selectedHall, setSelectedHall,
        selectedSuite, setSelectedSuite, mealPlans, selectedMeal, setSelectedMeal,
        cost, animatedCost, setAnimatedCost, breakdown, tuitionData,
        additionalData, directTotal, indirectTotal, removeDecimalAndFormat,
        getAvailableSuites, animateValue
      }}
    >
      {children}
    </CalculatorContext.Provider>
  );
};