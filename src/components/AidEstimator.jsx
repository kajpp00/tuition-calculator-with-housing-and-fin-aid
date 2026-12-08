import { useState } from "react";

const AidEstimator = ({ totalDirectCost }) => {
  const [scholarships, setScholarships] = useState(0);
  const [meritScholarship, setMeritScholarship] = useState(0);
  const [grantsFederal, setGrantsFederal] = useState(0);
  const [grantsState, setGrantsState] = useState(0);
  const [outsideScholarships, setOutsideScholarships] = useState(0);
  const [subsidizedLoan, setSubsidizedLoan] = useState(0);
  const [unsubsidizedLoan, setUnsubsidizedLoan] = useState(0);

  const giftAid =
    Number(scholarships) +
    Number(meritScholarship) +
    Number(grantsFederal) +
    Number(grantsState) +
    Number(outsideScholarships);

  const studentLoans = Number(subsidizedLoan) + Number(unsubsidizedLoan);
  const balanceAfterGiftAid = totalDirectCost - giftAid;
  const remainingBalance = balanceAfterGiftAid - studentLoans;

  return (
    <div className="aid-estimator-wrapper">
      <h3>Estimate Grants, Scholarships & Loans</h3>
      <form className="aid-estimator-form" onSubmit={e => e.preventDefault()}>
        <div className="form-group">
          <label>Scholarships</label>
          <input
            type="number"
            min="0"
            step="100"
            value={scholarships}
            onChange={e => setScholarships(Number(e.target.value))}
            inputMode="numeric"
          />
        </div>
        <div className="form-group">
          <label>Merit Scholarship</label>
          <input
            type="number"
            min="0"
            step="100"
            value={meritScholarship}
            onChange={e => setMeritScholarship(Number(e.target.value))}
            inputMode="numeric"
          />
        </div>
        <div className="form-group">
          <label>Federal Grants</label>
          <input
            type="number"
            min="0"
            step="100"
            value={grantsFederal}
            onChange={e => setGrantsFederal(Number(e.target.value))}
            inputMode="numeric"
          />
        </div>
        <div className="form-group">
          <label>State Grants</label>
          <input
            type="number"
            min="0"
            step="100"
            value={grantsState}
            onChange={e => setGrantsState(Number(e.target.value))}
            inputMode="numeric"
          />
        </div>
        <div className="form-group">
          <label>Outside Scholarships</label>
          <input
            type="number"
            min="0"
            step="100"
            value={outsideScholarships}
            onChange={e => setOutsideScholarships(Number(e.target.value))}
            inputMode="numeric"
          />
        </div>
        <div className="form-group">
          <label>Subsidized Loan</label>
          <input
            type="number"
            min="0"
            step="100"
            value={subsidizedLoan}
            onChange={e => setSubsidizedLoan(Number(e.target.value))}
            inputMode="numeric"
          />
        </div>
        <div className="form-group">
          <label>Unsubsidized Loan</label>
          <input
            type="number"
            min="0"
            step="100"
            value={unsubsidizedLoan}
            onChange={e => setUnsubsidizedLoan(Number(e.target.value))}
            inputMode="numeric"
          />
        </div>
      </form>
      <hr />
      <div className="aid-estimator-results">
        <p>
          <strong>Total Estimated Gift Aid:</strong> ${giftAid.toLocaleString()}
        </p>
        <p>
          <strong>Total Estimated Student Loans:</strong> ${studentLoans.toLocaleString()}
        </p>
        <p>
          <strong>Balance After Gift Aid:</strong> ${balanceAfterGiftAid.toLocaleString()}
        </p>
        <p>
          <strong>Estimated Remaining Balance:</strong> ${remainingBalance.toLocaleString()}
        </p>
        <p className="note">
          If accepting student loans, don't forget to complete the Master Promissory Note (MPN) and Entrance Counseling at <a href="https://studentaid.gov" target="_blank" rel="noopener noreferrer">studentaid.gov</a>
        </p>
      </div>
    </div>
  );
};

export default AidEstimator;