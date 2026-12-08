// Formats an ISO date without converting it through a timezone.
export function formatDate(isoString) {
  const [year, month, day] = isoString.slice(0, 10).split("-");
  return `${day}/${month}/${year}`;
}

// Applies the video-visit discount to the consultation fee.
export function calcFee(consultationFee, visitType) {
  return visitType === "video"
    ? Math.round(consultationFee * 0.8)
    : consultationFee;
}
