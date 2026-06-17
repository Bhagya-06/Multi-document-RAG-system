import React, { useState, useEffect } from 'react';
import api from '../services/api';
import ChatWindow from './ChatWindow';

export const ChatPage = ({ apiKey, question, setQuestion, onApiKeyChange, onAnswer, onLoading, onBack, exampleQuestions }) => {
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    setMessages([
      {
        sender: 'bot',
        text: 'You can now ask questions about the documents you uploaded. Try one of the example prompts below.'
      }
    ]);
  }, []);

  const handleAsk = async (e) => {
    e.preventDefault();
    if (!apiKey?.trim()) {
      alert('OpenAI API key is required');
      return;
    }
    if (!question.trim()) {
      alert('Please enter a question');
      return;
    }

    const newMessages = [...messages, { sender: 'user', text: question }];
    setMessages(newMessages);
    onLoading(true, 'Thinking...');

    try {
      const result = await api.askQuestion(apiKey, question);
      onAnswer(result);
      setMessages([...newMessages, { sender: 'bot', text: result.answer }]);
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
    <div className="chat-page">
      <div className="chat-page-header">
        <button className="btn btn-secondary back-button" onClick={onBack}>
          ← Back to Upload
        </button>
        <div className="chat-page-info">
          <h2>Knowledge Chat</h2>
          <p>Ask questions specific to the documents you uploaded.</p>
        </div>
      </div>

      <ChatWindow messages={messages} />

      <div className="chat-input-panel card">
        <form onSubmit={handleAsk} className="chat-form">
          {!apiKey && (
            <div className="form-group">
              <label>OpenAI API Key</label>
              <input
                type="password"
                value={apiKey}
                onChange={(e) => onApiKeyChange(e.target.value)}
                placeholder="sk-..."
              />
            </div>
          )}

          <div className="form-group">
            <label>Your Question</label>
            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask something based on the uploaded documents..."
              rows="3"
            />
          </div>

          <button type="submit" className="btn btn-primary">
            Send
          </button>
        </form>

        <div className="examples card">
          <h4>Example Questions</h4>
          <div className="example-buttons">
            {exampleQuestions.map((example, idx) => (
              <button
                key={idx}
                type="button"
                className="btn btn-secondary"
                onClick={() => handleExampleClick(example)}
              >
                {example}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatPage;
