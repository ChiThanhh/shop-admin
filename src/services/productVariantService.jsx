import api from "@/lib/api";

export const getListProductvariant = async () => {
  try {
    const response = await api.get("/variants");
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const getListProductvariantId = async (id) => {
  try {
    const response = await api.get(`/variants/product/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const createProductvariant = async (productData) => {
  try {
    const response = await api.post("variants", productData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const updateProductvariant = async (id, productData) => {
  try {
    const response = await api.put(`/variants/${id}`, productData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const deleteProductvariant = async (id) => {
  try {
    const response = await api.delete(`/variants/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const createVariantBulk = async (data) => {
  try {
    const response = await api.post(`/variants/bulk-create`, data);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};
export const updateVariantBulk = async (data) => {
  try {
    const response = await api.put(`/variants/bulk-update`, data);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};
