
import api from "./axiosClient";

export const registerUser = (data) =>
  api.post("/auth/register", data, { skipAuthRedirect: true });

export const loginUser = (data) =>
  api.post("/auth/login", data, { skipAuthRedirect: true });

export const getMe = (options = {}) => api.get("/auth/me", options);

export const logoutUser = () =>
  api.post("/auth/logout", null, { skipAuthRedirect: true });