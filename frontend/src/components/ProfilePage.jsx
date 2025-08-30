// frontend/src/components/ProfilePage.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import './ProfilePage.css';

const ProfilePage = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [planDetails, setPlanDetails] = useState({
    name: 'Free Plan',
    credits: 1000,
    features: ['Basic website generation', 'Limited bot access', 'Standard support']
  });
  
  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // UI states
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateSuccess, setUpdateSuccess] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [profileError, setProfileError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState(false);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          navigate('/auth');
          return;
        }

        const response = await authAPI.getCurrentUser();
        setUser(response.data.user);
        setName(response.data.user.name);
        setEmail(response.data.user.email);
        
        // In a real implementation, we would fetch the user's plan details from the API
        // For now, we'll use the default free plan or mock data
        if (response.data.user.plan) {
          setPlanDetails(response.data.user.plan);
        }
      } catch (err) {
        setError('Failed to load user data. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [navigate]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileError('');
    setUpdateSuccess(false);
    setIsUpdating(true);

    try {
      const response = await authAPI.updateProfile({ name, email });
      setUser(response.data.user);
      setUpdateSuccess(true);
      
      // Update the user in localStorage
      const userData = JSON.parse(localStorage.getItem('user'));
      if (userData) {
        userData.name = response.data.user.name;
        userData.email = response.data.user.email;
        localStorage.setItem('user', JSON.stringify(userData));
      }
    } catch (err) {
      setProfileError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess(false);
    
    // Validate passwords
    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match');
      return;
    }
    
    if (newPassword.length < 6) {
      setPasswordError('Password must be at least 6 characters');
      return;
    }
    
    setIsUpdating(true);
    
    try {
      await authAPI.changePassword({ currentPassword, newPassword });
      setPasswordSuccess(true);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPasswordError(err.response?.data?.message || 'Failed to change password');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleBackToDashboard = () => {
    navigate('/dashboard');
  };

  if (loading) {
    return (
      <div className="profile-container">
        <div className="profile-loading">Loading user data...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="profile-container">
        <div className="profile-error">{error}</div>
        <button className="back-button" onClick={handleBackToDashboard}>
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="profile-container">
      <header className="profile-header">
        <div className="logo" onClick={handleBackToDashboard}>
          <div className="logo-icon"></div>
          <span>AI Website Builder</span>
        </div>
        <button className="back-button" onClick={handleBackToDashboard}>
          Back to Dashboard
        </button>
      </header>

      <main className="profile-content">
        <div className="profile-card">
          <h1>Profile Settings</h1>
          
          <div className="profile-section">
            <h2>Account Information</h2>
            {profileError && <div className="profile-alert error">{profileError}</div>}
            {updateSuccess && <div className="profile-alert success">Profile updated successfully!</div>}
            
            <form onSubmit={handleUpdateProfile}>
              <div className="form-group">
                <label htmlFor="name">Full Name</label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  required
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="email">Email Address</label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email"
                  required
                />
              </div>
              
              <button
                type="submit"
                className="profile-button"
                disabled={isUpdating}
              >
                {isUpdating ? 'Updating...' : 'Update Profile'}
              </button>
            </form>
          </div>
          
          <div className="profile-section plan-details-section">
            <h2>Current Plan</h2>
            <div className="plan-card">
              <div className="plan-header">
                <h3>{planDetails.name}</h3>
                <div className="plan-credits">{planDetails.credits} Credits</div>
              </div>
              <div className="plan-features">
                <h4>Features:</h4>
                <ul>
                  {planDetails.features.map((feature, index) => (
                    <li key={index}>{feature}</li>
                  ))}
                </ul>
              </div>
              <button className="upgrade-btn">Upgrade Plan</button>
            </div>
          </div>
          
          <div className="profile-section">
            <h2>Change Password</h2>
            {passwordError && <div className="profile-alert error">{passwordError}</div>}
            {passwordSuccess && <div className="profile-alert success">Password changed successfully!</div>}
            
            <form onSubmit={handleChangePassword}>
              <div className="form-group">
                <label htmlFor="currentPassword">Current Password</label>
                <input
                  id="currentPassword"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="newPassword">New Password</label>
                <input
                  id="newPassword"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="confirmPassword">Confirm New Password</label>
                <input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
              </div>
              
              <button
                type="submit"
                className="profile-button"
                disabled={isUpdating}
              >
                {isUpdating ? 'Updating...' : 'Change Password'}
              </button>
            </form>
          </div>
          
          <div className="profile-section">
            <h2>Account Details</h2>
            <div className="account-details">
              <div className="detail-item">
                <span className="detail-label">Credits:</span>
                <span className="detail-value">{user?.credits || 0}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Member Since:</span>
                <span className="detail-value">
                  {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ProfilePage;