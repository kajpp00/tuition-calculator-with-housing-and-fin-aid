import React, { useState, useEffect } from "react";
import { useCalculator } from "../context/CalculatorContext";
import Tooltip from "./Tooltip";
import PaymentPlanCalculator from "./PaymentPlanCalculator";
import "../assets/css/aid-estimator.css";
export default function AidEstimator() {
  const {
    directTotal = 0,
    breakdown = {},
    level = "undergraduate",
    hours = 12,
    residency = "resident",
    aidForm,
    setAidForm,
    formatCurrency
  } = useCalculator();

  const tuitionFeeCost = breakdown?.tuition?.total || 0;
  
  // States for aid input
  // const [scholarships, setScholarships] = useState("");
  // const [grantsFederal, setGrantsFederal] = useState("");
  // const [grantsState, setGrantsState] = useState("");
  // const [outsideScholarships, setOutsideScholarships] = useState("");
  // const [subsidizedLoan, setSubsidizedLoan] = useState("");
  // const [unsubsidizedLoan, setUnsubsidizedLoan] = useState("");
  // const [javelinaPromise, setJavelinaPromise] = useState(false);
  
  // Eligibility
  const eligiblePromise =
  level === "undergraduate" && hours >= 12 && residency === "resident";

  useEffect(() => {
    if (!eligiblePromise && aidForm.javelinaPromise) {
      setAidForm.setJavelinaPromise(false);
    }
  }, [eligiblePromise, aidForm.javelinaPromise, setAidForm]);

  const num = val => {
    const n = parseFloat(val);
    return isNaN(n) ? 0 : n;
  };

  const giftAid =
    num(aidForm.scholarships) +
    num(aidForm.grantsFederal) +
    num(aidForm.grantsState) +
    num(aidForm.outsideScholarships);
    
    const studentLoans = num(aidForm.subsidizedLoan) + num(aidForm.unsubsidizedLoan);

    let tuitionFeesAfterGiftAid = tuitionFeeCost - giftAid;
    let promiseApplied = 0;
    if (aidForm.javelinaPromise && tuitionFeesAfterGiftAid > 0) {
    promiseApplied = tuitionFeesAfterGiftAid;
    tuitionFeesAfterGiftAid = 0;
  }

  const balanceAfterGiftAid = directTotal - giftAid;
  const balanceAfterPromise = balanceAfterGiftAid - promiseApplied;
  const balanceAfterLoans = balanceAfterPromise - studentLoans;

  const handleBlur = (field, val) => {
    if (val === "" || isNaN(Number(val))){
      setAidForm(prev => ({
        ...prev,
        [field]: "0"
      }));
    }
  };

  
   const handleNumberValueChange = (field, setter, e) => {
      const digitsOnly = e.target.value.replace(/\D/g, "");
      setter(prev => ({ ...prev, [field]: digitsOnly}));
    };
  
  return (
    <div className="aid-estimator-wrapper">
      <form className="aid-estimator-form" onSubmit={e => e.preventDefault()}>
        <div className="aid-estimator-heading">
          <p>Grants and Scholarships</p>
        </div>
        <div className="form-group">
          <label htmlFor="scholarships">Institutional Scholarships</label>
          <input
            id="scholarships"
            type="number"
            min="0"
            step="100"
            inputMode="numeric"
            value={aidForm.scholarships}
            onChange={e => handleNumberValueChange("scholarships", setAidForm, e)}
            onBlur={() => handleBlur("scholarships", aidForm.scholarships)}
          />
        </div>
        <div className="form-group">
          <label htmlFor="outsideScholarships">Outside/Private Scholarships</label>
          <input
            id="outsideScholarships"
            type="number"
            min="0"
            step="100"
            inputMode="numeric"
            value={aidForm.outsideScholarships}
            onChange={e => handleNumberValueChange("outsideScholarships", setAidForm, e)}
            onBlur={() => handleBlur("outsideScholarship", aidForm.outsideScholarships)}
          />
        </div>
        <div className="form-group">
          <label htmlFor="grantsFederal">Federal Grants (i.e. PELL/SEOG)</label>
          <input
            id="grantsFederal"
            type="number"
            min="0"
            step="100"
            inputMode="numeric"
            value={aidForm.grantsFederal}
            onChange={e => handleNumberValueChange("grantsFederal", setAidForm, e)}
            onBlur={() => handleBlur("grantsFederal", aidForm.grantsFederal)}
          />
        </div>
        <div className="form-group">
          <label htmlFor="grantsState">State Grant (i.e. TEXAS Grant)</label>
          <input
            id="grantsState"
            type="number"
            min="0"
            step="100"
            inputMode="numeric"
            value={aidForm.grantsState}
            onChange={e => handleNumberValueChange("grantsState", setAidForm, e)}
            onBlur={() => handleBlur("grantsState", aidForm.grantsState)}
          />
        </div>
        <div className="form-group jprom-checkbox">
          <label htmlFor="jprom">
            Javelina Promise+ (<a href="https://www.tamuk.edu/javelinapromise" title="More details about Javelina Promise+" target="_blank" rel="noopener noreferrer">More Details</a>)
          </label>
          <Tooltip text="FTIC, transfer undergraduate students and current continuing undergraduate students who qualify for Javelina Promise+ will have their tuition and fees fully covered for up to 4-years.">
            <span className="tooltip-icon">ⓘ</span>
          </Tooltip>
          <div>
            <input
              id="jprom"
              type="checkbox"
              checked={aidForm.javelinaPromise}
              onChange={e => setAidForm(prev => ({
                ...prev, 
                javelinaPromise: e.target.checked
              }))}
              disabled={!eligiblePromise}
            />
          </div>
          {!eligiblePromise && (
            <div style={{ color: "#003399", fontSize: "0.93em", marginTop: "0.4em" }}>
              Eligible only for undergraduate residents with 12+ hours.
            </div>
          )}
        </div>
        <div className="aid-estimator-heading">
          <p>Student Loans</p>
        </div>
        <div className="form-group">
          <label htmlFor="subsidizedLoan">Subsidized Loan</label>
          <input
            id="subsidizedLoan"
            type="number"
            min="0"
            step="100"
            inputMode="numeric"
            value={aidForm.subsidizedLoan}
            onChange={e => handleNumberValueChange("subsidizedLoan", setAidForm, e)}
            onBlur={() => handleBlur("subsidizedLoan", aidForm.subsidizedLoan)}
          />
        </div>
        <div className="form-group">
          <label htmlFor="unsubsidizedLoan">Unsubsidized Loan</label>
          <input
            id="unsubsidizedLoan"
            type="number"
            min="0"
            step="100"
            inputMode="numeric"
            value={aidForm.unsubsidizedLoan}
            onChange={e => handleNumberValueChange("unsubsidizedLoan", setAidForm, e)}
            onBlur={() => handleBlur("unsubsidizedLoan", aidForm.unsubsidizedLoan)}
          />
        </div>
      </form>
      <div className="aid-estimator-results">
        <ul>
          <li>
            <strong>
              <span>
                Total Direct Costs:
              </span>
            </strong>
            <strong>
              <span>
                {formatCurrency(directTotal)}
              </span>
            </strong>
          </li>
          <li>
            <span>
              Total Gift Aid:
            </span>
            <span>
              {formatCurrency(giftAid)}
            </span>
          </li>
          <li className="subtotals">
            <span>Balance After Gift Aid:</span>
            <span>{formatCurrency(balanceAfterGiftAid)}</span>
          </li>
        </ul>
        {aidForm.javelinaPromise && (
          <>
            <hr />
            <ul>
              <li>
                <span>
                  Javelina Promise+ Applied to Tuition & Fees:
                </span>
                <span>
                  {formatCurrency(promiseApplied)}
                </span>
              </li>
              <li className="subtotals">
                <span>
                  Balance After Javelina Promise+:
                </span>
                <span>
                  {formatCurrency(balanceAfterPromise)}
                </span>
              </li>
            </ul>
          </>
        )}
        <hr />
        <ul>
          <li className="subtotals">
            <span>
              Total Student Loans:
            </span>
            <span>
              {formatCurrency(studentLoans)}
            </span>
          </li>
        </ul>
        <p className="cost-total">
          <strong>Estimated Remaining Balance:</strong> {formatCurrency(balanceAfterLoans)}
        </p>
        <p className="note">
          If accepting student loans, don't forget to complete the <a href="https://studentaid.gov/mpn/">Master Promissory Note (MPN) </a>
          and <a href="https://studentaid.gov/entrance-counseling">Entrance Counseling</a> at <a href="https://studentaid.gov/mpn/" target="_blank" rel="noopener noreferrer">studentaid.gov</a>
        </p>
        <hr />
        <PaymentPlanCalculator mode={"finaid"} balanceAfterLoans={balanceAfterLoans} />
      </div>
    </div>
  );
};