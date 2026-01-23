import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

interface Submission {
  id: string;
  submittedAt: string;
  variationName: string;
  overallScore: number;
  status: string;
}

const SubmissionHistory: React.FC = () => {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await axios.get(`${API_URL}/users/${user?.userId}/submissions`);
      setSubmissions(response.data.submissions);
    } catch (err) {
      console.error('Error fetching history:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading history...</div>;
  }

  return (
    <div className="container">
      <button onClick={() => navigate('/dashboard')} className="button button-secondary" style={{ marginBottom: '20px' }}>
        ← Back to Dashboard
      </button>

      <div className="card">
        <h1>Submission History</h1>

        {submissions.length === 0 ? (
          <p style={{ marginTop: '20px', color: '#666' }}>
            No submissions yet. <a href="/upload">Upload your first video</a>
          </p>
        ) : (
          <div style={{ marginTop: '30px' }}>
            {submissions.map((submission) => (
              <div
                key={submission.id}
                style={{
                  padding: '20px',
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  marginBottom: '16px',
                  cursor: submission.status === 'completed' ? 'pointer' : 'default',
                  backgroundColor: submission.status === 'completed' ? 'white' : '#f5f5f5'
                }}
                onClick={() => submission.status === 'completed' && navigate(`/report/${submission.id}`)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h3>{submission.variationName || 'Custom Variation'}</h3>
                    <p style={{ color: '#666', fontSize: '14px', marginTop: '4px' }}>
                      {new Date(submission.submittedAt).toLocaleDateString()} at{' '}
                      {new Date(submission.submittedAt).toLocaleTimeString()}
                    </p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    {submission.status === 'completed' && submission.overallScore && (
                      <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#2E7D32' }}>
                        {submission.overallScore}/10
                      </div>
                    )}
                    {submission.status !== 'completed' && (
                      <div style={{ fontSize: '14px', color: '#757575', textTransform: 'capitalize' }}>
                        {submission.status}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SubmissionHistory;
