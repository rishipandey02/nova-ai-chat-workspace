import { Router } from "express";

import { upload } from "../middleware/upload.middleware.js";
import { analyzeImage } from "../controller/media.controller.js";
import { isAuthenticated } from "../middleware/auth.middleware.js";

const mediaRouter = Router();

mediaRouter.post(
  "/image",
  isAuthenticated,
  upload.single("image"),
  analyzeImage,
);

export default mediaRouter;