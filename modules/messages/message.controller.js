import { Router } from "express";
import * as MS from "./message.service.js";
import { authentication } from "../../src/common/middleware/authentication.js";
import { Validation } from "../../src/common/middleware/validation.js";
import { diskUpload } from "../../src/common/middleware/multer.js";
import { createMessageSchema } from "./message.validation.js";

const messageRouter = Router();

messageRouter.post(
  "/",
  diskUpload({ folder: "messages/attachments", allowed: "image" }).array("attachments", 3),
  Validation(createMessageSchema),
  MS.createMessage
);

messageRouter.get(
  "/",
  authentication,
  MS.getUserMessages
);

export default messageRouter;
