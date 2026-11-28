import { Router } from "express";
import * as US from "./user.service.js";
import { authentication } from "../../src/common/middleware/authentication.js";
import { authorization } from "../../src/common/middleware/authorization.js";
import { Validation } from "../../src/common/middleware/validation.js";
import { diskUpload, memoryUpload } from "../../src/common/middleware/multer.js";
import {
  signUpSchema,
  signInSchema,
  updateProfileSchema,
  fileValidationSchema,
  refreshTokenSchema,
  shareProfileSchema,
  validateIdSchema,
  updatePasswordSchema,
  revokeTokenSchema,
  cacheStringSchema,
  cacheHashSchema,
  cacheListSchema,
  cacheSetSchema,
  cacheKeySchema,
  sendOtpSchema,
  confirmEmailSchema,
  resendOtpSchema,
  forgetPasswordSchema,
  resetPasswordSchema,
} from "./user.validation.js";

const userRouter = Router();

userRouter.post(
  "/signUp",
  diskUpload({ folder: "users/profiles", allowed: "image" }).single("profileImage"),
  Validation(signUpSchema),
  US.signUp
);


userRouter.post("/signUp/Gmail", US.signUpWithGmail);


userRouter.post("/signIn", Validation(signInSchema), US.signIn);


userRouter.post(
  "/profile",
  authentication,
  authorization(["admin", "user"]),
  US.getProfile
);


userRouter.patch(
  "/profile",
  authentication,
  authorization(["admin", "user"]),
  diskUpload({ folder: "users/covers", allowed: "image" }).fields([
    { name: "profileImage", maxCount: 1 },
    { name: "coverImages", maxCount: 5 },
  ]),
  Validation(updateProfileSchema),
  US.updateProfile
);


userRouter.post(
  "/uploadDocs",
  authentication,
  memoryUpload({ allowed: "document" }).array("docs", 3),
  US.uploadDocs
);


userRouter.post(
  "/file/validate",
  authentication,
  authorization(["admin", "user"]),
  diskUpload({ folder: "users/temp", allowed: "image" }).single("file"),
  Validation(fileValidationSchema),
  US.fileValidation
);

userRouter.post(
  "/auth/refresh-token",
  Validation(refreshTokenSchema),
  US.refreshToken
);

userRouter.get(
  "/share/:userId",
  Validation(shareProfileSchema),
  US.shareProfile
);

userRouter.post(
  "/validate-id",
  authentication,
  authorization(["admin", "user"]),
  Validation(validateIdSchema),
  US.validateId
);

userRouter.patch(
  "/update-password",
  authentication,
  authorization(["admin", "user"]),
  Validation(updatePasswordSchema),
  US.updatePassword
);

userRouter.post(
  "/auth/logout-all",
  authentication,
  authorization(["admin", "user"]),
  US.logoutFromAllDevices
);

userRouter.post(
  "/auth/revoke-token",
  authentication,
  authorization(["admin", "user"]),
  Validation(revokeTokenSchema),
  US.revokeToken
);

userRouter.get(
  "/cache/info",
  authentication,
  authorization(["admin"]),
  US.cacheIntro
);

userRouter.post(
  "/cache/string",
  authentication,
  authorization(["admin", "user"]),
  Validation(cacheStringSchema),
  US.cacheSetString
);

userRouter.get(
  "/cache/string/:key",
  authentication,
  authorization(["admin", "user"]),
  Validation(cacheKeySchema),
  US.cacheGetString
);

userRouter.patch(
  "/cache/string/:key/increment",
  authentication,
  authorization(["admin", "user"]),
  Validation(cacheKeySchema),
  US.cacheIncrement
);

userRouter.post(
  "/cache/hash",
  authentication,
  authorization(["admin", "user"]),
  Validation(cacheHashSchema),
  US.cacheSetHash
);

userRouter.get(
  "/cache/hash/:key",
  authentication,
  authorization(["admin", "user"]),
  Validation(cacheKeySchema),
  US.cacheGetHash
);

userRouter.post(
  "/cache/list",
  authentication,
  authorization(["admin", "user"]),
  Validation(cacheListSchema),
  US.cachePushToList
);

userRouter.get(
  "/cache/list/:key",
  authentication,
  authorization(["admin", "user"]),
  Validation(cacheKeySchema),
  US.cacheGetList
);

userRouter.delete(
  "/cache/list/:key/pop",
  authentication,
  authorization(["admin", "user"]),
  Validation(cacheKeySchema),
  US.cachePopFromList
);

userRouter.post(
  "/cache/set",
  authentication,
  authorization(["admin", "user"]),
  Validation(cacheSetSchema),
  US.cacheAddToSet
);

userRouter.get(
  "/cache/set/:key",
  authentication,
  authorization(["admin", "user"]),
  Validation(cacheKeySchema),
  US.cacheGetSet
);

userRouter.delete(
  "/cache/set",
  authentication,
  authorization(["admin", "user"]),
  Validation(cacheSetSchema),
  US.cacheRemoveFromSet
);

userRouter.delete(
  "/cache/:key",
  authentication,
  authorization(["admin", "user"]),
  Validation(cacheKeySchema),
  US.cacheDeleteKey
);

userRouter.post(
  "/auth/logout-cache",
  authentication,
  authorization(["admin", "user"]),
  US.logoutAndClearCache
);

userRouter.post(
  "/auth/send-otp",
  Validation(sendOtpSchema),
  US.sendOtp
);

userRouter.post(
  "/auth/confirm-email",
  Validation(confirmEmailSchema),
  US.confirmEmail
);

userRouter.post(
  "/auth/resend-otp",
  Validation(resendOtpSchema),
  US.resendOtp
);

userRouter.post(
  "/auth/forget-password",
  Validation(forgetPasswordSchema),
  US.forgetPassword
);

userRouter.patch(
  "/auth/reset-password",
  Validation(resetPasswordSchema),
  US.resetPassword
);


export default userRouter;
