import axios from "axios";

const API = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL}/api`,
  withCredentials: true,
});

export const askAI = async (payload) => {
  const { data } = await API.post("/ai", payload);
  return data;
};

export const askAIStream = async ({
  chatId,
  message,
  documentId,
  onEvent,
  signal,
}) => {
  const response = await fetch(
    `${import.meta.env.VITE_API_URL}/api/ai`,
    {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        chatId,
        message,
         documentId,
      }),
      signal,
    },
  );

  if (!response.ok) {
    const errorText = await response.text();

    let errorMessage = errorText;

    try {
      const errorData = JSON.parse(errorText);
      errorMessage =
        errorData.message || errorText;
    } catch {
      // Keep raw response.
    }

    const error = new Error(
      `AI request failed (${response.status}): ${errorMessage}`,
    );

    error.status = response.status;

    throw error;
  }

  if (!response.body) {
    throw new Error("AI response body is empty");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  let buffer = "";

  try {
    while (true) {
      const { done, value } =
        await reader.read();

      if (done) break;

      buffer += decoder.decode(value, {
        stream: true,
      });

      const lines = buffer.split("\n");

      buffer = lines.pop() || "";

      for (const line of lines) {
        if (!line.trim()) continue;

        try {
          const event = JSON.parse(line);
          onEvent(event);
        } catch (error) {
          console.error(
            "Failed to parse AI stream event:",
            line,
            error,
          );
        }
      }
    }

    buffer += decoder.decode();

    if (buffer.trim()) {
      try {
        onEvent(JSON.parse(buffer));
      } catch (error) {
        console.error(
          "Failed to parse final AI event:",
          buffer,
          error,
        );
      }
    }
  } finally {
    reader.releaseLock();
  }
};