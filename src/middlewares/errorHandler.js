const errorHandler = (err, req, res, next) => {
  let status = err.status || (res.statusCode !== 200 ? res.statusCode : 500);
  let message = err.message || 'Server error';

  // multer errors (file too big, wrong field name ...)
  if (err.name === 'MulterError') {
    status = 400;
    message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'File is too large, the maximum is 5MB'
        : err.message;
  }

  // wrong id format
  if (err.name === 'CastError') {
    status = 400;
    message = 'Invalid value for ' + err.path;
  }

  // mongoose validation
  if (err.name === 'ValidationError') {
    status = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(', ');
  }

  // bad json body
  if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'Invalid JSON body';
  }

  if (status === 500) {
    console.log('Server error: ' + err.message);
  }

  res.status(status).json({
    success: false,
    message,
  });
};

module.exports = errorHandler;
