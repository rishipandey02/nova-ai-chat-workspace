import { analyzeImageWithAI } from "../services/vision.service.js";
import cloudinary from "../config/cloudinary.js";

export const analyzeImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        type: "error",
        message: "No image uploaded",
      });
    }

    const prompt =
      req.body.prompt?.trim() || "Describe this image";

    /*
     * Upload image to Cloudinary first.
     *
     * req.file.buffer comes from multer.memoryStorage().
     * Cloudinary accepts a data URI, so no temporary
     * filesystem file is required.
     */
    const base64Image = `data:${req.file.mimetype};base64,${req.file.buffer.toString(
      "base64",
    )}`;

    const uploadResult =
      await cloudinary.uploader.upload(base64Image, {
        folder: "nova/chat-images",
        resource_type: "image",
      });

    const imageUrl = uploadResult.secure_url;

    /*
     * Stream NDJSON so the frontend can receive:
     *
     * attachment → image URL
     * chunk      → AI response
     * done       → generation completed
     */
    res.setHeader(
      "Content-Type",
      "application/x-ndjson; charset=utf-8",
    );

    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Content-Type-Options", "nosniff");

    res.write(
      JSON.stringify({
        type: "attachment",
        attachment: {
          type: "image",
          name: req.file.originalname,
          mimeType: req.file.mimetype,
          url: imageUrl,
        },
      }) + "\n",
    );

    await analyzeImageWithAI(
      req.file.buffer,
      req.file.mimetype,
      prompt,
      (chunk) => {
        res.write(
          JSON.stringify({
            type: "chunk",
            content: String(chunk),
          }) + "\n",
        );
      },
    );

    res.write(
      JSON.stringify({
        type: "done",
      }) + "\n",
    );

    res.end();
  } catch (error) {
    console.error("Image analysis error:", error);

    if (!res.headersSent) {
      return res.status(500).json({
        type: "error",
        message:
          error?.message ||
          "Failed to analyze image",
      });
    }

    res.write(
      JSON.stringify({
        type: "error",
        message:
          "Failed to analyze image.",
      }) + "\n",
    );

    res.end();
  }
};