import axios from 'axios';

const API_URL = 'http://localhost:8000';


axios.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

//Authentification
export const createUser = async (userData) => {
  const response = await axios.post(`${API_URL}/users`, userData);
  return response.data;
};

export const login = async (username, password) => {
 
  const formData = new FormData();
  formData.append('username', username);  
  formData.append('password', password);
  
  const response = await axios.post(`${API_URL}/token`, formData);
  return response.data;
};

export const getUser = async (userId) => {
  const response = await axios.get(`${API_URL}/users/${userId}`);
  return response.data;
};



// Données Quotidiennes
export const getUserData = async (userId) => {
  const response = await axios.get(`${API_URL}/data?user_id=${userId}`);
  return response.data;
};

export const addDailyData = async (data) => {
  const response = await axios.post(`${API_URL}/data`, data);
  return response.data;
};


//Analyse ML
export const analyzeUser = async (userId) => {
  const response = await axios.post(`${API_URL}/ml/analyze/${userId}`);
  return response.data;
};

export const predict7Days = async (userId) => {
  const response = await axios.get(`${API_URL}/ml/predict/${userId}`);
  return response.data;
};