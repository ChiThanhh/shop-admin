import axios from "axios";
import { getToken, clearSesstion } from "@/utils/token";

const API_URL = import.meta.env.VITE_API;

const api = axios.create({
  baseURL: API_URL,
});

// request interceptor: gắn token
api.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// response interceptor: xử lý lỗi 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      clearSesstion();
      alert("Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.");
      window.location.href = "/auth/sign-in";
    }
    return Promise.reject(error);
  }
);

export default api;
