// const jwt = require("jsonwebtoken");
// const { AppError } = require("../utils/errorHandler");

// const authenticate = (req, res, next) => {
//   try {
//     const token = req.headers.authorization?.split(" ")[1];

//     if (!token) {
//       return next(new AppError("No token provided", 401));
//     }

//     const decoded = jwt.verify(token, process.env.JWT_SECRET);
//     req.user = decoded;
//     next();
//   } catch (error) {
//     next(new AppError("Invalid token", 401));
//   }
// };

// const authorize = (...roles) => {
//   return (req, res, next) => {
//     if (!roles.includes(req.user.role)) {
//       return next(new AppError("Access denied", 403));
//     }
//     next();
//   };
// };

// module.exports = { authenticate, authorize };

const jwt = require("jsonwebtoken");
const TokenBlacklist = require("../models/TokenBlacklist");
const { AppError } = require("../utils/errorHandler");

const authenticate = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      return next(new AppError("No token provided", 401));
    }

    // Check if token is blacklisted
    const isBlacklisted = await TokenBlacklist.isBlacklisted(token);
    if (isBlacklisted) {
      return next(
        new AppError("Token has been revoked. Please login again", 401)
      );
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    req.token = token; // Store token for logout
    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return next(new AppError("Token has expired. Please login again", 401));
    }
    next(new AppError("Invalid token", 401));
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(new AppError("Access denied", 403));
    }
    next();
  };
};

module.exports = { authenticate, authorize };
