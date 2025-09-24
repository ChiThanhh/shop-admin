import axios from "axios";

const API_URL = import.meta.env.VITE_API;

export const login = async (credentials) => {
  try {
    const response = await axios.post(`${API_URL}/auth/login`, credentials);
    
    return response.data;
  } catch (error) {
    throw error.response.data;
  }
};
export const logout = async (token) => {
  try {
    const response = await axios.post(`${API_URL}/auth/logout`, {}, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    return response.data;
  } catch (error) {
    throw error.response.data;
  }
}
