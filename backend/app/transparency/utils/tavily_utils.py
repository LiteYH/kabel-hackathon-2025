from tavily import TavilyClient
import os

def fetch_field_knowledge(field: str) -> str:
    client = TavilyClient(api_key=os.getenv("TAVILY_API_KEY"))
    query = f"key topics, technologies, and recent trends in {field} certification field"
    try:
        results = client.search(query)
        content = "\n".join([r["content"] for r in results.get("results", [])])
        return content[:5000]
    except Exception as e:
        print(f"Tavily fetch failed: {e}")
        return None
