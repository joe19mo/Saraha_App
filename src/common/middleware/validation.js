import joi from "joi";

const joiWithBuffer = joi.extend((joi) => ({
  type: "object",
  base: joi.object(),
  messages: { "object.fileRequired": "{{#label}} is required" },
}));

/**
 * Validation middleware factory
 * @param {Object} schema  — 
 * 
 */
export const Validation = (schema) => {
  return (req, res, next) => {
    const errors = [];

   
    if (schema.body) {
      const { error } = schema.body.validate(req.body, { abortEarly: false });
      if (error) errors.push(...error.details.map((d) => d.message));
    }

  
    if (schema.params) {
      const { error } = schema.params.validate(req.params, {
        abortEarly: false,
      });
      if (error) errors.push(...error.details.map((d) => d.message));
    }

    
    if (schema.query) {
      const { error } = schema.query.validate(req.query, {
        abortEarly: false,
      });
      if (error) errors.push(...error.details.map((d) => d.message));
    }

    
    if (schema.file) {
      const { error } = schema.file.validate(req.file, { abortEarly: false });
      if (error) errors.push(...error.details.map((d) => d.message));
    }

   
    if (schema.files) {
      const { error } = schema.files.validate(req.files, {
        abortEarly: false,
      });
      if (error) errors.push(...error.details.map((d) => d.message));
    }

    if (errors.length) {
      return res
        .status(400)
        .json({ message: "Validation error", errors });
    }

    next();
  };
};