const {safe}=require('./_safe');
module.exports=async(req,res)=>{const u=req.query.u;if(!await safe(u))return res.status(400).end();
try{const r=await fetch(u,{headers:{'user-agent':'Mozilla/5.0','referer':new URL(u).origin+'/'},signal:AbortSignal.timeout(9000)});
const t=r.headers.get('content-type')||'';if(!r.ok||!t.startsWith('image/')||t.includes('svg'))return res.status(415).end();
const b=Buffer.from(await r.arrayBuffer());if(b.length>4.2e6)return res.status(413).end();
res.setHeader('content-type',t);res.setHeader('cache-control','public,max-age=86400');res.end(b)}catch{res.status(502).end()}};
