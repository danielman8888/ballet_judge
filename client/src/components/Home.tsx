import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

interface ServerInfo {
  status: string;
  mode: string;
  message?: string;
  features?: {
    authentication: boolean;
    videoUpload: boolean;
    mockReports?: boolean;
    realAnalysis?: boolean;
    backgroundProcessing?: boolean;
  };
}

const Home: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [serverInfo, setServerInfo] = useState<ServerInfo | null>(null);

  useEffect(() => {
    fetchServerInfo();
  }, []);

  const fetchServerInfo = async () => {
    try {
      const response = await axios.get(`${API_URL.replace('/api', '')}/health`);
      setServerInfo(response.data);
    } catch (err) {
      console.error('Error fetching server info:', err);
    }
  };

  const handleGetStarted = () => {
    if (isAuthenticated) {
      navigate('/dashboard');
    } else {
      navigate('/register');
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
      {/* Mode Indicator Banner */}
      {serverInfo && (
        <div style={{
          backgroundColor: serverInfo.mode === 'DEMO' ? '#ff9800' : '#4caf50',
          color: 'white',
          padding: '8px 16px',
          textAlign: 'center',
          fontSize: '14px',
          fontWeight: 'bold',
          boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
        }}>
          {serverInfo.mode === 'DEMO' ? '🎭 DEMO MODE' : '🎯 PRODUCTION MODE'} - 
          {serverInfo.mode === 'DEMO' 
            ? ' Mock reports generated instantly for testing' 
            : ' Full AI-powered video analysis'}
        </div>
      )}

      <div className="container" style={{ paddingTop: '60px', paddingBottom: '60px' }}>
        {/* Hero Section */}
        <div style={{ textAlign: 'center', color: 'white', marginBottom: '60px' }}>
          <h1 style={{ 
            fontSize: '48px', 
            fontWeight: 'bold', 
            marginBottom: '20px',
            textShadow: '2px 2px 4px rgba(0,0,0,0.3)'
          }}>
            🎭 Ballet Variation Judge
          </h1>
          <p style={{ 
            fontSize: '24px', 
            marginBottom: '40px',
            textShadow: '1px 1px 2px rgba(0,0,0,0.3)'
          }}>
            AI-Powered Ballet Performance Feedback
          </p>
          <button
            onClick={handleGetStarted}
            className="button button-primary"
            style={{
              fontSize: '18px',
              padding: '16px 48px',
              backgroundColor: 'white',
              color: '#667eea',
              border: 'none',
              boxShadow: '0 4px 6px rgba(0,0,0,0.2)',
              cursor: 'pointer'
            }}
          >
            {isAuthenticated ? 'Go to Dashboard' : 'Get Started'}
          </button>
        </div>

        {/* Features Grid */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', 
          gap: '30px',
          marginBottom: '60px'
        }}>
          <div className="card" style={{ textAlign: 'center', padding: '30px' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>📹</div>
            <h3 style={{ marginBottom: '12px' }}>Upload Your Video</h3>
            <p style={{ color: '#666' }}>
              Submit your ballet variation performance in MP4, MOV, or AVI format
            </p>
          </div>

          <div className="card" style={{ textAlign: 'center', padding: '30px' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>
              {serverInfo?.mode === 'DEMO' ? '⚡' : '🤖'}
            </div>
            <h3 style={{ marginBottom: '12px' }}>
              {serverInfo?.mode === 'DEMO' ? 'Instant Feedback' : 'AI Analysis'}
            </h3>
            <p style={{ color: '#666' }}>
              {serverInfo?.mode === 'DEMO' 
                ? 'Get mock feedback reports in seconds for testing'
                : 'Advanced AI analyzes technique, artistry, and musicality'}
            </p>
          </div>

          <div className="card" style={{ textAlign: 'center', padding: '30px' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>📊</div>
            <h3 style={{ marginBottom: '12px' }}>Detailed Reports</h3>
            <p style={{ color: '#666' }}>
              Receive comprehensive feedback with scores and improvement suggestions
            </p>
          </div>
        </div>

        {/* Mode Information Card */}
        {serverInfo && (
          <div className="card" style={{ 
            backgroundColor: serverInfo.mode === 'DEMO' ? '#fff3e0' : '#e8f5e9',
            border: `2px solid ${serverInfo.mode === 'DEMO' ? '#ff9800' : '#4caf50'}`,
            padding: '24px'
          }}>
            <h3 style={{ 
              marginBottom: '16px',
              color: serverInfo.mode === 'DEMO' ? '#e65100' : '#1b5e20'
            }}>
              {serverInfo.mode === 'DEMO' ? '🎭 Demo Mode Active' : '🎯 Production Mode Active'}
            </h3>
            <p style={{ marginBottom: '16px', color: '#333' }}>
              {serverInfo.message}
            </p>
            {serverInfo.features && (
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
                gap: '12px',
                marginTop: '16px'
              }}>
                <div>
                  <strong>✅ Authentication:</strong> Full support
                </div>
                <div>
                  <strong>✅ Video Upload:</strong> Enabled
                </div>
                {serverInfo.features.mockReports && (
                  <div>
                    <strong>⚡ Mock Reports:</strong> 3 seconds
                  </div>
                )}
                {serverInfo.features.realAnalysis && (
                  <div>
                    <strong>🤖 AI Analysis:</strong> TensorFlow + MediaPipe
                  </div>
                )}
                {serverInfo.features.backgroundProcessing && (
                  <div>
                    <strong>⚙️ Background Jobs:</strong> Redis Queue
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Supported Variations */}
        <div style={{ marginTop: '60px', textAlign: 'center' }}>
          <h2 style={{ color: 'white', marginBottom: '30px', textShadow: '2px 2px 4px rgba(0,0,0,0.3)' }}>
            16 Classical Ballet Variations Supported
          </h2>
          <div className="card" style={{ padding: '30px' }}>
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
              gap: '16px',
              textAlign: 'left'
            }}>
              <div>• Aurora Variation</div>
              <div>• Black Swan Variation</div>
              <div>• Kitri Variation</div>
              <div>• Gamzatti Variation</div>
              <div>• Lilac Fairy Variation</div>
              <div>• Odette Variation</div>
              <div>• Paquita Variation</div>
              <div>• Esmeralda Variation</div>
              <div>• Nikiya Variation</div>
              <div>• Gulnare Variation</div>
              <div>• Medora Variation</div>
              <div>• Swanilda Variation</div>
              <div>• Giselle Variation</div>
              <div>• Fairy Doll Variation</div>
              <div>• Lise Variation (Ribbon)</div>
              <div>• Fairy of the Crystal Fountain</div>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div style={{ textAlign: 'center', marginTop: '60px' }}>
          <h2 style={{ color: 'white', marginBottom: '20px', textShadow: '2px 2px 4px rgba(0,0,0,0.3)' }}>
            Ready to Get Feedback?
          </h2>
          <button
            onClick={handleGetStarted}
            className="button button-primary"
            style={{
              fontSize: '18px',
              padding: '16px 48px',
              backgroundColor: 'white',
              color: '#667eea',
              border: 'none',
              boxShadow: '0 4px 6px rgba(0,0,0,0.2)',
              cursor: 'pointer'
            }}
          >
            {isAuthenticated ? 'Go to Dashboard' : 'Create Free Account'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Home;
