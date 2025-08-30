// frontend/src/components/LandingPage.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './LandingPage.css';
import defaultAvatar from '../assets/default-avatar.svg';

const LandingPage = () => {
  const [fadeIn, setFadeIn] = useState(false);
  const [userCount, setUserCount] = useState(0);

  useEffect(() => {
    setFadeIn(true);
    
    // Fetch real user count from the server
    const fetchUserCount = async () => {
      try {
        const response = await fetch('/api/users/count');
        const data = await response.json();
        setUserCount(data.count);
      } catch (error) {
        console.error('Error fetching user count:', error);
      }
    };
    
    fetchUserCount();
    
    // Set up WebSocket connection to listen for new user registrations
    const ws = new WebSocket(window.location.origin.replace('http', 'ws') + '/ws');
    
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'NEW_USER') {
        setUserCount(prevCount => prevCount + 1);
      }
    };
    
    return () => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.close();
      }
    };
  }, []);

  return (
    <div className={`landing-container ${fadeIn ? 'fade-in' : ''}`}>
      <header className="landing-header">
        <div className="welcome-message">Welcome</div>
        <div className="header-right">
          <Link to="/auth" className="profile-icon">
            <img src={defaultAvatar} alt="Profile" />
          </Link>
        </div>
      </header>
      
      <div className="user-counter">
        <div className="counter-number">{userCount.toLocaleString()}</div>
        <div className="counter-text">users currently using our platform</div>
      </div>
      
      <div className="landing-hero">
        <div className="hero-content">
          <h1 className="hero-title">
            Create Stunning Websites
            <span className="gradient-text">With AI</span>
          </h1>
          <p className="hero-subtitle">
            Transform your ideas into beautiful websites in seconds. No coding required.
          </p>
          <div className="hero-buttons">
            <Link to="/signup" className="btn-primary">Get Started</Link>
          </div>
        </div>
        <div className="hero-visual">
          <div className="floating-elements">
            {[...Array(6)].map((_, i) => (
              <div key={i} className={`floating-element element-${i + 1}`}></div>
            ))}
          </div>
        </div>
      </div>
      
      <div className="features-section">
        <h2 className="section-title">Powerful Features</h2>
        <div className="features-grid">
          {[
            { title: "AI-Powered Design", desc: "Our AI creates beautiful websites based on your description" },
            { title: "Instant Publishing", desc: "Publish your site with one click and update it anytime" },
            { title: "Error Correction", desc: "Click on any element to fix issues with simple text commands" },
            { title: "AI Integrations", desc: "Add chatbots, forms, and more with our AI assistants" }
          ].map((feature, i) => (
            <div key={i} className="feature-card">
              <div className="feature-icon"></div>
              <h3>{feature.title}</h3>
              <p>{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>
      
      <footer className="landing-footer">
        <p>© 2023 AI Website Builder. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default LandingPage;