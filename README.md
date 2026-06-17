# KnowledgeHub AI - Multi-Document RAG System

A complete, production-ready web application that demonstrates a Multi-Document Retrieval-Augmented Generation (RAG) System.

## Project Overview

KnowledgeHub AI is an intelligent document processing and question-answering system that allows users to:

- **Upload multiple documents** of different file types (PDF, CSV, TXT)
- **Index documents** into a vector database (ChromaDB) for semantic search
- **Ask natural language questions** about the indexed content
- **Retrieve relevant information** regardless of document type
- **Generate grounded answers** using OpenAI's language models
- **Display source citations** showing where answers originated

## Multi-Document RAG Architecture

```
User Uploads Documents (PDF, CSV, TXT)
    ↓
Document Processor (Detects file type)
    ↓
Load Documents (PyPDFLoader, CSVLoader, TextLoader)
    ↓
Split into Chunks (RecursiveCharacterTextSplitter)
    ↓
Generate Embeddings (OpenAI Embedding Model)
    ↓
Store in Vector Database (ChromaDB)
    ↓
User Asks a Question
    ↓
Retrieve Similar Chunks (Semantic Search)
    ↓
Generate Answer (GPT-3.5-turbo with context)
    ↓
Display Answer with Citations
```

## Technology Stack

### Frontend
- **React 18** - UI framework
- **Vite** - Build tool
- **Axios** - HTTP client
- **Modern CSS** - Responsive design

### Backend
- **Python 3.8+** - Programming language
- **FastAPI** - Web framework
- **Uvicorn** - ASGI server
- **LangChain** - RAG orchestration
- **ChromaDB** - Vector database
- **OpenAI** - Embeddings and LLM

## Installation

### Prerequisites
- Node.js 16+ and npm
- Python 3.8+
- OpenAI API key (get from https://platform.openai.com/api-keys)

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

## Running the Application

### Start the Backend

```bash
cd backend
source venv/bin/activate  # On Windows: venv\Scripts\activate
python main.py
```

The backend will start at `http://localhost:8000`

### Start the Frontend

In a new terminal:

```bash
cd frontend
npm run dev
```

The frontend will start at `http://localhost:5173`

Open your browser and navigate to `http://localhost:5173`

## Using the Application

### Step 1: Upload Documents
1. Go to the "Upload Documents" section
2. Drag and drop files or click "Browse Files"
3. Select PDF, CSV, or TXT files
4. The system will process and index the documents

### Step 2: View Knowledge Base Status
After upload, you'll see:
- Number of indexed documents
- Total knowledge chunks created
- Processing status

### Step 3: Ask Questions
1. Enter your OpenAI API key (kept secure, transmitted only when asking questions)
2. Type your question in the question box
3. Or click on example questions for inspiration
4. Click "Get Answer"

### Step 4: View Results
The system displays:
- **Answer Card**: The generated answer based on your question
- **Sources Card**: List of source documents with excerpts and metadata
- **Source Details**: File name, type, page number (for PDFs), row number (for CSVs)

## API Documentation

### POST /upload
Upload and process multiple documents.

**Request:**
```
multipart/form-data with files[]
```

**Response:**
```json
{
  "success": true,
  "documents_processed": 3,
  "chunks_created": 128,
  "message": "Successfully processed 3 documents"
}
```

### POST /ask
Ask a question about indexed documents.

**Request:**
```json
{
  "api_key": "sk-...",
  "question": "What is the company's refund policy?"
}
```

**Response:**
```json
{
  "answer": "According to the company policies document, ...",
  "sources": [
    {
      "filename": "company_policies.txt",
      "file_type": "txt",
      "excerpt": "Refund policies are stated in section 5..."
    }
  ],
  "found_relevant_info": true
}
```

### GET /status
Get the current status of the knowledge base.

**Response:**
```json
{
  "indexed": true,
  "documents": 3,
  "chunks": 128
}
```

### POST /clear
Clear all indexed documents.

**Response:**
```json
{
  "success": true,
  "message": "Knowledge base cleared"
}
```

## Sample Demonstrations

### Sample Documents Included
The `sample_documents` folder contains:

1. **company_policies.txt** - Company policies and procedures
2. **sales_data.csv** - Sales data with quarterly revenue and units sold
3. **employee_handbook.txt** - Complete employee handbook

### Example Questions to Ask

**About Employee Benefits:**
- "What benefits are available to full-time employees?"
- "How much vacation time do employees get per year?"
- "What does the company's health insurance cover?"

**About Sales Data:**
- "Which product generated the highest revenue?"
- "What was the total revenue in Q4?"
- "Which department had the most sales?"

**About Company Policies:**
- "What is the company's complaint handling procedure?"
- "What happens if an employee wants to work remotely?"
- "How are performance reviews conducted?"

## File Structure

```
project-root/
├── backend/
│   ├── main.py                 # FastAPI application
│   ├── document_processor.py   # File loading and processing
│   ├── rag_pipeline.py         # RAG orchestration
│   ├── vector_store.py         # ChromaDB integration
│   ├── schemas.py              # Pydantic models
│   ├── requirements.txt        # Python dependencies
│   ├── uploads/               # Uploaded files storage
│   └── chroma_data/          # Vector database storage
│
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   ├── src/
│   │   ├── main.jsx
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── components/
│   │   │   ├── Header.jsx
│   │   │   ├── UploadZone.jsx
│   │   │   ├── DocumentDashboard.jsx
│   │   │   ├── QuestionForm.jsx
│   │   │   ├── AnswerCard.jsx
│   │   │   ├── SourcesCard.jsx
│   │   │   ├── Loader.jsx
│   │   │   ├── EmptyState.jsx
│   │   │   └── ErrorMessage.jsx
│   │   └── services/
│   │       └── api.js
│   └── node_modules/
│
├── sample_documents/
│   ├── company_policies.txt
│   ├── sales_data.csv
│   └── employee_handbook.txt
│
└── README.md
```

## Key Features

### 1. Multi-Format Support
- **PDF**: Preserves page numbers for citations
- **CSV**: Converts rows to text, tracks row numbers
- **TXT**: Processes text files efficiently

### 2. Intelligent Document Chunking
- Recursive character splitting (500 char chunks, 50 char overlap)
- Maintains context between chunks
- Respects sentence and paragraph boundaries

### 3. Comprehensive Metadata Tracking
Each chunk includes:
- Source filename
- File type
- Page number (PDFs)
- Row number (CSVs)
- Chunk index

### 4. Source Citations
- Clear attribution of information
- Relevant excerpts for verification
- File metadata for context

### 5. Security
- API keys entered in UI, never hardcoded
- No environment variables needed
- API key transmitted only during requests
- No key storage in browser

### 6. Error Handling
- Unsupported file type detection
- Corrupted file handling
- API authentication errors
- Clear user-friendly error messages

## Performance Considerations

- **Chunk Size**: 500 characters provides good balance between context and retrieval precision
- **Similarity Search**: Returns top 4 most relevant chunks per question
- **Embedding Model**: text-embedding-3-small for cost efficiency
- **LLM Model**: gpt-3.5-turbo for fast, cost-effective responses

## Future Enhancements

1. **Advanced Features**
   - Multi-language support
   - Document summarization
   - Citation confidence scores
   - Source comparison view

2. **Performance Improvements**
   - Hybrid search (keyword + semantic)
   - Query expansion
   - Caching for frequent questions
   - Batch processing for large document sets

3. **User Experience**
   - Document preview
   - Edit uploaded documents
   - Question history
   - Custom branding

4. **Integration**
   - Export answers as PDF
   - Slack bot integration
   - Email notifications
   - Database connectors

5. **Advanced RAG**
   - Multi-hop reasoning
   - Question decomposition
   - Graph-based retrieval
   - Fine-tuning on domain data

## Troubleshooting

### Backend won't start
- Check Python version (3.8+)
- Ensure all dependencies installed: `pip install -r requirements.txt`
- Check port 8000 is available

### Frontend won't start
- Ensure Node.js 16+ installed
- Run `npm install` in frontend directory
- Check port 5173 is available

### API key errors
- Verify your OpenAI API key is valid
- Check you have API credits available
- Ensure key is copied exactly (including "sk-" prefix)

### No results found
- Ensure documents are indexed (check dashboard)
- Try rephrasing your question
- Try asking about specific document content

### CORS errors
- Ensure backend is running on port 8000
- Ensure frontend is accessing http://localhost:8000

## License

This project is provided as-is for educational and demonstration purposes.

## Support

For issues or questions, please refer to the documentation or check error messages in the browser console and backend terminal.

---

**Built with ❤️ for learning Multi-Document RAG systems**

Last Updated: 2024
