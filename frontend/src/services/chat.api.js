import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:3000/api",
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
  const { data } = await API.post("/chat/message", payload);
  return data;
};
