import api from "@/lib/api";


export const getListColor = async () => {
  try {
    const response = await api.get("/colors");
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const createColor = async (colorData) => {
  try {
    const response = await api.post("/colors", colorData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const updateColor = async (id, colorData) => {
  try {
    const response = await api.put(`/colors/${id}`, colorData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const deleteColor = async (id) => {
  try {
    const response = await api.delete(`/colors/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};
