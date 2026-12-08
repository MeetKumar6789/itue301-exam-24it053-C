export function formatDate(isoString) {
  const [year, month, day] = isoString.slice(0, 10).split("-");
  return `${day}/${month}/${year}`;
}

export function calcFee(consultationFee, visitType) {
  return visitType === "video"
    ? Math.round(consultationFee * 0.8)
    : consultationFee;
}
