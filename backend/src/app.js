import express from "express";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import passport from "passport";
import session from "express-session";
import config from "../src/config/config.js";
import authRouter from "./routes/auth.route.js";
import cors from "cors";
import "./config/passport.js";
import chatRouter from "./routes/chat.route.js";
import aiRouter from "./routes/ai.route.js";
import mediaRouter from "./routes/media.route.js";
import pdfRouter from "./routes/pdf.route.js";
import MongoStore from "connect-mongo";

const app = express();
app.set("trust proxy", 1);

app.use(express.json());
app.use(morgan("dev"));
app.use(cookieParser());
app.use(
  cors({
  origin: config.CLIENT_URL,
  credentials: true,
})
);

// app.use(
// session({
//   secret: config.SESSION_SECRET,
//   resave: false,
//   saveUninitialized: false,

//   store: MongoStore.create({
//     mongoUrl: config.MONGO_URI,
//     collectionName: "sessions",
//   }),

//   cookie: {
//     httpOnly: true,
//     secure: process.env.NODE_ENV === "production",
//     sameSite:
//       process.env.NODE_ENV === "production"
//         ? "none"
//         : "lax",
//     maxAge: 7 * 24 * 60 * 60 * 1000,
//   },
// })
// );
 app.use(
  session({
    name: "connect.sid",
    secret: config.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,

    store: MongoStore.create({
      mongoUrl: config.MONGO_URI,
      collectionName: "sessions",
    }),

    cookie: {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    },
  }),
);
 
app.use(passport.initialize());
app.use(passport.session());

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/api/auth", authRouter);
app.use("/api/chat", chatRouter);
app.use("/api/ai", aiRouter);
app.use("/api/media", mediaRouter);
app.use("/api/pdf", pdfRouter);

export default app;
