
import logging
import uuid

from flask import Flask, render_template, request, jsonify

from src.rag_pipeline import RAGPipeline


# =========================================
# APPLICATION CONFIGURATION
# =========================================

app = Flask(
    __name__,
    template_folder="frontend/templates",
    static_folder="frontend/static"
)

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(levelname)s - %(name)s - %(message)s"
)

logger = logging.getLogger(__name__)

MAX_HISTORY_MESSAGES = 12
MAX_MESSAGE_LENGTH = 10000
MAX_CONVERSATIONS = 1000


# =========================================
# INITIALIZE RAG PIPELINE
# =========================================

logger.info("Initializing Nexora HR RAG pipeline...")

rag_pipeline = RAGPipeline()

logger.info("Nexora HR RAG pipeline initialized successfully.")


# =========================================
# CONVERSATION STORAGE
# =========================================

conversations = {}


def get_conversation(conversation_id):

    if conversation_id not in conversations:

        if len(conversations) >= MAX_CONVERSATIONS:
            raise RuntimeError("Conversation capacity reached.")

        conversations[conversation_id] = []

    return conversations[conversation_id]


# =========================================
# FRONTEND ROUTE
# =========================================

@app.route("/")
def index():

    return render_template("index.html")


# =========================================
# HEALTH CHECK
# =========================================

@app.route("/api/health", methods=["GET"])
def health():

    return jsonify({
        "status": "online",
        "application": "Nexora HR Policy Assistant",
        "rag_pipeline": "initialized"
    }), 200


# =========================================
# CHAT API
# =========================================

@app.route("/api/chat", methods=["POST"])
def chat():

    try:

        data = request.get_json(silent=True)

        if not isinstance(data, dict):

            return jsonify({
                "error": "Invalid JSON request."
            }), 400

        message = data.get("message", "")
        conversation_id = data.get("conversation_id")

        # =================================
        # VALIDATE MESSAGE
        # =================================

        if not isinstance(message, str):

            return jsonify({
                "error": "Message must be a string."
            }), 400

        message = message.strip()

        if not message:

            return jsonify({
                "error": "Message cannot be empty."
            }), 400

        if len(message) > MAX_MESSAGE_LENGTH:

            return jsonify({
                "error": "Message is too long."
            }), 400

        # =================================
        # VALIDATE CONVERSATION ID
        # =================================

        if conversation_id is not None:

            if not isinstance(conversation_id, str) or len(conversation_id) > 100:

                return jsonify({
                    "error": "Invalid conversation ID."
                }), 400

        else:

            conversation_id = str(uuid.uuid4())

        # =================================
        # RETRIEVE CONVERSATION HISTORY
        # =================================

        history = get_conversation(conversation_id)

        conversation_history = history[-MAX_HISTORY_MESSAGES:]

        logger.info(
            "Processing HR query for conversation %s",
            conversation_id
        )

        # =================================
        # CALL RAG PIPELINE
        # =================================

        result = rag_pipeline.ask(
            query=message,
            conversation_history=conversation_history
        )

        if not isinstance(result, dict):

            raise ValueError(
                "Invalid response from RAG pipeline."
            )

        answer = result.get("answer", "")

        retrieved_chunks = result.get("retrieved_chunks", [])

        if not isinstance(answer, str) or not answer.strip():

            raise ValueError(
                "RAG pipeline returned an empty answer."
            )

        if not isinstance(retrieved_chunks, list):
            retrieved_chunks = []

        # =================================
        # CITATION VALIDATION
        # =================================

        citations = result.get("citations", [])

        if not isinstance(citations, list):
            citations = []

        # Do not return citations when no
        # relevant documents were retrieved.

        if not retrieved_chunks:
            citations = []

        # =================================
        # STORE CONVERSATION
        # =================================

        history.append({
            "role": "user",
            "content": message
        })

        history.append({
            "role": "assistant",
            "content": answer
        })

        if len(history) > MAX_HISTORY_MESSAGES * 2:

            del history[:-MAX_HISTORY_MESSAGES * 2]

        logger.info(
            "HR response generated successfully for conversation %s",
            conversation_id
        )

        # =================================
        # API RESPONSE
        # =================================

        return jsonify({

            "conversation_id": conversation_id,

            "answer": answer,

            "citations": citations,

            "metadata": {

                "model": result.get("model"),

                "context_tokens": result.get("context_tokens"),

                "usage": result.get("usage"),

                "retrieved_chunks": len(retrieved_chunks)

            }

        }), 200

    except Exception:

        logger.exception(
            "Error processing Nexora HR chat request."
        )

        return jsonify({

            "error": (
                "The Nexora HR Assistant encountered an error "
                "while processing your question."
            )

        }), 500


# =========================================
# APPLICATION ENTRY POINT
# =========================================

if __name__ == "__main__":

    app.run(
        host="127.0.0.1",
        port=5000,
        debug=False
    )
