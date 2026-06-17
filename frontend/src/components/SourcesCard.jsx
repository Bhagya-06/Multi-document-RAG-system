import React, { useState } from 'react';

export const SourcesCard = ({ sources }) => {
  const [expandedIndex, setExpandedIndex] = useState(null);

  if (!sources || sources.length === 0) return null;

  const fileTypeIcon = {
    pdf: '📕',
    csv: '📊',
    txt: '📝'
  };

  return (
    <div className="card sources-card">
      <div className="card-header">
        <h4>Sources ({sources.length})</h4>
        <span className="icon">📚</span>
      </div>
      <div className="card-content">
        {sources.map((source, idx) => (
          <div key={idx} className="source-item">
            <div
              className="source-header"
              onClick={() => setExpandedIndex(expandedIndex === idx ? null : idx)}
            >
              <div className="source-info">
                <span className="file-icon">{fileTypeIcon[source.file_type] || '📄'}</span>
                <div className="source-details">
                  <span className="filename">{source.filename}</span>
                  <span className="file-type">{source.file_type.toUpperCase()}</span>
                  {source.page && <span className="reference">Page {source.page}</span>}
                  {source.row && <span className="reference">Row {source.row}</span>}
                </div>
              </div>
              <span className="toggle-icon">{expandedIndex === idx ? '▼' : '▶'}</span>
            </div>

            {expandedIndex === idx && (
              <div className="source-excerpt">
                <p>{source.excerpt}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default SourcesCard;
