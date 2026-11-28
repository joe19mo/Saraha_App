import crypto from "node:crypto";
import { EventEmitter } from "node:events";
import { sendEmail } from "../email/sendEmail.js";
import { confirmEmailTemplate, resetPasswordTemplate } from "../email/email.template.js";

export const otpEventEmitter = new EventEmitter();

otpEventEmitter.on("sendOtpEmail", async ({ to, otp, type = "confirm" }) => {
  try {
    const isReset = type === "reset";
    const subject = isReset ? "Reset Your Password - OTP" : "Confirm Your Email - OTP";
    const html = isReset
      ? resetPasswordTemplate({ otp })
      : confirmEmailTemplate({ otp });

    await sendEmail({ to, subject, html });
  } catch (error) {
    console.error("Background OTP email error:", error.message);
  }
});

export const generateOtp = () => {
  return crypto.randomInt(100000, 1000000).toString();
};

export const sendOtpInBackground = ({ to, otp, type = "confirm" }) => {
  setImmediate(() => {
    otpEventEmitter.emit("sendOtpEmail", { to, otp, type });
  });
};
