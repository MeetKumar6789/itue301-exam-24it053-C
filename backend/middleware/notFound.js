// Returns a structured 404 response for unmatched routes.
function notFound(_request, response) {
  response.status(404).json({ success: false, message: "Route not found" });
}

export default notFound;
