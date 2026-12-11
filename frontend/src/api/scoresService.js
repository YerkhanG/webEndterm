import { request } from "./client";

export const scoresService = {
  list: (params) => request("/scores/", { params }),
  create: (data) => request("/scores/", { method: "POST", body: data }),
  remove: (id) => request(`/scores/${id}/`, { method: "DELETE" }),
};
