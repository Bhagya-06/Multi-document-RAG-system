import chromadb
from pathlib import Path
import json

class VectorStore:
    def __init__(self, persist_dir="./chroma_data"):
        self.persist_dir = persist_dir
        Path(self.persist_dir).mkdir(parents=True, exist_ok=True)
        
        self.client = chromadb.PersistentClient(path=self.persist_dir)
        self.collection_name = "documents"
        
        try:
            self.collection = self.client.get_collection(name=self.collection_name)
        except:
            self.collection = self.client.create_collection(
                name=self.collection_name,
                metadata={"hnsw:space": "cosine"}
            )
    
    def add_documents(self, documents):
        """
        Add documents to ChromaDB.
        documents: list of Document objects with page_content and metadata
        """
        ids = []
        embeddings = []
        documents_text = []
        metadatas = []
        
        for i, doc in enumerate(documents):
            doc_id = f"doc_{len(self.collection.get()['ids'])}_{i}"
            ids.append(doc_id)
            documents_text.append(doc.page_content)
            
            metadata = {
                "filename": doc.metadata.get("filename", "unknown"),
                "file_type": doc.metadata.get("file_type", "unknown"),
                "chunk_index": doc.metadata.get("chunk_index", i),
            }
            
            if "page" in doc.metadata:
                metadata["page"] = doc.metadata["page"]
            if "row" in doc.metadata:
                metadata["row"] = doc.metadata["row"]
            
            metadatas.append(metadata)
        
        if documents_text:
            self.collection.add(
                ids=ids,
                documents=documents_text,
                metadatas=metadatas
            )
        
        return len(documents_text)
    
    def similarity_search(self, query_embedding, query_text, k=4):
        """
        Search for similar documents using ChromaDB.
        """
        results = self.collection.query(
            query_texts=[query_text],
            n_results=k
        )
        
        retrieved_docs = []
        if results and results['documents']:
            for i, doc_text in enumerate(results['documents'][0]):
                metadata = results['metadatas'][0][i] if results['metadatas'] else {}
                distance = results['distances'][0][i] if results['distances'] else 0
                
                retrieved_docs.append({
                    'content': doc_text,
                    'metadata': metadata,
                    'similarity': 1 - distance
                })
        
        return retrieved_docs
    
    def get_collection_stats(self):
        """Get statistics about the collection."""
        try:
            data = self.collection.get()
            return {
                'documents': len(set(m.get('filename', 'unknown') for m in data.get('metadatas', []))),
                'chunks': len(data.get('ids', []))
            }
        except:
            return {'documents': 0, 'chunks': 0}
    
    def clear_collection(self):
        """Clear all documents from the collection."""
        try:
            self.client.delete_collection(name=self.collection_name)
            self.collection = self.client.create_collection(
                name=self.collection_name,
                metadata={"hnsw:space": "cosine"}
            )
            return True
        except:
            return False
