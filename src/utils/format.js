export const formatMoney = (value, currency = "QAR") => {
  const amount = Number(value || 0);

  return `${currency} ${amount.toLocaleString(undefined, {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
};

export const formatNumber = (value) => {
  return Number(value || 0).toLocaleString();
};

export const formatDate = (value) => {
  if (!value) return "-";

  return new Intl.DateTimeFormat("en", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
};

export const formatStatus = (value) => {
  if (!value) return "Pending";

  return String(value)
    .replace(/-/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
};
