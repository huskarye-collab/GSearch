const PROVIDERS = [
 {name:"GPT",key:"OPENAI_API_KEY",kind:"openai",modelEnv:"GPT_MODEL",model:"gpt-6.1-sol"},
 {name:"Mistral",key:"MISTRAL_API_KEY",kind:"openai-compatible",url:"https://api.mistral.ai/v1/chat/completions",modelEnv:"MISTRAL_MODEL",model:"mistral-large-latest"},
 {name:"Cloudflare Workers AI",kind:"cloudflare-ai",model:"@cf/zai-org/glm-4.7-flash"},
 {name:"OpenRouter",key:"OPENROUTER_API_KEY",kind:"openai-compatible",url:"https://openrouter.ai/api/v1/chat/completions",modelEnv:"OPENROUTER_MODEL",model:"openrouter/free"},
 {name:"Cohere",key:"COHERE_API_KEY",kind:"cohere",url:"https://api.cohere.com/v2/chat",modelEnv:"COHERE_MODEL",model:"command-r7b-12-2024"},
 {name:"Meta AI",key:"META_MODEL_API_KEY",kind:"openai-compatible",url:"https://api.meta.ai/v1/chat/completions",modelEnv:"META_MODEL",model:"muse-spark-1.3"},
 {name:"Meta Muse",key:"META_MODEL_API_KEY",kind:"openai-compatible",url:"https://api.meta.ai/v1/chat/completions",modelEnv:"META_MUSE_MODEL",model:"muse-wonder-1.0"},
 {name:"NVIDIA AI 1",key:"NVIDIA_API_KEY",kind:"openai-compatible",url:"https://integrate.api.nvidia.com/v1/chat/completions",modelEnv:"NVIDIA_MODEL",model:"meta/llama-3.3-70b-instruct"},
 {name:"DeepSeek",key:"DEEPSEEK_API_KEY",kind:"openai-compatible",url:"https://api.deepseek.com/chat/completions",modelEnv:"DEEPSEEK_MODEL",model:"deepseek-flash"},
 {name:"GPT-5",key:"OPENAI_API_KEY",kind:"openai",modelEnv:"GPT5_MODEL",model:"gpt-5.6"}
];
export default {
 async fetch(request,env) {
  const url=new URL(request.url);
  if(url.pathname==="/api/search"&&request.method==="POST")return handleSearch(request,env);
  if(url.pathname==="/api/providers"&&request.method==="GET")return json({providers:PROVIDERS.map(p=>({name:p.name,configured:p.kind==="cloudflare-ai"?Boolean(env.AI):Boolean(env[p.key]&&(!p.urlEnv||env[p.urlEnv]) )})).concat([{name:"Gemini",configured:Boolean(env.GEMINI_API_KEY)},{name:"DeepMind",configured:Boolean(env.GEMINI_API_KEY),aliasOf:"Gemini"}])});
  if(env.ASSETS)return env.ASSETS.fetch(request);
  if(url.pathname==="/"||url.pathname==="/index.html")return new Response("GSearch assets are not configured. Bind index.html as ASSETS in Cloudflare.",{headers:{"content-type":"text/plain;charset=UTF-8"}});
  return new Response("Not found",{status:404});
 }
};
async function handleSearch(request,env){
 try{
  const body=await request.json(),query=String(body.query||"").trim().slice(0,1000);
  if(!query)return json({error:"Enter a search query."},400);
  const prompt="You are contributing to a multi-model search overview. Answer the user's search query accurately and concisely. Clearly state uncertainty and do not invent sources. Query: "+query;
  const jobs=PROVIDERS.map(p=>callProvider(p,env,prompt));
  jobs.push(callGemini(env,prompt));
  const settled=await Promise.all(jobs);
  const contributors=settled.map(x=>({name:x.name,status:x.status,text:x.text||"",error:x.error||""}));
  const gemini=settled.find(x=>x.name==="Gemini");
  const deepmind=gemini?.status==="Connected"
   ? {name:"DeepMind",status:"Shared Gemini connection",text:"Google DeepMind's Gemini model is represented by the Gemini response above. It is not called a second time."}
   : {name:"DeepMind",status:"Uses Gemini connection",text:"Google DeepMind's Gemini models are accessed through the Gemini API. Configure GEMINI_API_KEY to enable this contributor."};
  const successful=contributors.filter(x=>x.status==="Connected"&&x.text);
  const overview=successful.length?successful.map(x=>x.name+": "+x.text).join("\n\n"):"No AI provider returned a response. Add the required Cloudflare secrets and check each provider's model access.";
  return json({overview,sources:gemini?.sources||[],contributors:[...contributors,deepmind]});
 }catch(e){return json({error:e.message||"Unexpected server error."},500)}
}

async function callProvider(p,env,prompt){
 const key=env[p.key];if(p.kind!=="cloudflare-ai"&&!key)return {name:p.name,status:"Needs API secret",error:"Add "+p.key+" in Cloudflare Worker secrets."};
 try{
  const model=env[p.modelEnv]||p.model;
  let response,data,text;
  if(p.kind==="cloudflare-ai"){
   if(!env.AI)return {name:p.name,status:"Needs AI binding",error:"Add the Cloudflare AI binding named AI to this Worker."};
   const result=await env.AI.run(model,{messages:[{role:"user",content:prompt}]});
   text=result.response||result.result||"";
  }else if(p.kind==="cohere"){
   response=await fetch("https://api.cohere.com/v2/chat",{method:"POST",headers:{"content-type":"application/json",authorization:"Bearer "+key},body:JSON.stringify({model,messages:[{role:"user",content:prompt}],max_tokens:500})});
   data=await response.json();text=(data.message?.content||[]).filter(x=>x.type==="text").map(x=>x.text).join("\n");
  }else if(p.kind==="anthropic"){
   response=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"content-type":"application/json","x-api-key":key,"anthropic-version":"2023-06-01"},body:JSON.stringify({model,max_tokens:500,messages:[{role:"user",content:prompt}]})});
   data=await response.json();text=(data.content||[]).filter(x=>x.type==="text").map(x=>x.text).join("\n");
  }else if(p.kind==="openai"){
   response=await fetch("https://api.openai.com/v1/responses",{method:"POST",headers:{"content-type":"application/json",authorization:"Bearer "+key},body:JSON.stringify({model,input:prompt,max_output_tokens:500})});
   data=await response.json();text=data.output_text||(data.output||[]).flatMap(o=>o.content||[]).map(c=>c.text||"").join("\n");
  }else{
   let endpoint=p.url||(env[p.urlEnv]||"").replace(/\/$/,"");
   if(!endpoint)return {name:p.name,status:"Needs endpoint",error:"Set "+p.urlEnv+" to your Model Studio compatible-mode endpoint URL."};
   if(!endpoint.endsWith("/chat/completions"))endpoint+="/chat/completions";
   response=await fetch(endpoint,{method:"POST",headers:{"content-type":"application/json",authorization:"Bearer "+key},body:JSON.stringify({model,messages:[{role:"user",content:prompt}],max_tokens:500})});
   data=await response.json();text=data.choices?.[0]?.message?.content||"";
  }
  if(response&&!response.ok)return {name:p.name,status:"API error",error:data.error?.message||data.error?.type||("HTTP "+response.status)};
  return {name:p.name,status:text?"Connected":"Empty response",text:text||"The provider returned no text."};
 }catch(e){return {name:p.name,status:"Connection error",error:e.message}}
}
async function callGemini(env,prompt){
 if(!env.GEMINI_API_KEY)return {name:"Gemini",status:"Needs API secret",error:"Add GEMINI_API_KEY in Cloudflare Worker secrets."};
 try{
  const r=await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key="+encodeURIComponent(env.GEMINI_API_KEY),{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({contents:[{parts:[{text:prompt}]}],tools:[{google_search:{}}]})});
  const d=await r.json();if(!r.ok)return {name:"Gemini",status:"API error",error:d.error?.message||"Gemini request failed."};
  const text=(d.candidates?.[0]?.content?.parts||[]).map(x=>x.text||"").join("\n").trim();
  const chunks=d.candidates?.[0]?.groundingMetadata?.groundingChunks||[];
  const sources=chunks.map(x=>x.web).filter(x=>x?.uri).map(x=>({title:x.title||x.uri,url:x.uri}));
  return {name:"Gemini",status:text?"Connected":"Empty response",text,sources};
 }catch(e){return {name:"Gemini",status:"Connection error",error:e.message}}
}
function json(value,status=200){return new Response(JSON.stringify(value),{status,headers:{"content-type":"application/json;charset=UTF-8","cache-control":"no-store"}});}
