import axios from 'axios';
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export const uploadImage = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  return (await axios.post(`${BASE}/upload`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 30000
  })).data;
};

export const addMemory = async (data) =>
  (await axios.post(`${BASE}/memories`, data, { timeout: 30000 })).data;

export const editMemory = async (id, data) =>
  (await axios.put(`${BASE}/memories/${id}`, data, { timeout: 30000 })).data;

export const getMemories = async (type = null, limit = 100) => {
  const params = limit ? `?limit=${limit}` : '';
  const typeParam = type ? `&memory_type=${type}` : '';
  return (await axios.get(`${BASE}/memories${params}${typeParam}`)).data;
};

export const deleteMemory = async (id) =>
  (await axios.delete(`${BASE}/memories/${id}`)).data;

export const starMemory = async (id, starred) =>
  (await axios.post(`${BASE}/memories/${id}/star`, { starred })).data;

export const getGraph = async () =>
  (await axios.get(`${BASE}/graph`)).data;

export const askQuestion = async (question) =>
  (await axios.post(`${BASE}/ask`, { question }, { timeout: 30000 })).data;

export const getInsights = async () =>
  (await axios.get(`${BASE}/insights`)).data;
