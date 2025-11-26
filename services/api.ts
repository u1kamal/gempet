import axios from 'axios';
import { PetProfile } from '../types';

// In a real scenario, this matches the backend URL. 
// For this generation, we assume the backend runs on localhost:8000
const API_URL = 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const devices = {
  list: async () => api.get('/devices'),
  trigger: async (id: string, grams: number) => 
    api.post(`/devices/${id}/trigger`, { cmd: 'feed', grams }),
  history: async (id: string) => api.get(`/devices/${id}/history`),
  telemetry: async (id: string) => api.get(`/devices/${id}/telemetry`), // polling fallback
};

export const pets = {
  create: async (profile: PetProfile) => api.post('/pets', profile),
  get: async (id: string) => api.get(`/pets/${id}`),
  recommend: async (id: string) => api.post(`/pets/${id}/recommend`),
  chat: async (id: string, message: string) => 
    api.post(`/pets/${id}/chat`, { message }),
};

export default api;