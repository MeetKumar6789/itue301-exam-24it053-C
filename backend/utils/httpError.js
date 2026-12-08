// Creates an error with an HTTP status for the global error handler.
export function httpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}
