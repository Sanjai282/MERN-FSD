const notFound = (req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
};

const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);
  let status = err.status || 500;
  let message = err.message || "Internal server error";
  if (err.name === "ValidationError") {
    status = 400;
    message = "Validation failed";
  }
  if (err.code === 11000) {
    status = 409;
    message = "Email already exists";
  }
  const response = { success: false, message };
  if (err.name === "ValidationError") {
    response.errors = Object.values(err.errors).map((item) => item.message);
  }
  res.status(status).json(response);
};

module.exports = { notFound, errorHandler };
