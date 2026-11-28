import * as dbService from "../../DB/db.service.js";
import userModel from "../../DB/models/user.model.js";
import { Encrypt, Decrypt } from "../../src/common/security/encrypt.js";
import { Hash, Compare } from "../../src/common/security/hash.js";
import jwt from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";
import * as cacheService from "../../src/common/cache/cache.service.js";
import { config } from "../../src/config/config.js";
import { generateOtp, sendOtpInBackground } from "../../src/common/utils/otp.js";
import { sendEmail } from "../../src/common/email/sendEmail.js";
import { confirmEmailTemplate } from "../../src/common/email/email.template.js";

const client = new OAuth2Client();

const ACCESS_SECRET = config.jwt.accessSecret;
const REFRESH_SECRET = config.jwt.refreshSecret;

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
    const otp = generateOtp();
    const otpExpiresAt = new Date(Date.now() + config.otp.expiresInMinutes * 60 * 1000);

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
        otp: await Hash(otp),
        otpExpiresAt,
      },
    });

    sendOtpInBackground({ to: email.toLowerCase(), otp, type: "confirm" });

    return res.status(201).json({ message: "Done! OTP sent to your email.", user });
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

    const access_token = jwt.sign({ id: user._id }, ACCESS_SECRET, {
      expiresIn: 60 * 5,
    });

    const refresh_token = jwt.sign({ id: user._id }, REFRESH_SECRET);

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
      filter: {
        email: email.toLowerCase(),
        isConfirmed: { $exists: true },
      },
    });

    if (!user) {
      throw new Error("Email not found :(", { cause: 404 });
    }

    if (!user.isConfirmed) {
      throw new Error("Please confirm your email first", { cause: 403 });
    }

    if (!(await Compare(password, user.password))) {
      throw new Error("Wrong password :(", { cause: 400 });
    }

    const access_token = jwt.sign({ id: user._id }, ACCESS_SECRET, {
      expiresIn: 60 * 5,
      audience: "http://localhost:4000",
      issuer: "http://localhost:3000",
    });

    const refresh_token = jwt.sign({ id: user._id }, REFRESH_SECRET);

    return res
      .status(200)
      .json({ message: "Done!", tokens: { access_token, refresh_token } });
  } catch (error) {
    next(error);
  }
};

export const getProfile = async (req, res, next) => {
  try {
    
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

export const fileValidation = async (req, res, next) => {
  try {
    if (!req.file) {
      throw new Error("No file uploaded", { cause: 400 });
    }

    const { originalname, mimetype, size } = req.file;

    return res.status(200).json({
      message: "File is valid!",
      file: { originalname, mimetype, size },
    });
  } catch (error) {
    next(error);
  }
};

export const refreshToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    const decoded = jwt.verify(refreshToken, REFRESH_SECRET);

    if (!decoded?.id) {
      throw new Error("Invalid refresh token", { cause: 401 });
    }

    const user = await dbService.findOne({
      model: userModel,
      filter: { _id: decoded.id },
    });

    if (!user) {
      throw new Error("User not found :(", { cause: 404 });
    }

    if (user.changeCredentialTime) {
      const tokenIssuedAt = decoded.iat * 1000; // convert to ms
      if (tokenIssuedAt < user.changeCredentialTime.getTime()) {
        throw new Error("Token expired due to credential change, please login again", { cause: 401 });
      }
    }

    const newAccessToken = jwt.sign({ id: user._id }, ACCESS_SECRET, {
      expiresIn: 60 * 5,
      audience: "http://localhost:4000",
      issuer: "http://localhost:3000",
    });

    const newRefreshToken = jwt.sign({ id: user._id }, REFRESH_SECRET);

    return res.status(200).json({
      message: "Token refreshed!",
      tokens: { access_token: newAccessToken, refresh_token: newRefreshToken },
    });
  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      return next(new Error("Invalid or expired refresh token", { cause: 401 }));
    }
    next(error);
  }
};


export const shareProfile = async (req, res, next) => {
  try {
    const { userId } = req.params;

    const user = await dbService.findOne({
      model: userModel,
      filter: { _id: userId },
    });

    if (!user) {
      throw new Error("User not found :(", { cause: 404 });
    }

    const publicProfile = {
      _id: user._id,
      fName: user.fName,
      lName: user.lName,
      profileImage: user.profileImage,
      coverImages: user.coverImages,
      gender: user.gender,
    };

    return res.status(200).json({
      message: "Done!",
      profile: publicProfile,
      shareLink: `${req.protocol}://${req.get("host")}/users/share/${user._id}`,
    });
  } catch (error) {
    next(error);
  }
};


export const validateId = async (req, res, next) => {
  try {
    const { nationalId } = req.body;

    const nationalIdRegex = /^[0-9]{14}$/;
    if (!nationalIdRegex.test(nationalId)) {
      throw new Error("Invalid national ID format. Must be 14 digits", { cause: 400 });
    }

    
    const century = nationalId[0]; 
    const year = nationalId.substring(1, 3);
    const month = nationalId.substring(3, 5);
    const day = nationalId.substring(5, 7);
    const governorate = nationalId.substring(7, 9);

    const monthNum = parseInt(month);
    const dayNum = parseInt(day);
    if (monthNum < 1 || monthNum > 12 || dayNum < 1 || dayNum > 31) {
      throw new Error("Invalid national ID: invalid date", { cause: 400 });
    }

    const user = await dbService.findByIdAndUpdate({
      model: userModel,
      id: req.user._id,
      update: { nationalId: Encrypt(nationalId) },
    });

    return res.status(200).json({
      message: "National ID validated and saved!",
      idInfo: {
        century: century === "2" ? "1900s" : "2000s",
        birthDate: `${day}/${month}/${century === "2" ? "19" : "20"}${year}`,
        governorateCode: governorate,
      },
    });
  } catch (error) {
    next(error);
  }
};


export const updatePassword = async (req, res, next) => {
  try {
    const { oldPassword, newPassword } = req.body;

    if (!(await Compare(oldPassword, req.user.password))) {
      throw new Error("Old password is incorrect", { cause: 400 });
    }

    if (await Compare(newPassword, req.user.password)) {
      throw new Error("New password must be different from old password", { cause: 400 });
    }

    const hashedPassword = await Hash(newPassword);

    await dbService.findByIdAndUpdate({
      model: userModel,
      id: req.user._id,
      update: {
        password: hashedPassword,
        changeCredentialTime: new Date(),
      },
    });

    return res.status(200).json({
      message: "Password updated successfully! Please login again with the new password.",
    });
  } catch (error) {
    next(error);
  }
};

export const logoutFromAllDevices = async (req, res, next) => {
  try {
  
    await dbService.findByIdAndUpdate({
      model: userModel,
      id: req.user._id,
      update: { changeCredentialTime: new Date() },
    });

    return res.status(200).json({
      message: "Logged out from all devices! All existing tokens have been invalidated.",
    });
  } catch (error) {
    next(error);
  }
};


export const revokeToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    const decoded = jwt.verify(refreshToken, REFRESH_SECRET);

    if (!decoded?.id) {
      throw new Error("Invalid token", { cause: 400 });
    }

    if (decoded.id !== req.user._id.toString()) {
      throw new Error("You can only revoke your own tokens", { cause: 403 });
    }

    await dbService.findByIdAndUpdate({
      model: userModel,
      id: req.user._id,
      update: { changeCredentialTime: new Date() },
    });

    return res.status(200).json({
      message: "Token revoked successfully! Please login again.",
    });
  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      return next(new Error("Invalid or expired token", { cause: 401 }));
    }
    next(error);
  }
};


export const cacheIntro = async (req, res, next) => {
  try {
    const info = await cacheService.getCacheInfo();

    return res.status(200).json({
      message: "Cache is running!",
      cache: info,
    });
  } catch (error) {
    next(error);
  }
};

export const cacheSetString = async (req, res, next) => {
  try {
    const { key, value, expiresIn } = req.body;

    await cacheService.setString(key, value.toString(), expiresIn || null);

    return res.status(200).json({
      message: "String cached!",
      data: { key, value },
    });
  } catch (error) {
    next(error);
  }
};

export const cacheGetString = async (req, res, next) => {
  try {
    const { key } = req.params;
    const value = await cacheService.getString(key);

    if (value === null) {
      throw new Error("Key not found in cache", { cause: 404 });
    }

    const ttl = await cacheService.getTTL(key);

    return res.status(200).json({
      message: "Done!",
      data: { key, value, ttl },
    });
  } catch (error) {
    next(error);
  }
};

export const cacheIncrement = async (req, res, next) => {
  try {
    const { key } = req.params;
    const newValue = await cacheService.increment(key, 1);

    return res.status(200).json({
      message: "Incremented!",
      data: { key, value: newValue },
    });
  } catch (error) {
    next(error);
  }
};


export const cacheSetHash = async (req, res, next) => {
  try {
    const { key, data, expiresIn } = req.body;

    await cacheService.setHash(key, data, expiresIn || null);

    return res.status(200).json({
      message: "Hash cached!",
      data: { key, fields: Object.keys(data) },
    });
  } catch (error) {
    next(error);
  }
};

export const cacheGetHash = async (req, res, next) => {
  try {
    const { key } = req.params;
    const data = await cacheService.getHash(key);

    if (!data || Object.keys(data).length === 0) {
      throw new Error("Hash key not found in cache", { cause: 404 });
    }

    const ttl = await cacheService.getTTL(key);

    return res.status(200).json({
      message: "Done!",
      data: { key, hash: data, ttl },
    });
  } catch (error) {
    next(error);
  }
};


export const cachePushToList = async (req, res, next) => {
  try {
    const { key, value, direction } = req.body;

    const length = await cacheService.pushToList(key, value, direction || "right");

    return res.status(200).json({
      message: "Pushed to list!",
      data: { key, listLength: length },
    });
  } catch (error) {
    next(error);
  }
};

export const cacheGetList = async (req, res, next) => {
  try {
    const { key } = req.params;
    const items = await cacheService.getListRange(key);
    const length = await cacheService.getListLength(key);

    return res.status(200).json({
      message: "Done!",
      data: { key, items, length },
    });
  } catch (error) {
    next(error);
  }
};

export const cachePopFromList = async (req, res, next) => {
  try {
    const { key } = req.params;
    const direction = req.query.direction || "left";
    const value = await cacheService.popFromList(key, direction);

    if (value === null) {
      throw new Error("List is empty or key not found", { cause: 404 });
    }

    return res.status(200).json({
      message: "Popped from list!",
      data: { key, poppedValue: value, direction },
    });
  } catch (error) {
    next(error);
  }
};


export const cacheAddToSet = async (req, res, next) => {
  try {
    const { key, members } = req.body;

    const added = await cacheService.addToSet(key, ...members);

    return res.status(200).json({
      message: "Added to set!",
      data: { key, addedCount: added },
    });
  } catch (error) {
    next(error);
  }
};

export const cacheGetSet = async (req, res, next) => {
  try {
    const { key } = req.params;
    const members = await cacheService.getSetMembers(key);
    const size = await cacheService.getSetSize(key);

    return res.status(200).json({
      message: "Done!",
      data: { key, members, size },
    });
  } catch (error) {
    next(error);
  }
};

export const cacheRemoveFromSet = async (req, res, next) => {
  try {
    const { key, members } = req.body;

    const removed = await cacheService.removeFromSet(key, ...members);

    return res.status(200).json({
      message: "Removed from set!",
      data: { key, removedCount: removed },
    });
  } catch (error) {
    next(error);
  }
};


export const cacheDeleteKey = async (req, res, next) => {
  try {
    const { key } = req.params;
    const deleted = await cacheService.deleteKey(key);

    return res.status(200).json({
      message: deleted ? "Key deleted!" : "Key not found",
      data: { key, deleted },
    });
  } catch (error) {
    next(error);
  }
};


export const logoutAndClearCache = async (req, res, next) => {
  try {
    const userId = req.user._id.toString();

    await dbService.findByIdAndUpdate({
      model: userModel,
      id: req.user._id,
      update: { changeCredentialTime: new Date() },
    });

    const deletedCount = await cacheService.deleteKeysByPattern(`user:${userId}:*`);

    return res.status(200).json({
      message: "Logged out & cache cleared!",
      data: {
        tokensInvalidated: true,
        cachedKeysDeleted: deletedCount,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const sendOtp = async (req, res, next) => {
  try {
    const { email } = req.body;

    const user = await dbService.findOne({
      model: userModel,
      filter: {
        email: email.toLowerCase(),
        isConfirmed: { $exists: true },
      },
    });

    if (!user) {
      throw new Error("User not found :(", { cause: 404 });
    }

    if (user.isConfirmed) {
      throw new Error("Email is already confirmed", { cause: 400 });
    }

    const otp = generateOtp();
    const otpExpiresAt = new Date(Date.now() + config.otp.expiresInMinutes * 60 * 1000);

    await dbService.findByIdAndUpdate({
      model: userModel,
      id: user._id,
      update: {
        otp: await Hash(otp),
        otpExpiresAt,
      },
    });

    await sendEmail({
      to: user.email,
      subject: "Confirm Your Email - OTP",
      html: confirmEmailTemplate({ otp }),
    });

    return res.status(200).json({
      message: "OTP sent to your email!",
    });
  } catch (error) {
    next(error);
  }
};

export const confirmEmail = async (req, res, next) => {
  try {
    const { email, otp } = req.body;

    const user = await dbService.findOne({
      model: userModel,
      filter: {
        email: email.toLowerCase(),
        isConfirmed: false,
        otp: { $exists: true, $ne: null },
      },
    });

    if (!user) {
      throw new Error("User not found or email already confirmed", { cause: 404 });
    }

    if (!user.otpExpiresAt || user.otpExpiresAt < new Date()) {
      throw new Error("OTP has expired, please request a new one", { cause: 400 });
    }

    if (!(await Compare(otp, user.otp))) {
      throw new Error("Invalid OTP", { cause: 400 });
    }

    await dbService.findByIdAndUpdate({
      model: userModel,
      id: user._id,
      update: {
        isConfirmed: true,
        $unset: { otp: 1, otpExpiresAt: 1 },
      },
    });

    return res.status(200).json({
      message: "Email confirmed successfully!",
    });
  } catch (error) {
    next(error);
  }
};

export const resendOtp = async (req, res, next) => {
  try {
    const { email } = req.body;

    const user = await dbService.findOne({
      model: userModel,
      filter: {
        email: email.toLowerCase(),
        isConfirmed: false,
      },
    });

    if (!user) {
      throw new Error("User not found or email already confirmed", { cause: 404 });
    }

    const otp = generateOtp();
    const otpExpiresAt = new Date(Date.now() + config.otp.expiresInMinutes * 60 * 1000);

    await dbService.findByIdAndUpdate({
      model: userModel,
      id: user._id,
      update: {
        otp: await Hash(otp),
        otpExpiresAt,
      },
    });

    sendOtpInBackground({ to: user.email, otp, type: "confirm" });

    return res.status(200).json({
      message: "OTP resent to your email in background!",
    });
  } catch (error) {
    next(error);
  }
};

export const forgetPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    const user = await dbService.findOne({
      model: userModel,
      filter: {
        email: email.toLowerCase(),
        isConfirmed: { $exists: true, $eq: true },
      },
    });

    if (!user) {
      throw new Error("User not found or email not confirmed", { cause: 404 });
    }

    const otp = generateOtp();
    const forgetPasswordOtpExpiresAt = new Date(
      Date.now() + config.otp.expiresInMinutes * 60 * 1000
    );

    await dbService.findByIdAndUpdate({
      model: userModel,
      id: user._id,
      update: {
        forgetPasswordOtp: await Hash(otp),
        forgetPasswordOtpExpiresAt,
      },
    });

    sendOtpInBackground({ to: user.email, otp, type: "reset" });

    return res.status(200).json({
      message: "Password reset OTP sent to your email!",
    });
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    const { email, otp, newPassword } = req.body;

    const user = await dbService.findOne({
      model: userModel,
      filter: {
        email: email.toLowerCase(),
        isConfirmed: { $exists: true, $eq: true },
        forgetPasswordOtp: { $exists: true, $ne: null },
      },
    });

    if (!user) {
      throw new Error("User not found or no reset OTP requested", { cause: 404 });
    }

    if (!user.forgetPasswordOtpExpiresAt || user.forgetPasswordOtpExpiresAt < new Date()) {
      throw new Error("Reset OTP has expired, please request a new one", { cause: 400 });
    }

    if (!(await Compare(otp, user.forgetPasswordOtp))) {
      throw new Error("Invalid reset OTP", { cause: 400 });
    }

    await dbService.findByIdAndUpdate({
      model: userModel,
      id: user._id,
      update: {
        password: await Hash(newPassword),
        changeCredentialTime: new Date(),
        $unset: { forgetPasswordOtp: 1, forgetPasswordOtpExpiresAt: 1 },
      },
    });

    return res.status(200).json({
      message: "Password reset successfully! Please login with your new password.",
    });
  } catch (error) {
    next(error);
  }
};
