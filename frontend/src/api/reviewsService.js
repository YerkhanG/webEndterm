import { request } from "./client";

export const reviewsService = {
  list: (params) => request("/reviews/", { params }),
  create: (data) => request("/reviews/", { method: "POST", body: data }),
  update: (id, data) => request(`/reviews/${id}/`, { method: "PATCH", body: data }),
  remove: (id) => request(`/reviews/${id}/`, { method: "DELETE" }),
};
