import { useCalculator } from "../context/CalculatorContext";

function formatPaymentPlan({ payments, formatCurrency, downPayment, balanceAfterLoans }) {
    let section = `
    -----------------------------
    PAYMENT PLAN (After Finanacial Aid)
    -----------------------------
    `;
    if (!payments || payments.length === 0) {
        section += "No payment plan calculated (balance is zero or negative).\n";
        return section;
    }
    section += `Payment Percentage ${downPayment}% \n`
    payments.forEach((amt, idx) => {
        section += `Payment ${idx + 1}: ${idx === 0 ? formatCurrency(amt + 30) : formatCurrency(amt)}${idx === 0 ? " (includes $30 setup fee)" : ""}\n`;
    });
    section += `Total for Payment Plan: ${formatCurrency(balanceAfterLoans + 30)}\n`;
    return section;
}

function makeEmailBody({
    breakdown, directTotal, removeDecimalAndFormat,
    aidForm, giftAid, studentLoans,
    balanceAfterGiftAid, promiseApplied, balanceAfterPromise, balanceAfterLoans,
    formatCurrency,
    payments,
    downPayment,
    planTotal
}) {

    if (!breakdown) return "";

    let body =
        `TAMUK Estimated Financial Aid Offer\n`;
    body += "-----------------------------\n";
    body += "DIRECT COSTS:\n";
    body += "-----------------------------\n";
    //   Object.entries(breakdown.tuition).forEach(([key, value]) => {
    //     if (key !== "hours") {
    //       body += `- ${key}: $${removeDecimalAndFormat(value)}\n`;
    //     }
    //   });
    body += `- Tuition & Mandatory Fees: $${removeDecimalAndFormat(breakdown.tuition.total)}\n`;
    if (breakdown.residenceHall) {
        body += `- Residence Hall: $${removeDecimalAndFormat(breakdown.residenceHall)}\n`;
    }
    if (breakdown.mealPlan) {
        body += `- Meal Plan: $${removeDecimalAndFormat(breakdown.mealPlan)}\n`;
    }
    body += `Total Direct Costs: $${removeDecimalAndFormat(directTotal)}\n\n`;

    //   body += "Indirect Costs:\n";
    //   if (breakdown.foodHousing) {
    //     body += `- Food & Housing: $${removeDecimalAndFormat(breakdown.foodHousing)}\n`;
    //   }
    //   Object.entries(breakdown.additional).forEach(([key, value]) => {
    //     body += `- ${key}: $${removeDecimalAndFormat(value)}\n`;
    //   });
    //   body += `Total Indirect Costs: $${removeDecimalAndFormat(indirectTotal)}\n`;
    //   body += `Estimated Total Cost of Attendance: $${removeDecimalAndFormat(directTotal + indirectTotal)}\n\n`;

    // Aid Estimator Info
    body += "-----------------------------\n";
    body += "FINANCIAL AID OFFER:\n";
    body += "-----------------------------\n";
    if (aidForm.scholarships > 0) {
        body += `- Institutional Scholarships: ${formatCurrency(aidForm.scholarships)}\n`;
    }
    if (aidForm.outsideScholarships > 0) {
        body += `- Outside Scholarships: ${formatCurrency(aidForm.outsideScholarships)}\n`;
    }
    if (aidForm.grantsFederal > 0) {
        body += `- Federal Grants: ${formatCurrency(aidForm.grantsFederal)}\n`;
    }
    if (aidForm.grantsState > 0) {
        body += `- State Grants: ${formatCurrency(aidForm.grantsState)}\n`;
    }
    body += `- Javelina Promise+: ${aidForm.javelinaPromise ? "Applied" : "Not Applied"}\n`;
    if (aidForm.subsidizedLoan > 0) {
        body += `- Subsidized Loan: ${formatCurrency(aidForm.subsidizedLoan)}\n`;
    }
    if (aidForm.unsubsidizedLoan > 0) {
        body += `- Unsubsidized Loan: ${formatCurrency(aidForm.unsubsidizedLoan)}\n`;
    }
    body += `\nTotal Gift Aid: ${formatCurrency(giftAid)}\n`;
    body += `Balance After Gift Aid: ${formatCurrency(balanceAfterGiftAid)}\n\n`;

    if (promiseApplied > 0) {
        body += `Javelina Promise+ Applied: ${formatCurrency(promiseApplied)}\n`;
        body += `Balance After Promise+: ${formatCurrency(balanceAfterPromise)}\n\n`;
    }

    body += `Total Student Loans: ${formatCurrency(studentLoans)}\n`;
    body += `Estimated Remaining Balance: ${formatCurrency(balanceAfterLoans)}\n`;

    body += formatPaymentPlan({ payments, planTotal, formatCurrency, downPayment,balanceAfterLoans });

    return encodeURIComponent(body);
}

export function EmailCalculatorButton() {
    const {
        breakdown,
        directTotal,
        indirectTotal,
        removeDecimalAndFormat,
        aidForm,
        giftAid,
        studentLoans,
        balanceAfterGiftAid,
        promiseApplied,
        balanceAfterPromise,
        balanceAfterLoans,
        formatCurrency,
        payments,
        planTotal,
        downPayment
    } = useCalculator();


    if (!breakdown) return null;

    const subject = encodeURIComponent("My TAMUK Tuition & Aid Estimate");
    const body = makeEmailBody({
        breakdown,
        directTotal,
        indirectTotal,
        removeDecimalAndFormat,
        aidForm,
        giftAid,
        studentLoans,
        balanceAfterGiftAid,
        promiseApplied,
        balanceAfterPromise,
        balanceAfterLoans,
        formatCurrency,
        payments,
        planTotal,
        downPayment
    });

    return (
        <a
            href={`mailto:?subject=${subject}&body=${body}`}
            className="calculator-email-btn"
            style={{ display: 'inline-block', margin: '1em 0', padding: '0.7em 1.2em', textDecoration: 'none' }}
            aria-label="Email calculator results"
        >
            Email My Cost Breakdown & Aid Estimate
        </a>
    );
}