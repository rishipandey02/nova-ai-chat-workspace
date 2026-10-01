import axios from "axios";
const API = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL}/api`,
  withCredentials: true,
});

export const createChat = async () => {
  const { data } = await API.post("/chat");
  return data;
};

export const getChats = async () => {
  const { data } = await API.get("/chat");
  return data;
};

export const getSingleChat = async (id) => {
  const { data } = await API.get(`/chat/${id}`);
  return data;
};
export const saveMessage = async (payload) => {
  const response = await fetch(
      `${import.meta.env.VITE_API_URL}/api/chat/message`,
    {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    },
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to save message",
    );
  }

  return data;
};