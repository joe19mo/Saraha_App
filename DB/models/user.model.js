import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  fName: {
    type: String,
    required: true,
    trim: true,
    minLength: 2,
    maxLength: 20,
  },
  lName: {
    type: String,
    required: true,
    trim: true,
    minLength: 2,
    maxLength: 20,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
  },
  password: {
    type: String,
    required: function () {
      return this.provider === "system" ? true : false;
    },
    trim: true,
  },
  age: {
    type: Number,
    required: function () {
      return this.provider === "system" ? true : false;
    },
    min: 18,
    max: 60,
  },
  gender: {
    type: String,
    enum: ["male", "female"],
    default: "male",
  },
  phone: {
    type: String,
  },
  profileImage: String,
  coverImages: [String],
  provider: {
    type: String,
    enum: ["system", "google"],
    default: "system",
  },
  role: {
    type: String,
    enum: ["user", "admin"],
    default: "user",
  },
  isConfirmed: {
    type: Boolean,
    default: false,
  },
  otp: {
    type: String,
  },
  otpExpiresAt: {
    type: Date,
  },
  forgetPasswordOtp: {
    type: String,
  },
  forgetPasswordOtpExpiresAt: {
    type: Date,
  },
  nationalId: {
    type: String,
    trim: true,
  },
  changeCredentialTime: {
    type: Date,
    default: null,
  },
}, {
  timestamps: true,
  strict: true,
  strictQuery: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

const userModel = mongoose.models.User || mongoose.model("User", userSchema);
export default userModel;
