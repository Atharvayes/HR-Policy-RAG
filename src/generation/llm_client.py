
import os

from dotenv import load_dotenv
from groq import Groq


class GroqLLMClient:

    def __init__(self):
        load_dotenv()

        api_key = os.getenv("GROQ_API_KEY")

        if not api_key:
            raise ValueError(
                "GROQ_API_KEY is missing. "
                "Add it to your .env file."
            )

        self.client = Groq(api_key=api_key)

        self.model = os.getenv("GROQ_MODEL")

    def generate(
        self,
        system_prompt,
        user_prompt,
        temperature=0.2,
        max_tokens=2048
    ):

        response = self.client.chat.completions.create(
            model=self.model,
            messages=[
                {
                    "role": "system",
                    "content": system_prompt
                },
                {
                    "role": "user",
                    "content": user_prompt
                }
            ],
            temperature=temperature,
            max_tokens=max_tokens
        )

        return {
            "answer": response.choices[0].message.content,
            "model": response.model,
            "usage": {
                "prompt_tokens": response.usage.prompt_tokens,
                "completion_tokens": response.usage.completion_tokens,
                "total_tokens": response.usage.total_tokens
            }
        }

    def rewrite_query(self, original_query):

        system_prompt = """
        You are a query optimization assistant for an
        enterprise HR Policy Retrieval-Augmented Generation system.

        Your task is to restructure employee questions into
        clear, precise, standalone search queries.

        Instructions:

        1. Preserve the original intent of the question.
        2. Identify relevant HR terminology.
        3. Remove unnecessary conversational language.
        4. Resolve ambiguity only when sufficient context exists.
        5. Never introduce assumptions or additional facts.
        6. Preserve dates, names, conditions, and negations.
        7. Do not answer the question.
        8. Return only the rewritten query.

        The rewritten query must be optimized for
        hybrid retrieval using vector search and BM25.
        """

        try:
            result = self.generate(
                system_prompt=system_prompt,
                user_prompt=original_query,
                temperature=0.0,
                max_tokens=256
            )

            rewritten_query = result["answer"].strip()

            if not rewritten_query:
                return original_query

            return rewritten_query

        except Exception as e:
            print(f"Query rewriting failed: {e}")
            return original_query
