const {safe}=require('./_safe');
const un=s=>(s||'').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#0?39;|&#x27;|&apos;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').trim();
module.exports=async(req,res)=>{
const u=req.query.url;
if(!await safe(u))return res.status(400).json({error:'URL অবৈধ বা অনুমোদিত নয়'});
let h;
try{const r=await fetch(u,{headers:{'user-agent':'Mozilla/5.0 (compatible; NewsCardBot/1.0)','accept-language':'bn,en;q=0.8'},signal:AbortSignal.timeout(9000)});
if(!r.ok)return res.status(502).json({error:'সাইট '+r.status+' দিয়েছে (ব্লক/পেওয়াল হতে পারে)'});
h=(await r.text()).slice(0,800000)}catch(e){return res.status(502).json({error:'সাইটে পৌঁছানো যায়নি'})}
const meta=k=>{const t=h.match(new RegExp('<meta\\b[^>]*(?:property|name)=["\']'+k+'["\'][^>]*>','i'));if(!t)return'';const c=t[0].match(/content=(?:"([^"]*)"|'([^']*)')/i);return c?un(c[1]??c[2]):''};
const ld=[...h.matchAll(/<script[^>]*ld\+json[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]).join('\n');
const ldImg=[...ld.matchAll(/"image"\s*:\s*(?:\[\s*)?(?:\{[^}]*?"url"\s*:\s*)?"([^"]+)"/g)].map(m=>m[1].replace(/\\\//g,'/'));
const body=[...h.matchAll(/<img[^>]+src=["']([^"']+)["']/gi)].map(m=>m[1]).filter(s=>/\.(jpe?g|png|webp)/i.test(s)&&!/logo|icon|avatar|sprite/i.test(s)).slice(0,6);
const images=[...new Set([meta('og:image'),meta('twitter:image'),...ldImg,...body].filter(Boolean).map(s=>{try{return new URL(un(s),u).href}catch{return''}}).filter(s=>/^https?:/.test(s)))].slice(0,8);
const h1=(h.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)||[])[1],tt=(h.match(/<title[^>]*>([\s\S]*?)<\/title>/i)||[])[1];
const title=meta('og:title')||meta('twitter:title')||un((h1||'').replace(/<[^>]+>/g,''))||un(tt);
const date=meta('article:published_time')||meta('og:article:published_time')||((ld.match(/"datePublished"\s*:\s*"([^"]+)"/)||[])[1])||'';
const site=meta('og:site_name')||new URL(u).hostname.replace(/^www\./,'');
if(!title&&!images.length)return res.status(422).json({error:'তথ্য পাওয়া যায়নি (JavaScript-রেন্ডার্ড পেজ হতে পারে)'});
res.setHeader('cache-control','s-maxage=300');
res.json({title,site,date,images})};
