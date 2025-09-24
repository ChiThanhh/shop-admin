import api from "@/lib/api";


export const getListSlider = async () => {
  try {
    const response = await api.get("/sliders");
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const createSlider = async (sliderData) => {
  try {
    const response = await api.post("/sliders", sliderData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const updateSlider = async (id, sliderData) => {
  try {
    const response = await api.put(`/sliders/${id}`, sliderData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const deleteSlider = async (id) => {
  try {
    const response = await api.delete(`/sliders/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};
