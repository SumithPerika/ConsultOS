from app.ai.parser import AIResponseParser

sample = """```json
{
    "project_summary": "Test Project",
    "stakeholders": [
        "Admin",
        "Customer"
    ]
}
```"""

result = AIResponseParser.parse_json(sample)

print(result)
print(result["project_summary"])
print(result["stakeholders"])