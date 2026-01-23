import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <h1>Ballet Variation Judge</h1>
        <div>
          <span style={{ marginRight: '20px' }}>{user?.email}</span>
          <button onClick={handleLogout} className="button button-secondary">
            Logout
          </button>
        </div>
      </div>

      <div className="card">
        <h2>Welcome to Ballet Variation Judge</h2>
        <p style={{ marginTop: '16px', color: '#666' }}>
          Upload your ballet variation performance and receive detailed feedback on your technique.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px', marginTop: '30px' }}>
        <div className="card" style={{ cursor: 'pointer' }} onClick={() => navigate('/upload')}>
          <h3>📹 Upload Video</h3>
          <p style={{ marginTop: '12px', color: '#666' }}>
            Submit a new variation performance for analysis
          </p>
        </div>

        <div className="card" style={{ cursor: 'pointer' }} onClick={() => navigate('/history')}>
          <h3>📊 View History</h3>
          <p style={{ marginTop: '12px', color: '#666' }}>
            See your past submissions and track your progress
          </p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
