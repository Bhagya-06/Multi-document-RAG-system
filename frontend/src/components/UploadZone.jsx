import React, { useRef, useState } from 'react';
import api from '../services/api';

export const UploadZone = ({ onUploadSuccess, onLoading, apiKey, onApiKeyChange }) => {
  const fileInputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = e.dataTransfer.files;
    handleFiles(files);
  };

  const handleChange = (e) => {
    const files = e.target.files;
    handleFiles(files);
  };

  const handleFiles = async (files) => {
    setUploadError('');
    
    // Validate file types and sizes
    const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
    const validFiles = [];
    for (let file of files) {
      const ext = file.name.split('.').pop().toLowerCase();
      if (!['pdf', 'csv', 'txt'].includes(ext)) {
        setUploadError(`Invalid file type: ${file.name}. Supported: PDF, CSV, TXT`);
        continue;
      }
      if (file.size > MAX_FILE_SIZE) {
        setUploadError(`File too large: ${file.name}. Max size: 10MB`);
        continue;
      }
      validFiles.push(file);
    }

    if (validFiles.length === 0) return;

    if (!apiKey || !apiKey.trim()) {
      setUploadError('OpenAI API key is required for document indexing.');
      return;
    }

    try {
      onLoading(true, 'Uploading documents...');
      const result = await api.uploadDocuments(validFiles, apiKey);
      
      if (result.success) {
        onUploadSuccess(result, validFiles.map((file) => file.name));
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      } else {
        setUploadError(result.message || 'Upload failed');
      }
    } catch (error) {
      setUploadError(error.response?.data?.detail || 'Upload failed. Please try again.');
    } finally {
      onLoading(false, '');
    }
  };

  return (
    <div className="upload-zone">
      <div
        className={`drop-area ${dragActive ? 'active' : ''}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <div className="drop-area-content">
          <div className="upload-icon">📁</div>
          <h3>Drag and drop files here</h3>
          <p>or</p>
          <button
            className="btn btn-primary"
            onClick={() => fileInputRef.current?.click()}
          >
            Browse Files
          </button>
          <p className="file-types">Supported: PDF, CSV, TXT</p>
        </div>
      </div>
      <div className="upload-key-field">
        <label>OpenAI API Key for Upload</label>
        <input
          type="password"
          value={apiKey}
          onChange={(e) => onApiKeyChange(e.target.value)}
          placeholder="sk-..."
        />
      </div>
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept=".pdf,.csv,.txt"
        onChange={handleChange}
        style={{ display: 'none' }}
      />

      {uploadError && (
        <div className="error-message">
          <span className="error-icon">⚠️</span>
          <span>{uploadError}</span>
        </div>
      )}
    </div>
  );
};

export default UploadZone;
