# -*- coding: utf-8 -*-
from langchain_openai import OpenAIEmbeddings, ChatOpenAI
from langchain.schema import HumanMessage, SystemMessage
from vector_store import VectorStore

class RAGPipeline:
    def __init__(self, api_key):
        self.api_key = api_key
        self.embeddings = OpenAIEmbeddings(openai_api_key=api_key, model="text-embedding-3-small")
        self.llm = ChatOpenAI(openai_api_key=api_key, model="gpt-3.5-turbo", temperature=0.7)
        self.vector_store = VectorStore()
    
    def index_documents(self, documents):
        """Index documents into the vector store."""
        if not documents:
            return 0
        
        chunks_count = self.vector_store.add_documents(documents)
        return chunks_count
    
    def answer_question(self, question, k=4):
        """
        Answer a question based on indexed documents.
        Returns answer and source references.
        """
        try:
            # Retrieve relevant documents
            retrieved_docs = self.vector_store.similarity_search(None, question, k=k)
            
            if not retrieved_docs or len(retrieved_docs) == 0:
                return {
                    "answer": "I could not find relevant information in the uploaded documents.",
                    "sources": [],
                    "found_relevant_info": False
                }
            
            # Build context from retrieved documents
            context_text = ""
            sources = []
            seen_files = set()
            
            for doc in retrieved_docs:
                content = doc['content']
                metadata = doc['metadata']
                context_text += f"\n[{metadata.get('filename', 'unknown')}]\n{content}\n"
                
                # Build source reference
                source_key = metadata.get('filename', 'unknown')
                if source_key not in seen_files:
                    source_ref = {
                        "filename": metadata.get('filename', 'unknown'),
                        "file_type": metadata.get('file_type', 'unknown'),
                        "excerpt": content[:200] + "..." if len(content) > 200 else content
                    }
                    
                    if 'page' in metadata and metadata['page']:
                        source_ref["page"] = int(metadata['page'])
                    if 'row' in metadata and metadata['row']:
                        source_ref["row"] = int(metadata['row'])
                    
                    sources.append(source_ref)
                    seen_files.add(source_key)
            
            # Generate answer using LLM
            system_message = SystemMessage(
                content="""You are a helpful assistant that answers questions based on provided documents.
                Always be accurate and only provide information that is in the documents.
                If the information is not in the documents, say so clearly.
                Keep your answers concise and well-organized."""
            )
            
            user_message = HumanMessage(
                content=f"""Based on the following context from documents, answer the question.
                
Context:
{context_text}

Question: {question}

Please provide a clear, accurate answer based only on the information in the context."""
            )
            
            response = self.llm.invoke([system_message, user_message])
            answer = response.content
            
            return {
                "answer": answer,
                "sources": sources,
                "found_relevant_info": True
            }
        
        except Exception as e:
            return {
                "answer": f"Error generating answer: {str(e)}",
                "sources": [],
                "found_relevant_info": False
            }
    
    def get_status(self):
        """Get status of the vector store."""
        stats = self.vector_store.get_collection_stats()
        return {
            "indexed": stats['chunks'] > 0,
            "documents": stats['documents'],
            "chunks": stats['chunks']
        }
