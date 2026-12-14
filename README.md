# GSearch

A Google-inspired search homepage with a multi-model AI Overview.

## Cloudflare setup
Deploy this Worker with the `ASSETS` binding serving `index.html`. Add API credentials as **Worker secrets**, never in browser code or GitHub.

Required secrets for all API-capable contributors:
- `GEMINI_API_KEY` — Gemini + Google Search grounding; DeepMind is represented by this same Gemini response, not a duplicate call
- `OPENAI_API_KEY` — GPT and GPT-5
- `MISTRAL_API_KEY` — Mistral AI
- `FIREWORKS_API_KEY` — Fireworks AI (Llama 3.1 8B Instruct)
- `DEEPSEEK_API_KEY` — DeepSeek
- `META_MODEL_API_KEY` — Meta AI (Muse Spark) and Meta Muse (Muse Wonder)
- `NVIDIA_API_KEY` — NVIDIA AI 1 via NVIDIA NIM

Optional model overrides:
- `GPT_MODEL` (default `gpt-6.1-sol`)
- `GPT5_MODEL` (default `gpt-5.6`)
- `FIREWORKS_MODEL` (default `accounts/fireworks/models/llama-v3p1-8b-instruct`)
- `META_MODEL` (default `muse-spark-1.3`)
- `META_MUSE_MODEL` (default `muse-wonder-1.0`)
- `NVIDIA_MODEL` (default `meta/llama-3.3-70b-instruct`)
- `DEEPSEEK_MODEL` (default `deepseek-flash`)

Model availability depends on each provider account and may change. Each search sends requests to configured models; API providers may charge for usage. Ask a parent/guardian to help review provider terms and any billing before enabling paid API usage.

## Contributors
- DeepMind is represented through the Gemini API because Gemini is a Google DeepMind model family. GSearch does not send a duplicate second request or pretend it is a separate API.
- Mistral replaces Claude, and Fireworks AI replaces Cerebras. Soude, Siri, and Google Assistant are not included.

## Mistral
- Uses the official Mistral chat-completions endpoint with the `mistral-large-latest` model by default. See [Mistral's API documentation](https://docs.mistral.ai/api/endpoint/chat).

## API
- `POST /api/search` runs configured model contributors in parallel.
- `GET /api/providers` reports which credentials/endpoints are configured without exposing secret values.

A configured key does not prove the provider is working; verify with a real API request. No API keys belong in `index.html` or this repository.
