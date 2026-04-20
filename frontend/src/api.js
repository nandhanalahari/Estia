import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

export async function predictPrice(data) {
  const res = await api.post('/predict', data);
  return res.data;
}

export async function getGeoStats() {
  const res = await api.get('/geo-stats');
  return res.data;
}

export async function getMortgageRate() {
  const res = await api.get('/mortgage-rate');
  return res.data;
}

export async function calculateMortgage(data) {
  const res = await api.post('/mortgage-calc', data);
  return res.data;
}

export async function chatWithEstia(message) {
  const res = await api.post('/chat', { message });
  return res.data;
}

export default api;
