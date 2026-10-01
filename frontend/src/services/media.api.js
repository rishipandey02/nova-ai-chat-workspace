export const askVisionAIStream = async ({
  image,
  prompt,
  onAttachment,
  onChunk,
  onDone,
  onError,
  signal,
}) => {
  const formData = new FormData();

  formData.append("image", image);
  formData.append("prompt", prompt);

  const response = await fetch(
    `${import.meta.env.VITE_API_URL}/api/media/image`,
    {
      method: "POST",
      credentials: "include",
      body: formData,
      signal,
    },
  );

  if (!response.ok) {
    let message = "Failed to analyze image";

    try {
      const data = await response.json();
      message = data.message || message;
    } catch {}

    throw new Error(message);
  }

  if (!response.body) {
    throw new Error(
      "Streaming is not supported by the server",
    );
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();

    if (done) {
      break;
    }

    buffer += decoder.decode(value, {
      stream: true,
    });

    const lines = buffer.split("\n");

    buffer = lines.pop() || "";

    for (const line of lines) {
      const trimmedLine = line.trim();

      if (!trimmedLine) {
        continue;
      }

      let event;

      try {
        event = JSON.parse(trimmedLine);
      } catch (error) {
        console.error(
          "Failed to parse vision stream event:",
          trimmedLine,
          error,
        );

        continue;
      }

      if (event.type === "attachment") {
        onAttachment?.(event.attachment);
        continue;
      }

      if (event.type === "chunk") {
        onChunk?.(event.content || "");
        continue;
      }

      if (event.type === "done") {
        onDone?.();
        continue;
      }

      if (event.type === "error") {
        onError?.(
          event.message ||
            "Failed to analyze image",
        );
      }
    }
  }

  /*
   * Process any final buffered event that didn't have
   * a trailing newline.
   */
  const finalLine = buffer.trim();

  if (finalLine) {
    try {
      const event = JSON.parse(finalLine);

      if (event.type === "attachment") {
        onAttachment?.(event.attachment);
      } else if (event.type === "chunk") {
        onChunk?.(event.content || "");
      } else if (event.type === "done") {
        onDone?.();
      } else if (event.type === "error") {
        onError?.(
          event.message ||
            "Failed to analyze image",
        );
      }
    } catch (error) {
      console.error(
        "Failed to parse final vision event:",
        error,
      );
    }
  }
};