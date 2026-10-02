import { randomUUID } from "crypto";

import { PDFService } from "../services/pdf.service.js";

import {
  documentIndexingService,
} from "../services/documentIndexing.service.js";

const pdfService = new PDFService();

export const uploadPDF = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No PDF uploaded",
      });
    }

    if (!req.user?._id) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const text =
      await pdfService.extractPDFText(
        req.file.buffer,
      );

    if (!text?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Could not extract text from PDF",
      });
    }

    const documentId = randomUUID();

    const indexingResult =
      await documentIndexingService.indexPDF({
        documentId,
        userId: req.user._id.toString(),
        text,
      });

    return res.status(200).json({
      success: true,
      documentId,
      text,
      chunkCount: indexingResult.count,
    });
  } catch (error) {
    console.error(
      "PDF upload error:",
      error,
    );

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};