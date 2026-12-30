from src.retrieval.retriever import Retriever


def main():
    retriever = Retriever()

    queries = [
        "How many annual leaves can an employee take?",
        "What is the work from home policy?",
        "How can an employee report workplace harassment?",
        "What is the resignation notice period?",
        "How are employee salaries determined?"
    ]

    for query in queries:

        print("\n" + "=" * 80)
        print("QUERY:", query)
        print("=" * 80)

        results = retriever.retrieve(query=query, top_k=5)

        for index, result in enumerate(results, start=1):

            print(f"\nRESULT {index}")
            print("Source:", result.get("metadata", {}).get("source"))
            print("Heading:", result.get("metadata", {}).get("heading"))
            print("Distance:", result.get("distance"))
            print("Content:", result.get("text", "")[:500])


if __name__ == "__main__":
    main()