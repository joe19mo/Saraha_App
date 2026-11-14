import joi from "joi";


export const signUpSchema = {
  body: joi.object({
    fName: joi
      .string()
      .alphanum()
      .min(2)
      .max(20)
      .required()
      .messages({
        "any.required": "fName is required",
        "string.min": "fName is too short (min 2)",
        "string.max": "fName is too long (max 20)",
      }),
    lName: joi.string().min(2).max(20).required(),
    email: joi
      .string()
      .email({ minDomainSegments: 2, maxDomainSegments: 2 })
      .required(),
    password: joi.string().min(6).required(),
    cPassword: joi.string().valid(joi.ref("password")).required().messages({
      "any.only": "cPassword must match password",
    }),
    gender: joi.string().valid("male", "female").required(),
    age: joi.number().min(18).max(60).optional(),
    phone: joi.string().optional(),
  }),

  
  file: joi
    .object({
      fieldname: joi.string().required(),
      originalname: joi.string().required(),
      mimetype: joi
        .string()
        .valid("image/jpeg", "image/png", "image/gif", "image/webp")
        .required()
        .messages({ "any.only": "Profile image must be jpeg, png, gif, or webp" }),
      size: joi.number().max(5 * 1024 * 1024).messages({
        "number.max": "File size must not exceed 5MB",
      }),
    })
    .unknown(true) 
    .optional(),
};

export const signInSchema = {
  body: joi.object({
    email: joi
      .string()
      .email({ minDomainSegments: 2, maxDomainSegments: 2 })
      .required(),
    password: joi.string().required(),
  }),
};


export const updateProfileSchema = {
  body: joi.object({
    fName: joi.string().alphanum().min(2).max(20).optional(),
    lName: joi.string().min(2).max(20).optional(),
    age: joi.number().min(18).max(60).optional(),
    phone: joi.string().optional(),
    gender: joi.string().valid("male", "female").optional(),
  }),

  files: joi
    .object({
      profileImage: joi
        .array()
        .items(
          joi.object({
            mimetype: joi
              .string()
              .valid("image/jpeg", "image/png", "image/webp")
              .required(),
            size: joi.number().max(5 * 1024 * 1024),
          }).unknown(true)
        )
        .max(1)
        .optional(),
      coverImages: joi
        .array()
        .items(
          joi.object({
            mimetype: joi
              .string()
              .valid("image/jpeg", "image/png", "image/webp")
              .required(),
            size: joi.number().max(5 * 1024 * 1024),
          }).unknown(true)
        )
        .max(5)
        .optional(),
    })
    .optional(),
};