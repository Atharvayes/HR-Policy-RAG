# Nexora HR Policy RAG

An architecture-focused Retrieval-Augmented Generation (RAG) system designed to provide accurate, context-aware answers to employee queries using an organization's internal HR policy documentation.

The system combines semantic search, keyword-based retrieval, hybrid ranking, reranking, and LLM-based generation to produce grounded answers with source citations. It also incorporates a dedicated evaluation framework using DeepEval to measure retrieval quality, answer correctness, faithfulness, and citation relevance.

## Architecture Overview

The system follows a modular RAG architecture, separating document ingestion, indexing, retrieval, context augmentation, generation, and evaluation into independent components.

```mermaid
flowchart TD
    A[HR Policy Documents] --> B[Document Ingestion]
    B --> C[Text Extraction and Normalization]
    C --> D[Semantic Chunking]
    D --> E[Embedding Generation]
    D --> F[BM25 Indexing]

    E --> G[ChromaDB Vector Store]
    F --> H[BM25 Retriever]

    I[User Query] --> J[Query Processing]
    J --> K[Vector Retrieval]
    J --> H

    G --> K
    K --> L[Hybrid Retrieval]
    H --> L

    L --> M[Cross-Encoder Reranking]
    M --> N[Context Assembly]
    N --> O[Prompt Construction]
    O --> P[Groq LLM]
    P --> Q[Response Validation]
    Q --> R[Grounded Answer with Citations]

    R --> S[Frontend Interface]

    T[Test Dataset] --> U[DeepEval]
    R --> U
    N --> U
    U --> V[Evaluation Metrics]
    V --> W[Performance Analysis]
```

## Core Architecture Components

### 1. Document Ingestion Pipeline

Responsible for preparing HR policy documents for retrieval.

Responsibilities:
- Load Markdown-based policy documents.
- Extract and normalize document content.
- Preserve document metadata and heading hierarchy.
- Perform semantic chunking to maintain contextual relationships.
- Associate each chunk with source-level metadata.

The ingestion pipeline ensures that document structure and contextual information are preserved before indexing.

### 2. Embedding Generation

Transforms document chunks into dense vector representations.

Responsibilities:
- Generate semantic embeddings for document chunks.
- Convert user queries into compatible vector representations.
- Capture contextual similarity beyond exact keyword matching.

These embeddings enable semantic retrieval, allowing the system to identify relevant policy information even when users phrase questions differently from the original documentation.

### 3. Vector Database — ChromaDB

ChromaDB acts as the persistent vector storage layer.

Responsibilities:
- Store document embeddings.
- Maintain associated chunk content and metadata.
- Perform similarity-based retrieval.
- Return relevant document chunks for a given query.

### 4. Hybrid Retrieval Engine

The retrieval engine combines two complementary search strategies.

**Dense Vector Retrieval**
- Uses embedding similarity to identify semantically relevant chunks.
- Handles natural-language queries and contextual variations.

**Sparse Retrieval — BM25**
- Uses keyword-based relevance scoring.
- Performs well with exact policy terminology, employee designations, and specific HR-related phrases.

**Hybrid Retrieval**

Combines the results from both retrieval mechanisms to improve recall and reduce the limitations of relying exclusively on semantic or keyword-based search.

### 5. Cross-Encoder Reranking

Retrieved chunks are passed through a cross-encoder reranking stage.

Responsibilities:
- Evaluate query-document relevance.
- Reorder retrieved chunks based on contextual relevance.
- Prioritize the most useful information.
- Reduce irrelevant context before generation.

This stage improves the quality of the context supplied to the language model.

### 6. Context Augmentation

The augmentation layer prepares the retrieved information for generation.

Responsibilities:
- Aggregate the highest-ranked document chunks.
- Preserve source filenames and heading metadata.
- Construct a structured context window.
- Control the amount of information passed to the LLM.
- Maintain traceability between generated answers and retrieved sources.

### 7. LLM Generation — Groq

Groq provides the inference layer for generating natural-language responses.

Responsibilities:
- Interpret employee questions.
- Generate answers using retrieved HR policy context.
- Follow system-level instructions and response constraints.
- Avoid introducing unsupported policy information.
- Provide clear and concise responses.

The generation layer is instructed to prioritize retrieved documentation rather than relying on general model knowledge.

### 8. Response Validation and Citation Handling

The response validation layer ensures that generated answers remain grounded in retrieved information.

Key capabilities:
- Source-aware response generation.
- Filename and heading-based citations.
- Handling queries with insufficient retrieval context.
- Abstaining from unsupported policy claims.
- Maintaining consistency between retrieved context and generated responses.

The system is designed to avoid fabricating HR policies when relevant information is unavailable.

## RAG Evaluation — DeepEval

The project incorporates **DeepEval** as an independent evaluation framework to systematically assess the quality and reliability of the RAG pipeline.

Rather than evaluating only the final generated response, the evaluation framework considers the relationship between the input query, retrieved context, generated answer, and expected answer.

### Evaluation Metrics

| Metric | Purpose |
|---|---|
| Answer Relevancy | Measures how relevant the generated answer is to the user's query. |
| Faithfulness | Evaluates whether the generated answer is supported by the retrieved context. |
| Contextual Relevancy | Measures the relevance of retrieved context to the input query. |
| GEval — Answer Correctness | Evaluates generated responses against expected answers. |
| GEval — Citation Relevancy | Evaluates whether citations appropriately support the generated answer. |

### Evaluation Architecture

```mermaid
flowchart TD
    A[Test Dataset] --> B[RAG Pipeline]
    B --> C[Generated Answer]
    B --> D[Retrieved Context]

    A --> E[Evaluation Dataset]
    C --> F[DeepEval]
    D --> F
    E --> F

    F --> G[Answer Relevancy]
    F --> H[Faithfulness]
    F --> I[Contextual Relevancy]
    F --> J[GEval Metrics]

    G --> K[Evaluation Results]
    H --> K
    I --> K
    J --> K

    K --> L[Performance Analysis]
    L --> M[Pipeline Improvements]
```

### Evaluation Objectives

- **Retrieval Assessment:** Determine whether the retriever identifies the appropriate HR policy sections.
- **Generation Assessment:** Verify that answers are accurate, relevant, and grounded in retrieved context.
- **Hallucination Detection:** Identify unsupported information introduced during generation.
- **Citation Assessment:** Evaluate whether cited policy sources support the generated answer.
- **Regression Testing:** Compare evaluation results across pipeline modifications to identify performance degradation.

The evaluation framework provides a measurable feedback loop for improving retrieval strategies, reranking effectiveness, prompt construction, and response generation.

DeepEval operates independently of the production query-execution path and evaluates pipeline outputs using a dedicated test dataset.

## Technology Stack

| Layer | Technology |
|---|---|
| Programming Language | Python |
| LLM Inference | Groq |
| Vector Database | ChromaDB |
| Semantic Retrieval | Dense Vector Search |
| Keyword Retrieval | BM25 |
| Reranking | Cross-Encoder |
| Evaluation | DeepEval, GEval |
| Document Format | Markdown |
| Frontend | HTML, CSS, JavaScript |
| API Layer | Python Backend |
| Version Control | Git, GitHub |

## Project Structure

```text
HR-Policy-RAG/
│
├── data/
│   └── policies/
│
├── ingestion/
│   ├── document_loader.py
│   ├── chunker.py
│   └── indexer.py
│
├── retrieval/
│   ├── vector_retriever.py
│   ├── bm25_retriever.py
│   ├── hybrid_retriever.py
│   └── reranker.py
│
├── generation/
│   ├── llm_client.py
│   ├── prompt_builder.py
│   └── response_validator.py
│
├── core/
│   ├── embedder.py
│   ├── augmentation_pipeline.py
│   └── rag_pipeline.py
│
├── frontend/
│   ├── templates/
│   └── static/
│
├── vectorstore/
│
├── evaluation/
│   ├── test_dataset.py
│   ├── evaluate_rag.py
│   └── results/
│
├── config/
├── scripts/
│
├── .env.example
├── .gitignore
├── requirements.txt
├── frontend_server.py
└── README.md
```

## End-to-End Query Execution

1. An employee submits a natural-language HR-related question through the frontend.
2. The backend receives the query and passes it to the RAG pipeline.
3. The query is converted into an embedding representation.
4. Dense vector retrieval and BM25 independently retrieve relevant document chunks.
5. The hybrid retrieval mechanism combines the retrieved candidates.
6. A cross-encoder reranks the candidates according to query relevance.
7. The augmentation layer constructs a context window using the highest-ranked chunks.
8. The prompt builder combines the system instructions, user query, and retrieved context.
9. The Groq-hosted LLM generates a context-grounded response.
10. Response validation and citation handling ensure that the answer references its supporting HR documentation.
11. The final response is returned to the frontend.

## Design Principles

**Modular Architecture**

Each major stage is independently implemented, making individual components easier to maintain, test, and replace.

**Retrieval Quality**

Combining dense and sparse retrieval improves the system's ability to identify relevant information across different query types.

**Contextual Relevance**

Cross-encoder reranking ensures that the generation layer receives higher-quality context rather than an unfiltered collection of retrieved chunks.

**Grounded Generation**

The LLM is instructed to answer using retrieved policy information and avoid unsupported claims.

**Traceability**

Source metadata is retained throughout the pipeline to support citation generation and answer verification.

**Evaluation-Driven Development**

DeepEval provides quantitative measurements of retrieval and generation quality, enabling systematic testing and regression analysis.

**Separation of Concerns**

Document processing, retrieval, augmentation, generation, evaluation, and frontend responsibilities are separated into distinct architectural layers.

## Future Improvements

- Query rewriting and query decomposition.
- Self-RAG with retrieval-quality assessment.
- Conversational memory for multi-turn HR interactions.
- Confidence-based retrieval and abstention.
- Advanced retrieval evaluation.
- Improved citation verification.
- Retrieval latency and end-to-end performance monitoring.
- Role-based access control and secure document retrieval.

## Setup and Installation

### 1. Clone the Repository

```bash
git clone https://github.com/Atharvayes/HR-Policy-RAG.git
cd HR-Policy-RAG
```

### 2. Create a Virtual Environment

```bash
python3 -m venv .venv
source .venv/bin/activate
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure Environment Variables

Create a `.env` file and configure the required credentials.

```env
GROQ_API_KEY=your_groq_api_key
```

### 5. Run the Application

Run the document ingestion and indexing pipeline before starting the application.

```bash
python frontend_server.py
```

## Author

**Atharva Nagarkar**

GitHub: [Atharvayes](https://github.com/Atharvayes)
