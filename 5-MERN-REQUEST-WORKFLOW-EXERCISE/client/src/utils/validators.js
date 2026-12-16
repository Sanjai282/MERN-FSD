export const LOAN_TYPES = ["HOME", "PERSONAL", "EDUCATION", "VEHICLE"];

export function validateRequest(values) {
  const errors = {};
  if (!LOAN_TYPES.includes(values.loanType)) errors.loanType = "Loan type is required";
  if (values.amount === "" || !Number.isFinite(Number(values.amount))) {
    errors.amount = "Amount is required";
  } else if (Number(values.amount) < 10000 || Number(values.amount) > 10000000) {
    errors.amount = "Amount must be from 10000 to 10000000";
  }
  const tenure = Number(values.tenureMonths);
  if (values.tenureMonths === "" || !Number.isInteger(tenure) || tenure < 6 || tenure > 360) {
    errors.tenureMonths = "Tenure must be a whole number from 6 to 360";
  }
  const purpose = (values.purpose || "").trim();
  if (purpose.length < 10 || purpose.length > 200) {
    errors.purpose = "Purpose must be 10 to 200 characters";
  }
  return errors;
}
