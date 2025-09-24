import api from "@/lib/api";

export const getListSize = async () => {
  try {
    const response = await api.get("/sizes");
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const createSize = async (sizeData) => {
  try {
    const response = await api.post("/sizes", sizeData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const updateSize = async (id, sizeData) => {
  try {
    const response = await api.put(`/sizes/${id}`, sizeData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const deleteSize = async (id) => {
  try {
    const response = await api.delete(`/sizes/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};
