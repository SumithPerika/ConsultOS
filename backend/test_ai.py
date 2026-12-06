from app.ai.client import AIClient


client = AIClient()

response = client.generate(
    """
You are a senior Business Analyst.

Respond with exactly one sentence.

What is the purpose of a Business Requirements Document?
"""
)

print()
print("=" * 60)
print(response)
print("=" * 60)