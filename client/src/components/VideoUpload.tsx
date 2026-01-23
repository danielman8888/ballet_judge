import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

interface Variation {
  id: string;
  name: string;
  composer: string;
  ballet: string;
}

const VideoUpload: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [variationId, setVariationId] = useState('');
  const [variations, setVariations] = useState<Variation[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [dragActive, setDragActive] = useState(false);
  
  const navigate = useNavigate();

  useEffect(() => {
    fetchVariations();
  }, []);

  const fetchVariations = async () => {
    try {
      const response = await axios.get(`${API_URL}/variations`);
      setVariations(response.data.data || response.data);
    } catch (err) {
      console.error('Error fetching variations:', err);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!file) {
      setError('Please select a video file');
      return;
    }

    if (!variationId) {
      setError('Please select a variation');
      return;
    }

    // Validate file size (500MB)
    if (file.size > 500 * 1024 * 1024) {
      setError('File size must be under 500MB');
      return;
    }

    // Validate file format
    const validFormats = ['video/mp4', 'video/quicktime', 'video/x-msvideo'];
    if (!validFormats.includes(file.type)) {
      setError('Please upload a valid video file (MP4, MOV, or AVI)');
      return;
    }

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('video', file);
      formData.append('variationId', variationId);

      const response = await axios.post(`${API_URL}/submissions`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      // Navigate to report page (will show processing status)
      navigate(`/report/${response.data.id}`);
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="container">
      <button onClick={() => navigate('/dashboard')} className="button button-secondary" style={{ marginBottom: '20px' }}>
        ← Back to Dashboard
      </button>

      <div className="card">
        <h1>Upload Video</h1>
        
        <form onSubmit={handleSubmit} style={{ marginTop: '30px' }}>
          <div className="form-group">
            <label>Select Variation</label>
            <select
              value={variationId}
              onChange={(e) => setVariationId(e.target.value)}
              required
              disabled={uploading}
            >
              <option value="">Choose a variation...</option>
              {variations.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name} - {v.composer} ({v.ballet})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Video File</label>
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              style={{
                border: `2px dashed ${dragActive ? '#2E7D32' : '#ddd'}`,
                borderRadius: '8px',
                padding: '40px',
                textAlign: 'center',
                backgroundColor: dragActive ? '#f1f8f4' : '#fafafa',
                cursor: 'pointer'
              }}
              onClick={() => document.getElementById('fileInput')?.click()}
            >
              {file ? (
                <div>
                  <p style={{ fontWeight: 'bold' }}>{file.name}</p>
                  <p style={{ color: '#666', fontSize: '14px' }}>
                    {(file.size / (1024 * 1024)).toFixed(2)} MB
                  </p>
                </div>
              ) : (
                <div>
                  <p>Drag and drop your video here, or click to select</p>
                  <p style={{ color: '#666', fontSize: '14px', marginTop: '8px' }}>
                    Supported formats: MP4, MOV, AVI (Max 500MB)
                  </p>
                </div>
              )}
              <input
                id="fileInput"
                type="file"
                accept="video/mp4,video/quicktime,video/x-msvideo"
                onChange={handleFileChange}
                style={{ display: 'none' }}
                disabled={uploading}
              />
            </div>
          </div>

          {error && <div className="error">{error}</div>}

          <button
            type="submit"
            className="button button-primary"
            style={{ width: '100%', marginTop: '20px' }}
            disabled={uploading || !file || !variationId}
          >
            {uploading ? 'Uploading...' : 'Upload and Analyze'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default VideoUpload;
