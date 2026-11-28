import joi from "joi";
import { regexPatterns } from "../../src/common/utils/regex.js";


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


export const fileValidationSchema = {
  file: joi
    .object({
      fieldname: joi.string().required(),
      originalname: joi.string().required(),
      mimetype: joi
        .string()
        .valid(
          "image/jpeg",
          "image/png",
          "image/gif",
          "image/webp",
          "application/pdf",
          "application/msword"
        )
        .required()
        .messages({
          "any.only": "File type not allowed. Allowed: jpeg, png, gif, webp, pdf, doc",
        }),
      size: joi
        .number()
        .max(10 * 1024 * 1024)
        .required()
        .messages({ "number.max": "File size must not exceed 10MB" }),
    })
    .unknown(true)
    .required()
    .messages({ "any.required": "File is required" }),
};


export const refreshTokenSchema = {
  body: joi.object({
    refreshToken: joi.string().required().messages({
      "any.required": "refreshToken is required",
    }),
  }),
};

export const shareProfileSchema = {
  params: joi.object({
    userId: joi.string().required().messages({
      "any.required": "userId param is required",
    }),
  }),
};

export const validateIdSchema = {
  body: joi.object({
    nationalId: joi
      .string()
      .pattern(/^[0-9]{14}$/)
      .required()
      .messages({
        "any.required": "nationalId is required",
        "string.pattern.base": "nationalId must be exactly 14 digits",
      }),
  }),
};

export const updatePasswordSchema = {
  body: joi.object({
    oldPassword: joi.string().required().messages({
      "any.required": "oldPassword is required",
    }),
    newPassword: joi.string().min(6).required().messages({
      "any.required": "newPassword is required",
      "string.min": "newPassword must be at least 6 characters",
    }),
    cNewPassword: joi
      .string()
      .valid(joi.ref("newPassword"))
      .required()
      .messages({
        "any.only": "cNewPassword must match newPassword",
        "any.required": "cNewPassword is required",
      }),
  }),
};

export const revokeTokenSchema = {
  body: joi.object({
    refreshToken: joi.string().required().messages({
      "any.required": "refreshToken is required",
    }),
  }),
};

export const cacheStringSchema = {
  body: joi.object({
    key: joi.string().min(1).max(255).required().messages({
      "any.required": "key is required",
    }),
    value: joi.alternatives().try(joi.string(), joi.number()).required().messages({
      "any.required": "value is required",
    }),
    expiresIn: joi.number().integer().min(1).optional().messages({
      "number.min": "expiresIn must be at least 1 second",
    }),
  }),
};


export const cacheHashSchema = {
  body: joi.object({
    key: joi.string().min(1).max(255).required().messages({
      "any.required": "key is required",
    }),
    data: joi.object().required().messages({
      "any.required": "data object is required",
    }),
    expiresIn: joi.number().integer().min(1).optional(),
  }),
};

export const cacheListSchema = {
  body: joi.object({
    key: joi.string().min(1).max(255).required().messages({
      "any.required": "key is required",
    }),
    value: joi.string().required().messages({
      "any.required": "value is required",
    }),
    direction: joi.string().valid("left", "right").default("right").optional(),
  }),
};
export const cacheSetSchema = {
  body: joi.object({
    key: joi.string().min(1).max(255).required().messages({
      "any.required": "key is required",
    }),
    members: joi.array().items(joi.string()).min(1).required().messages({
      "any.required": "members array is required",
      "array.min": "members must have at least 1 item",
    }),
  }),
};

export const cacheKeySchema = {
  params: joi.object({
    key: joi.string().min(1).max(255).required().messages({
      "any.required": "key param is required",
    }),
  }),
};

export const sendOtpSchema = {
  body: joi.object({
    email: joi.string().pattern(regexPatterns.email).required().messages({
      "any.required": "email is required",
      "string.pattern.base": "Invalid email format",
    }),
  }),
};

export const confirmEmailSchema = {
  body: joi.object({
    email: joi.string().pattern(regexPatterns.email).required().messages({
      "any.required": "email is required",
      "string.pattern.base": "Invalid email format",
    }),
    otp: joi.string().pattern(regexPatterns.otp).required().messages({
      "any.required": "otp is required",
      "string.pattern.base": "otp must be exactly 6 digits",
    }),
  }),
};

export const resendOtpSchema = {
  body: joi.object({
    email: joi.string().pattern(regexPatterns.email).required().messages({
      "any.required": "email is required",
      "string.pattern.base": "Invalid email format",
    }),
  }),
};

export const forgetPasswordSchema = {
  body: joi.object({
    email: joi.string().pattern(regexPatterns.email).required().messages({
      "any.required": "email is required",
      "string.pattern.base": "Invalid email format",
    }),
  }),
};

export const resetPasswordSchema = {
  body: joi.object({
    email: joi.string().pattern(regexPatterns.email).required().messages({
      "any.required": "email is required",
      "string.pattern.base": "Invalid email format",
    }),
    otp: joi.string().pattern(regexPatterns.otp).required().messages({
      "any.required": "otp is required",
      "string.pattern.base": "otp must be exactly 6 digits",
    }),
    newPassword: joi.string().pattern(regexPatterns.password).required().messages({
      "any.required": "newPassword is required",
      "string.pattern.base":
        "Password must be at least 8 characters and include uppercase, lowercase, number, and special character",
    }),
    cNewPassword: joi
      .string()
      .valid(joi.ref("newPassword"))
      .required()
      .messages({
        "any.only": "cNewPassword must match newPassword",
        "any.required": "cNewPassword is required",
      }),
  }),
};
