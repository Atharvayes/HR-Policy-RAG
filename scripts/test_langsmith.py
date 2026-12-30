
import os
from dotenv import load_dotenv
from langsmith import traceable

load_dotenv()

assert os.getenv("LANGSMITH_API_KEY"), "Missing API key"

@traceable(name="langsmith_connection_test")
def test_connection():
    return {
        "status": "success",
        "message": "LangSmith tracing is working"
    }

result = test_connection()

print(result)
