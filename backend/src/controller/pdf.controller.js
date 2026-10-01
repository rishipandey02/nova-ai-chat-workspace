import { PDFService } from "../services/pdf.service.js";

const pdfService = new PDFService();

export const uploadPDF = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No PDF uploaded",
      });
    }

    const text = await pdfService.extractPDFText(
      req.file.buffer,
    );

    return res.status(200).json({
      success: true,
      text,
    });
  } catch (error) {
    console.error("PDF upload error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};