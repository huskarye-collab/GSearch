# GSearch

A minimalist, Google-inspired search homepage branded as GSearch. The starter uses Gemini with Google Search grounding through a Cloudflare Worker.

## Files
- index.html — homepage and search results UI.
- worker.js — Cloudflare Worker API route for Gemini search.

## Deploy to Cloudflare
1. Create a Cloudflare Worker.
2. Add worker.js as the Worker entry point.
3. Add index.html as a static asset and configure the ASSETS binding to serve it.
4. In Worker Settings → Variables and Secrets, add a secret named GEMINI_API_KEY.
5. Deploy and test a search.

The Worker uses Gemini 2.5 Flash with Google Search grounding. API availability and model access depend on your Google AI account.

## AI Overview contributors
The interface lists the requested contributors: Claude, GPT, Grok, Gemini, Qwen, Meta AI, DeepSeek, Google Assistant, Siri (iOS), GPT-5, GPT-4, and GPT-3.

Important: only Gemini is connected in this starter. The other names are planned contributors, not working integrations. Each needs a supported, authorized API or service integration. Siri and Google Assistant are not general-purpose public text-generation APIs. No results from these providers are fabricated.

Never put API keys in index.html or commit them to GitHub. Store them as Cloudflare Worker secrets.
