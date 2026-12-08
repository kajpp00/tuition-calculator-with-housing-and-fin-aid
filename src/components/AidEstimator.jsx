import { useState } from "react";

const AidEstimator = ({ totalDirectCost }) => {
  const [scholarships, setScholarships] = useState('');
  const [meritScholarship, setMeritScholarship] = useState('');
  const [grantsFederal, setGrantsFederal] = useState('');
  const [grantsState, setGrantsState] = useState('');
  const [outsideScholarships, setOutsideScholarships] = useState('');
  const [subsidizedLoan, setSubsidizedLoan] = useState('');
  const [unsubsidizedLoan, setUnsubsidizedLoan] = useState('');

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
            onBlur={() => {
              if (scholarships === '' || isNaN(Number(scholarships))) {
                setScholarships(0);
              }
            }}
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
            onBlur={() => {
              if (meritScholarship === '' || isNaN(Number(meritScholarship))) {
                setMeritScholarship(0);
              }
            }}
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
            onBlur={() => {
              if (grantsFederal === '' || isNaN(Number(grantsFederal))) {
                setGrantsFederal(0);
              }
            }}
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
             onBlur={() => {
              if (grantsState === '' || isNaN(Number(grantsState))) {
                setGrantsState(0);
              }
            }}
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
             onBlur={() => {
              if (outsideScholarships === '' || isNaN(Number(outsideScholarships))) {
                setOutsideScholarships(0);
              }
            }}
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
             onBlur={() => {
              if (subsidizedLoan === '' || isNaN(Number(subsidizedLoan))) {
                setSubsidizedLoan(0);
              }
            }}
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
             onBlur={() => {
              if (unsubsidizedLoan === '' || isNaN(Number(unsubsidizedLoan))) {
                setUnsubsidizedLoan(0);
              }
            }}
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