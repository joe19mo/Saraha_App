import joi from "joi";
import { regexPatterns } from "../../src/common/utils/regex.js";

export const createMessageSchema = {
  body: joi.object({
    content: joi.string().min(1).max(2000).required().messages({
      "any.required": "Message content is required",
      "string.min": "Message content cannot be empty",
      "string.max": "Message content must not exceed 2000 characters",
    }),
    receiverId: joi.string().pattern(regexPatterns.mongoId).required().messages({
      "any.required": "receiverId is required",
      "string.pattern.base": "receiverId must be a valid MongoDB ObjectId",
    }),
  }),
};
