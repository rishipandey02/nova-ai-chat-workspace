import { Router } from "express";
import passport from "passport";
import { isAuthenticated } from "../middleware/auth.middleware.js";
import config from "../config/config.js";

const authRouter = Router();

authRouter.get(
  "/google",
  passport.authenticate("google", {
    scope: ["profile", "email"],
  }),
);

// authRouter.get(
//   "/google/callback",
//   passport.authenticate("google", {
//     failureRedirect: `${config.CLIENT_URL}/login`,
//   }),
//   (req, res) => {
//     res.redirect(config.CLIENT_URL);
//   },
// );
authRouter.get(
  "/google/callback",
  passport.authenticate("google", {
    failureRedirect: `${config.CLIENT_URL}/login`,
  }),
  (req, res, next) => {
    console.log("Google authenticated:", req.user);
    console.log("Session ID:", req.sessionID);
    console.log("Session:", req.session);
    req.session.save((error) => {
      if (error) {
        console.error("Session save error:", error);
        return next(error);
      }
      console.log("Session saved successfully");
      res.redirect(config.CLIENT_URL);
    });
  },
);

authRouter.get("/me", isAuthenticated, (req, res) => {
  console.log("----- AUTH CHECK -----");
  console.log("Session ID:", req.sessionID);
  console.log("Session:", req.session);
  console.log("User:", req.user);
  console.log("Cookies:", req.cookies);
  console.log("Signed Cookies:", req.signedCookies);

  if (!req.user) {
    return res.status(401).json({
      message: "Unauthorized",
      sessionID: req.sessionID,
      cookies: req.cookies,
    });
  }
  res.json(req.user);
});

authRouter.post("/logout", isAuthenticated, (req, res, next) => {
  req.logout((error) => {
    if (error) {
      return next(error);
    }

    req.session.destroy((error) => {
      if (error) {
        return next(error);
      }

      res.clearCookie("connect.sid");

      return res.status(200).json({
        success: true,
        message: "Logged out successfully",
      });
    });
  });
});

export default authRouter;
