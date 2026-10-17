import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext.jsx';
import { UserTierProvider } from './contexts/UserTierContext.jsx';
import { NotifProvider } from './contexts/NotifContext.jsx';
import { ProgressProvider } from './contexts/ProgressContext.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import GenbIkigaiWidget from './components/GenbIkigaiWidget.jsx';
import LeftNavigationPanel from './components/LeftNavigationPanel.jsx';
import Navigation from './components/Navigation.jsx';
import heroImage from '../assets/ikigai-compass-background.jpg';

// Import pages
import Login from './pages/Login.jsx';
import Onboarding from './pages/Onboarding.jsx';
import Home from './pages/Home.jsx';
import CheckIn from './pages/CheckIn.jsx';
import Progress from './pages/Progress.jsx';
import LearningDashboard from './pages/LearningDashboard.jsx';
import Compass from './pages/Compass.jsx';
import Journal from './pages/Journal.jsx';
import Settings from './pages/Settings.jsx';
import Admin from './pages/Admin.jsx';
import ModulePage from './pages/ModulePage.jsx';
import TeachableCallback from './components/TeachableCallback.jsx';

function App() {
  return (
    <AuthProvider>
      <UserTierProvider>
        <ProgressProvider>
          <NotifProvider>
            <Router>
              <div className="min-h-screen bg-gi-deep relative">
                {/* Background Image - behind cards with subtle overlay */}
                <div 
                  className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-30"
                  style={{ backgroundImage: `url(${heroImage})` }}
                />
                
                {/* Always show header navigation */}
                <Navigation />
                
                {/* Main content area */}
                <div className="pt-16 ml-0 lg:ml-72 min-h-screen relative z-10">
                  <Routes>
                      <Route path="/login" element={<Login />} />
                      <Route path="/auth/teachable/callback" element={<TeachableCallback />} />
                      
                      <Route 
                        path="/onboarding" 
                        element={<ProtectedRoute><Onboarding /></ProtectedRoute>}
                      />
                      <Route 
                        path="/home" 
                        element={<ProtectedRoute><Home /></ProtectedRoute>}
                      />
                      <Route 
                        path="/checkin" 
                        element={<ProtectedRoute><CheckIn /></ProtectedRoute>}
                      />
                      <Route 
                        path="/progress" 
                        element={<ProtectedRoute><Progress /></ProtectedRoute>}
                      />
                      <Route 
                        path="/dashboard" 
                        element={<ProtectedRoute><LearningDashboard /></ProtectedRoute>}
                      />
                      <Route 
                        path="/compass" 
                        element={<ProtectedRoute requirePremium={true}><Compass /></ProtectedRoute>}
                      />
                      <Route 
                        path="/journal" 
                        element={<ProtectedRoute><Journal /></ProtectedRoute>}
                      />
                      <Route 
                        path="/settings" 
                        element={<ProtectedRoute><Settings /></ProtectedRoute>}
                      />
                      <Route 
                        path="/admin" 
                        element={<ProtectedRoute requireAdmin={true}><Admin /></ProtectedRoute>}
                      />
                      
                      <Route
                        path="/case-study/:moduleId"
                        element={<ProtectedRoute><ModulePage /></ProtectedRoute>}
                      />
                      <Route
                        path="/module/:moduleId"
                        element={<ProtectedRoute><ModulePage /></ProtectedRoute>}
                      />

                      <Route path="/" element={<Navigate to="/home" replace />} />
                  </Routes>
                </div>
                <GenbIkigaiWidget />
              </div>
              
              {/* Left navigation panel - positioned at body level */}
              <LeftNavigationPanel />
            </Router>
          </NotifProvider>
        </ProgressProvider>
      </UserTierProvider>
    </AuthProvider>
  );
}

export default App;
