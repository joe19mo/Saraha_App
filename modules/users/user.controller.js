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

export default userRouter;