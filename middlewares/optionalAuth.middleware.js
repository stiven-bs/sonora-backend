const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Public song endpoints remain public; a valid token adds per-user like state.
module.exports = async function optionalAuth(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    if (header.startsWith("Bearer ")) {
      const decoded = jwt.verify(header.slice(7), process.env.JWT_SECRET);
      req.user = await User.findById(decoded.userId);
    }
  } catch (error) {
    // Ignore invalid optional credentials instead of blocking public browsing.
  }
  next();
};
