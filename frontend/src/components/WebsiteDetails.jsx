import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { websiteAPI } from '../services/api';
import './WebsiteDetails.css';

const WebsiteDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [website, setWebsite] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchWebsiteDetails = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          navigate('/login');
          return;
        }

        const response = await websiteAPI.getWebsite(id);
        setWebsite(response.data.website);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching website details:', err);
        setError('Failed to load website details. Please try again.');
        setLoading(false);
      }
    };

    fetchWebsiteDetails();
  }, [id, navigate]);

  const handleBackClick = () => {
    navigate('/dashboard');
  };

  if (loading) {
    return (
      <div className="website-details-container loading">
        <div className="loading-spinner">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="website-details-container error">
        <div className="error-message">{error}</div>
        <button className="back-button" onClick={handleBackClick}>Back to Dashboard</button>
      </div>
    );
  }

  if (!website) {
    return (
      <div className="website-details-container error">
        <div className="error-message">Website not found</div>
        <button className="back-button" onClick={handleBackClick}>Back to Dashboard</button>
      </div>
    );
  }

  return (
    <div className="website-details-container">
      <div className="website-details-header">
        <button className="back-button" onClick={handleBackClick}>
          &larr; Back to Dashboard
        </button>
        <h1>{website.name}</h1>
      </div>

      <div className="website-details-content">
        <div className="website-details-section">
          <h2>General Information</h2>
          <div className="details-grid">
            <div className="detail-item">
              <span className="detail-label">Website ID:</span>
              <span className="detail-value">{website._id}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Created:</span>
              <span className="detail-value">{new Date(website.createdAt).toLocaleDateString()}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Last Updated:</span>
              <span className="detail-value">{new Date(website.updatedAt).toLocaleDateString()}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Status:</span>
              <span className="detail-value status-badge">
                {website.published ? 'Published' : 'Draft'}
              </span>
            </div>
          </div>
        </div>

        <div className="website-details-section">
          <h2>Website Configuration</h2>
          <div className="details-grid">
            <div className="detail-item">
              <span className="detail-label">Theme:</span>
              <span className="detail-value">{website.theme || 'Default'}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Domain:</span>
              <span className="detail-value">{website.domain || 'Not configured'}</span>
            </div>
          </div>
        </div>

        <div className="website-details-section">
          <h2>Analytics</h2>
          <div className="details-grid">
            <div className="detail-item">
              <span className="detail-label">Page Views:</span>
              <span className="detail-value">{website.analytics?.pageViews || 0}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Unique Visitors:</span>
              <span className="detail-value">{website.analytics?.uniqueVisitors || 0}</span>
            </div>
          </div>
        </div>

        <div className="website-details-actions">
          <button className="action-button edit-button" onClick={() => navigate(`/builder/${id}`)}>Edit Website</button>
          {website.published && (
            <button className="action-button view-button" onClick={() => window.open(website.url, '_blank')}>View Live Site</button>
          )}
        </div>
      </div>
    </div>
  );
};

export default WebsiteDetails;