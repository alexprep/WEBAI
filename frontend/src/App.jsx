// frontend/src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import LandingPage from './components/LandingPage';
import AuthPage from './components/AuthPage';
import Dashboard from './components/Dashboard';
import BuilderPage from './components/BuilderPage';
import ProfilePage from './components/ProfilePage';
import WebsiteDetails from './components/WebsiteDetails';
import MarketplacePage from './components/MarketplacePage';

function App() {
  return (
    <GoogleOAuthProvider clientId="YOUR_GOOGLE_CLIENT_ID">
      <Router>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<AuthPage isLogin={true} />} />
          <Route path="/signup" element={<AuthPage isLogin={false} />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/builder" element={<BuilderPage />} />
          <Route path="/builder/:id" element={<BuilderPage />} />
          <Route path="/website/:id/details" element={<WebsiteDetails />} />
          <Route path="/marketplace" element={<MarketplacePage />} />
        </Routes>
      </Router>
    </GoogleOAuthProvider>
  );
}

export default App;
