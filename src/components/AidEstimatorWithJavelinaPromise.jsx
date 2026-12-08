import { useState, useEffect } from "react";
import Tooltip from "../Tooltip";

// Props: totalDirectCost (number), housingType ('dorm', 'off campus', 'home'), onCampusHousingCost (number), tuitionFeeCost (number)
const AidEstimator = ({
    directTotal,
    housingType,
    onCampusHousingCost,
    tuitionFeeCost,
    level,
    hours,
    residency
}) => {
    // Gift aid and loan fields
    const [scholarships, setScholarships] = useState('');
    const [meritScholarship, setMeritScholarship] = useState('');
    const [grantsFederal, setGrantsFederal] = useState('');
    const [grantsState, setGrantsState] = useState('');
    const [outsideScholarships, setOutsideScholarships] = useState('');
    const [subsidizedLoan, setSubsidizedLoan] = useState('');
    const [unsubsidizedLoan, setUnsubsidizedLoan] = useState('');
    const [javelinaPromise, setJavelinaPromise] = useState(false);

    // Convert empty string to zero for calculations
    const num = val => {
        const n = parseFloat(val);
        return isNaN(n) ? 0 : n;
    };

    const giftAid =
        num(scholarships) +
        num(meritScholarship) +
        num(grantsFederal) +
        num(grantsState) +
        num(outsideScholarships);

    const studentLoans = num(subsidizedLoan) + num(unsubsidizedLoan);

    // Tuition and fees left after aid
    let tuitionFeesAfterAid = tuitionFeeCost - giftAid - studentLoans;
    let promiseApplied = 0;

    // Apply Javelina Promise if eligible
    if (javelinaPromise && tuitionFeesAfterAid > 0) {
        promiseApplied = tuitionFeesAfterAid;
        tuitionFeesAfterAid = 0;
    }

    // Housing adjustment for Javelina Promise (on-campus only)
    let housingDiscount = 0;
    if (javelinaPromise && housingType === 'dorm') {
        housingDiscount = Math.min(2000, onCampusHousingCost);
        console.log(housingDiscount)
    }

    // Remaining billable balance after all aid and promise
    const balanceAfterGiftAid = directTotal - giftAid;
    const balanceAfterLoans = balanceAfterGiftAid - studentLoans;
    const balanceAfterPromise = balanceAfterLoans - promiseApplied - housingDiscount;

    // Handlers to revert to zero if left blank
    const handleBlur = (setter, val) => {
        if (val === '' || isNaN(Number(val))) setter('0');
    };

    useEffect(() => {
        if (level !== "undergraduate" || hours < 12 || residency !== "resident") {
            setJavelinaPromise(false);
        }
    }, [level, hours, residency]);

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
                        inputMode="numeric"
                        value={scholarships}
                        onChange={e => setScholarships(e.target.value)}
                        onBlur={() => handleBlur(setScholarships, scholarships)}
                    />
                </div>
                <div className="form-group">
                    <label>Merit Scholarship</label>
                    <input
                        type="number"
                        min="0"
                        step="100"
                        inputMode="numeric"
                        value={meritScholarship}
                        onChange={e => setMeritScholarship(e.target.value)}
                        onBlur={() => handleBlur(setMeritScholarship, meritScholarship)}
                    />
                </div>
                <div className="form-group">
                    <label>Federal Grants</label>
                    <input
                        type="number"
                        min="0"
                        step="100"
                        inputMode="numeric"
                        value={grantsFederal}
                        onChange={e => setGrantsFederal(e.target.value)}
                        onBlur={() => handleBlur(setGrantsFederal, grantsFederal)}
                    />
                </div>
                <div className="form-group">
                    <label>State Grants</label>
                    <input
                        type="number"
                        min="0"
                        step="100"
                        inputMode="numeric"
                        value={grantsState}
                        onChange={e => setGrantsState(e.target.value)}
                        onBlur={() => handleBlur(setGrantsState, grantsState)}
                    />
                </div>
                <div className="form-group">
                    <label>Outside Scholarships</label>
                    <input
                        type="number"
                        min="0"
                        step="100"
                        inputMode="numeric"
                        value={outsideScholarships}
                        onChange={e => setOutsideScholarships(e.target.value)}
                        onBlur={() => handleBlur(setOutsideScholarships, outsideScholarships)}
                    />
                </div>
                <div className="form-group">
                    <label>Subsidized Loan</label>
                    <input
                        type="number"
                        min="0"
                        step="100"
                        inputMode="numeric"
                        value={subsidizedLoan}
                        onChange={e => setSubsidizedLoan(e.target.value)}
                        onBlur={() => handleBlur(setSubsidizedLoan, subsidizedLoan)}
                    />
                </div>
                <div className="form-group">
                    <label>Unsubsidized Loan</label>
                    <input
                        type="number"
                        min="0"
                        step="100"
                        inputMode="numeric"
                        value={unsubsidizedLoan}
                        onChange={e => setUnsubsidizedLoan(e.target.value)}
                        onBlur={() => handleBlur(setUnsubsidizedLoan, unsubsidizedLoan)}
                    />
                </div>
                <div className="form-group">
                    <label>
                        Javelina Promise Eligible? (<a href="https://www.tamuk.edu/javelinapromise" title="Check Eligibility" target="_blank">Check Eligibility</a>)
                        <Tooltip text="First time in college (FTIC), transfer undergraduate students and current continuing undergraduate students who qualify for Javelina Promise will have their tuition and fees fully covered for up to 4-years.">
                            <span className="tooltip-icon">ⓘ</span>
                        </Tooltip>
                        <input
                            type="checkbox"
                            checked={javelinaPromise}
                            onChange={e => setJavelinaPromise(e.target.checked)}
                            style={{ marginLeft: '1em' }}
                            disabled={
                                level !== "undergraduate" || hours < 12 || residency !== "resident"
                            }
                        />
                    </label>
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
                    <strong>Balance After Loans:</strong> ${balanceAfterLoans.toLocaleString()}
                </p>
                {javelinaPromise && (
                    <>
                        <p>
                            <strong>Javelina Promise Applied (Tuition & Fees):</strong> ${promiseApplied.toLocaleString()}
                        </p>
                        {housingType === 'dorm' && (
                            <p>
                                <strong>Javelina Promise Housing Discount:</strong> ${housingDiscount.toLocaleString()}
                            </p>
                        )}
                    </>
                )}
                <p>
                    <strong>Total Estimated Remaining Balance:</strong> ${balanceAfterPromise.toLocaleString()}
                </p>
                <p>
                    <em>*This estimate does not including indirect costs</em>
                </p>
                <p className="note">
                    If accepting student loans, don't forget to complete the Master Promissory Note (MPN) and Entrance Counseling at <a href="https://studentaid.gov" target="_blank" rel="noopener noreferrer">studentaid.gov</a>
                </p>
            </div>
        </div>
    );
};

export default AidEstimator;