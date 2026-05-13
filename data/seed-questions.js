window.SEED_QUESTIONS = [
  {
    id: "A-001",
    topic: "A",
    topicName: "Agentic Architecture & Orchestration",
    bucket: "A1 Agentic loop",
    scenario: "Customer Support Resolution Agent",
    difficulty: "Easy-Medium",
    sourceType: "official_source_simulation",
    evidenceLevel: "official_explicit",
    question: "A customer support agent receives a request to check an order status. Claude returns a tool_use request for get_order_status(order_id), but the application never executes the tool and never sends a tool_result back to Claude. The agent starts guessing order states. What is the best fix?",
    options: {
      A: "Add a stronger system prompt telling Claude not to guess order statuses.",
      B: "Give Claude direct database access so it can look up orders without tools.",
      C: "Have the application execute Claude's tool_use request and send the tool_result back to Claude before the final response.",
      D: "Use a larger model so it can infer order status more accurately."
    },
    answer: "C",
    explanation: "正式系統裡，Claude 發出 tool_use 只是結構化請求，不代表工具已經執行。應用程式要真的執行工具，再把 tool_result 回傳。少了這段 loop，再強的 prompt 都只是在提醒模型不要犯錯，沒有補上事實來源。",
    officialBasis: [
      {
        title: "Tool use with Claude",
        url: "https://docs.anthropic.com/en/docs/build-with-claude/tool-use",
        note: "官方說明 Claude 會要求使用工具，client-side tools 由應用程式執行，結果需回傳給 Claude。"
      }
    ],
    wrong: {
      A: "Prompt 可以提醒，但不能替代工具執行與結果回傳。",
      B: "直接開資料庫權限通常擴大風險，也不是修復 tool loop 的正確方式。",
      C: "正確。這是 client-side tool 的基本閉環。",
      D: "模型變大不會憑空知道訂單狀態。"
    },
    rule: "看到 tool_use，先問誰執行工具、誰把 tool_result 回模型。",
    trap: "把 prompt reminder 誤當成 production control。",
    concepts: ["tool_use", "tool_result", "agentic loop"]
  },
  {
    id: "A-002",
    topic: "A",
    topicName: "Agentic Architecture & Orchestration",
    bucket: "A3 Multi-agent orchestration",
    scenario: "Multi-Agent Research System",
    difficulty: "Medium",
    sourceType: "official_source_simulation",
    evidenceLevel: "official_inferred",
    question: "A multi-agent research system uses a coordinator agent and several research subagents. The subagents return entire raw documents, logs, and web pages to the coordinator, causing the coordinator's context to grow rapidly and miss important conclusions. What is the best architectural improvement?",
    options: {
      A: "Keep all raw data in the coordinator context to avoid losing evidence.",
      B: "Let subagents work in isolated contexts and return concise summaries, evidence links, open questions, and confidence levels.",
      C: "Remove subagents so the coordinator handles every search directly.",
      D: "Increase the context window and continue passing raw artifacts."
    },
    answer: "B",
    explanation: "多 agent 的價值不是把資料全部倒回主對話，而是隔離探索成本。正式系統要讓 subagent 消化大量暫時性資料，只把決策需要的摘要、證據和風險交回 coordinator，避免 context 污染。",
    officialBasis: [
      {
        title: "Claude Code subagents",
        url: "https://docs.anthropic.com/en/docs/claude-code/sub-agents",
        note: "官方描述 subagents 可在獨立 context 中處理特定任務，減少主 context 污染。"
      },
      {
        title: "Context windows",
        url: "https://platform.claude.com/docs/en/build-with-claude/context-windows",
        note: "官方說明 context window 是 working memory；更多 context 不必然更好。"
      }
    ],
    wrong: {
      A: "這會加劇 context rot 和決策雜訊。",
      B: "正確。這是 subagent 隔離研究過程的主要價值。",
      C: "把所有工作拉回 coordinator，問題通常更嚴重。",
      D: "大 context 不是治理策略。"
    },
    rule: "大量暫時性搜尋資料污染主流程時，優先想 context isolation。",
    trap: "以為更多 context 等於更可靠。",
    concepts: ["subagents", "context isolation", "summarization"]
  },
  {
    id: "B-001",
    topic: "B",
    topicName: "Tool Design & MCP Integration",
    bucket: "B2 Tool schema",
    scenario: "Customer Support Resolution Agent",
    difficulty: "Medium",
    sourceType: "official_source_simulation",
    evidenceLevel: "official_explicit",
    question: "A refund tool accepts { customer_name: string, amount: number }. The agent sometimes refunds the wrong account when multiple customers share similar names. Which tool schema change is most production-ready?",
    options: {
      A: "Add a prompt instruction that customer names must be unique.",
      B: "Require a verified customer_id and order_id in the tool schema before refund execution.",
      C: "Let Claude ask the user to spell their name twice before issuing a refund.",
      D: "Rename customer_name to full_customer_name to make the field clearer."
    },
    answer: "B",
    explanation: "退款是高風險操作，不能靠名字這種模糊識別。正式系統要把工具 schema 和執行層設計成需要 verified customer_id、order_id 這類穩定識別碼，降低錯帳和越權風險。",
    officialBasis: [
      {
        title: "Tool use with Claude",
        url: "https://docs.anthropic.com/en/docs/build-with-claude/tool-use",
        note: "工具定義會影響模型何時以及如何呼叫工具。"
      },
      {
        title: "Strict tool use",
        url: "https://platform.claude.com/docs/en/agents-and-tools/tool-use/strict-tool-use",
        note: "Strict tool use 可提高工具輸入符合 schema 的可靠性。"
      }
    ],
    wrong: {
      A: "Prompt 不能讓現實世界中的名字變唯一。",
      B: "正確。工具 schema 要承載安全邊界。",
      C: "拼兩次名字仍然不是 verified identity。",
      D: "改欄位名稱不能解決身份驗證問題。"
    },
    rule: "高風險工具要靠 verified identifier 和 schema 邊界，不靠自然語言欄位。",
    trap: "用更清楚的 prompt 或欄位名掩蓋工具邊界錯誤。",
    concepts: ["tool schema", "verified identity", "permissions"]
  },
  {
    id: "B-002",
    topic: "B",
    topicName: "Tool Design & MCP Integration",
    bucket: "B4 MCP permissions and security",
    scenario: "Developer Productivity with Claude",
    difficulty: "Medium-Hard",
    sourceType: "official_source_simulation",
    evidenceLevel: "official_explicit",
    question: "A development team connects Claude Code to several MCP servers. One server can read documentation, another can access production databases, and another can modify issues. The team wants to reduce blast radius. What is the best first step?",
    options: {
      A: "Expose all MCP tools to Claude Code and rely on the model to choose safely.",
      B: "Use scoped MCP server configuration and tool permissions so only task-appropriate tools are available.",
      C: "Disable MCP entirely because external tools are always unsafe.",
      D: "Put a note in CLAUDE.md saying production tools should be avoided."
    },
    answer: "B",
    explanation: "MCP 的重點是連工具，但正式上線不能把所有工具都丟給模型。應該用 allowlist、scope、permissions，把任務需要的工具最小化，讓錯誤選擇的破壞半徑變小。",
    officialBasis: [
      {
        title: "Connect Claude Code to tools via MCP",
        url: "https://docs.anthropic.com/en/docs/claude-code/mcp",
        note: "官方說明 Claude Code 可透過 MCP 連接工具，並涉及工具管理與權限。"
      }
    ],
    wrong: {
      A: "這是最大權限設計，blast radius 太大。",
      B: "正確。工具權限要和任務範圍對齊。",
      C: "太保守；考試通常偏好安全地自動化，而不是完全放棄。",
      D: "CLAUDE.md 是 context，不是硬性權限控制。"
    },
    rule: "MCP 題看到敏感工具，先想 scope、allowlist、permission boundary。",
    trap: "把 CLAUDE.md 當成權限系統。",
    concepts: ["MCP", "tool permissions", "least privilege"]
  },
  {
    id: "C-001",
    topic: "C",
    topicName: "Claude Code Configuration & Workflows",
    bucket: "C2 Memory",
    scenario: "Code Generation with Claude Code",
    difficulty: "Medium",
    sourceType: "official_source_simulation",
    evidenceLevel: "official_explicit",
    question: "A team wants Claude Code to consistently follow repo conventions across sessions. Developers keep retyping the same architecture notes and test commands in every chat. What is the best place to put durable project guidance?",
    options: {
      A: "Only paste the instructions into every prompt.",
      B: "Use CLAUDE.md or Claude Code memory files to store project-specific context and conventions.",
      C: "Put conventions in a random issue comment and ask Claude to search for it.",
      D: "Rely on the model to infer repo conventions from file names."
    },
    answer: "B",
    explanation: "重複貼 prompt 是 demo 做法。正式團隊要把穩定、可共享的 repo 規則放到 Claude Code 會讀的 memory/context 位置，讓工具在跨 session 時保有一致工作方式。",
    officialBasis: [
      {
        title: "How Claude remembers your project",
        url: "https://docs.anthropic.com/en/docs/claude-code/memory",
        note: "官方說明 Claude Code 如何使用 CLAUDE.md 等 memory 檔案記住專案背景。"
      }
    ],
    wrong: {
      A: "可行但不可維護，團隊一致性差。",
      B: "正確。這是 Claude Code 專案記憶的用途。",
      C: "隨機 issue comment 不是穩定入口。",
      D: "推論 repo convention 不如明確提供規則。"
    },
    rule: "穩定專案規則放 CLAUDE.md / memory，不要每次靠人手重貼。",
    trap: "把一次性 prompt 當成團隊工作流。",
    concepts: ["CLAUDE.md", "Claude Code memory", "repo conventions"]
  },
  {
    id: "C-002",
    topic: "C",
    topicName: "Claude Code Configuration & Workflows",
    bucket: "C5 GitHub Actions and CI/CD",
    scenario: "Claude Code for CI/CD",
    difficulty: "Medium-Hard",
    sourceType: "official_source_simulation",
    evidenceLevel: "official_explicit",
    question: "A team wants Claude Code to review pull requests in CI. The workflow occasionally hangs because it expects interactive user confirmation. Which approach best fits CI/CD?",
    options: {
      A: "Use Claude Code in a non-interactive automation mode appropriate for CI and define clear allowed actions.",
      B: "Ask developers to watch CI logs and manually answer prompts.",
      C: "Disable all checks and run Claude Code only on local machines.",
      D: "Increase the CI timeout so interactive prompts have more time."
    },
    answer: "A",
    explanation: "CI/CD 要可重現、可審計、無人值守。會等待互動確認的流程不適合 CI。正式做法是使用 Claude Code 官方支援的自動化/Action 工作流，明確限制它能做什麼。",
    officialBasis: [
      {
        title: "Claude Code GitHub Actions",
        url: "https://docs.anthropic.com/en/docs/claude-code/github-actions",
        note: "官方提供 Claude Code 與 GitHub Actions 的整合方式。"
      }
    ],
    wrong: {
      A: "正確。CI 要非互動、可預期。",
      B: "這破壞 CI 自動化。",
      C: "太保守，沒有解決 CI review 目標。",
      D: "timeout 不能解決等待人工輸入的根因。"
    },
    rule: "CI/CD 題看到 hang 或 prompt，先想 non-interactive automation。",
    trap: "用 timeout 或人工看 log 掩蓋互動式流程不適合 CI。",
    concepts: ["Claude Code GitHub Actions", "CI automation", "non-interactive"]
  },
  {
    id: "D-001",
    topic: "D",
    topicName: "Prompt Engineering & Structured Output",
    bucket: "D2 Structured outputs",
    scenario: "Structured Data Extraction from Documents",
    difficulty: "Medium",
    sourceType: "official_source_simulation",
    evidenceLevel: "official_explicit",
    question: "A document extraction system must return JSON with invoice_id, vendor_name, due_date, and total_amount. Some PDFs do not contain due_date. The current prompt says 'always return every field' and the model invents dates. What is the best fix?",
    options: {
      A: "Tell the model more strongly that dates must be accurate.",
      B: "Use a structured output schema that allows missing fields to be null or unknown, and validate the response.",
      C: "Remove due_date from the extraction task entirely.",
      D: "Ask the model to explain its reasoning before returning JSON."
    },
    answer: "B",
    explanation: "文件抽取不能逼模型補不存在的欄位。正式系統要用 schema 表示可缺值，並允許 null/unknown，再做驗證。這樣比叫模型「不要亂編」可靠。",
    officialBasis: [
      {
        title: "Structured outputs",
        url: "https://platform.claude.com/docs/en/build-with-claude/structured-outputs",
        note: "官方說明如何讓模型產生符合 schema 的結構化輸出。"
      }
    ],
    wrong: {
      A: "加強語氣不能解決 schema 設計錯誤。",
      B: "正確。不存在的資料應被表示為 null/unknown。",
      C: "需求仍然需要 due_date，只是要允許缺值。",
      D: "解釋 reasoning 不會讓 JSON 更可靠。"
    },
    rule: "抽取題看到缺欄位，選 nullable/unknown + schema validation，不要逼模型補滿。",
    trap: "把格式完整誤解成資料完整。",
    concepts: ["structured outputs", "JSON schema", "nullable fields"]
  },
  {
    id: "E-001",
    topic: "E",
    topicName: "Context Management & Reliability",
    bucket: "E2 Prompt caching",
    scenario: "Developer Productivity with Claude",
    difficulty: "Medium",
    sourceType: "official_source_simulation",
    evidenceLevel: "official_explicit",
    question: "A developer assistant sends the same large policy document and coding standards at the start of every request. Latency and cost are high, but the shared context rarely changes. Which optimization is most appropriate?",
    options: {
      A: "Use prompt caching for the stable repeated context.",
      B: "Remove the policy document from all prompts.",
      C: "Ask the model to remember the document forever without sending it.",
      D: "Increase max output tokens so the model has more room."
    },
    answer: "A",
    explanation: "穩定、重複、很大的前置 context 是 prompt caching 的典型場景。它解決的是成本與延遲，不是把重要政策刪掉。",
    officialBasis: [
      {
        title: "Prompt caching",
        url: "https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching",
        note: "官方文件說明 prompt caching 適合重複使用的大型上下文。"
      }
    ],
    wrong: {
      A: "正確。重複穩定 context 適合 cache。",
      B: "刪掉政策會傷害品質和合規。",
      C: "不能假設模型跨請求永久記住未提供資料。",
      D: "輸出 token 和輸入成本/延遲不是同一件事。"
    },
    rule: "穩定重複的大型 context 導致成本延遲時，想 prompt caching。",
    trap: "把成本問題誤解成輸出長度問題。",
    concepts: ["prompt caching", "latency", "cost"]
  },
  {
    id: "E-002",
    topic: "E",
    topicName: "Context Management & Reliability",
    bucket: "E5 Evals",
    scenario: "Code Generation with Claude Code",
    difficulty: "Medium-Hard",
    sourceType: "official_source_simulation",
    evidenceLevel: "official_explicit",
    question: "A team changes its prompt for code review comments. Subjectively, the new prompt feels better, but reviewers disagree about whether it catches more important issues. What is the most reliable next step?",
    options: {
      A: "Ship the new prompt because it sounds more polished.",
      B: "Create evaluation test cases and compare the old and new prompts against defined criteria.",
      C: "Ask the model which prompt it prefers.",
      D: "Only measure response length because longer reviews are more thorough."
    },
    answer: "B",
    explanation: "Prompt 改進不是靠感覺。正式系統要用 eval 定義測試案例、成功標準與比較方式，否則你不知道是真的變好，還是只是文字更像樣。",
    officialBasis: [
      {
        title: "Evaluation Tool",
        url: "https://docs.anthropic.com/en/docs/test-and-evaluate/eval-tool",
        note: "官方提供建立 test cases、評分與比較 prompt/系統版本的 eval 工具。"
      }
    ],
    wrong: {
      A: "好聽不等於更可靠。",
      B: "正確。用 eval 比較版本。",
      C: "模型自評不是可靠驗證。",
      D: "長度不是品質指標。"
    },
    rule: "Prompt 或 workflow 改版是否變好，要用 eval，不用感覺。",
    trap: "把 polished output 當成品質提升。",
    concepts: ["evals", "prompt comparison", "quality criteria"]
  },
  {
    id: "OG-001",
    topic: "B",
    topicName: "Tool Design & MCP Integration",
    bucket: "B3 Tool prerequisites and guardrails",
    scenario: "Customer Support Resolution Agent",
    difficulty: "Medium",
    sourceType: "official_guide_sample_adapted",
    evidenceLevel: "official_explicit",
    question: "A support agent sometimes checks orders or refunds customers using only a user-provided name, without first resolving the user to a verified customer record. Some cases hit the wrong account. What is the strongest production fix?",
    options: {
      A: "Enforce a hard prerequisite: order lookup and refund tools cannot run until the customer lookup tool returns a verified customer ID.",
      B: "Tell the model in the system prompt that customer verification is mandatory before order operations.",
      C: "Add examples where the model calls the customer lookup tool before every order-related action.",
      D: "Use a request router that exposes only tools related to the detected request type."
    },
    answer: "A",
    explanation: "身份驗證是退款與查單流程的硬邊界，不能只靠模型遵守提示。正式系統應在工具或 orchestration 層擋住未驗證 ID 的後續操作，讓錯誤流程無法執行。",
    officialBasis: [
      {
        title: "Claude Certified Architect - Foundations Certification Exam Guide",
        url: "./docs/official-sources/Claude_Certified_Architect_Foundations_Certification_Exam_Guide.pdf",
        note: "Official Exam Guide sample question 1; wording adapted for local study."
      }
    ],
    wrong: {
      A: "正確。高風險工具順序要用程式保證。",
      B: "提示能提醒，但不能提供確定性執行保證。",
      C: "few-shot 仍是機率性引導，不適合當金融邊界。",
      D: "工具路由可以縮小工具面，但不能保證必經 customer verification。"
    },
    rule: "高風險工具有必經順序時，選 programmatic prerequisite，不選 prompt reminder。",
    trap: "把模型遵循提示誤當成業務流程保證。",
    concepts: ["tool prerequisites", "verified identity", "programmatic guardrails"]
  },
  {
    id: "OG-002",
    topic: "B",
    topicName: "Tool Design & MCP Integration",
    bucket: "B2 Tool descriptions",
    scenario: "Customer Support Resolution Agent",
    difficulty: "Medium",
    sourceType: "official_guide_sample_adapted",
    evidenceLevel: "official_explicit",
    question: "A support agent confuses two similar lookup tools because both descriptions are short and both accept similar identifiers. What should you improve first to make tool selection more reliable?",
    options: {
      A: "Add several prompt examples showing which user requests should call each tool.",
      B: "Rewrite the tool descriptions to spell out accepted inputs, example user requests, edge cases, and boundaries versus similar tools.",
      C: "Add a keyword router before every model turn to preselect the tool.",
      D: "Merge the tools into one generic lookup tool and let backend logic decide."
    },
    answer: "B",
    explanation: "模型選工具時高度依賴工具名稱、描述、schema 和邊界說明。兩個工具相似時，第一步應把工具描述寫到能清楚區分用途，而不是馬上加額外 routing 架構。",
    officialBasis: [
      {
        title: "Claude Certified Architect - Foundations Certification Exam Guide",
        url: "./docs/official-sources/Claude_Certified_Architect_Foundations_Certification_Exam_Guide.pdf",
        note: "Official Exam Guide sample question 2; wording adapted for local study."
      }
    ],
    wrong: {
      A: "examples 可輔助，但工具描述本身仍然模糊。",
      B: "正確。工具邊界要直接寫進 tool definition。",
      C: "這可能過度設計，而且會引入另一層錯誤。",
      D: "合併工具會讓語意邊界更模糊。"
    },
    rule: "工具選錯且 descriptions 太薄時，先強化 tool description 和 boundary。",
    trap: "用外部 router 補工具定義不清楚的問題。",
    concepts: ["tool descriptions", "tool selection", "schema boundaries"]
  },
  {
    id: "OG-003",
    topic: "A",
    topicName: "Agentic Architecture & Orchestration",
    bucket: "A2 Escalation policy",
    scenario: "Customer Support Resolution Agent",
    difficulty: "Medium",
    sourceType: "official_guide_sample_adapted",
    evidenceLevel: "official_explicit",
    question: "A support agent escalates simple cases that it could resolve, but also tries to handle complex exceptions that should go to a human. What is the most proportional first improvement?",
    options: {
      A: "Add explicit escalation criteria and few-shot examples that show when to resolve versus when to hand off.",
      B: "Ask the model to output a confidence score and escalate below a fixed threshold.",
      C: "Train a separate classifier on historical tickets before the main agent runs.",
      D: "Escalate automatically whenever the user's sentiment appears negative."
    },
    answer: "A",
    explanation: "問題是決策邊界不清楚。最直接、成本合理的修法是把 escalation criteria 和 examples 寫清楚，讓 agent 知道哪些案例可以自主處理、哪些必須交給人。",
    officialBasis: [
      {
        title: "Claude Certified Architect - Foundations Certification Exam Guide",
        url: "./docs/official-sources/Claude_Certified_Architect_Foundations_Certification_Exam_Guide.pdf",
        note: "Official Exam Guide sample question 3; wording adapted for local study."
      }
    ],
    wrong: {
      A: "正確。先修清楚決策準則。",
      B: "自評分數本身不一定校準，不能單獨解決邊界問題。",
      C: "分類器可能有用，但不是第一步，成本和資料需求更高。",
      D: "情緒不是是否能解決案件的完整依據。"
    },
    rule: "agent 升級判斷混亂時，先補 criteria + examples，再考慮新模型或分類器。",
    trap: "用 confidence 或 sentiment 取代明確 escalation policy。",
    concepts: ["escalation", "few-shot examples", "decision boundaries"]
  },
  {
    id: "OG-004",
    topic: "C",
    topicName: "Claude Code Configuration & Workflows",
    bucket: "C3 Custom slash commands",
    scenario: "Code Generation with Claude Code",
    difficulty: "Easy-Medium",
    sourceType: "official_guide_sample_adapted",
    evidenceLevel: "official_explicit",
    question: "A team wants a shared /review command with its code review checklist. Every developer should get it after cloning the repo. Where should the command live?",
    options: {
      A: "In the repository's .claude/commands/ directory.",
      B: "In each developer's ~/.claude/commands/ directory.",
      C: "Inside the root CLAUDE.md file.",
      D: "Inside a .claude/config.json commands array."
    },
    answer: "A",
    explanation: "要讓團隊共享並版本控制 slash command，就要放在專案 repo 的 .claude/commands/。家目錄適合個人命令，CLAUDE.md 是專案說明，不是 command definition。",
    officialBasis: [
      {
        title: "Claude Certified Architect - Foundations Certification Exam Guide",
        url: "./docs/official-sources/Claude_Certified_Architect_Foundations_Certification_Exam_Guide.pdf",
        note: "Official Exam Guide sample question 4; wording adapted for local study."
      }
    ],
    wrong: {
      A: "正確。repo-scoped command 才會跟著專案分享。",
      B: "這是個人本機命令，不會隨 repo 分發。",
      C: "CLAUDE.md 放 context 和 instructions，不是命令檔。",
      D: "這不是官方 Guide 期待的 Claude Code command 位置。"
    },
    rule: "團隊共享 slash command 放 repo 的 .claude/commands/。",
    trap: "把 CLAUDE.md 或個人 home directory 當成團隊命令分發機制。",
    concepts: ["slash commands", "Claude Code", "repo-scoped configuration"]
  },
  {
    id: "OG-005",
    topic: "C",
    topicName: "Claude Code Configuration & Workflows",
    bucket: "C1 Plan mode",
    scenario: "Code Generation with Claude Code",
    difficulty: "Medium",
    sourceType: "official_guide_sample_adapted",
    evidenceLevel: "official_explicit",
    question: "A developer is about to split a monolith into services, touching many files and requiring architectural choices about boundaries and dependencies. What Claude Code workflow fits best?",
    options: {
      A: "Use plan mode first to explore the codebase and design the approach before editing.",
      B: "Start editing directly and let service boundaries emerge during implementation.",
      C: "Use direct execution with a long upfront instruction that specifies the whole target structure.",
      D: "Start in direct execution and switch to planning only if unexpected complexity appears."
    },
    answer: "A",
    explanation: "大範圍架構變更有多種合理路徑，且錯誤代價高。Plan mode 讓 Claude Code 先探索、理解依賴、提出方案，再進入實作，比直接改檔更適合。",
    officialBasis: [
      {
        title: "Claude Certified Architect - Foundations Certification Exam Guide",
        url: "./docs/official-sources/Claude_Certified_Architect_Foundations_Certification_Exam_Guide.pdf",
        note: "Official Exam Guide sample question 5; wording adapted for local study."
      }
    ],
    wrong: {
      A: "正確。先探索與設計，再改大範圍架構。",
      B: "太容易晚點才發現 dependency 問題。",
      C: "假設你已經知道正確切分方式。",
      D: "這類任務一開始就已經足夠複雜。"
    },
    rule: "大範圍、多檔案、架構決策題，優先 plan mode。",
    trap: "把大型重構當成普通逐檔修改。",
    concepts: ["plan mode", "large refactor", "architecture planning"]
  },
  {
    id: "OG-006",
    topic: "C",
    topicName: "Claude Code Configuration & Workflows",
    bucket: "C4 Path-scoped rules",
    scenario: "Code Generation with Claude Code",
    difficulty: "Medium-Hard",
    sourceType: "official_guide_sample_adapted",
    evidenceLevel: "official_explicit",
    question: "A repo has different conventions for React components, API handlers, database models, and tests. Tests live beside the code they test, but all test files should follow the same test conventions. What configuration is most maintainable?",
    options: {
      A: "Use .claude/rules/ files with frontmatter and glob patterns so conventions apply by file path.",
      B: "Put every convention in the root CLAUDE.md and rely on the model to infer which section applies.",
      C: "Create a separate skill for each code type and put conventions in each SKILL.md.",
      D: "Put a CLAUDE.md file in every subdirectory with that area's conventions."
    },
    answer: "A",
    explanation: "當規則要依檔案路徑、glob 或檔案類型套用時，path-scoped rules 比單一 CLAUDE.md 更穩。特別是測試檔散落各處時，用 glob 管理比放各資料夾更一致。",
    officialBasis: [
      {
        title: "Claude Certified Architect - Foundations Certification Exam Guide",
        url: "./docs/official-sources/Claude_Certified_Architect_Foundations_Certification_Exam_Guide.pdf",
        note: "Official Exam Guide sample question 6; wording adapted for local study."
      }
    ],
    wrong: {
      A: "正確。glob-scoped rules 適合跨目錄套用檔案類型規則。",
      B: "所有內容塞根目錄會讓適用範圍不清楚。",
      C: "skill 是工作流/能力包，不是最直接的 path convention mechanism。",
      D: "測試檔散落時，逐目錄 CLAUDE.md 容易重複和不一致。"
    },
    rule: "不同檔案類型要自動套不同慣例時，想 path/glob scoped rules。",
    trap: "把所有 conventions 塞進 root memory，期待模型自行判斷。",
    concepts: ["Claude Code rules", "glob patterns", "repo conventions"]
  },
  {
    id: "OG-007",
    topic: "A",
    topicName: "Agentic Architecture & Orchestration",
    bucket: "A3 Multi-agent orchestration",
    scenario: "Multi-Agent Research System",
    difficulty: "Medium",
    sourceType: "official_guide_sample_adapted",
    evidenceLevel: "official_explicit",
    question: "A research system's subagents all complete successfully, but the final report covers only one narrow slice of the original broad topic. Logs show the coordinator decomposed the work into narrow subtasks that all sit inside that same slice. What is the root cause?",
    options: {
      A: "The synthesis agent needs stronger instructions to detect missing coverage after it receives findings.",
      B: "The coordinator's task decomposition was too narrow and failed to assign work across the full topic.",
      C: "The web search agent needs broader query templates.",
      D: "The document analysis agent filtered out relevant material too aggressively."
    },
    answer: "B",
    explanation: "問題發生在最上游的 decomposition：coordinator 把大題切成一組偏窄的任務，所以後面的 subagents 即使做對，也只能產出偏窄結果。",
    officialBasis: [
      {
        title: "Claude Certified Architect - Foundations Certification Exam Guide",
        url: "./docs/official-sources/Claude_Certified_Architect_Foundations_Certification_Exam_Guide.pdf",
        note: "Official Exam Guide sample question 7; wording adapted for local study."
      }
    ],
    wrong: {
      A: "synthesis 可以提醒缺口，但根因是任務分解就漏了。",
      B: "正確。coordinator 的 decomposition 決定覆蓋範圍。",
      C: "搜尋查詢是下游；題目線索指向 coordinator logs。",
      D: "沒有證據顯示 document agent 過濾錯誤。"
    },
    rule: "所有 subagent 都成功但整體漏面向時，先查 coordinator decomposition。",
    trap: "把 coverage gap 歸咎於最後 synthesis，而不是上游分工。",
    concepts: ["task decomposition", "coordinator agent", "coverage gaps"]
  },
  {
    id: "OG-008",
    topic: "A",
    topicName: "Agentic Architecture & Orchestration",
    bucket: "A4 Error propagation",
    scenario: "Multi-Agent Research System",
    difficulty: "Medium",
    sourceType: "official_guide_sample_adapted",
    evidenceLevel: "official_explicit",
    question: "A web-search subagent times out during research. The coordinator needs enough information to decide whether to retry, change tactics, or continue with partial evidence. What should the subagent return?",
    options: {
      A: "Structured error context including failure type, attempted query, partial results, and possible recovery options.",
      B: "A generic unavailable status after internal retries are exhausted.",
      C: "An empty successful result so the workflow can keep moving.",
      D: "A raw exception that terminates the whole workflow."
    },
    answer: "A",
    explanation: "多 agent 系統的錯誤不只是失敗訊號，而是 coordinator 的決策輸入。結構化錯誤、partial results 和 recovery hints 能讓上游做智慧恢復。",
    officialBasis: [
      {
        title: "Claude Certified Architect - Foundations Certification Exam Guide",
        url: "./docs/official-sources/Claude_Certified_Architect_Foundations_Certification_Exam_Guide.pdf",
        note: "Official Exam Guide sample question 8; wording adapted for local study."
      }
    ],
    wrong: {
      A: "正確。錯誤上下文要能支持 recovery decision。",
      B: "太少資訊，coordinator 無法判斷下一步。",
      C: "把失敗包成成功會造成沉默資料缺口。",
      D: "直接終止通常太脆弱。"
    },
    rule: "subagent 失敗要回 structured error context，不要只回 generic failure。",
    trap: "把錯誤處理當成單純 retry 或 terminate。",
    concepts: ["error propagation", "structured errors", "multi-agent recovery"]
  },
  {
    id: "OG-009",
    topic: "A",
    topicName: "Agentic Architecture & Orchestration",
    bucket: "A3 Multi-agent orchestration",
    scenario: "Multi-Agent Research System",
    difficulty: "Medium-Hard",
    sourceType: "official_guide_sample_adapted",
    evidenceLevel: "official_explicit",
    question: "A synthesis agent often needs quick factual verification while writing. Sending every small fact-check back through the coordinator adds latency, but some cases still need deeper research. What is the best architecture?",
    options: {
      A: "Give the synthesis agent a narrowly scoped verify_fact tool for simple lookups, while deep verification still routes through the coordinator and research agent.",
      B: "Have the synthesis agent batch all verification requests and send them to the coordinator only at the end.",
      C: "Give the synthesis agent every web-search tool so it can handle all verification itself.",
      D: "Make the search agent collect extra context proactively so synthesis never needs verification."
    },
    answer: "A",
    explanation: "這是權限與效率的平衡題。常見、低風險、簡單查證可以給 synthesis agent scoped tool；複雜研究仍交給原本的 coordinator/subagent 流程。",
    officialBasis: [
      {
        title: "Claude Certified Architect - Foundations Certification Exam Guide",
        url: "./docs/official-sources/Claude_Certified_Architect_Foundations_Certification_Exam_Guide.pdf",
        note: "Official Exam Guide sample question 9; wording adapted for local study."
      }
    ],
    wrong: {
      A: "正確。用 scoped tool 降低 latency，同時保留複雜任務分工。",
      B: "批次化可能降低往返，但會拖延需要即時查證的寫作流程。",
      C: "給全套搜尋工具會擴大權限與行為範圍。",
      D: "預抓所有可能背景不可靠，也可能浪費 context。"
    },
    rule: "高頻簡單子任務可給 scoped tool，複雜任務保留 delegation。",
    trap: "在效率問題下過度授權所有工具。",
    concepts: ["scoped tools", "latency", "delegation"]
  },
  {
    id: "OG-010",
    topic: "C",
    topicName: "Claude Code Configuration & Workflows",
    bucket: "C5 GitHub Actions and CI/CD",
    scenario: "Claude Code for CI/CD",
    difficulty: "Easy-Medium",
    sourceType: "official_guide_sample_adapted",
    evidenceLevel: "official_explicit",
    question: "A CI job runs Claude Code with a prompt, but the process waits for interactive input and never finishes. Which command mode should the pipeline use?",
    options: {
      A: "Use Claude Code's print/non-interactive mode with the -p flag.",
      B: "Set a CLAUDE_HEADLESS environment variable before running.",
      C: "Redirect stdin from /dev/null and keep the same command.",
      D: "Use a --batch flag for batch mode."
    },
    answer: "A",
    explanation: "CI/CD 要非互動式、可結束並把結果輸出。Claude Code 的 -p/print 模式是用來跑 prompt、輸出結果並退出的方式，適合 pipeline。",
    officialBasis: [
      {
        title: "Claude Certified Architect - Foundations Certification Exam Guide",
        url: "./docs/official-sources/Claude_Certified_Architect_Foundations_Certification_Exam_Guide.pdf",
        note: "Official Exam Guide sample question 10; wording adapted for local study."
      }
    ],
    wrong: {
      A: "正確。CI 要用官方支援的非互動輸出模式。",
      B: "這不是題目期待的 Claude Code 執行方式。",
      C: "stdin workaround 沒有正確切換 Claude Code command mode。",
      D: "這不是題目期待的旗標。"
    },
    rule: "Claude Code 在 CI 卡住等互動時，想 -p/print non-interactive mode。",
    trap: "用 shell workaround 代替工具本身的非互動模式。",
    concepts: ["Claude Code CLI", "CI automation", "non-interactive mode"]
  },
  {
    id: "OG-011",
    topic: "E",
    topicName: "Context Management & Reliability",
    bucket: "E4 Batch processing",
    scenario: "Claude Code for CI/CD",
    difficulty: "Medium",
    sourceType: "official_guide_sample_adapted",
    evidenceLevel: "official_explicit",
    question: "A team wants lower API cost. One workflow blocks merges and must finish quickly; another produces an overnight technical-debt report. Management suggests moving both to a discounted batch API. What should you recommend?",
    options: {
      A: "Use batch processing for the overnight report, but keep real-time calls for the blocking pre-merge check.",
      B: "Move both workflows to batch processing and poll until complete.",
      C: "Keep both real-time because batch results are hard to order.",
      D: "Move both to batch and fall back to real-time if the batch takes too long."
    },
    answer: "A",
    explanation: "batch 適合可等待、非阻塞、成本敏感的工作；不適合開發者正在等的 merge gate。這題考的是 latency requirement 和 cost optimization 的取捨。",
    officialBasis: [
      {
        title: "Claude Certified Architect - Foundations Certification Exam Guide",
        url: "./docs/official-sources/Claude_Certified_Architect_Foundations_Certification_Exam_Guide.pdf",
        note: "Official Exam Guide sample question 11; wording adapted for local study."
      }
    ],
    wrong: {
      A: "正確。依 latency sensitivity 分流。",
      B: "polling 不能消除 batch 無固定低延遲的問題。",
      C: "夜間報告其實很適合 batch。",
      D: "把 blocking 工作先丟 batch 再 fallback 會讓流程更複雜且不可預期。"
    },
    rule: "batch 給離線/可等待工作，real-time 留給阻塞使用者流程。",
    trap: "只看到折扣，忽略 latency SLA。",
    concepts: ["Message Batches", "latency", "cost optimization"]
  },
  {
    id: "OG-012",
    topic: "E",
    topicName: "Context Management & Reliability",
    bucket: "E3 Attention management",
    scenario: "Claude Code for CI/CD",
    difficulty: "Medium",
    sourceType: "official_guide_sample_adapted",
    evidenceLevel: "official_explicit",
    question: "A single-pass PR review over many changed files gives uneven depth: some files get detailed feedback, others are shallow, and similar patterns receive inconsistent comments. How should the review be restructured?",
    options: {
      A: "Run focused file-level review passes, then a separate integration pass for cross-file behavior and data flow.",
      B: "Require every large PR to be manually split before automated review can run.",
      C: "Use a larger-context model and keep the review in one pass.",
      D: "Run several full-PR reviews and report only issues found by multiple runs."
    },
    answer: "A",
    explanation: "這是 attention dilution。把很多檔案一次塞給模型會造成深度不均。較穩的做法是分成局部檔案檢查和跨檔整合檢查，讓每一輪有明確焦點。",
    officialBasis: [
      {
        title: "Claude Certified Architect - Foundations Certification Exam Guide",
        url: "./docs/official-sources/Claude_Certified_Architect_Foundations_Certification_Exam_Guide.pdf",
        note: "Official Exam Guide sample question 12; wording adapted for local study."
      }
    ],
    wrong: {
      A: "正確。分 pass 解決注意力分散，仍保留跨檔整合視角。",
      B: "這把工具限制轉嫁給開發流程，不是最佳架構修法。",
      C: "更大 context 不等於每個檔案都有足夠注意力。",
      D: "多次 full-pass 可能仍重複同樣的注意力問題。"
    },
    rule: "大 PR 審查品質不均時，拆 focused passes，而不是只加大 context。",
    trap: "把 context window 大小誤當成 attention quality。",
    concepts: ["attention management", "code review", "multi-pass analysis"]
  }
];
