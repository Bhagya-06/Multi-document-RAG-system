import React from 'react';

export const ChatWindow = ({ messages }) => {
  return (
    <div className="chat-window card">
      <div className="chat-window-header">
        <div>
          <h4>Knowledge Chat</h4>
          <p>Ask anything about the documents you uploaded.</p>
        </div>
      </div>

      <div className="chat-messages">
        {messages.map((message, idx) => (
          <div
            key={idx}
            className={`message-bubble ${
              message.sender === 'user' ? 'user-message' : 'bot-message'
            }`}
          >
            <div className="message-sender">
              {message.sender === 'user' ? 'You' : 'KnowledgeBot'}
            </div>
            <p>{message.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ChatWindow;
