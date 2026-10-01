export const uploadPDF = async (file) => {
  if (!file) {
    throw new Error("PDF file is required");
  }

  const formData = new FormData();

  formData.append("pdf", file);

  const response = await fetch(
    `${import.meta.env.VITE_API_URL}/api/pdf/upload`,
    {
      method: "POST",
      credentials: "include",
      body: formData,
    },
  );

  if (!response.ok) {
    let message = "Failed to upload PDF";

    try {
      const data = await response.json();
      message = data.message || message;
    } catch {}

    throw new Error(message);
  }

  const data = await response.json();

console.log("PDF upload response:", data);
console.log("PDF extracted text length:", data?.text?.length);

if (!data.success) {
  throw new Error(
    data.message ||
      "Failed to extract PDF text",
  );
}

return data;
};