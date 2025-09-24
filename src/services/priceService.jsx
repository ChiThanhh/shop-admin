import api from "@/lib/api";


export const getListPrice = async () => {
  try {
    const response = await api.get("/prices");
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};


export const updatePrice = async (id, priceData) => {
  try {
    const response = await api.put(`/prices/${id}`, priceData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};
