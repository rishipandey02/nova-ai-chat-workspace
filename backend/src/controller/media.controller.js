import { analyzeImageWithAI } from "../services/vision.service.js";

export const analyzeImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No Image Uploaded" });
    }

    const prompt = req.body.prompt || "Discribe This image";

    res.setHeader("Content-Type", "text/plain");

    let fullResponse = "";

    await analyzeImageWithAI(req.file.buffer, prompt, (chunk)=>{
        fullResponse += chunk

        res.write(chunk)
    });

    res.end()

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};
