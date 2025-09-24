import api from "@/lib/api";

export const getListAttribute = async () => {
  try {
    const response = await api.get("/attributes");
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};
export const createAttribute = async (attributeData) => {
  try {
    const response = await api.post("/attributes", attributeData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const updateAttribute = async (id, attributeData) => {
  try {
    const response = await api.put(`/attributes/${id}`, attributeData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const deleteAttribute = async (id) => {
  try {
    const response = await api.delete(`/attributes/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};
//

export const getListAttributeValue = async () => {
  try {
    const response = await api.get("/attribute-values");
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};
export const getListAttributeValueIds = async (id) => {
  try {
    const response = await api.get(`/attribute-values/attributes/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};
export const createAttributeValue = async (attributeData) => {
  try {
    const response = await api.post("/attribute-values", attributeData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const updateAttributeValue = async (id, attributeData) => {
  try {
    const response = await api.put(`/attribute-values/${id}`, attributeData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const deleteAttributeValue = async (id) => {
  try {
    const response = await api.delete(`/attribute-values/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};