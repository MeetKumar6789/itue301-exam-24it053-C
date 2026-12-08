// Restricts a route to the listed authenticated roles.
function authorize(...roles) {
  return function checkRole(request, response, next) {
    if (!request.user) {
      return response
        .status(401)
        .json({ success: false, message: "Authentication required" });
    }
    if (!roles.includes(request.user.role)) {
      return response
        .status(403)
        .json({ success: false, message: "Forbidden" });
    }
    return next();
  };
}

export default authorize;
