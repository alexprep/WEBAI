// frontend/src/services/botAPI.js
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const botAPI = {
  // Get all available bots
  getAllBots: async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/bots`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching bots:', error);
      throw error;
    }
  },

  // Get user's purchased bots
  getUserBots: async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/bots/user/purchased`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching user bots:', error);
      throw error;
    }
  },

  // Purchase a bot
  purchaseBot: async (botId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_URL}/bots/${botId}/purchase`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data;
    } catch (error) {
      console.error('Error purchasing bot:', error);
      throw error;
    }
  },
};

export default botAPI;