// src/services/api.js
import axios from 'axios';

const API_URL = "http://localhost:7400";  // Backend API URL

export const registerUser = async (userData) => {
  try {
    const response = await axios.post(`${API_URL}/auth/register`, userData);
    return response.data;
  } catch (error) {
    console.error(error.response?.data || error.message); 
    throw error;
  }
};

export const loginUser = async (loginData) => {
  try {
    const response = await axios.post(`${API_URL}/auth/login`, loginData);
    return response.data;
  } catch (error) {
    console.error("Error during login:", error);
    throw error;
  }
};
