import api from "@/lib/api";

export const getListImage = async () => {
  try {
    const response = await api.get("/images");
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const createImage = async (imageData) => {
  try {
    const response = await api.post("/images", imageData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const updateImage = async (id, imageData) => {
  try {
    const response = await api.put(`/images/${id}`, imageData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const deleteImage = async (id) => {
  try {
    const response = await api.delete(`/images/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};
