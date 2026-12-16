const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_RE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,}$/;

export function validateName(name) {
  if (!name.trim()) return "Name is required";
  return "";
}

export function validateEmail(email) {
  if (!email.trim()) return "Email is required";
  if (!EMAIL_RE.test(email.trim())) return "Enter a valid email address";
  return "";
}

export function validatePassword(password) {
  if (!password) return "Password is required";
  if (!PASSWORD_RE.test(password)) {
    return "Password needs 8+ characters, an uppercase letter, a lowercase letter and a special character";
  }
  return "";
}

export function validateAge(age) {
  if (age === "" || age === null || age === undefined) return "Age is required";
  const n = Number(age);
  if (!Number.isInteger(n)) return "Age must be a whole number";
  if (n < 18) return "You must be 18 or older";
  return "";
}