import api from "@/lib/api";

export const getListOrders = async () => {
  try {
    const response = await api.get("/orders");
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const updateOrder = async (id, orderData) => {
  try {
    const response = await api.put(`/orders/${id}`, orderData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const deleteOrder = async (id) => {
  try {
    const response = await api.delete(`/ordess/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};
