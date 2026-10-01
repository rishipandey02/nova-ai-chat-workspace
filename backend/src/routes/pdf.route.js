import { Router } from "express";

import { upload } from "../middleware/upload.middleware.js";
import { uploadPDF } from "../controller/pdf.controller.js";
import { isAuthenticated } from "../middleware/auth.middleware.js";

const pdfRouter = Router();

pdfRouter.post(
  "/upload",
  isAuthenticated,
  upload.single("pdf"),
  uploadPDF,
);

export default pdfRouter;