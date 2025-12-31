import api from "@/lib/api";


export const getListTopReview = async () => {
  try {
    const response = await api.get("/top-reviews");
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const createTopReview = async (topReviewData) => {
  try {
    const response = await api.post("/top-reviews", topReviewData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const updateTopReview = async (id, topReviewData) => {
  try {
    const response = await api.put(`/top-reviews/${id}`, topReviewData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const deleteTopReview = async (id) => {
  try {
    const response = await api.delete(`/top-reviews/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};
