export const regexPatterns = {
  name: /^[a-zA-Z\u0600-\u06FF\s]{2,20}$/,
  email: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
  password: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/,
  phone: /^(\+20|0)?1[0125][0-9]{8}$/,
  nationalId: /^[23][0-9]{13}$/,
  otp: /^[0-9]{6}$/,
  mongoId: /^[0-9a-fA-F]{24}$/,
};
