import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import BookAppointment from './BookAppointment';

const PatientDashboard = ({ user }) => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showBookModal, setShowBookModal] = useState(false);
  const [filter, setFilter] = useState('all');

  const fetchAppointments = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/appointments', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.success) {
        setAppointments(response.data.data);
      }
    } catch (error) {
      toast.error('Failed to fetch appointments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const getStatusBadgeClass = (status) => {
    switch(status) {
      case 'approved': return 'badge-approved';
      case 'rejected': return 'badge-rejected';
      default: return 'badge-pending';
    }
  };

  // Calculate stats
  const stats = {
    total: appointments.length,
    pending: appointments.filter(a => a.status === 'pending').length,
    approved: appointments.filter(a => a.status === 'approved').length,
    rejected: appointments.filter(a => a.status === 'rejected').length
  };

  // Filter appointments
  const filteredAppointments = appointments.filter(app => {
    if (filter === 'all') return true;
    return app.status === filter;
  });

  return (
    <div className="dashboard-container">
      {/* Header */}
      <div className="dashboard-header">
        <div>
          <h1>Welcome back, {user.name}! 👋</h1>
          <p style={{ color: '#718096', marginTop: '5px' }}>
            Manage your appointments and health records
          </p>
        </div>
        <button 
          className="btn-primary" 
          style={{ width: 'auto' }}
          onClick={() => setShowBookModal(true)}
        >
          + Book New Appointment
        </button>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-info">
            <h3>Total Appointments</h3>
            <div className="stat-number">{stats.total}</div>
          </div>
          <div className="stat-icon blue">📅</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-info">
            <h3>Pending</h3>
            <div className="stat-number">{stats.pending}</div>
          </div>
          <div className="stat-icon yellow">⏳</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-info">
            <h3>Approved</h3>
            <div className="stat-number">{stats.approved}</div>
          </div>
          <div className="stat-icon green">✅</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-info">
            <h3>Rejected</h3>
            <div className="stat-number">{stats.rejected}</div>
          </div>
          <div className="stat-icon red">❌</div>
        </div>
      </div>

      {/* Appointments Section */}
      <div className="appointments-section">
        <div className="section-header">
          <h2>My Appointments</h2>
          <select 
            className="filter-select"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="all">All Appointments</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        {loading ? (
          <div className="loading-spinner">
            <div className="spinner"></div>
          </div>
        ) : filteredAppointments.length === 0 ? (
          <div className="no-data">
            <div>📅</div>
            <p>No appointments found</p>
            {filter === 'all' && (
              <button 
                className="btn-primary" 
                style={{ width: 'auto', marginTop: '1rem' }}
                onClick={() => setShowBookModal(true)}
              >
                Book Your First Appointment
              </button>
            )}
          </div>
        ) : (
          <div className="appointments-grid">
            {filteredAppointments.map((appointment) => (
              <div key={appointment._id} className="appointment-card">
                <div className="card-header">
                  <h3>{appointment.department}</h3>
                  <span className={`badge ${getStatusBadgeClass(appointment.status)}`}>
                    {appointment.status}
                  </span>
                </div>
                
                <div className="card-details">
                  <div className="detail-item">
                    <i>👨‍⚕️</i>
                    <span>Dr. {appointment.doctorName}</span>
                  </div>
                  <div className="detail-item">
                    <i>📅</i>
                    <span>{new Date(appointment.date).toLocaleDateString()}</span>
                  </div>
                  <div className="detail-item">
                    <i>⏰</i>
                    <span>{appointment.timeSlot}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Book Appointment Modal */}
      {showBookModal && (
        <BookAppointment 
          onClose={() => setShowBookModal(false)}
          onSuccess={() => {
            setShowBookModal(false);
            fetchAppointments();
            toast.success('Appointment booked successfully!');
          }}
        />
      )}
    </div>
  );
};

export default PatientDashboard;