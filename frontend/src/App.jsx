import React, { useState } from 'react';
import './App.css';
import Header from './components/Header';
import UploadZone from './components/UploadZone';
import DocumentDashboard from './components/DocumentDashboard';
import ChatPage from './components/ChatPage';
import AnswerCard from './components/AnswerCard';
import SourcesCard from './components/SourcesCard';
import Loader from './components/Loader';
import EmptyState from './components/EmptyState';

function App() {
  const [currentView, setCurrentView] = useState('upload');
  const [uploadedCount, setUploadedCount] = useState(0);
  const [chunksCount, setChunksCount] = useState(0);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [loaderMessage, setLoaderMessage] = useState('');
  const [answer, setAnswer] = useState('');
  const [sources, setSources] = useState([]);
  const [apiKey, setApiKey] = useState('');
  const [question, setQuestion] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Load state from localStorage on mount
  React.useEffect(() => {
    const savedState = localStorage.getItem('knowledgehub_state');
    if (savedState) {
      try {
        const state = JSON.parse(savedState);
        setApiKey(state.apiKey || '');
        setUploadedCount(state.uploadedCount || 0);
        setChunksCount(state.chunksCount || 0);
        setUploadedFiles(state.uploadedFiles || []);
        if (state.uploadedCount > 0) {
          setCurrentView('chat');
        }
      } catch (e) {
        console.error('Failed to load saved state');
      }
    }
  }, []);

  // Save state to localStorage whenever key data changes
  React.useEffect(() => {
    if (uploadedCount > 0 || apiKey) {
      localStorage.setItem('knowledgehub_state', JSON.stringify({
        apiKey,
        uploadedCount,
        chunksCount,
        uploadedFiles
      }));
    }
  }, [apiKey, uploadedCount, chunksCount, uploadedFiles]);

  const getExampleQuestions = () => {
    if (uploadedFiles.length === 0) {
      return [
        'Summarize the main points from the uploaded documents.',
        'What policies are discussed in the documents?',
        'What key facts can I learn from the content?',
        'What recommendations do the uploaded files include?'
      ];
    }

    const files = uploadedFiles.slice(0, 3).map((name) =>
      name.replace(/[_\-]/g, ' ').replace(/\.(pdf|csv|txt)$/i, '')
    );

    return [
      `What are the key takeaways from ${files[0]}?`,
      `Summarize the important points in ${files[1] || 'the uploaded documents'}.`,
      `What does ${files[2] || 'the content'} say about company policies?`,
      `What should I know from the uploaded files?`
    ];
  };

  const handleUploadSuccess = (result, fileNames) => {
    setUploadedCount(result.documents_processed);
    setChunksCount(result.chunks_created);
    setUploadedFiles(fileNames);
    setAnswer('');
    setSources([]);
    setQuestion('');
    setCurrentView('chat');
  };

  const handleBackToChat = () => {
    if (uploadedCount > 0) {
      setCurrentView('chat');
    }
  };

  const handleAnswer = (result) => {
    setAnswer(result.answer);
    setSources(result.sources);
  };

  const handleLoading = (isLoading, message) => {
    setLoaderMessage(isLoading ? message : '');
  };

  return (
    <div className="app">
      <Loader message={loaderMessage} />
      <Header />

      <main className="main-content">
        <div className="container">
          {currentView === 'upload' ? (
            <>
              {uploadedCount > 0 && (
                <section className="section stats-section">
                  <DocumentDashboard
                    uploadedCount={uploadedCount}
                    chunksCount={chunksCount}
                  />
                </section>
              )}

              <section className="section">
                <h2>Upload Documents</h2>
                <UploadZone
                  onUploadSuccess={handleUploadSuccess}
                  onLoading={handleLoading}
                  apiKey={apiKey}
                  onApiKeyChange={setApiKey}
                />
              </section>

              {uploadedCount > 0 && (
                <div className="chat-redirect-section">
                  <button
                    className="btn btn-primary large"
                    onClick={() => setCurrentView('chat')}
                  >
                    Go to Chat →
                  </button>
                </div>
              )}

              {uploadedCount === 0 && (
                <section className="section">
                  <EmptyState
                    icon="📚"
                    title="Welcome to KnowledgeHub AI"
                    description="Upload PDF, CSV, or TXT files with your OpenAI API key to build a knowledge base."
                  />
                </section>
              )}
            </>
          ) : (
            <ChatPage
              apiKey={apiKey}
              question={question}
              setQuestion={setQuestion}
              onApiKeyChange={setApiKey}
              onAnswer={handleAnswer}
              onLoading={handleLoading}
              onBack={handleBackToChat}
              exampleQuestions={getExampleQuestions()}
            />
          )}

          {answer && currentView === 'chat' && (
            <section className="section results-section">
              <h2>Results</h2>
              <AnswerCard answer={answer} />
              <SourcesCard sources={sources} />
            </section>
          )}
        </div>
      </main>

      <footer className="footer">
        <p>KnowledgeHub AI • Multi-Document RAG System</p>
      </footer>
    </div>
  );
}

export default App;
