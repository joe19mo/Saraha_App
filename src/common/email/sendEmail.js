import nodemailer from "nodemailer";
import { config } from "../../config/config.js";

const transporter = nodemailer.createTransport({
  service: config.email.service,
  host: config.email.host,
  port: config.email.port,
  secure: config.email.secure,
  auth: {
    user: config.email.user,
    pass: config.email.pass,
  },
});

export const sendEmail = async ({ to, subject, html, text } = {}) => {
  const info = await transporter.sendMail({
    from: `"Saraha App" <${config.email.from}>`,
    to,
    subject,
    text,
    html,
  });
  return info;
};
