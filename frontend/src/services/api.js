import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8001';


export const api = {
  uploadDocuments: async (files, apiKey) => {
    const formData = new FormData();
    files.forEach(file => {
      formData.append('files', file);
    });
    formData.append('api_key', apiKey);

    const response = await axios.post(`${API_BASE_URL}/upload`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  askQuestion: async (apiKey, question) => {
    const response = await axios.post(`${API_BASE_URL}/ask`, {
      api_key: apiKey,
      question: question,
    });
    return response.data;
  },

  getStatus: async () => {
    const response = await axios.get(`${API_BASE_URL}/status`);
    return response.data;
  },

  clearKnowledgeBase: async () => {
    const response = await axios.post(`${API_BASE_URL}/clear`);
    return response.data;
  },
};

export default api;
