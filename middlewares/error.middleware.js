function notFound(req, res, next) {
  res.status(404).json({ success: false, message: `Route not found: ${req.originalUrl}` });
}
function errorHandler(err, req, res, next) {
  console.error(err);
  if (err.code === 11000) return res.status(409).json({ success: false, message: "A record with this value already exists" });
  if (err.name === "ValidationError") return res.status(400).json({ success: false, message: err.message });
  if (err.code === "LIMIT_FILE_SIZE") return res.status(400).json({ success: false, message: "Image must be 5 MB or smaller" });
  if (err.message === "Only image files are allowed") return res.status(400).json({ success: false, message: err.message });
  if (err.name === "CastError") return res.status(400).json({ success: false, message: "Invalid ID format" });
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || "Internal server error"
  });
}
module.exports = { notFound, errorHandler };
