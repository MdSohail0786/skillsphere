const catchAsync = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

const sendSuccess = (res, statusCode, message, data = {}) => {
  res.status(statusCode).json({ success: true, message, ...data });
};

const sendPaginated = (res, statusCode, message, data, page, limit, total) => {
  res.status(statusCode).json({
    success: true,
    message,
    data,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / limit),
    },
  });
};

module.exports = catchAsync;
module.exports.sendSuccess = sendSuccess;
module.exports.sendPaginated = sendPaginated;
