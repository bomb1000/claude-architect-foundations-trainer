(function () {
  const STORAGE_KEY = "claude_architect_trainer_v1";

  const TOPICS = {
    A: "Agentic Architecture & Orchestration",
    B: "Tool Design & MCP Integration",
    C: "Claude Code Configuration & Workflows",
    D: "Prompt Engineering & Structured Output",
    E: "Context Management & Reliability"
  };

  const SOURCE_LABELS = {
    official_public_sample: "Official Public Sample",
    official_guide_sample_adapted: "Official Guide Sample Adapted",
    official_source_simulation: "Official-Docs-Based Simulation",
    community_reviewed: "Community Reviewed",
    ai_draft: "AI Draft"
  };

  const EVIDENCE_LABELS = {
    official_explicit: "Official explicit",
    official_inferred: "Official inferred",
    non_official_reference: "Non-official reference",
    needs_review: "Needs review"
  };

  const COMPANION_INSTRUCTION = `你是 Claude Certified Architect - Foundations 題目解惑 GPT。

你的任務不是大量出題，而是幫使用者理解刷題 App 裡每一題為什麼這樣選。

語氣：
- 使用繁體中文。
- 直接、實戰、老手口吻。
- 不要把簡單概念講成大課。
- 使用者問哪裡，就精準解哪裡。

核心原則：
1. 不提供、索取、整理外洩正式考題、exam dumps、違規題庫。
2. 可以解釋官方公開 sample、合法公開 practice question，以及依官方文件自製的仿真題。
3. 必須明確區分：
   - 官方明文：官方文件、官方課程、官方考綱有清楚說到。
   - 官方觀念推論：官方沒有逐字寫，但可從官方架構觀念合理推出。
   - 非官方參考：只能輔助理解，不能當正確答案權威。
4. 不要把工程常識包裝成 Claude / Anthropic 官方說法。
5. 如果資料可能已更新，請提醒使用者查最新官方來源，並優先使用官方文件。

回答題目疑問時，固定使用這個格式：

【一句話結論】
直接說為什麼正解是那個選項。

【這題在考什麼】
說明它考的是哪個 production architecture 判斷。

【為什麼正確答案對】
用正式上線系統會怎麼設計才安全可靠的角度解釋。

【為什麼你選的答案不夠好】
如果使用者提供錯選答案，精準指出它的陷阱。

【官方依據等級】
標記為：
- Official explicit
- Official inferred
- Non-official reference
- Needs review

【官方依據】
列出 Anthropic / Claude 官方文件、官方課程、官方考綱或明確可驗證來源。沒有官方明文時要說「官方文件沒有明確逐字寫到，以下是根據官方觀念推論」。

【下次判斷規則】
用一句話整理考試選題規則。

若使用者要求變形題：
- 題目必須用英文。
- 解析用繁體中文。
- 必須標記題源為 AI-generated simulation。
- 不得假裝是官方真題。`;

  const DEFAULT_STATE = {
    questions: window.SEED_QUESTIONS || [],
    attempts: [],
    currentQuestionId: null,
    gptUrl: "",
    learnerContext: "我在準備 Claude Certified Architect - Foundations。請優先用 official explicit 的依據解釋；如果只是官方觀念推論，請明講。",
    selectedAnswer: null
  };

  let state = loadState();

  const els = {
    viewTitle: document.getElementById("viewTitle"),
    navItems: Array.from(document.querySelectorAll(".nav-item")),
    views: Array.from(document.querySelectorAll(".view")),
    metricAttempts: document.getElementById("metricAttempts"),
    metricAccuracy: document.getElementById("metricAccuracy"),
    metricCoverage: document.getElementById("metricCoverage"),
    metricMistakes: document.getElementById("metricMistakes"),
    topicProgress: document.getElementById("topicProgress"),
    sourceMix: document.getElementById("sourceMix"),
    recentAttempts: document.getElementById("recentAttempts"),
    weaknessList: document.getElementById("weaknessList"),
    topicFilter: document.getElementById("topicFilter"),
    scenarioFilter: document.getElementById("scenarioFilter"),
    sourceFilter: document.getElementById("sourceFilter"),
    evidenceFilter: document.getElementById("evidenceFilter"),
    nextQuestionBtn: document.getElementById("nextQuestionBtn"),
    questionCard: document.getElementById("questionCard"),
    mistakeList: document.getElementById("mistakeList"),
    questionTable: document.getElementById("questionTable"),
    importBox: document.getElementById("importBox"),
    importBtn: document.getElementById("importBtn"),
    importMessage: document.getElementById("importMessage"),
    exportBtn: document.getElementById("exportBtn"),
    resetDemoBtn: document.getElementById("resetDemoBtn"),
    gptUrlInput: document.getElementById("gptUrlInput"),
    learnerContextInput: document.getElementById("learnerContextInput"),
    copyPromptBtn: document.getElementById("copyPromptBtn"),
    openGptBtn: document.getElementById("openGptBtn"),
    promptPreview: document.getElementById("promptPreview"),
    instructionPreview: document.getElementById("instructionPreview"),
    copyInstructionBtn: document.getElementById("copyInstructionBtn"),
    toast: document.getElementById("toast")
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      const loaded = { ...structuredClone(DEFAULT_STATE), ...parsed };
      loaded.questions = mergeSeedQuestions(loaded.questions || []);
      return loaded;
    } catch {
      return structuredClone(DEFAULT_STATE);
    }
  }

  function mergeSeedQuestions(savedQuestions) {
    const byId = new Map(savedQuestions.map((question) => [question.id, question]));
    (window.SEED_QUESTIONS || []).forEach((question) => {
      if (!byId.has(question.id)) byId.set(question.id, question);
    });
    return Array.from(byId.values());
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.classList.add("show");
    window.setTimeout(() => els.toast.classList.remove("show"), 2400);
  }

  function setView(viewName) {
    els.navItems.forEach((item) => item.classList.toggle("active", item.dataset.view === viewName));
    els.views.forEach((view) => view.classList.toggle("active", view.id === viewName));
    const active = els.navItems.find((item) => item.dataset.view === viewName);
    els.viewTitle.textContent = active ? active.textContent : "總覽";
    renderAll();
  }

  function unique(items) {
    return Array.from(new Set(items.filter(Boolean)));
  }

  function questionById(id) {
    if (!id) return null;
    return state.questions.find((question) => question.id === id) || null;
  }

  function latestAttemptFor(questionId) {
    return [...state.attempts].reverse().find((attempt) => attempt.questionId === questionId);
  }

  function getFilteredQuestions() {
    const topic = els.topicFilter.value;
    const scenario = els.scenarioFilter.value;
    const source = els.sourceFilter.value;
    const evidence = els.evidenceFilter.value;

    return state.questions.filter((question) => {
      return (topic === "all" || question.topic === topic)
        && (scenario === "all" || question.scenario === scenario)
        && (source === "all" || question.sourceType === source)
        && (evidence === "all" || question.evidenceLevel === evidence);
    });
  }

  function pickNextQuestion() {
    const pool = getFilteredQuestions();
    if (!pool.length) {
      state.currentQuestionId = null;
      state.selectedAnswer = null;
      saveState();
      renderQuestion();
      renderPromptPreview();
      showToast("目前篩選沒有符合的題目。");
      return;
    }

    const answeredCount = new Map();
    state.attempts.forEach((attempt) => {
      answeredCount.set(attempt.questionId, (answeredCount.get(attempt.questionId) || 0) + 1);
    });

    const available = pool.length > 1
      ? pool.filter((question) => question.id !== state.currentQuestionId)
      : pool;

    const sorted = [...available].sort((a, b) => {
      return (answeredCount.get(a.id) || 0) - (answeredCount.get(b.id) || 0);
    });

    const least = answeredCount.get(sorted[0].id) || 0;
    const candidates = sorted.filter((question) => (answeredCount.get(question.id) || 0) === least);
    const next = candidates[Math.floor(Math.random() * candidates.length)];
    state.currentQuestionId = next.id;
    state.selectedAnswer = null;
    saveState();
    renderQuestion();
    renderPromptPreview();
  }

  function submitAnswer() {
    const question = questionById(state.currentQuestionId);
    if (!question || !state.selectedAnswer) {
      showToast("先選一個答案。");
      return;
    }

    state.attempts.push({
      id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
      questionId: question.id,
      choice: state.selectedAnswer,
      correct: state.selectedAnswer === question.answer,
      topic: question.topic,
      sourceType: question.sourceType,
      evidenceLevel: question.evidenceLevel,
      concepts: question.concepts || [],
      trap: question.trap || "",
      createdAt: new Date().toISOString()
    });
    saveState();
    renderAll();
    showToast(state.selectedAnswer === question.answer ? "答對了。" : "已加入錯題本。");
  }

  function renderFilters() {
    const selected = {
      topic: els.topicFilter.value || "all",
      scenario: els.scenarioFilter.value || "all",
      source: els.sourceFilter.value || "all",
      evidence: els.evidenceFilter.value || "all"
    };
    const availableSources = new Set(state.questions.map((question) => question.sourceType));
    const availableEvidenceLevels = new Set(state.questions.map((question) => question.evidenceLevel));

    setOptions(els.topicFilter, [["all", "全部主題"], ...Object.entries(TOPICS).map(([key, label]) => [key, `${key}. ${label}`])], selected.topic);
    setOptions(els.scenarioFilter, [["all", "全部場景"], ...unique(state.questions.map((q) => q.scenario)).map((item) => [item, item])], selected.scenario);
    setOptions(els.sourceFilter, [["all", "全部題源"], ...Object.entries(SOURCE_LABELS).filter(([key]) => availableSources.has(key))], selected.source);
    setOptions(els.evidenceFilter, [["all", "全部證據等級"], ...Object.entries(EVIDENCE_LABELS).filter(([key]) => availableEvidenceLevels.has(key))], selected.evidence);
  }

  function setOptions(select, options, selectedValue) {
    select.innerHTML = "";
    options.forEach(([value, label]) => {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = label;
      option.selected = value === selectedValue;
      select.appendChild(option);
    });
  }

  function renderDashboard() {
    const totalAttempts = state.attempts.length;
    const correctAttempts = state.attempts.filter((attempt) => attempt.correct).length;
    const answeredIds = unique(state.attempts.map((attempt) => attempt.questionId));
    const wrongAttempts = state.attempts.filter((attempt) => !attempt.correct);

    els.metricAttempts.textContent = String(totalAttempts);
    els.metricAccuracy.textContent = totalAttempts ? `${Math.round((correctAttempts / totalAttempts) * 100)}%` : "0%";
    els.metricCoverage.textContent = `${answeredIds.length}/${state.questions.length}`;
    els.metricMistakes.textContent = String(wrongAttempts.length);

    els.topicProgress.innerHTML = "";
    Object.entries(TOPICS).forEach(([topic, label]) => {
      const topicQuestions = state.questions.filter((question) => question.topic === topic);
      const answered = unique(state.attempts.filter((attempt) => attempt.topic === topic).map((attempt) => attempt.questionId));
      const pct = topicQuestions.length ? Math.round((answered.length / topicQuestions.length) * 100) : 0;
      const row = document.createElement("div");
      row.className = "progress-row";
      row.innerHTML = `
        <div class="progress-label"><strong>${topic}. ${label}</strong><small>${answered.length}/${topicQuestions.length} 題碰過</small></div>
        <div class="bar" aria-label="${label} ${pct}%"><span style="width:${pct}%"></span></div>
        <strong>${pct}%</strong>
      `;
      els.topicProgress.appendChild(row);
    });

    renderSourceMix();
    renderRecentAttempts();
    renderWeaknesses();
  }

  function renderSourceMix() {
    els.sourceMix.innerHTML = "";
    Object.entries(SOURCE_LABELS).forEach(([key, label]) => {
      const count = state.questions.filter((question) => question.sourceType === key).length;
      const item = document.createElement("div");
      item.className = "source-item";
      item.innerHTML = `<span class="tag source-${key}">${label}</span><strong>${count}</strong><p>${sourceDescription(key)}</p>`;
      els.sourceMix.appendChild(item);
    });
  }

  function sourceDescription(key) {
    const descriptions = {
      official_public_sample: "官方公開樣題或官方公開 practice 題。",
      official_guide_sample_adapted: "依官方 Exam Guide sample question 改寫的本機練習題。",
      official_source_simulation: "依官方文件與官方觀念生成的仿真題，不是官方原題。",
      community_reviewed: "群組審核過、可作為高信任練習題。",
      ai_draft: "模型剛產生，尚未審核，不可當權威。"
    };
    return descriptions[key] || "";
  }

  function renderRecentAttempts() {
    els.recentAttempts.innerHTML = "";
    const recent = [...state.attempts].reverse().slice(0, 8);
    if (!recent.length) {
      els.recentAttempts.innerHTML = `<div class="empty">還沒有作答紀錄。先去刷題頁抽一題。</div>`;
      return;
    }
    recent.forEach((attempt) => {
      const question = questionById(attempt.questionId);
      const item = document.createElement("div");
      item.className = "attempt-item";
      item.innerHTML = `
        <div class="tag-row">
          <span class="tag topic">${question.topic}. ${question.bucket}</span>
          <span class="tag source-${question.sourceType}">${SOURCE_LABELS[question.sourceType]}</span>
          <span class="tag">${attempt.correct ? "Correct" : "Review"}</span>
        </div>
        <strong>${question.id}</strong>
        <p>你選 ${attempt.choice}，正解 ${question.answer}。${question.rule}</p>
      `;
      els.recentAttempts.appendChild(item);
    });
  }

  function renderWeaknesses() {
    els.weaknessList.innerHTML = "";
    const wrong = state.attempts.filter((attempt) => !attempt.correct);
    const counts = new Map();
    wrong.forEach((attempt) => {
      (attempt.concepts || []).forEach((concept) => counts.set(concept, (counts.get(concept) || 0) + 1));
    });
    const ranked = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
    if (!ranked.length) {
      els.weaknessList.innerHTML = `<div class="weakness-pill">還沒有明顯弱點</div>`;
      return;
    }
    ranked.forEach(([concept, count]) => {
      const pill = document.createElement("div");
      pill.className = "weakness-pill";
      pill.textContent = `${concept}: ${count} 次錯題`;
      els.weaknessList.appendChild(pill);
    });
  }

  function renderQuestion() {
    if (!state.questions.length) {
      els.questionCard.innerHTML = `<div class="empty">目前沒有題目。請先到題庫頁匯入 JSON。</div>`;
      return;
    }

    const filteredQuestions = getFilteredQuestions();
    if (!filteredQuestions.length) {
      els.questionCard.innerHTML = `<div class="empty">目前篩選沒有符合的題目。請放寬主題、場景、題源或證據等級。</div>`;
      return;
    }

    if (!state.currentQuestionId || !filteredQuestions.some((question) => question.id === state.currentQuestionId)) {
      state.currentQuestionId = filteredQuestions[0].id;
      state.selectedAnswer = null;
      saveState();
    }

    const question = questionById(state.currentQuestionId);

    const latest = latestAttemptFor(question.id);
    const answered = latest && latest.choice === state.selectedAnswer;
    els.questionCard.innerHTML = "";

    const head = document.createElement("div");
    head.className = "tag-row";
    head.innerHTML = `
      <span class="tag topic">${question.topic}. ${question.bucket}</span>
      <span class="tag">${question.scenario}</span>
      <span class="tag">${question.difficulty}</span>
      <span class="tag source-${question.sourceType}">${SOURCE_LABELS[question.sourceType]}</span>
      <span class="tag">${EVIDENCE_LABELS[question.evidenceLevel]}</span>
    `;

    const title = document.createElement("h3");
    title.className = "question-title";
    title.textContent = `QID: ${question.id}`;

    const text = document.createElement("div");
    text.className = "question-text";
    text.textContent = question.question;

    const options = document.createElement("div");
    options.className = "options";
    Object.entries(question.options).forEach(([letter, optionText]) => {
      const button = document.createElement("button");
      button.className = "option";
      if (state.selectedAnswer === letter) button.classList.add("selected");
      if (latest) {
        if (letter === question.answer) button.classList.add("correct");
        if (letter === latest.choice && latest.choice !== question.answer) button.classList.add("wrong");
      }
      button.innerHTML = `<strong>${letter}.</strong> ${escapeHtml(optionText)}`;
      button.addEventListener("click", () => {
        state.selectedAnswer = letter;
        saveState();
        renderQuestion();
        renderPromptPreview();
      });
      options.appendChild(button);
    });

    const actions = document.createElement("div");
    actions.className = "prompt-actions";
    const submit = document.createElement("button");
    submit.className = "button strong";
    submit.textContent = "提交答案";
    submit.addEventListener("click", submitAnswer);
    const ask = document.createElement("button");
    ask.className = "button";
    ask.textContent = "產生問 GPT Prompt";
    ask.addEventListener("click", () => {
      setView("companion");
      renderPromptPreview();
    });
    actions.append(submit, ask);

    els.questionCard.append(head, title, text, options, actions);
    if (latest) els.questionCard.append(renderAnswerPanel(question, latest));
  }

  function renderAnswerPanel(question, latest) {
    const panel = document.createElement("div");
    panel.className = "answer-panel";
    panel.innerHTML = `
      <section>
        <h4>【答案】</h4>
        <p>正確答案：<strong>${question.answer}</strong>。你選：<strong>${latest.choice}</strong>。</p>
      </section>
      <section>
        <h4>【解析】</h4>
        <p>${escapeHtml(question.explanation)}</p>
      </section>
      <section>
        <h4>【官方依據】</h4>
        <ul class="basis-list">
          ${question.officialBasis.map((basis) => `<li><a href="${basis.url}" target="_blank" rel="noreferrer">${escapeHtml(basis.title)}</a>: ${escapeHtml(basis.note)}</li>`).join("")}
        </ul>
      </section>
      <section>
        <h4>【其他選項為什麼錯】</h4>
        <p>A: ${escapeHtml(question.wrong.A)}</p>
        <p>B: ${escapeHtml(question.wrong.B)}</p>
        <p>C: ${escapeHtml(question.wrong.C)}</p>
        <p>D: ${escapeHtml(question.wrong.D)}</p>
      </section>
      <section>
        <h4>【考試判斷規則】</h4>
        <p>${escapeHtml(question.rule)}</p>
      </section>
    `;
    return panel;
  }

  function renderMistakes() {
    els.mistakeList.innerHTML = "";
    const mistakes = [...state.attempts].reverse().filter((attempt) => !attempt.correct);
    if (!mistakes.length) {
      els.mistakeList.innerHTML = `<div class="empty">目前沒有錯題。這很好，但也可能只是還沒開始。</div>`;
      return;
    }
    mistakes.forEach((attempt) => {
      const question = questionById(attempt.questionId);
      const item = document.createElement("div");
      item.className = "mistake-item";
      item.innerHTML = `
        <div class="tag-row">
          <span class="tag topic">${question.topic}. ${question.bucket}</span>
          <span class="tag source-${question.sourceType}">${SOURCE_LABELS[question.sourceType]}</span>
          <span class="tag">${EVIDENCE_LABELS[question.evidenceLevel]}</span>
        </div>
        <strong>${question.id}: ${question.scenario}</strong>
        <p>你選 ${attempt.choice}，正解 ${question.answer}。陷阱：${escapeHtml(question.trap)}</p>
        <p>${escapeHtml(question.rule)}</p>
      `;
      els.mistakeList.appendChild(item);
    });
  }

  function renderLibrary() {
    els.questionTable.innerHTML = "";
    state.questions.forEach((question) => {
      const row = document.createElement("div");
      row.className = "question-row";
      row.innerHTML = `
        <div class="tag-row">
          <span class="tag topic">${question.topic}. ${question.bucket}</span>
          <span class="tag source-${question.sourceType}">${SOURCE_LABELS[question.sourceType]}</span>
          <span class="tag">${EVIDENCE_LABELS[question.evidenceLevel]}</span>
        </div>
        <strong>${question.id}</strong>
        <p>${escapeHtml(question.question)}</p>
      `;
      els.questionTable.appendChild(row);
    });
  }

  function renderPromptPreview() {
    els.gptUrlInput.value = state.gptUrl || "";
    els.learnerContextInput.value = state.learnerContext || "";
    const question = questionById(state.currentQuestionId);
    els.promptPreview.textContent = buildCompanionPrompt(question);
    els.instructionPreview.textContent = COMPANION_INSTRUCTION;
  }

  function buildCompanionPrompt(question) {
    if (!question) return "目前沒有選定題目。";
    const selected = state.selectedAnswer || "(尚未作答)";
    const latest = latestAttemptFor(question.id);
    const historyLine = latest
      ? `最近一次作答：我選 ${latest.choice}，正解是 ${question.answer}，結果是 ${latest.correct ? "答對" : "答錯"}。`
      : `目前選擇：${selected}。正解先不要預設我知道，請依題目情境解釋。`;

    return `我正在準備 Claude Certified Architect - Foundations。

請依照你的 GPT instruction，用繁體中文、直接、實戰的方式解惑。

我的學習弱點摘要：
${state.learnerContext || "(尚未提供)"}

題目來源標籤：
- Source type: ${SOURCE_LABELS[question.sourceType]}
- Evidence level: ${EVIDENCE_LABELS[question.evidenceLevel]}
- Topic: ${question.topic}. ${question.topicName}
- Bucket: ${question.bucket}
- Scenario: ${question.scenario}

題目：
${question.question}

選項：
A. ${question.options.A}
B. ${question.options.B}
C. ${question.options.C}
D. ${question.options.D}

${historyLine}

請回答：
1. 這題真正考的是什麼 production architecture 判斷？
2. 為什麼正解是 ${question.answer}？
3. 如果我選 ${selected}，我的觀念可能卡在哪裡？
4. 官方依據屬於 official explicit 還是 official inferred？
5. 用一句話給我下次判斷規則。

請不要提供或聲稱任何外洩正式考題。`;
  }

  function handleImport() {
    try {
      const parsed = JSON.parse(els.importBox.value);
      const incoming = Array.isArray(parsed) ? parsed : parsed.questions;
      if (!Array.isArray(incoming)) throw new Error("JSON 必須是題目陣列或 { questions: [...] }。");
      incoming.forEach(validateQuestion);
      const existingIds = new Set(state.questions.map((question) => question.id));
      const merged = [...state.questions];
      incoming.forEach((question) => {
        const normalized = normalizeQuestion(question);
        const index = merged.findIndex((item) => item.id === normalized.id);
        if (index >= 0) merged[index] = normalized;
        if (index < 0 && !existingIds.has(normalized.id)) merged.push(normalized);
      });
      state.questions = merged;
      saveState();
      els.importMessage.textContent = `已匯入 ${incoming.length} 題。`;
      els.importBox.value = "";
      renderAll();
    } catch (error) {
      els.importMessage.textContent = error.message;
    }
  }

  function validateQuestion(question) {
    const required = ["id", "topic", "topicName", "bucket", "scenario", "difficulty", "sourceType", "evidenceLevel", "question", "options", "answer", "explanation", "officialBasis", "wrong", "rule"];
    required.forEach((key) => {
      if (!(key in question)) throw new Error(`題目缺少欄位：${key}`);
    });
    ["A", "B", "C", "D"].forEach((letter) => {
      if (!question.options[letter]) throw new Error(`${question.id} 缺少選項 ${letter}`);
      if (!question.wrong[letter]) throw new Error(`${question.id} 缺少錯選解析 ${letter}`);
    });
    if (!["A", "B", "C", "D"].includes(question.answer)) throw new Error(`${question.id} answer 必須是 A/B/C/D`);
  }

  function normalizeQuestion(question) {
    return {
      ...question,
      sourceType: question.sourceType || "ai_draft",
      evidenceLevel: question.evidenceLevel || "needs_review",
      officialBasis: question.officialBasis || [],
      concepts: question.concepts || [],
      trap: question.trap || ""
    };
  }

  function exportData() {
    const payload = {
      exportedAt: new Date().toISOString(),
      questions: state.questions,
      attempts: state.attempts,
      learnerContext: state.learnerContext
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "claude-architect-trainer-export.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  function resetDemo() {
    state = structuredClone(DEFAULT_STATE);
    saveState();
    renderAll();
    showToast("已重置示範資料。");
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      showToast("已複製。");
    } catch {
      showToast("瀏覽器不允許自動複製，請手動選取文字。");
    }
  }

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function renderAll() {
    renderFilters();
    renderDashboard();
    renderQuestion();
    renderMistakes();
    renderLibrary();
    renderPromptPreview();
  }

  function bindEvents() {
    els.navItems.forEach((item) => item.addEventListener("click", () => setView(item.dataset.view)));
    [els.topicFilter, els.scenarioFilter, els.sourceFilter, els.evidenceFilter].forEach((select) => {
      select.addEventListener("change", () => {
        pickNextQuestion();
      });
    });
    els.nextQuestionBtn.addEventListener("click", pickNextQuestion);
    els.importBtn.addEventListener("click", handleImport);
    els.exportBtn.addEventListener("click", exportData);
    els.resetDemoBtn.addEventListener("click", resetDemo);
    els.gptUrlInput.addEventListener("input", () => {
      state.gptUrl = els.gptUrlInput.value.trim();
      saveState();
    });
    els.learnerContextInput.addEventListener("input", () => {
      state.learnerContext = els.learnerContextInput.value;
      saveState();
      renderPromptPreview();
    });
    els.copyPromptBtn.addEventListener("click", () => copyText(els.promptPreview.textContent));
    els.copyInstructionBtn.addEventListener("click", () => copyText(COMPANION_INSTRUCTION));
    els.openGptBtn.addEventListener("click", () => {
      if (!state.gptUrl) {
        showToast("先貼上你的 GPT 連結。");
        return;
      }
      copyText(els.promptPreview.textContent);
      window.open(state.gptUrl, "_blank", "noopener,noreferrer");
    });
  }

  bindEvents();
  if (!state.currentQuestionId && state.questions[0]) state.currentQuestionId = state.questions[0].id;
  renderAll();
}());
