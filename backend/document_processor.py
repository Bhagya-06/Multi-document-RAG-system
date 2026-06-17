from langchain_community.document_loaders import PyPDFLoader, TextLoader, CSVLoader
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain.schema import Document
import pandas as pd
from pathlib import Path
import tempfile

class DocumentProcessor:
    def __init__(self, chunk_size=500, chunk_overlap=50):
        self.chunk_size = chunk_size
        self.chunk_overlap = chunk_overlap
        self.text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=chunk_size,
            chunk_overlap=chunk_overlap,
            separators=["\n\n", "\n", " ", ""]
        )
    
    def process_file(self, file_path, file_type):
        """Process a single file based on its type."""
        file_path = str(file_path)
        filename = Path(file_path).name
        
        try:
            if file_type.lower() == 'pdf':
                documents = self._process_pdf(file_path, filename)
            elif file_type.lower() == 'csv':
                documents = self._process_csv(file_path, filename)
            elif file_type.lower() == 'txt':
                documents = self._process_text(file_path, filename)
            else:
                raise ValueError(f"Unsupported file type: {file_type}")
            
            return documents
        except Exception as e:
            raise Exception(f"Error processing {filename}: {str(e)}")
    
    def _process_pdf(self, file_path, filename):
        """Process PDF files."""
        try:
            loader = PyPDFLoader(file_path)
            pages = loader.load()
            
            documents = []
            for page_num, page in enumerate(pages):
                chunks = self.text_splitter.split_text(page.page_content)
                for chunk_idx, chunk in enumerate(chunks):
                    doc = Document(
                        page_content=chunk,
                        metadata={
                            "filename": filename,
                            "file_type": "pdf",
                            "page": page_num + 1,
                            "chunk_index": chunk_idx
                        }
                    )
                    documents.append(doc)
            
            return documents
        except Exception as e:
            raise Exception(f"PDF processing error: {str(e)}")
    
    def _process_csv(self, file_path, filename):
        """Process CSV files."""
        try:
            df = pd.read_csv(file_path)
            documents = []
            
            for row_idx, row in df.iterrows():
                row_text = " | ".join([f"{col}: {val}" for col, val in row.items()])
                chunks = self.text_splitter.split_text(row_text)
                
                for chunk_idx, chunk in enumerate(chunks):
                    doc = Document(
                        page_content=chunk,
                        metadata={
                            "filename": filename,
                            "file_type": "csv",
                            "row": row_idx + 1,
                            "chunk_index": chunk_idx
                        }
                    )
                    documents.append(doc)
            
            return documents
        except Exception as e:
            raise Exception(f"CSV processing error: {str(e)}")
    
    def _process_text(self, file_path, filename):
        """Process text files."""
        try:
            loader = TextLoader(file_path, encoding='utf-8')
            pages = loader.load()
            
            documents = []
            for page in pages:
                chunks = self.text_splitter.split_text(page.page_content)
                for chunk_idx, chunk in enumerate(chunks):
                    doc = Document(
                        page_content=chunk,
                        metadata={
                            "filename": filename,
                            "file_type": "txt",
                            "chunk_index": chunk_idx
                        }
                    )
                    documents.append(doc)
            
            return documents
        except Exception as e:
            raise Exception(f"Text processing error: {str(e)}")
    
    def process_multiple_files(self, file_paths_with_types):
        """Process multiple files and return all documents."""
        all_documents = []
        
        for file_path, file_type in file_paths_with_types:
            documents = self.process_file(file_path, file_type)
            all_documents.extend(documents)
        
        return all_documents
