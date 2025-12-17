"""RAG indexing pipeline for group chat messages using Haystack."""
from haystack import Pipeline, Document
from haystack.components.embedders import OpenAIEmbedder
from haystack.components.retrievers import InMemoryEmbeddingRetriever
from haystack.document_stores import InMemoryDocumentStore
from typing import List, Dict, Any, Optional
import uuid
from datetime import datetime
from ..core.ai_service import ai_service
from ..logging_config import get_logger
from ..settings import settings

logger = get_logger("hex-core.rag_indexer")


class RAGIndexer:
    """RAG indexing service using Haystack for group chat messages."""
    
    def __init__(self):
        self.document_store: Optional[InMemoryDocumentStore] = None
        self.retriever: Optional[InMemoryEmbeddingRetriever] = None
        self.embedder: Optional[OpenAIEmbedder] = None
        self.rag_pipeline: Optional[Pipeline] = None
        self._initialized = False
        self._documents: Dict[str, Document] = {}  # Store documents by ID
    
    async def initialize(self):
        """Initialize Haystack document store and pipeline."""
        try:
            if not ai_service.is_available():
                logger.warning("AI service not available - RAG indexer will be limited")
                return
            
            # Initialize document store
            self.document_store = InMemoryDocumentStore()
            
            # Initialize embedder
            self.embedder = OpenAIEmbedder(
                api_key=settings.OPENAI_API_KEY,
                model="text-embedding-ada-002"
            )
            
            # Initialize retriever
            self.retriever = InMemoryEmbeddingRetriever(
                document_store=self.document_store,
                top_k=10
            )
            
            # Build RAG pipeline for retrieval
            self.rag_pipeline = Pipeline()
            self.rag_pipeline.add_component("embedder", self.embedder)
            self.rag_pipeline.add_component("retriever", self.retriever)
            self.rag_pipeline.connect("embedder", "retriever")
            
            self._initialized = True
            logger.info("RAG indexer initialized with Haystack")
            
        except Exception as e:
            logger.error("Failed to initialize RAG indexer", error=str(e))
            self._initialized = False
    
    def is_available(self) -> bool:
        """Check if RAG indexer is available."""
        return (
            self._initialized and 
            self.document_store is not None and 
            self.retriever is not None and
            self.embedder is not None
        )
    
    async def index_message(
        self,
        group_chat_id: str,
        user_id: str,
        message: str,
        message_type: str = "user",
        metadata: Optional[Dict[str, Any]] = None
    ) -> bool:
        """
        Index a group chat message for RAG retrieval.
        
        Args:
            group_chat_id: ID of the group chat
            user_id: ID of the user who sent the message
            message: The message content
            message_type: Type of message (user, ai, system)
            metadata: Additional metadata
            
        Returns:
            True if successful, False otherwise
        """
        if not self.is_available():
            logger.warning("RAG indexer not available")
            return False
        
        try:
            # Create document ID
            doc_id = str(uuid.uuid4())
            
            # Prepare metadata
            doc_metadata = {
                "group_chat_id": group_chat_id,
                "user_id": user_id,
                "message_type": message_type,
                "timestamp": datetime.utcnow().isoformat(),
                "id": doc_id,
                **(metadata or {})
            }
            
            # Create Haystack document with embedding
            # First, generate embedding
            embedding = await ai_service.generate_embedding(message)
            if not embedding:
                logger.warning("Failed to generate embedding for message")
                return False
            
            document = Document(
                content=message,
                meta=doc_metadata,
                embedding=embedding
            )
            
            # Store document
            self._documents[doc_id] = document
            
            # Add to document store
            self.document_store.write_documents([document])
            
            logger.debug(f"Indexed message {doc_id} for group chat {group_chat_id}")
            return True
            
        except Exception as e:
            logger.error("Error indexing message", error=str(e))
            return False
    
    async def search(
        self,
        query: str,
        group_chat_id: Optional[str] = None,
        limit: int = 5,
        filter_metadata: Optional[Dict[str, Any]] = None
    ) -> List[Dict[str, Any]]:
        """
        Search indexed messages using RAG.
        
        Args:
            query: Search query
            group_chat_id: Optional group chat ID to filter by
            limit: Maximum number of results
            filter_metadata: Additional metadata filters
            
        Returns:
            List of relevant messages with metadata
        """
        if not self.is_available():
            logger.warning("RAG indexer not available")
            return []
        
        try:
            # Generate query embedding using embedder
            embedding_result = self.embedder.run(query)
            query_embedding = embedding_result.get("embedding")
            
            if not query_embedding:
                logger.warning("Failed to generate query embedding")
                return []
            
            # Search using retriever
            retrieval_result = self.retriever.run(
                query_embedding=query_embedding[0] if isinstance(query_embedding, list) else query_embedding,
                top_k=limit
            )
            documents = retrieval_result.get("documents", [])
            
            # Filter by group_chat_id if provided
            if group_chat_id:
                documents = [
                    doc for doc in documents 
                    if doc.meta.get("group_chat_id") == group_chat_id
                ]
            
            # Apply additional filters
            if filter_metadata:
                for key, value in filter_metadata.items():
                    documents = [
                        doc for doc in documents 
                        if doc.meta.get(key) == value
                    ]
            
            # Format results
            formatted_results = []
            for doc in documents[:limit]:
                formatted_results.append({
                    "id": doc.meta.get("id", str(doc.id)),
                    "message": doc.content,
                    "metadata": doc.meta,
                    "score": getattr(doc, "score", None)
                })
            
            logger.debug(f"Found {len(formatted_results)} results for query")
            return formatted_results
            
        except Exception as e:
            logger.error("Error searching RAG index", error=str(e))
            return []
    
    async def get_group_chat_context(
        self,
        group_chat_id: str,
        query: Optional[str] = None,
        limit: int = 10
    ) -> List[Dict[str, Any]]:
        """
        Get relevant context from a group chat for RAG.
        
        Args:
            group_chat_id: ID of the group chat
            query: Optional query to search for relevant messages
            limit: Maximum number of messages to return
            
        Returns:
            List of relevant messages
        """
        if query:
            return await self.search(query, group_chat_id=group_chat_id, limit=limit)
        else:
            # Get most recent messages from document store
            try:
                # Query document store for this group chat
                # Get all documents and filter by group_chat_id
                all_docs = []
                # Note: InMemoryDocumentStore doesn't have advanced filtering
                # We'll need to get all and filter manually
                for doc_id, doc in self._documents.items():
                    if doc.meta.get("group_chat_id") == group_chat_id:
                        all_docs.append(doc)
                
                # Sort by timestamp (most recent first)
                sorted_docs = sorted(
                    all_docs,
                    key=lambda x: x.meta.get("timestamp", ""),
                    reverse=True
                )
                
                # Format results
                formatted_results = []
                for doc in sorted_docs[:limit]:
                    formatted_results.append({
                        "id": doc.meta.get("id"),
                        "message": doc.content,
                        "metadata": doc.meta
                    })
                
                return formatted_results
            except Exception as e:
                logger.error("Error getting group chat context", error=str(e))
                return []
    
    async def delete_group_chat_messages(self, group_chat_id: str) -> bool:
        """Delete all indexed messages for a group chat."""
        if not self.is_available():
            return False
        
        try:
            # Get all documents for this group chat
            docs_to_delete = self.document_store.filter_documents(
                filters={
                    "field": "group_chat_id",
                    "operator": "==",
                    "value": group_chat_id
                }
            )
            
            # Delete documents
            doc_ids_to_delete = []
            for doc in docs_to_delete:
                doc_id = doc.meta.get("id")
                if doc_id in self._documents:
                    del self._documents[doc_id]
                doc_ids_to_delete.append(doc.id)
            
            if doc_ids_to_delete:
                self.document_store.delete_documents(ids=doc_ids_to_delete)
            
            logger.info(f"Deleted {len(docs_to_delete)} messages for group chat {group_chat_id}")
            return True
        except Exception as e:
            logger.error("Error deleting group chat messages", error=str(e))
            return False


# Global RAG indexer instance
rag_indexer = RAGIndexer()
