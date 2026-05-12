import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:3000/api",
  withCredentials: true,
});

export const getMe = async () => {
  const { data } = await API.get(
    "/auth/me"
  );

  return data;
};