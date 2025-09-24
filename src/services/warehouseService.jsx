import api from "@/lib/api";

export const getListWarehouse = async () => {
  try {
    const response = await api.get("/warehouses");
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const createWarehouse = async (warehouseData) => {
  try {
    const response = await api.post("/warehouses", warehouseData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const updateWarehouse = async (id, warehouseData) => {
  try {
    const response = await api.put(`/warehouses/${id}`, warehouseData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const deleteWarehouse = async (id) => {
  try {
    const response = await api.delete(`/warehouses/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};
