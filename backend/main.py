# -*- coding: utf-8 -*-
import sys
import io

# Ensure UTF-8 encoding for stdout/stderr
if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')
if hasattr(sys.stderr, 'reconfigure'):
    sys.stderr.reconfigure(encoding='utf-8')

from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pathlib import Path
import tempfile
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

from schemas import UploadResponse, AskRequest, AskResponse, StatusResponse
from document_processor import DocumentProcessor
from rag_pipeline import RAGPipeline


app = FastAPI(title="KnowledgeHub AI - Multi-Document RAG")

# Enable CORS for frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global storage for uploaded files
UPLOAD_DIR = Path("./uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

# Initialize components
processor = DocumentProcessor()
current_pipeline = None


@app.get("/")
async def root():
    return {
        "message": "KnowledgeHub AI - Multi-Document RAG System",
        "status": "running"
    }


@app.post("/upload", response_model=UploadResponse)
async def upload_documents(
    files: list[UploadFile] = File(...),
    api_key: str = Form(...)
):
    """
    Upload and process multiple documents.
    Supported formats: PDF, CSV, TXT
    """
    if not files:
        raise HTTPException(status_code=400, detail="No files provided")
    
    # Clear previous uploads
    for file in UPLOAD_DIR.glob("*"):
        if file.is_file():
            file.unlink()
    
    processed_files = []
    all_documents = []
    errors = []
    
    try:
        # Process each uploaded file
        for file in files:
            filename = file.filename
            
            # Validate file type
            file_ext = Path(filename).suffix.lower()
            if file_ext == '.pdf':
                file_type = 'pdf'
            elif file_ext == '.csv':
                file_type = 'csv'
            elif file_ext == '.txt':
                file_type = 'txt'
            else:
                errors.append(f"Unsupported file type: {filename}")
                continue
            
            # Save file temporarily
            temp_path = UPLOAD_DIR / filename
            content = await file.read()
            with open(temp_path, "wb") as f:
                f.write(content)
            
            # Process file
            try:
                documents = processor.process_file(temp_path, file_type)
                all_documents.extend(documents)
                processed_files.append(filename)
            except Exception as e:
                errors.append(f"Error processing {filename}: {str(e)}")
                continue
        
        if not all_documents:
            raise HTTPException(
                status_code=400,
                detail=f"No valid documents processed. Errors: {errors}"
            )
        
        # Initialize pipeline and index documents using the provided OpenAI API key
        global current_pipeline
        current_pipeline = RAGPipeline(api_key=api_key)
        chunks_count = current_pipeline.index_documents(all_documents)
        
        return UploadResponse(
            success=True,
            documents_processed=len(processed_files),
            chunks_created=chunks_count,
            message=f"Successfully processed {len(processed_files)} documents"
        )
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Upload failed: {str(e)}")


@app.post("/ask", response_model=AskResponse)
async def ask_question(request: AskRequest):
    """
    Ask a question about the indexed documents.
    """
    if not request.api_key:
        raise HTTPException(status_code=400, detail="API key is required")
    
    if not request.question or not request.question.strip():
        raise HTTPException(status_code=400, detail="Question is required")
    
    global current_pipeline
    if not current_pipeline or not current_pipeline.vector_store.get_collection_stats()['chunks']:
        raise HTTPException(
            status_code=400,
            detail="No documents indexed. Please upload documents first."
        )
    
    try:
        # Create new pipeline with user's API key for answer generation
        pipeline = RAGPipeline(api_key=request.api_key)
        pipeline.vector_store = current_pipeline.vector_store  # Use same vector store
        
        result = pipeline.answer_question(request.question)
        
        return AskResponse(
            answer=result['answer'],
            sources=result['sources'],
            found_relevant_info=result['found_relevant_info']
        )
    
    except Exception as e:
        if "invalid_api_key" in str(e).lower() or "authentication" in str(e).lower():
            raise HTTPException(
                status_code=401,
                detail="Invalid OpenAI API key. Please check your API key."
            )
        raise HTTPException(status_code=500, detail=f"Error answering question: {str(e)}")


@app.get("/status", response_model=StatusResponse)
async def get_status():
    """
    Get the current status of the knowledge base.
    """
    global current_pipeline
    
    if not current_pipeline:
        return StatusResponse(indexed=False, documents=0, chunks=0)
    
    status = current_pipeline.get_status()
    return StatusResponse(
        indexed=status['indexed'],
        documents=status['documents'],
        chunks=status['chunks']
    )


@app.post("/clear")
async def clear_knowledge_base():
    """
    Clear all indexed documents.
    """
    global current_pipeline
    
    try:
        if current_pipeline:
            current_pipeline.vector_store.clear_collection()
        
        # Clear uploads
        for file in UPLOAD_DIR.glob("*"):
            if file.is_file():
                file.unlink()
        
        return {"success": True, "message": "Knowledge base cleared"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Clear failed: {str(e)}")


if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv('PORT', 8001))
    host = os.getenv('HOST', '0.0.0.0')
    uvicorn.run(app, host=host, port=port)
