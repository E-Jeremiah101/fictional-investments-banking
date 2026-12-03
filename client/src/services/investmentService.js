import api from "./axios.js";

export const getMyInvestments = async () => {
  const response = await api.get("/investments");
  return response.data.investment;
};

export const requestTradingActivation = async () => {
  const response = await api.post("/investments/activate");
  return response.data;
};

export const getAdminInvestors = async () => {
  const response = await api.get("/admin/investments");
  return response.data.investors;
};

export const adjustInvestorEarnings = async (id, payload) => {
  const response = await api.post(
    `/admin/investments/${id}/earnings-adjustments`,
    payload,
  );
  return response.data;
};

export const updateInvestorTier = async (id, tier) => {
  const response = await api.patch(`/admin/investments/${id}/tier`, { tier });
  return response.data;
};

export const createInvestmentProfitWithdrawal = async (payload) => {
  const response = await api.post("/investments/withdrawals", payload);
  return response.data;
};

export const getMyInvestmentProfitWithdrawals = async () => {
  const response = await api.get("/investments/withdrawals");
  return response.data.withdrawals;
};

export const confirmInvestmentFeeSimulation = async (id, stage, receipt) => {
  const formData = new FormData();
  formData.append("stage", stage);
  formData.append("receipt", receipt);
  const response = await api.post(
    `/investments/withdrawals/${id}/confirm-fee`,
    formData,
    { headers: { "Content-Type": "multipart/form-data" } },
  );
  return response.data;
};

export const getAdminInvestmentWithdrawals = async () => {
  const response = await api.get("/admin/investments/withdrawals");
  return response.data.withdrawals;
};

export const reviewAdminInvestmentFee = async (id, stage, action) => {
  const response = await api.patch(
    `/admin/investments/withdrawals/${id}/review-fee/${stage}`,
    { action },
  );
  return response.data;
};
