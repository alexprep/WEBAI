// frontend/src/components/Dashboard.jsx
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI, websiteAPI } from '../services/api';
import botAPI from '../services/botAPI';
import './Dashboard.css';

const Dashboard = () => {
  const [user, setUser] = useState(null);
  const [websites, setWebsites] = useState([]);
  const [purchasedBots, setPurchasedBots] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [activeTab, setActiveTab] = useState('websites');
  const menuRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboardData = async () => {
      setIsLoading(true);
      
      try {
        // Fetch user data
        const userResponse = await authAPI.getCurrentUser();
        setUser(userResponse.data.user);
        
        // Fetch websites
        const websitesResponse = await websiteAPI.getWebsites();
        setWebsites(websitesResponse.data.websites);
        
        // Fetch purchased bots
        const botsResponse = await botAPI.getUserBots();
        setPurchasedBots(botsResponse);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        // Handle error appropriately
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchDashboardData();
  }, []);

  // Add click outside handler to close user menu
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showUserMenu && !event.target.closest('.user-menu')) {
        setShowUserMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showUserMenu]);

  const handleStartBuilding = () => {
    navigate('/builder');
  };

  const handleWebsiteClick = (id) => {
    navigate(`/builder/${id}`);
  };

  const handleDetailsClick = (e, id) => {
    e.stopPropagation();
    navigate(`/website/${id}/details`);
  };

  const handleMarketplaceClick = () => {
    navigate('/marketplace');
  };

  const handleSignOut = () => {
    // Remove token and user data from localStorage
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    
    // Navigate to login page
    navigate('/login');
  };

  const toggleMenu = () => {
    setShowUserMenu(!showUserMenu);
  };

  if (isLoading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div className="logo">
          <div className="logo-icon"></div>
          <span>AI Website Builder</span>
        </div>
        
        <div className="header-actions">
          <div className={`credits-display ${user && user.credits === 0 ? 'zero-credits' : ''}`}>
            <div className="credits-icon"></div>
            <span>{user ? user.credits : 0} credits</span>
          </div>
          
          <div className="plan-badge">
            {user && user.plan ? user.plan.name : 'Free Plan'}
          </div>
          
          <div className="header-buttons">
            <button className="marketplace-btn" onClick={handleMarketplaceClick}>
              Marketplace
            </button>
            <button className="start-building-btn" onClick={handleStartBuilding}>
              Let's Start
            </button>
          </div>
          
          <div className="user-menu">
            <div className="user-avatar" onClick={toggleMenu}>
            {user ? user.name.charAt(0).toUpperCase() : 'U'}
            {user && user.plan && <div className="plan-badge">{user.plan.name}</div>}
          </div>
            {showUserMenu && (
              <div className="user-dropdown">
                <div className="user-info">
                  <span className="user-name">{user ? user.name : ''}</span>
                  <span className="user-email">{user ? user.email : ''}</span>
                  <span className="plan-details">{user && user.plan ? `Plan: ${user.plan.name}` : 'Plan: Free Plan'}</span>
                  <button className="change-password-btn" onClick={() => navigate('/change-password')}>Change Password</button>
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
      
      <main className="dashboard-main">
        <div className="dashboard-tabs">
          <button 
            className={`dashboard-tab ${activeTab === 'websites' ? 'active' : ''}`}
            onClick={() => setActiveTab('websites')}
          >
            My Websites
          </button>
          <button 
            className={`dashboard-tab ${activeTab === 'bots' ? 'active' : ''}`}
            onClick={() => setActiveTab('bots')}
          >
            My Bots <span className="item-count">{purchasedBots.length}</span>
          </button>
          <button 
            className={`dashboard-tab ${activeTab === 'account' ? 'active' : ''}`}
            onClick={() => setActiveTab('account')}
          >
            Account Summary
          </button>
        </div>
        <div className="dashboard-hero">
          <div className="hero-content">
            <h1>Welcome back, {user ? user.name : ''}</h1>
            <p>Create stunning websites with the power of AI</p>
          </div>
          
          <div className="stats-cards">
            <div className="stat-card">
              <div className="stat-icon websites-icon"></div>
              <div className="stat-content">
                <h3>{websites.length}</h3>
                <p>Websites Created</p>
              </div>
            </div>
            
            <div className="stat-card">
              <div className="stat-icon credits-icon"></div>
              <div className="stat-content">
                <h3>{user ? user.credits : 0}</h3>
                <p>Credits Left</p>
              </div>
            </div>
            
            <div className="stat-card">
              <div className="stat-icon published-icon"></div>
              <div className="stat-content">
                <h3>{websites.filter(w => w.published).length}</h3>
                <p>Published Sites</p>
              </div>
            </div>
          </div>
        </div>
        
        {activeTab === 'websites' && (
          <div className="dashboard-section">
            <div className="section-header">
              <h2>Your Websites</h2>
              <button className="new-website-btn" onClick={handleStartBuilding}>
                + New Website
              </button>
            </div>
            
            {websites.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon"></div>
                <h3>No websites yet</h3>
                <p>Create your first AI-powered website in seconds</p>
                <button className="create-first-btn" onClick={handleStartBuilding}>
                  Create Website
                </button>
              </div>
            ) : (
              <div className="websites-grid">
                {websites.map(website => (
                  <div
                    key={website.id}
                    className="website-card"
                    onClick={() => handleWebsiteClick(website.id)}
                  >
                    <div className="website-thumbnail">
                      <div className="thumbnail-placeholder"></div>
                      <div className={`status-badge ${website.published ? 'published' : 'draft'}`}>
                        {website.published ? 'Published' : 'Draft'}
                      </div>
                    </div>
                    <div className="website-info">
                      <h3>{website.name}</h3>
                      <p>Last updated: {new Date(website.updatedAt).toLocaleDateString()}</p>
                    </div>
                    <div className="website-actions">
                      <button className="edit-btn">Edit</button>
                      <button className="details-btn" onClick={(e) => handleDetailsClick(e, website._id)}>Details</button>
                      {website.published && (
                        <button className="view-btn">View</button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        
        {activeTab === 'bots' && (
          <div className="dashboard-section">
            <div className="section-header">
              <h2>My Bots <span className="total-count">({purchasedBots.length})</span></h2>
            </div>
            
            <div className="bots-grid">
              {purchasedBots.length > 0 ? (
                purchasedBots.map(bot => (
                  <div key={bot._id} className="bot-card">
                    <div className="bot-icon">
                      <span>{bot.name.charAt(0)}</span>
                    </div>
                    
                    <div className="bot-info">
                      <h3>{bot.name}</h3>
                      <p className="bot-description">{bot.description}</p>
                      <p className="bot-date">
                        Purchased: {new Date(bot.purchasedAt).toLocaleDateString()}
                      </p>
                    </div>
                    
                    <div className="bot-actions">
                      <button className="use-bot-btn">Use Bot</button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="empty-state">
                   <div className="empty-icon"></div>
                   <h3>No bots purchased</h3>
                   <p>Visit the marketplace to purchase bots that can help with your websites!</p>
                   <button className="visit-marketplace-btn" onClick={handleMarketplaceClick}>
                     Visit Marketplace
                   </button>
                 </div>
              )}
            </div>
          </div>
        )}
        
        {activeTab === 'account' && (
          <div className="dashboard-section">
            <div className="section-header">
              <h2>Account Summary</h2>
            </div>
            
            <div className="account-summary-card">
              <div className="summary-section">
                <h3>Current Plan</h3>
                <div className="plan-info">
                  <div className="plan-name">{user && user.plan ? user.plan.name : 'Free Plan'}</div>
                  <button className="upgrade-plan-btn">Upgrade Plan</button>
                </div>
              </div>
              
              <div className="summary-section">
                <h3>Credits</h3>
                <div className="credits-info">
                  <div className="credits-amount">{user ? user.credits : 0}</div>
                  <button className="buy-credits-btn">Buy More Credits</button>
                </div>
              </div>
              
              <div className="summary-section">
                <h3>Account Statistics</h3>
                <div className="stats-grid">
                  <div className="stat-item">
                    <div className="stat-value">{websites.length}</div>
                    <div className="stat-label">Websites</div>
                  </div>
                  <div className="stat-item">
                    <div className="stat-value">{purchasedBots.length}</div>
                    <div className="stat-label">Bots</div>
                  </div>
                  <div className="stat-item">
                    <div className="stat-value">{websites.filter(w => w.published).length}</div>
                    <div className="stat-label">Published</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
        
        <div className="dashboard-section">
          <div className="section-header">
            <h2>AI Bots & Integrations</h2>
            <button className="view-all-btn">View All</button>
          </div>
          
          <div className="bots-grid">
            {[
              { name: 'Chat Assistant', desc: 'Add a conversational AI to your site' },
              { name: 'Form Builder', desc: 'Create smart forms with AI' },
              { name: 'Content Generator', desc: 'Automatically generate content' }
            ].map((bot, i) => (
              <div key={i} className="bot-card">
                <div className="bot-icon"></div>
                <h3>{bot.name}</h3>
                <p>{bot.desc}</p>
                <button className="add-bot-btn">Add to Site</button>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;