// Forwards rejected async route handlers to Express error middleware.
export function asyncHandler(handler) {
  return function handleAsyncRoute(request, response, next) {
    Promise.resolve(handler(request, response, next)).catch(next);
  };
}
