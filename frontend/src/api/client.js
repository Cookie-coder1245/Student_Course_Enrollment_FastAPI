import axios from "axios";

// The backend's base URL. Override at build time with VITE_API_URL if the
// API is deployed somewhere other than localhost:8000.
const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// Normalizes FastAPI error bodies (which use `detail`) into a plain message.
export function extractErrorMessage(error) {
  if (error?.response?.data?.detail) {
    const d = error.response.data.detail;
    if (typeof d === "string") return d;
    if (Array.isArray(d)) return d.map((e) => e.msg).join(", ");
  }
  if (error?.message === "Network Error") {
    return "Can't reach the API. Is the backend running on " + BASE_URL + "?";
  }
  return error?.message || "Something went wrong";
}

// ---- Students ----
export const StudentsAPI = {
  list: () => api.get("/students").then((r) => r.data),
  create: (payload) => api.post("/students", payload).then((r) => r.data),
  update: (id, payload) => api.put(`/students/${id}`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/students/${id}`).then((r) => r.data),
  enrollments: (id) => api.get(`/students/${id}/enrollments`).then((r) => r.data),
};

// ---- Courses ----
export const CoursesAPI = {
  list: () => api.get("/courses").then((r) => r.data),
  create: (payload) => api.post("/courses", payload).then((r) => r.data),
  update: (id, payload) => api.put(`/courses/${id}`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/courses/${id}`).then((r) => r.data),
  enrollments: (id) => api.get(`/courses/${id}/enrollments`).then((r) => r.data),
};

// ---- Enrollments ----
export const EnrollmentsAPI = {
  list: () => api.get("/enrollments").then((r) => r.data),
  details: () => api.get("/enrollments/details").then((r) => r.data),
  create: (payload) => api.post("/enrollments", payload).then((r) => r.data),
  remove: (id) => api.delete(`/enrollments/${id}`).then((r) => r.data),
};
