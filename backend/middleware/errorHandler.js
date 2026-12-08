// Sends structured errors without exposing internal stack traces.
function errorHandler(error, _request, response, _next) {
  let status = 500;
  let message = "Internal server error";
  let errors;

  if (error.name === "ValidationError") {
    status = 400;
    message = "Validation failed";
    errors = Object.values(error.errors).map(
      (validationError) => validationError.message,
    );
  } else if (error.name === "CastError") {
    status = 400;
    message = `Invalid ${error.path}`;
  } else if (error.code === 11000) {
    status = 409;
    message = error.keyPattern?.email
      ? "Email already registered"
      : "A record with these details already exists";
  } else if (
    Number.isInteger(error.status) &&
    error.status >= 400 &&
    error.status < 500
  ) {
    status = error.status;
    message = error.message;
  }

  if (status === 500) {
    console.error(error.message);
  }

  response.status(status).json({
    success: false,
    message,
    ...(errors && { errors }),
  });
}

export default errorHandler;
