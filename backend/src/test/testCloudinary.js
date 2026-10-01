import cloudinary from "../config/cloudinary.js";

const testCloudinary = async () => {
  try {
    // Tiny valid 1x1 PNG image.
    const testImage =
      "data:image/png;base64," +
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/Sc9YVQAAAABJRU5ErkJggg==";

    const result = await cloudinary.uploader.upload(
      testImage,
      {
        folder: "nova/chat-images",
        resource_type: "image",
      },
    );

    console.log("CLOUDINARY TEST SUCCESS");
    console.log("Public ID:", result.public_id);
    console.log("Secure URL:", result.secure_url);
  } catch (error) {
    console.error("CLOUDINARY TEST FAILED");
    console.error("Message:", error?.message);
    console.error("HTTP code:", error?.http_code);

    process.exitCode = 1;
  }
};

testCloudinary();