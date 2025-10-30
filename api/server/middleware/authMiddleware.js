import { verifyAccessToken } from "../helpers/jwtHelper.js";
import { createError } from "../helpers/createError.js";

/**
 * Middleware to verify JWT token
 * Protects routes that require authentication
 */
export const authenticateToken = (req, res, next) => {
  try {
    // Get token from Authorization header
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1]; // Bearer TOKEN

    // If no token provided
    if (!token) {
      return next(createError(401, "Access token required"));
    }

    // Verify token
    const decoded = verifyAccessToken(token);

    // Attach user info to request object
    req.user = {
      userId: decoded.userId,
      username: decoded.username,
      role: decoded.role || "user",
    };

    next();
  } catch (error) {
    console.error("Token verification error:", error.message);

    if (error.message === "Token expired") {
      return next(createError(401, "Token expired. Please login again."));
    } else if (error.message === "Invalid token") {
      return next(createError(401, "Invalid token. Please login again."));
    }

    return next(createError(401, "Authentication failed"));
  }
};

/**
 * Optional authentication - doesn't fail if no token
 * Useful for routes that work for both authenticated and non-authenticated users
 */
export const optionalAuth = (req, res, next) => {
  try {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    if (token) {
      try {
        const decoded = verifyAccessToken(token);
        req.user = {
          userId: decoded.userId,
          username: decoded.username,
          role: decoded.role || "user",
        };
      } catch (error) {
        // Token invalid but we don't fail - just continue without user
        console.log("Optional auth: Invalid token, continuing without user");
      }
    }

    next();
  } catch (error) {
    next();
  }
};

/**
 * Role-based authorization middleware
 * @param {Array} allowedRoles - Array of roles that can access the route
 */
export const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(createError(401, "Authentication required"));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        createError(403, "You do not have permission to access this resource")
      );
    }

    next();
  };
};
