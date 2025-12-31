import api from "@/lib/api";

// Lấy danh sách discount
export const getListDiscounts = async () => {
  try {
    const response = await api.get("/discounts");
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

// Cập nhật discount theo id
export const updateDiscount = async (id, discountData) => {
  try {
    const response = await api.put(`/discounts/${id}`, discountData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

// Xóa discount theo id
export const deleteDiscount = async (id) => {
  try {
    const response = await api.delete(`/discounts/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

// Tạo mới discount
export const createDiscount = async (discountData) => {
  try {
    const response = await api.post("/discounts", discountData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};
