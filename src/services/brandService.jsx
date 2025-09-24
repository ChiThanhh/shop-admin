import api from "@/lib/api";


export const getListBrand = async () => {
  try {
    const response = await api.get("/brands");
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const createBrand = async (brandData) => {
  try {
    const response = await api.post("/brands", brandData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const updateBrand = async (id, brandData) => {
  try {
    const response = await api.put(`/brands/${id}`, brandData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const deleteBrand = async (id) => {
  try {
    const response = await api.delete(`/brands/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};
