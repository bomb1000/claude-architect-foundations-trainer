# 題庫匯入格式

刷題 App 支援貼上 JSON 陣列，或 `{ "questions": [...] }`。

```json
[
  {
    "id": "B-101",
    "topic": "B",
    "topicName": "Tool Design & MCP Integration",
    "bucket": "B2 Tool schema",
    "scenario": "Customer Support Resolution Agent",
    "difficulty": "Medium",
    "sourceType": "official_source_simulation",
    "evidenceLevel": "official_explicit",
    "question": "English scenario-based question...",
    "options": {
      "A": "Option A",
      "B": "Option B",
      "C": "Option C",
      "D": "Option D"
    },
    "answer": "B",
    "explanation": "繁體中文解析，從正式上線系統怎麼設計才安全可靠的角度說明。",
    "officialBasis": [
      {
        "title": "Tool use with Claude",
        "url": "https://docs.anthropic.com/en/docs/build-with-claude/tool-use",
        "note": "這個官方來源支撐哪個判斷。"
      }
    ],
    "wrong": {
      "A": "A 為什麼錯。",
      "B": "B 為什麼對或為什麼不是錯。",
      "C": "C 為什麼錯。",
      "D": "D 為什麼錯。"
    },
    "rule": "一句話總結這題的考試判斷規則。",
    "trap": "這題最容易被哪個錯誤直覺騙。",
    "concepts": ["tool schema", "permissions"]
  }
]
```

## sourceType

- `official_public_sample`: 官方公開 sample / practice question。只有真的來自官方公開資料時才用。
- `official_guide_sample_adapted`: 依官方 Exam Guide sample question 改寫的本機練習題。
- `official_source_simulation`: 依官方文件與官方觀念生成的仿真題，不是官方原題。
- `community_reviewed`: 群組審核過的仿真題。
- `ai_draft`: 模型剛生成，尚未審核。

## evidenceLevel

- `official_explicit`: 官方文件或官方課程有明確依據。
- `official_inferred`: 官方沒有逐字說，但可從官方觀念合理推出。
- `non_official_reference`: 非官方來源只能輔助理解。
- `needs_review`: 尚未審核。
