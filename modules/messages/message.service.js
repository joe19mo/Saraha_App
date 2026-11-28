import * as dbService from "../../DB/db.service.js";
import messageModel from "../../DB/models/message.model.js";
import userModel from "../../DB/models/user.model.js";

export const createMessage = async (req, res, next) => {
  try {
    const { content, receiverId } = req.body;

    const receiver = await dbService.findOne({
      model: userModel,
      filter: {
        _id: receiverId,
        isConfirmed: { $exists: true, $eq: true },
      },
    });

    if (!receiver) {
      throw new Error("Receiver not found or email not confirmed", { cause: 404 });
    }

    const attachments = req.files?.length
      ? req.files.map((f) => f.path.replace(/\\/g, "/"))
      : undefined;

    const [message] = await dbService.create({
      model: messageModel,
      data: {
        content,
        receiverId,
        senderId: req.user?._id || null,
        attachments,
      },
    });

    return res.status(201).json({
      message: "Message sent successfully!",
      data: message,
    });
  } catch (error) {
    next(error);
  }
};

export const getUserMessages = async (req, res, next) => {
  try {
    const messages = await dbService.find({
      model: messageModel,
      filter: { receiverId: req.user._id },
      options: { sort: { createdAt: -1 } },
    });

    return res.status(200).json({
      message: "Done!",
      count: messages.length,
      messages,
    });
  } catch (error) {
    next(error);
  }
};
