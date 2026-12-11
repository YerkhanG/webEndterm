import { request } from "./client";

export const gamesService = {
  list: (params) => request("/games/", { params }),
  get: (id) => request(`/games/${id}/`),
  create: (data) => request("/games/", { method: "POST", body: data }),
  update: (id, data) => request(`/games/${id}/`, { method: "PATCH", body: data }),
  remove: (id) => request(`/games/${id}/`, { method: "DELETE" }),
};
