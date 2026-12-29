const ApiError = require('../utils/apiError');

const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body ?? {});
  if (!result.success) {
    const message = result.error.issues
      .map((issue) => `${issue.path.join('.') || 'body'}: ${issue.message}`)
      .join('; ');
    return next(new ApiError(400, `Validation failed: ${message}`, result.error.issues));
  }
  req.body = result.data;
  next();
};

module.exports = validate;
