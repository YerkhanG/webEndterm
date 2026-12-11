import { request } from "./client";

export const authService = {
  register: (data) => request("/auth/register/", { method: "POST", body: data }),
  login: (data) => request("/auth/login/", { method: "POST", body: data }),
  logout: () => request("/auth/logout/", { method: "POST" }),
  me: () => request("/auth/me/"),
};
