import api from "@/lib/api";

export const getListInventory = async () => {
  try {
    const response = await api.get("/inventory");
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const createInventory = async (inventoryData) => {
  try {
    const response = await api.post("/inventory", inventoryData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const updateInventory = async (variantId, warehouseId, inventoryData) => {
  try {
    const response = await api.put(`/inventory/${variantId}/${warehouseId}`, inventoryData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const deleteInventory = async (id) => {
  try {
    const response = await api.delete(`/inventory/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};
