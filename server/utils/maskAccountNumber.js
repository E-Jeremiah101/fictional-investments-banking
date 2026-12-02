const maskAccountNumber = (accountNumber) => {
  const value = String(accountNumber || "").replace(/\s/g, "");
  if (!value) return "";
  if (value.length <= 4) return "****";
  return `${"*".repeat(value.length - 4)}${value.slice(-4)}`;
};

export default maskAccountNumber;
