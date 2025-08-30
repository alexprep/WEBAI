// frontend/src/components/MarketplacePage.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './MarketplacePage.css';
import authAPI from '../services/authAPI';
import botAPI from '../services/botAPI';

const MarketplacePage = () => {
  const [user, setUser] = useState(null);
  const [bots, setBots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          navigate('/auth');
          return;
        }

        // Fetch user data
        const userData = await authAPI.getCurrentUser();
        setUser(userData);

        // Fetch bots from API
        const botsData = await botAPI.getAllBots();
        setBots(botsData);
      } catch (error) {
        console.error('Error fetching marketplace data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate]);

  const handlePurchase = async (botId) => {
    try {
      // Call the API to purchase the bot
      const response = await botAPI.purchaseBot(botId);
      
      // Update user data with new credits
      setUser(response.user);
      
      alert(`Bot purchased successfully! ${response.message}`);
      navigate('/dashboard');
    } catch (error) {
      if (error.response && error.response.data) {
        alert(`Error: ${error.response.data.message}`);
      } else {
        alert('An error occurred while purchasing the bot. Please try again.');
      }
    }
  };

  const toggleUserMenu = () => {
    setShowUserMenu(!showUserMenu);
  };

  const handleSignOut = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  const handleDashboardClick = () => {
    navigate('/dashboard');
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="marketplace-container">
      <header className="marketplace-header">
        <div className="logo" onClick={() => navigate('/')}>
          <div className="logo-icon"></div>
          <span>AI Website Builder</span>
        </div>
        
        <div className="header-actions">
          <div className="credits-display">
            <div className="credits-icon"></div>
            <span>{user ? user.credits : 0} Credits</span>
          </div>
          
          <button className="dashboard-btn" onClick={handleDashboardClick}>
            Dashboard
          </button>
          
          <div className="user-menu">
            <div className="user-avatar" onClick={toggleUserMenu}>
              {user ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            {showUserMenu && (
              <div className="user-dropdown">
                <div className="user-info">
                  <span className="user-name">{user ? user.name : 'User'}</span>
                  <span className="user-email">{user ? user.email : 'user@example.com'}</span>
                </div>
                <ul className="menu-options">
                  <li onClick={() => navigate('/profile')}>Profile</li>
                  <li onClick={handleSignOut}>Sign Out</li>
                </ul>
              </div>
            )}
          </div>
        </div>
      </header>
      
      <main className="marketplace-main">
        <div className="marketplace-hero">
          <div className="hero-content">
            <h1>Bot Marketplace</h1>
            <p>Enhance your website with powerful AI bots</p>
          </div>
        </div>
        
        <div className="marketplace-section">
          <div className="section-header">
            <h2>Available Bots</h2>
          </div>
          
          <div className="bots-grid">
            {bots.map(bot => (
              <div key={bot._id} className="bot-card">
                <div className="bot-icon">
                  <span>{bot.name.charAt(0)}</span>
                </div>
                
                <div className="bot-info">
                  <h3>{bot.name}</h3>
                  <p className="bot-description">{bot.description}</p>
                  
                  <div className="bot-features">
                    <h4>Features:</h4>
                    <ul>
                      {bot.features.map((feature, index) => (
                        <li key={index}>{feature}</li>
                      ))}
                    </ul>
                  </div>
                  
                  <div className="bot-price">
                    <span>{bot.price} Credits</span>
                  </div>
                </div>
                
                <div className="bot-actions">
                  <button 
                    className="purchase-btn" 
                    onClick={() => handlePurchase(bot._id)}
                  >
                    Purchase
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};

export default MarketplacePage;