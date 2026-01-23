import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

interface CategoryScore {
  category: string;
  score: number;
  comments: string;
}

interface FeedbackItem {
  description: string;
  category: string;
  timestamp: number;
  suggestion?: string;
}

interface Report {
  id: string;
  submissionId: string;
  overallScore: number;
  categoryScores: CategoryScore[];
  strengths: FeedbackItem[];
  growthAreas: FeedbackItem[];
  generatedAt: string;
}

const ReportViewer: React.FC = () => {
  const { submissionId } = useParams<{ submissionId: string }>();
  const [report, setReport] = useState<Report | null>(null);
  const [status, setStatus] = useState<string>('loading');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    checkStatus();
    const interval = setInterval(checkStatus, 5000); // Poll every 5 seconds
    return () => clearInterval(interval);
  }, [submissionId]);

  const checkStatus = async () => {
    try {
      const statusResponse = await axios.get(`${API_URL}/submissions/${submissionId}/status`);
      setStatus(statusResponse.data.status);

      if (statusResponse.data.status === 'completed') {
        fetchReport();
      } else if (statusResponse.data.status === 'failed') {
        setError(statusResponse.data.errorMessage || 'Analysis failed');
      }
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to check status');
    }
  };

  const fetchReport = async () => {
    try {
      const response = await axios.get(`${API_URL}/reports/${submissionId}`);
      setReport(response.data);
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to load report');
    }
  };

  const downloadPDF = async () => {
    try {
      const response = await axios.get(`${API_URL}/reports/${submissionId}/pdf`, {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `feedback-report-${submissionId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert('Failed to download PDF');
    }
  };

  const formatTimestamp = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (error) {
    return (
      <div className="container">
        <div className="card">
          <h2>Error</h2>
          <p className="error">{error}</p>
          <button onClick={() => navigate('/dashboard')} className="button button-primary">
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (status === 'pending' || status === 'processing') {
    return (
      <div className="container">
        <div className="card">
          <h2>Processing Your Video</h2>
          <div className="loading">
            <p>Status: {status}</p>
            <p>This may take a few minutes. Please wait...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!report) {
    return <div className="loading">Loading report...</div>;
  }

  return (
    <div className="container">
      <button onClick={() => navigate('/dashboard')} className="button button-secondary" style={{ marginBottom: '20px' }}>
        ← Back to Dashboard
      </button>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1>Feedback Report</h1>
          <button onClick={downloadPDF} className="button button-primary">
            Download PDF
          </button>
        </div>

        <div style={{ textAlign: 'center', margin: '40px 0' }}>
          <h2>Overall Score</h2>
          <div style={{ fontSize: '72px', fontWeight: 'bold', color: '#2E7D32' }}>
            {report.overallScore}/10
          </div>
        </div>

        <h2>Category Scores</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px', marginTop: '20px' }}>
          {report.categoryScores.map((cat) => (
            <div key={cat.category} style={{ padding: '16px', border: '1px solid #ddd', borderRadius: '8px' }}>
              <h3 style={{ textTransform: 'capitalize' }}>{cat.category}</h3>
              <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#2E7D32', margin: '8px 0' }}>
                {cat.score}/10
              </div>
              <p style={{ fontSize: '14px', color: '#666' }}>{cat.comments}</p>
            </div>
          ))}
        </div>

        {report.strengths.length > 0 && (
          <>
            <h2 style={{ marginTop: '40px', color: '#2E7D32' }}>Strengths</h2>
            {report.strengths.map((strength, idx) => (
              <div key={idx} style={{ padding: '16px', backgroundColor: '#f1f8f4', borderRadius: '8px', marginTop: '12px' }}>
                <p style={{ fontWeight: 'bold' }}>{strength.description}</p>
                <p style={{ fontSize: '14px', color: '#666', marginTop: '8px' }}>
                  Timestamp: {formatTimestamp(strength.timestamp)}
                </p>
              </div>
            ))}
          </>
        )}

        {report.growthAreas.length > 0 && (
          <>
            <h2 style={{ marginTop: '40px', color: '#D32F2F' }}>Areas for Growth</h2>
            {report.growthAreas.map((area, idx) => (
              <div key={idx} style={{ padding: '16px', backgroundColor: '#fef1f1', borderRadius: '8px', marginTop: '12px' }}>
                <p style={{ fontWeight: 'bold' }}>{area.description}</p>
                {area.suggestion && (
                  <p style={{ fontSize: '14px', color: '#1976D2', marginTop: '8px', fontStyle: 'italic' }}>
                    💡 {area.suggestion}
                  </p>
                )}
                <p style={{ fontSize: '14px', color: '#666', marginTop: '8px' }}>
                  Timestamp: {formatTimestamp(area.timestamp)}
                </p>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
};

export default ReportViewer;
