import api from "./axios";

export const getPendingDeposits = async () => {
  const response = await api.get("/admin/deposits/pending");
  return response.data;
};

export const reviewDeposit = async (id, action) => {
  const response = await api.patch(`/admin/deposits/${id}/review`, {
    action,
  });

  return response.data;
};
