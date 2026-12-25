const EMAIL_IN_USE = 'An employee with this email already exists';

/**
 * Express route wrapper: forwards rejected async handlers to the error
 * middleware instead of crashing the process.
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

/** Handles requests that did not match any route. */
const notFoundHandler = (req, res) => {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
};

/** Central error handler: MongoDB errors become clean JSON responses. */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let status = err.status || err.statusCode || 500;

  // Duplicate key (unique email index) -> client error, not server error.
  if (err.code === 11000) {
    status = 400;
    return res.status(status).json({ success: false, message: EMAIL_IN_USE, field: 'email' });
  }

  // Mongoose validation errors -> 400 with per-field messages.
  if (err.name === 'ValidationError' && err.errors) {
    const errors = {};
    Object.values(err.errors).forEach((e) => {
      errors[e.path] = e.message;
    });
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  // Malformed ObjectId in a route parameter.
  if (err.name === 'CastError') {
    status = 400;
    return res.status(status).json({ success: false, message: `Invalid value for ${err.path}` });
  }

  if (status >= 500) {
    console.error(err.stack || err.message);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }

  res.status(status).json({ success: false, message: err.message || 'Request failed' });
};

module.exports = { asyncHandler, notFoundHandler, errorHandler };
