import React, { useEffect, useState } from 'react';
import api from '../services/api';

export const DocumentDashboard = ({ uploadedCount, chunksCount }) => {
  const [status, setStatus] = useState(null);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const data = await api.getStatus();
        setStatus(data);
      } catch (error) {
        console.error('Failed to fetch status:', error);
      }
    };

    fetchStatus();
    const interval = setInterval(fetchStatus, 2000);
    return () => clearInterval(interval);
  }, [uploadedCount, chunksCount]);

  if (!status) {
    return <div className="dashboard">Loading...</div>;
  }

  return (
    <div className="dashboard">
      <div className="dashboard-card">
        <div className="dashboard-icon">📄</div>
        <div className="dashboard-content">
          <h4>Indexed Documents</h4>
          <p className="dashboard-value">{status.documents}</p>
        </div>
      </div>

      <div className="dashboard-card">
        <div className="dashboard-icon">🔗</div>
        <div className="dashboard-content">
          <h4>Knowledge Chunks</h4>
          <p className="dashboard-value">{status.chunks}</p>
        </div>
      </div>

      <div className="dashboard-card">
        <div className="dashboard-icon">{status.indexed ? '✅' : '⏳'}</div>
        <div className="dashboard-content">
          <h4>Status</h4>
          <p className="dashboard-value">{status.indexed ? 'Ready' : 'Empty'}</p>
        </div>
      </div>
    </div>
  );
};

export default DocumentDashboard;
