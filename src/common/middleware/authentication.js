import jwt from "jsonwebtoken";
import * as dbService from "../../../DB/db.service.js";
import userModel from "../../../DB/models/user.model.js";
import { config } from "../../config/config.js";

export const authentication = async (req, res, next) => {
  try {
    const { authorization } = req.headers;

    if (!authorization) {
      throw new Error("authorization header is required :(", { cause: 400 });
    }

  
    const token = authorization.startsWith("Bearer ")
      ? authorization.split(" ")[1]
      : authorization;

    const decoded = jwt.verify(token, config.jwt.accessSecret);

    if (!decoded?.id) {
      throw new Error("Invalid token", { cause: 400 });
    }

    const user = await dbService.findOne({
      model: userModel,
      filter: { _id: decoded.id },
    });

    if (!user) {
      throw new Error("User not found :(", { cause: 404 });
    }

    if (user.changeCredentialTime) {
      const tokenIssuedAt = decoded.iat * 1000; 
      if (tokenIssuedAt < user.changeCredentialTime.getTime()) {
        throw new Error("Token expired due to credential change, please login again", { cause: 401 });
      }
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};
