import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:3000/api",
  withCredentials: true,
});

export const askAI = async (payload) => {
  const { data } = await API.post("/ai", payload);
  return data;
};

export const askAIStream = async ({ chatId, message, onChunk }) => {
  const response = await fetch("http://localhost:3000/api/ai", {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      chatId,
      message,
    }),
  });

  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    const chunk = decoder.decode(value)
    onChunk(chunk)
  }
};
