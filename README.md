# GSearch

A Google-inspired search homepage with a multi-model AI Overview.

## Cloudflare setup
Deploy this Worker with the `ASSETS` binding serving `index.html`. Add API credentials as **Worker secrets**, never in browser code or GitHub.

Required secrets for all currently API-capable contributors:
- `GEMINI_API_KEY` — Gemini + Google Search grounding
- `ANTHROPIC_API_KEY` — Claude
- `OPENAI_API_KEY` — GPT, GPT-5, GPT-4 and GPT-3 model family
- `XAI_API_KEY` — Grok
- `DASHSCOPE_API_KEY` — Qwen
- `QWEN_API_URL` — full DashScope/Model Studio compatible-mode chat-completions URL for your selected region/workspace
- `META_MODEL_API_KEY` — Meta Model API (Muse)
- `DEEPSEEK_API_KEY` — DeepSeek

Optional model overrides:
- `GPT_MODEL` (default `gpt-6.1-sol`)
- `GPT5_MODEL` (default `gpt-5.6`)
- `GPT4_MODEL` (default `gpt-4.1`)
- `GPT3_MODEL` (default `gpt-3.5-turbo`)
- `CLAUDE_MODEL` (default `claude-sonnet-5`)
- `GROK_MODEL` (default `grok-4.7`)
- `QWEN_MODEL` (default `qwen-plus`)
- `META_MODEL` (default `muse-spark-1.3`)
- `DEEPSEEK_MODEL` (default `deepseek-flash`)

The exact model IDs and availability depend on each provider account and may change. Override defaults if your account uses different model IDs. Each search sends a request to every configured model; API providers may charge for usage. Get a parent/guardian's help before enabling paid API billing or adding billing details.

## Contributors that cannot be called as web AI models
- Google Assistant: no general-purpose public answer-generation API for this website workflow.
- Siri (iOS): Siri integrations use Apple-platform app intents; a website cannot invoke Siri as a hosted text model.

These two are clearly shown as unavailable, not falsely reported as connected.

## API
- `POST /api/search` runs all configured model contributors in parallel.
- `GET /api/providers` reports which credentials/endpoints are configured without exposing secret values.

No API keys belong in `index.html` or this repository.
