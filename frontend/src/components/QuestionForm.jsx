import React, { useState } from 'react';
import api from '../services/api';

const EXAMPLE_QUESTIONS = [
  "What benefits are available to employees?",
  "Which product generated the highest revenue?",
  "What is the company's complaint handling procedure?",
  "Summarize the main points from the documents"
];

export const QuestionForm = ({ apiKey, onApiKeyChange, onAnswer, onLoading }) => {
  const [question, setQuestion] = useState('');
  const [apiKeyError, setApiKeyError] = useState('');

  const handleAsk = async (e) => {
    e.preventDefault();

    if (!apiKey || !apiKey.trim()) {
      setApiKeyError('OpenAI API key is required');
      return;
    }

    if (!question.trim()) {
      alert('Please enter a question');
      return;
    }

    setApiKeyError('');

    try {
      onLoading(true, 'Searching documents...');
      const result = await api.askQuestion(apiKey, question);
      onAnswer(result);
    } catch (error) {
      const errorMsg = error.response?.data?.detail || 'Error asking question. Please check your API key.';
      alert(errorMsg);
    } finally {
      onLoading(false, '');
    }
  };

  const handleExampleClick = (example) => {
    setQuestion(example);
  };

  return (
    <div className="question-section">
      <h3>Ask a Question</h3>

      <form onSubmit={handleAsk} className="question-form">
        <div className="form-group">
          <label>OpenAI API Key</label>
          <input
            type="password"
            value={apiKey}
            onChange={(e) => {
              onApiKeyChange(e.target.value);
              setApiKeyError('');
            }}
            placeholder="sk-..."
            className={apiKeyError ? 'input-error' : ''}
          />
          {apiKeyError && <span className="error-text">{apiKeyError}</span>}
        </div>

        <div className="form-group">
          <label>Your Question</label>
          <textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="What would you like to know?"
            rows="3"
          />
        </div>

        <button type="submit" className="btn btn-primary">
          Get Answer
        </button>
      </form>

      <div className="examples">
        <h4>Example Questions:</h4>
        <div className="example-buttons">
          {EXAMPLE_QUESTIONS.map((example, idx) => (
            <button
              key={idx}
              className="btn btn-secondary"
              onClick={() => handleExampleClick(example)}
            >
              {example}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default QuestionForm;
