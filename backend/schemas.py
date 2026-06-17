from pydantic import BaseModel
from typing import List, Optional

class UploadResponse(BaseModel):
    success: bool
    documents_processed: int
    chunks_created: int
    message: str

class AskRequest(BaseModel):
    api_key: str
    question: str

class SourceReference(BaseModel):
    filename: str
    file_type: str
    page: Optional[int] = None
    row: Optional[int] = None
    excerpt: str

class AskResponse(BaseModel):
    answer: str
    sources: List[SourceReference]
    found_relevant_info: bool

class StatusResponse(BaseModel):
    indexed: bool
    documents: int
    chunks: int
