import api from "@/lib/api";

export const getListRole = async () => {
  try {
    const response = await api.get("/roles");
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const createRole = async (roleData) => {
  try {
    const response = await api.post("/roles", roleData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const updateRole = async (id, roleData) => {
  try {
    const response = await api.put(`/roles/${id}`, roleData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const deleteRole = async (id) => {
  try {
    const response = await api.delete(`/roles/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};
