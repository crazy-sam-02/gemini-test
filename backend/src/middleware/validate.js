const Joi = require('joi');

function validate(schema) {
  return async (req, res, next) => {
    try {
      const value = await schema.validateAsync(req.body, {
        abortEarly: false,
        stripUnknown: true
      });
      req.validatedBody = value;
      next();
    } catch (err) {
      if (err && err.isJoi) {
        const details = err.details.map(d => ({
          path: d.path.join('.'),
          message: d.message
        }));
        return res.status(400).json({
          error: 'Validation error',
          details
        });
      }
      next(err);
    }
  };
}

module.exports = validate;
