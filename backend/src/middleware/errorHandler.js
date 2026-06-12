function notFoundHandler(req, res, next) {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
}

function errorHandler(err, req, res, next) {
  const isJsonSyntaxError =
    err instanceof SyntaxError && err.status === 400 && "body" in err;
  const statusCode = isJsonSyntaxError ? 400 : err.statusCode || 500;
  const message = statusCode === 500 ? "Internal server error" : err.message;

  if (res.headersSent) {
    return next(err);
  }

  return res.status(statusCode).json({
    error: message
  });
}

module.exports = {
  notFoundHandler,
  errorHandler
};
