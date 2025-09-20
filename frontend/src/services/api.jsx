// src/services/api.jsx
import axios from "axios";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3333/api/hangar-allocation";

export const checkAvailability = async (hangarId, from, to) => {
  const res = await axios.get(`${API_BASE}/availability`, {
    params: { hangarId, from, to }
  });
  return res.data;
};

export const allocateHangar = async (data) => {
  const res = await axios.post(`${API_BASE}/allocate`, data);
  return res.data;
};
