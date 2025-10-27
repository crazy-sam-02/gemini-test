function errorHandler(err, req, res, next) {
  console.error('❌ Error:', err.message || err);
  if (res.headersSent) return next(err);

  const status = err.status || 500;
  res.status(status).json({
    error: err.message || 'Server error',
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
}

module.exports = errorHandler;
