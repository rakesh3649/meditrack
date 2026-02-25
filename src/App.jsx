import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Login from './components/Login.jsx';
import Register from './components/Register.jsx';
import PatientDashboard from './components/PatientDashboard.jsx';
import DoctorDashboard from './components/DoctorDashboard.jsx';
import Navbar from './components/Navbar.jsx';
import './index.css';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (token && userData) {
      setUser(JSON.parse(userData));
    }
    setLoading(false);
  }, []);

  const handleLogin = (userData, token) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <Router>
      <div className="App">
        <Toaster position="top-right" />
        <Navbar user={user} onLogout={handleLogout} />
        
        <Routes>
          <Route 
            path="/login" 
            element={user ? <Navigate to={`/${user.role}-dashboard`} /> : <Login onLogin={handleLogin} />} 
          />
          <Route 
            path="/register" 
            element={user ? <Navigate to={`/${user.role}-dashboard`} /> : <Register />} 
          />
          <Route 
            path="/patient-dashboard" 
            element={user && user.role === 'patient' ? <PatientDashboard user={user} /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/doctor-dashboard" 
            element={user && user.role === 'doctor' ? <DoctorDashboard user={user} /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/" 
            element={<Navigate to={user ? `/${user.role}-dashboard` : '/login'} />} 
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;