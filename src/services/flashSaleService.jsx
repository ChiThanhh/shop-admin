import api from "@/lib/api";

const BASE = "/flash-sales";

export const getActive = async () => {
  return api.get(`${BASE}/active`);
};

export const getUpcoming = async () => {
  return api.get(`${BASE}/upcoming`);
};

export const getById = async (id) => {
  return api.get(`${BASE}/${id}`);
};

export const checkPurchaseEligibility = async (flash_sale_id, variant_id, body) => {
  return api.post(`${BASE}/${flash_sale_id}/check-eligibility/${variant_id}`, body);
};

export const getAll = async (params) => {
  return api.get(BASE, { params });
};

export const create = async (data) => {
  return api.post(BASE, data);
};

export const update = async (id, data) => {
  return api.put(`${BASE}/${id}`, data);
};

export const remove = async (id) => {
  return api.delete(`${BASE}/${id}`);
};

export const addProducts = async (id, data) => {
  return api.post(`${BASE}/${id}/products`, data);
};

export const removeProduct = async (id, variant_id) => {
  return api.delete(`${BASE}/${id}/products/${variant_id}`);
};

export const updateStatuses = async () => {
  return api.post(`${BASE}/update-statuses`);
};

export default {
  getActive,
  getUpcoming,
  getById,
  checkPurchaseEligibility,
  getAll,
  create,
  update,
  remove,
  addProducts,
  removeProduct,
  updateStatuses,
};
