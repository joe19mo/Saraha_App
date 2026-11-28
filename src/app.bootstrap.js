import express from "express";
import multer from "multer";
import ConnectionDB from "../DB/connectionDB.js";
import connectRedis from "./common/cache/redis.connection.js";
import userRouter from "../modules/users/user.controller.js";
import messageRouter from "../modules/messages/message.controller.js";
import { config } from "./config/config.js";
import cors from "cors";

const app = express();
const port = config.port;

await ConnectionDB();
await connectRedis();

const bootstrap = async () => {
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true })); 

  app.use("/uploads", express.static("uploads"));


  app.get("/", (req, res) =>
    res.status(200).json({ message: "welcome on saraha app :)" })
  );
  app.use("/users", userRouter);
  app.use("/messages", messageRouter);

  app.use("/{*path}", (req, res, next) => {
    next(
      new Error(`URL ${req.originalUrl} not found on this server!`, {
        cause: 404,
      })
    );
  });

  
  app.use((err, req, res, next) => {
    console.error(err);

   
    if (err instanceof multer.MulterError) {
      return res.status(400).json({
        message: "Multer upload error",
        error: err.message,
        field: err.field,
      });
    }

    return res
      .status(err.cause || 500)
      .json({ message: err.message, stack: err.stack });
  });

  app.listen(port, () =>
    console.log(`server is running on port ${port}......`)
  );
};

export default bootstrap;
