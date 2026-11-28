export const config = {
  port: process.env.PORT || 3000,
  dbUri: process.env.DB_URI || "mongodb://127.0.0.1:27017/saraha_test",
  redisUrl: process.env.REDIS_URL || "redis://127.0.0.1:6379",
  jwt: {
    accessSecret: process.env.ACCESS_SECRET || "yousef123",
    refreshSecret: process.env.REFRESH_SECRET || "mohamed123",
    accessExpiresIn: 60 * 5,
    audience: "http://localhost:4000",
    issuer: "http://localhost:3000",
  },
  email: {
    service: process.env.EMAIL_SERVICE || "gmail",
    host: process.env.EMAIL_HOST || "smtp.gmail.com",
    port: Number(process.env.EMAIL_PORT) || 587,
    secure: process.env.EMAIL_SECURE === "true",
    user: process.env.EMAIL_USER || "",
    pass: process.env.EMAIL_PASS || "",
    from: process.env.EMAIL_FROM || process.env.EMAIL_USER || "no-reply@saraha.app",
  },
  otp: {
    expiresInMinutes: Number(process.env.OTP_EXPIRES_MINUTES) || 10,
  },
  google: {
    webClientId: process.env.WEB_CLIENT_ID || "",
  },
};
