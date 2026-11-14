import * as dbService from "../../DB/db.service.js";
import userModel from "../../DB/models/user.model.js";
import { Encrypt, Decrypt } from "../../src/common/security/encrypt.js";
import { Hash, Compare } from "../../src/common/security/hash.js";
import jwt from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";

const client = new OAuth2Client();


export const signUp = async (req, res, next) => {
  try {
    const { fName, lName, email, password, age, gender, phone } = req.body;

    const emailExist = await dbService.findOne({
      model: userModel,
      filter: { email: email.toLowerCase() },
    });
    if (emailExist) {
      throw new Error("Email already exists", { cause: 409 });
    }

  
    const profileImage = req.file ? req.file.path.replace(/\\/g, "/") : undefined;

    const user = await dbService.create({
      model: userModel,
      data: {
        fName,
        lName,
        email,
        password: await Hash(password),
        age,
        gender,
        phone: phone ? Encrypt(phone) : undefined,
        profileImage,
      },
    });

    return res.status(201).json({ message: "Done!", user });
  } catch (error) {
    next(error);
  }
};


export const signUpWithGmail = async (req, res, next) => {
  try {
    const { idToken } = req.body;

    if (!idToken) {
      throw new Error("idToken is required", { cause: 400 });
    }

    const decoded = await client.verifyIdToken({
      idToken,
      audience: process.env.WEB_CLIENT_ID,
    });

    const { family_name, given_name, picture, email_verified, email } =
      decoded.getPayload();

    let user = await dbService.findOne({
      model: userModel,
      filter: { email: email.toLowerCase() },
    });

    if (!user) {
      user = await dbService.create({
        model: userModel,
        data: {
          fName: given_name,
          lName: family_name,
          email,
          profileImage: picture,
          provider: "google",
          isConfirmed: email_verified,
        },
      });
    }

    const access_token = jwt.sign({ id: user._id }, "yousef123", {
      expiresIn: 60 * 5,
    });

    const refresh_token = jwt.sign({ id: user._id }, "mohamed123");

    return res.status(200).json({ message: "Done!", tokens: { access_token, refresh_token } });
  } catch (error) {
    next(error);
  }
};


export const signIn = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await dbService.findOne({
      model: userModel,
      filter: { email: email.toLowerCase() },
    });

    if (!user) {
      throw new Error("Email not found :(", { cause: 404 });
    }

    if (!(await Compare(password, user.password))) {
      throw new Error("Wrong password :(", { cause: 400 });
    }

    const access_token = jwt.sign({ id: user._id }, "yousef123", {
      expiresIn: 60 * 5,
      audience: "http://localhost:4000",
      issuer: "http://localhost:3000",
    });

    const refresh_token = jwt.sign({ id: user._id }, "mohamed123");

    return res
      .status(200)
      .json({ message: "Done!", tokens: { access_token, refresh_token } });
  } catch (error) {
    next(error);
  }
};

export const getProfile = async (req, res, next) => {
  try {
    // ✅ المستخدم بيجي من الـ authentication middleware مش من req.body
    return res.status(200).json({ message: "Done!", user: req.user });
  } catch (error) {
    next(error);
  }
};


export const updateProfile = async (req, res, next) => {
  try {
    const { fName, lName, age, phone, gender } = req.body;
    const files = req.files; 

    const updateData = { fName, lName, age, gender };

    if (phone) updateData.phone = Encrypt(phone);

    if (files?.profileImage?.[0]) {
      updateData.profileImage = files.profileImage[0].path.replace(/\\/g, "/");
    }

    if (files?.coverImages?.length) {
      updateData.coverImages = files.coverImages.map((f) =>
        f.path.replace(/\\/g, "/")
      );
    }

    const user = await dbService.findByIdAndUpdate({
      model: userModel,
      id: req.user._id,
      update: updateData,
    });

    return res.status(200).json({ message: "Updated!", user });
  } catch (error) {
    next(error);
  }
};

export const uploadDocs = async (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) {
      throw new Error("No files uploaded", { cause: 400 });
    }

    const uploadedFiles = req.files.map((f) => ({
      originalname: f.originalname,
      mimetype: f.mimetype,
      size: f.size,
      bufferLength: f.buffer.length, 
    }));

    return res.status(200).json({ message: "Done!", files: uploadedFiles });
  } catch (error) {
    next(error);
  }
};