import React from 'react';

export const AnswerCard = ({ answer }) => {
  if (!answer) return null;

  return (
    <div className="card answer-card">
      <div className="card-header">
        <h4>Answer</h4>
        <span className="icon">💡</span>
      </div>
      <div className="card-content">
        <p className="answer-text">{answer}</p>
      </div>
    </div>
  );
};

export default AnswerCard;
