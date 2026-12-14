# GSearch

A Google-inspired search homepage with a multi-model AI Overview.

## Cloudflare setup
Deploy this Worker with the `ASSETS` binding serving `index.html`. Add API credentials as **Worker secrets**, never in browser code or GitHub.

Required secrets for all API-capable contributors:
- `GEMINI_API_KEY` — Gemini + Google Search grounding; DeepMind is represented by this same Gemini response, not a duplicate call
- `SOUDE` — Soude combines Gemini + OpenAI; it uses the existing `GEMINI_API_KEY` and `OPENAI_API_KEY`, not a separate provider key
- `OPENAI_API_KEY` — GPT and GPT-5
- `DASHSCOPE_API_KEY` — Qwen
- `QWEN_API_URL` — normal text variable containing your DashScope/Model Studio compatible-mode chat-completions URL
- `META_MODEL_API_KEY` — Meta AI (Muse Spark) and Meta Muse (Muse Wonder)
- `NVIDIA_API_KEY` — NVIDIA AI 1 via NVIDIA NIM

Optional model overrides:
- `SOUDE_SYNTHESIS_MODEL` (optional; defaults to `GPT_MODEL` or `gpt-6.1-sol`)
- `GPT_MODEL` (default `gpt-6.1-sol`)
- `GPT5_MODEL` (default `gpt-5.6`)
- `CLAUDE_MODEL` (default `claude-sonnet-5`)
- `QWEN_MODEL` (default `qwen-plus`)
- `META_MODEL` (default `muse-spark-1.3`)
- `META_MUSE_MODEL` (default `muse-wonder-1.0`)
- `NVIDIA_MODEL` (default `meta/llama-3.3-70b-instruct`)
- `DEEPSEEK_MODEL` (default `deepseek-flash`)

Model availability depends on each provider account and may change. Each search sends requests to configured models; API providers may charge for usage. Ask a parent/guardian to help review provider terms and any billing before enabling paid API usage.

## Contributors
- DeepMind is represented through the Gemini API because Gemini is a Google DeepMind model family. GSearch does not send a duplicate second request or pretend it is a separate API.
- Claude, Siri, and Google Assistant are not included.

## API
- `POST /api/search` runs configured model contributors in parallel.
- `GET /api/providers` reports which credentials/endpoints are configured without exposing secret values.

A configured key does not prove the provider is working; verify with a real API request. No API keys belong in `index.html` or this repository.
