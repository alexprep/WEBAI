// frontend/src/components/AuthPage.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import './AuthPage.css';
import { GoogleLogin } from '@react-oauth/google';

const AuthPage = ({ isLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showLogin, setShowLogin] = useState(isLogin);
  const [isTransitioning, setIsTransitioning] = useState(false);
  
  const navigate = useNavigate();

  const toggleAuthMode = () => {
    setIsTransitioning(true);
    setTimeout(() => {
      setShowLogin(!showLogin);
      setIsTransitioning(false);
      setError('');
    }, 300);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      let response;
      
      if (showLogin) {
        // Login logic
        response = await authAPI.login({ email, password });
      } else {
        // Signup logic
        response = await authAPI.register({ name, email, password });
      }
      
      // Save token and user data to localStorage
      const { token, user } = response.data;
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      
      // Navigate to dashboard after successful auth
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };
  
  // Handle Google Sign-In
  const handleGoogleSignIn = async (googleResponse) => {
    try {
      setIsLoading(true);
      setError('');
      
      // In a real implementation, you would send the Google token to your backend
      // const response = await authAPI.googleLogin({ token: googleResponse.tokenId });
      
      // For demo purposes, we'll simulate a successful login
      const mockResponse = {
        data: {
          token: 'google-mock-token',
          user: {
            name: 'Google User',
            email: 'google.user@example.com',
            credits: 1000
          }
        }
      };
      
      // Save token and user data to localStorage
      const { token, user } = mockResponse.data;
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      
      // Navigate to dashboard after successful auth
      navigate('/dashboard');
    } catch (err) {
      setError('Google authentication failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };
  
  // Handle Google Sign-In Failure
  const handleGoogleFailure = (error) => {
    setError('Google sign-in was unsuccessful. Please try again.');
    console.error('Google Sign-In Error:', error);
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-toggle">
          <button
            className={`toggle-btn ${showLogin ? 'active' : ''}`}
            onClick={() => showLogin || toggleAuthMode()}
          >
            Sign In
          </button>
          <button
            className={`toggle-btn ${!showLogin ? 'active' : ''}`}
            onClick={() => !showLogin || toggleAuthMode()}
          >
            Sign Up
          </button>
        </div>
        
        <div className="auth-form-container">
          <div
            className={`auth-form ${isTransitioning ? 'transitioning' : ''}`}
            style={{
              transform: isTransitioning ? 'translateY(20px)' : 'translateY(0)',
              opacity: isTransitioning ? 0 : 1
            }}
          >
            <h2>{showLogin ? 'Welcome Back' : 'Create Account'}</h2>
            
            {error && <div className="auth-error">{error}</div>}
            
            <form onSubmit={handleSubmit}>
              {!showLogin && (
                <div className="form-group">
                  <label htmlFor="name">Full Name</label>
                  <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="John Doe"
                    required
                  />
                </div>
              )}
              
              <div className="form-group">
                <label htmlFor="email">Email Address</label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="password">Password</label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
              </div>
              
              <button
                type="submit"
                className="auth-submit-btn"
                disabled={isLoading}
              >
                {isLoading ? (
                  <span className="btn-spinner"></span>
                ) : (
                  showLogin ? 'Sign In' : 'Create Account'
                )}
              </button>
              
              <div className="auth-divider">
                <span>OR</span>
              </div>
              
              <GoogleLogin
                onSuccess={handleGoogleSignIn}
                onError={() => setError('Google sign-in was unsuccessful. Please try again.')}
              />
            </form>
            
            <div className="auth-footer">
              {showLogin ? (
                <p>
                  Don't have an account?{' '}
                  <button type="button" onClick={toggleAuthMode}>
                    Sign up
                  </button>
                </p>
              ) : (
                <p>
                  Already have an account?{' '}
                  <button type="button" onClick={toggleAuthMode}>
                    Sign in
                  </button>
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;