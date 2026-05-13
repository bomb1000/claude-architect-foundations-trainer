# Claude Architect Foundations Trainer

這是一個本機可直接開啟的刷題 Web App，用來準備 Claude Certified Architect - Foundations。

## 目前功能

- 依五大主題刷題。
- 明確標記題源：官方公開題、官方 Exam Guide 改寫題、官方文件仿真題、群組審核題、AI 草稿題。
- 顯示題目解析、官方依據、錯選原因與考試判斷規則。
- 本機保存作答紀錄、正確率、主題覆蓋率與錯題。
- 可匯入 / 匯出 JSON 題庫。
- 可產生一鍵問 GPT 的 prompt，搭配自己的 ChatGPT 帳號與 GPT 使用。
- 內附可貼到 GPT Builder 的答疑 GPT instructions。

## 使用方式

直接開啟：

```text
index.html
```

或在這個資料夾啟動本機伺服器：

```bash
python3 -m http.server 5173
```

然後開啟：

```text
http://localhost:5173
```

## 建議工作流

1. 在 App 裡刷題。
2. 答錯或看不懂時，到 `GPT 答疑` 頁。
3. 貼上你建立的答疑 GPT 連結。
4. 按「複製目前題目 Prompt」或「打開答疑 GPT」。
5. 用自己的 ChatGPT 帳號額度深度問答。
6. App 繼續保存刷題進度與錯題。

## 之後可以升級

- Supabase 登入與雲端同步。
- 群組排行榜與團隊進度。
- Chrome 插件：把 prompt 自動送到 GPT，並把 GPT 生成題目匯回 App。
- GPT Actions：讓 GPT 直接讀寫 App 的錯題與弱點摘要。
