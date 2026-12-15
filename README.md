# GSearch

A Google-inspired search homepage with a multi-model AI Overview.

## Cloudflare setup
Deploy this Worker with the `ASSETS` binding serving `index.html`. Add API credentials as **Worker secrets**, never in browser code or GitHub.

Required secrets for all API-capable contributors:
- `GEMINI_API_KEY` — Gemini + Google Search grounding; DeepMind is represented by this same Gemini response, not a duplicate call
- `OPENAI_API_KEY` — GPT and GPT-5
- `MISTRAL_API_KEY` — Mistral AI
- `OPENROUTER_API_KEY` — OpenRouter (automatic free-model routing; free limits apply)
- `COHERE_API_KEY` — Cohere (free trial key; limited monthly calls)
- `DEEPSEEK_API_KEY` — DeepSeek
- `META_MODEL_API_KEY` — Meta AI (Muse Spark) and Meta Muse (Muse Wonder)
- `NVIDIA_API_KEY` — NVIDIA AI 1 via NVIDIA NIM

Optional model overrides:
- `GPT_MODEL` (default `gpt-6.1-sol`)
- `GPT5_MODEL` (default `gpt-5.6`)
- `OPENROUTER_MODEL` (default `openrouter/free`)
- `COHERE_MODEL` (default `command-r7b-12-2024`)
- `META_MODEL` (default `muse-spark-1.3`)
- `META_MUSE_MODEL` (default `muse-wonder-1.0`)
- `NVIDIA_MODEL` (default `meta/llama-3.3-70b-instruct`)
- `DEEPSEEK_MODEL` (default `deepseek-flash`)

Model availability depends on each provider account and may change. Each search sends requests to configured models; API providers may charge for usage. Ask a parent/guardian to help review provider terms and any billing before enabling paid API usage.

## Contributors
- DeepMind is represented through the Gemini API because Gemini is a Google DeepMind model family. GSearch does not send a duplicate second request or pretend it is a separate API.
- Mistral replaces Claude. Cloudflare Workers AI, OpenRouter, and Cohere are the three free-access replacements for Groq, Cerebras, and Together AI. Soude, Siri, and Google Assistant are not included.

## Mistral
- Uses the official Mistral chat-completions endpoint with the `mistral-large-latest` model by default. See [Mistral's API documentation](https://docs.mistral.ai/api/endpoint/chat).

## Cloudflare Workers AI binding
- Add a Workers AI binding named `AI` in the Worker settings (or configure it in `wrangler.toml`). The default model is `@cf/zai-org/glm-4.7-flash`. Cloudflare's free allocation is 10,000 Neurons per day; some models require paid access.

## Free-tier notes
- OpenRouter free model variants are rate-limited. Its current free plan documents 20 requests per minute and 50 requests per day for `:free` model variants; automatic routing uses `openrouter/free`.
- Cohere trial keys are free but limited; Cohere documents 1,000 API calls per month for trial keys.
- Free access, limits, and model availability can change. None of these options is unlimited.

## API
- `POST /api/search` runs configured model contributors in parallel.
- `GET /api/providers` reports which credentials/endpoints are configured without exposing secret values.

A configured key does not prove the provider is working; verify with a real API request. No API keys belong in `index.html` or this repository.
