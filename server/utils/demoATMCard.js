import { randomInt } from "node:crypto";

const hasValidLuhnChecksum = (number) =>
  [...number].reverse().reduce((sum, character, index) => {
    let digit = Number(character);
    if (index % 2 === 1) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    return sum + digit;
  }, 0) %
    10 ===
  0;

// Generate a 16-digit number that passes the Luhn check.
const createDemoCardNumber = () => {
  // 15 random digits, then compute the check digit.
  const digits = Array.from({ length: 15 }, () => randomInt(10));

  // Luhn check digit: double every second digit from the right (the 15 we have).
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    // Position from the right: index 0 in `digits` is 2nd-from-right in the final number.
    let d = digits[digits.length - 1 - i];
    if (i % 2 === 0) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
  }
  const checkDigit = (10 - (sum % 10)) % 10;

  return `${digits.join("")}${checkDigit}`;
};

const createDemoCardExpiry = () => {
  const monthOffset = randomInt(36, 61);
  const now = new Date();
  const totalMonth = now.getUTCMonth() + monthOffset;
  const month = (totalMonth % 12) + 1;
  const year = now.getUTCFullYear() + Math.floor(totalMonth / 12);
  return `${String(month).padStart(2, "0")}/${String(year).slice(-2)}`;
};

export const createDemoATMCardDetails = () => ({
  demoCardNumber: createDemoCardNumber(),
  demoCardExpiry: createDemoCardExpiry(),
  demoCardCcv: String(randomInt(1000)).padStart(3, "0"),
});
  