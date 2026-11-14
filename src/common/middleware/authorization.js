export const authorization = (role = []) => {
  return async (req, res, next) => {
    try {
      if (!role.includes(req.user.role)) {
        throw new Error("Unauthorized :(", { cause: 401 });
      }
      next();
    } catch (error) {
      next(error);
    }
  };
};