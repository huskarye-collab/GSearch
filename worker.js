export default {
 async fetch(request, env) {
  const url = new URL(request.url);
  if (url.pathname === "/api/search" && request.method === "POST") return handleSearch(request, env);
  if (env.ASSETS) return env.ASSETS.fetch(request);
  if (url.pathname === "/" || url.pathname === "/index.html") return new Response("GSearch assets are not configured. Bind index.html as ASSETS in Cloudflare.",{headers:{"content-type":"text/plain;charset=UTF-8"}});
  return new Response("Not found",{status:404});
 }
};
async function handleSearch(request, env) {
 try {
  if (!env.GEMINI_API_KEY) return json({error:"Missing GEMINI_API_KEY secret."},500);
  const body=await request.json(), query=String(body.query||"").trim().slice(0,1000);
  if (!query) return json({error:"Enter a search query."},400);
  const response=await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key="+encodeURIComponent(env.GEMINI_API_KEY),{
   method:"POST",headers:{"content-type":"application/json"},
   body:JSON.stringify({contents:[{parts:[{text:"Answer this web search query clearly and concisely. Query: "+query}]}],tools:[{google_search:{}}]})
  });
  const data=await response.json();
  if(!response.ok) return json({error:data.error?.message||"Gemini request failed."},502);
  const answer=(data.candidates?.[0]?.content?.parts||[]).map(p=>p.text||"").join("\n").trim();
  const chunks=data.candidates?.[0]?.groundingMetadata?.groundingChunks||[];
  const sources=chunks.map(c=>c.web).filter(w=>w?.uri).map(w=>({title:w.title||w.uri,url:w.uri}));
  return json({answer,sources});
 } catch(e) { return json({error:e.message||"Unexpected server error."},500); }
}
function json(value,status=200){return new Response(JSON.stringify(value),{status,headers:{"content-type":"application/json;charset=UTF-8","cache-control":"no-store"}});}
