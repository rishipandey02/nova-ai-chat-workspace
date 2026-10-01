import axios from "axios";

const API = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL}/api`,
  withCredentials: true,
});

export const getMe = async () => {
  const { data } = await API.get("/auth/me");

  return data;
};

export const logout = async () => {
  const { data } = await API.post("/auth/logout");

  return data;
};