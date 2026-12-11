import { useState, useEffect } from "react";
import Tooltip from "../Tooltip";
import '../aid-estimator.css'

// Utility function for formatting
function removeDecimalAndFormat(input) {
    const num = parseFloat(input?.toString().replace(/[$,]/g, "") || "0");
    if (isNaN(num)) return "0";
    return Math.trunc(num).toLocaleString();
}

// Only allow numbers
const handleNumberValueChange = (setter, e) => {
    const digitsOnly = e.target.value.replace(/\D/g, '');
    setter(digitsOnly);
};

const AidEstimator = ({
    directTotal = 0,
    tuitionFeeCost = 0,
    level = 'undergraduate',
    hours = 12,
    residency = "resident",
}) => {
    const [scholarships, setScholarships] = useState('');
    const [grantsFederal, setGrantsFederal] = useState('');
    const [grantsState, setGrantsState] = useState('');
    const [outsideScholarships, setOutsideScholarships] = useState('');
    const [subsidizedLoan, setSubsidizedLoan] = useState('');
    const [unsubsidizedLoan, setUnsubsidizedLoan] = useState('');
    const [javelinaPromise, setJavelinaPromise] = useState(false);

    // Eligibility: undergraduate, 12+ hours, resident
    const eligiblePromise = (
        level === "undergraduate" &&
        hours >= 12 &&
        residency === "resident"
    );

    useEffect(() => {
        if (!eligiblePromise && javelinaPromise) {
            setJavelinaPromise(false);
        }
    }, [eligiblePromise, javelinaPromise]);

    const num = val => {
        const n = parseFloat(val);
        return isNaN(n) ? 0 : n;
    };

    const giftAid =
        num(scholarships) +
        num(grantsFederal) +
        num(grantsState) +
        num(outsideScholarships);

    const studentLoans = num(subsidizedLoan) + num(unsubsidizedLoan);

    // Promise covers remaining tuition & fees after gift aid, not loans
    let tuitionFeesAfterGiftAid = tuitionFeeCost - giftAid;
    let promiseApplied = 0;
    if (javelinaPromise && tuitionFeesAfterGiftAid > 0) {
        promiseApplied = tuitionFeesAfterGiftAid;
        tuitionFeesAfterGiftAid = 0;
    }

    // Remaining balance
    const balanceAfterGiftAid = directTotal - giftAid;
    const balanceAfterPromise = balanceAfterGiftAid - promiseApplied;
    const balanceAfterLoans = balanceAfterPromise - studentLoans;

    // Return to zero if blurred empty
    const handleBlur = (setter, val) => {
        if (val === '' || isNaN(Number(val))) setter('0');
    };

    return (
        <div className="aid-estimator-wrapper">
            <h3>TAMUK Estimated Financial Aid Offer</h3>
            <form className="aid-estimator-form" onSubmit={e => e.preventDefault()}>
                <div className="aid-estimator-heading">
                    <p>Grants and Scholarships</p>
                </div>
                <div className="form-group">
                    <label htmlFor="scholarships">Institutional Scholarships (viewable in Scholarship Universe)</label>
                    <input
                        id="scholarships"
                        type="number"
                        min="0"
                        step="100"
                        inputMode="numeric"
                        value={scholarships}
                        onChange={e => handleNumberValueChange(setScholarships, e)}
                        onBlur={() => handleBlur(setScholarships, scholarships)}
                    />
                </div>
                <div className="form-group">
                    <label htmlFor="outside-scholarship">Outside/Private Scholarships</label>
                    <input
                        id='outside-scholarship'
                        type="number"
                        min="0"
                        step="100"
                        inputMode="numeric"
                        value={outsideScholarships}
                        onChange={e => handleNumberValueChange(setOutsideScholarships, e)}
                        onBlur={() => handleBlur(setOutsideScholarships, outsideScholarships)}
                    />
                </div>
                <div className="form-group">
                    <label htmlFor="fed-grant">Federal Grants (i.e. PELL/SEOG)</label>
                    <input
                        id='fed-grant'
                        type="number"
                        min="0"
                        step="100"
                        inputMode="numeric"
                        value={grantsFederal}
                        onChange={e => handleNumberValueChange(setGrantsFederal, e)}
                        onBlur={() => handleBlur(setGrantsFederal, grantsFederal)}
                    />
                </div>
                <div className="form-group">
                    <label htmlFor="state-grant">State Grant (i.e. TEXAS Grant)</label>
                    <input
                        id='state-grant'
                        type="number"
                        min="0"
                        step="100"
                        inputMode="numeric"
                        value={grantsState}
                        onChange={e => handleNumberValueChange(setGrantsState, e)}
                        onBlur={() => handleBlur(setGrantsState, grantsState)}
                    />
                </div>
                <div className="form-group jprom-checkbox">
                    <label htmlFor="jprom">
                        Javelina Promise+ (<a href="https://www.tamuk.edu/javelinapromise" title="More details about Javelina Promise+" target="_blank" rel="noopener noreferrer">More Details</a>)
                    </label>
                    <Tooltip text="First time in college (FTIC), transfer undergraduate students and current continuing undergraduate students who qualify for Javelina Promise+ will have their tuition and fees fully covered for up to 4-years.">
                        <span className="tooltip-icon">ⓘ</span>
                    </Tooltip>
                    <div style={{ margin: '0 auto' }}>
                        <input
                            id='jprom'
                            type="checkbox"
                            checked={javelinaPromise}
                            onChange={e => setJavelinaPromise(e.target.checked)}
                            disabled={!eligiblePromise}
                        />
                    </div>
                    {!eligiblePromise && (
                        <>
                            <div style={{ color: "#003399", fontSize: "0.93em", marginTop: "0.4em" }}>
                                Eligible only for undergraduate residents with 12+ hours.
                            </div>
                        </>
                    )}
                </div>
                <div className="aid-estimator-heading">
                    <p>Student Loans</p>
                </div>
                <div className="form-group">
                    <label htmlFor="subsidized-loan">Subsidized Loan</label>
                    <input
                        id='subsidized-loan'
                        type="number"
                        min="0"
                        step="100"
                        inputMode="numeric"
                        value={subsidizedLoan}
                        onChange={e => handleNumberValueChange(setSubsidizedLoan, e)}
                        onBlur={() => handleBlur(setSubsidizedLoan, subsidizedLoan)}
                    />
                </div>
                <div className="form-group">
                    <label htmlFor="unsubsidized-loan">Unsubsidized Loan</label>
                    <input
                        id='unsubsidized-loan'
                        type="number"
                        min="0"
                        step="100"
                        inputMode="numeric"
                        value={unsubsidizedLoan}
                        onChange={e => handleNumberValueChange(setUnsubsidizedLoan, e)}
                        onBlur={() => handleBlur(setUnsubsidizedLoan, unsubsidizedLoan)}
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
                                ${removeDecimalAndFormat(directTotal)}
                            </span>
                        </strong>
                    </li>
                </ul>
                <ul>
                    <li>
                        <span>
                            Total Gift Aid:
                        </span>
                        <span>
                            ${removeDecimalAndFormat(giftAid)}
                        </span>
                    </li>
                    <li className="subtotals">
                        <span>Balance After Gift Aid:</span>
                        <span>${removeDecimalAndFormat(balanceAfterGiftAid)}</span>
                    </li>
                </ul>
                {javelinaPromise && (
                    <>
                        <hr />
                        <ul>
                            <li>
                                <span>
                                    Javelina Promise+ Applied to Tuition & Fees:
                                </span>
                                <span>
                                    ${removeDecimalAndFormat(promiseApplied)}
                                </span>
                            </li>
                            <li className="subtotals">
                                <span>
                                    Balance After Javelina Promise+:
                                </span>
                                <span>
                                    ${removeDecimalAndFormat(balanceAfterPromise)}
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
                             ${removeDecimalAndFormat(studentLoans)}
                        </span>
                    </li>
                </ul>
                <p className="cost-total">
                    <strong>Estimated Remaining Balance:</strong> ${removeDecimalAndFormat(balanceAfterLoans)}
                </p>
                <p className="note">
                    If accepting student loans, don't forget to complete the <a href="https://studentaid.gov/mpn/">Master Promissory Note (MPN) </a>
                    and <a href="https://studentaid.gov/entrance-counseling">Entrance Counseling </a>
                    at <a href="https://studentaid.gov/mpn/" target="_blank" rel="noopener noreferrer">studentaid.gov</a>
                </p>
            </div>
        </div>
    );
};

export default AidEstimator;