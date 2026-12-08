// Sends structured errors without exposing internal stack traces.
function errorHandler(error, _request, response, _next) {
  const status =
    error.code === 11000
      ? 409
      : Number.isInteger(error.status) && error.status >= 400 && error.status < 500
        ? error.status
        : error.name === "ValidationError"
          ? 400
          : 500;
  const message =
    status === 500
      ? "Internal server error"
      : error.code === 11000
        ? "A record with these details already exists"
        : error.message;

  if (status === 500) {
    console.error(error.message);
  }

  response.status(status).json({ success: false, message });
}

export default errorHandler;
