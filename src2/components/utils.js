// context/utils.js
export const normalizeHeaders = (data) =>
  data.map((row) => {
    const normalizedRow = {};
    for (const key in row) {
      normalizedRow[key.trim().toLowerCase()] =
        typeof row[key] === "string" ? row[key].trim() : row[key];
    }
    return normalizedRow;
  });

export function removeDecimalAndFormat(input) {
  const num = Math.round(input?.toString().replace(/[$,]/g, "") || "0");
  if (isNaN(num)) return "0";
  return Math.trunc(num).toLocaleString();
}

export function parseCurrency(value) {
  const numeric = parseFloat(value?.toString().replace(/[$,]/g, "") || "0");
  return Number.isFinite(numeric) ? numeric : 0;
}

export const formatCurrency = amt => `$${Math.round(Number(amt)).toLocaleString()}`;

export const tabList = [
  { id: "attendance", title: "Cost of Attendance" },
  { id: "aid", title: "Financial Aid" },
  { id: "plan", title: "Payment Plan" },
];
