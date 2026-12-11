import { Router } from "express";
import {
  validateLoginUser,
  validateRegisterUser,
  validateForgotPassword,
} from "../validator/auth.validator.js";
import {
  register,
  login,
  adminLogin,
  logout,
  forgotPassword,
  googleCallback,
  getMe,
  updateProfile,
} from "../controllers/auth.controller.js";
import passport from "passport";
import { config } from "../config/config.js";
import { authenticateUser } from "../middlewares/auth.middleware.js";
const router = Router();

router.post("/register", validateRegisterUser, register);
router.post("/login", validateLoginUser, login);
router.post("/admin/login", validateLoginUser, adminLogin);
router.post("/forgot-password", validateForgotPassword, forgotPassword);
router.post("/logout", logout);
router.get(
  "/google",
  passport.authenticate("google", { scope: ["profile", "email"] }),
);
router.get(
  "/google/callback",
  passport.authenticate("google", {
    session: false,
    failureRedirect:
      config.NODE_ENV === "development"
        ? "http://localhost:5173/login"
        : "/login",
  }),
  googleCallback,
);

router.get("/me", authenticateUser, getMe);
router.put("/profile", authenticateUser, updateProfile);
export default router;
