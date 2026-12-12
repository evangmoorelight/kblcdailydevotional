// Vercel serverless function: secure KBLC admin login + GitHub publishing.
const crypto = require('crypto');

const COOKIE = 'kblc_admin_session';
const SESSION_SECONDS = 8 * 60 * 60;
const attempts = globalThis.__kblcLoginAttempts || (globalThis.__kblcLoginAttempts = new Map());
const analyticsCache = globalThis.__kblcAnalyticsCache || (globalThis.__kblcAnalyticsCache = new Map());

function send(res, status, data, extraHeaders={}) {
  res.statusCode = status;
  res.setHeader('Content-Type','application/json; charset=utf-8');
  res.setHeader('Cache-Control','no-store, max-age=0');
  for (const [k,v] of Object.entries(extraHeaders)) res.setHeader(k,v);
  res.end(JSON.stringify(data));
}
function safeEqual(a,b) {
  const aa=Buffer.from(String(a)); const bb=Buffer.from(String(b));
  return aa.length===bb.length && crypto.timingSafeEqual(aa,bb);
}
function sign(value, secret) {
  return crypto.createHmac('sha256',secret).update(value).digest('base64url');
}
function cookieOptions(maxAge) {
  return `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;
}
function issueCookie(secret) {
  const payload=Buffer.from(JSON.stringify({exp:Math.floor(Date.now()/1000)+SESSION_SECONDS,nonce:crypto.randomBytes(16).toString('hex')})).toString('base64url');
  const value=payload+'.'+sign(payload,secret);
  return `${COOKIE}=${value}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${SESSION_SECONDS}`;
}
function readCookie(req, secret) {
  const raw=req.headers.cookie||'';
  const part=raw.split(';').map(x=>x.trim()).find(x=>x.startsWith(COOKIE+'='));
  if(!part)return false;
  const value=decodeURIComponent(part.slice(COOKIE.length+1));
  const dot=value.lastIndexOf('.');
  if(dot<1)return false;
  const payload=value.slice(0,dot),sig=value.slice(dot+1);
  if(!safeEqual(sig,sign(payload,secret)))return false;
  try { const p=JSON.parse(Buffer.from(payload,'base64url').toString('utf8')); return Number(p.exp)>Math.floor(Date.now()/1000); }
  catch(_){return false;}
}
function sameOrigin(req) {
  const origin=req.headers.origin;
  if(!origin)return true;
  try { return new URL(origin).host===String(req.headers.host||''); } catch(_){return false;}
}
function parseBody(req) {
  // Vercel may already have parsed JSON request bodies.
  if (req.body && typeof req.body === 'object') return Promise.resolve(req.body);
  if (typeof req.body === 'string' && req.body.length) {
    try { return Promise.resolve(JSON.parse(req.body)); }
    catch (_) { return Promise.reject(new Error('Invalid JSON request.')); }
  }
  return new Promise((resolve,reject)=>{
    let raw='';
    req.on('data',chunk=>{raw+=chunk;if(raw.length>5_000_000){reject(new Error('Request is too large.'));req.destroy();}});
    req.on('end',()=>{try{resolve(JSON.parse(raw||'{}'));}catch(_){reject(new Error('Invalid JSON request.'));}});
    req.on('error',reject);
  });
}
function requiredEnv() {
  const names=['ADMIN_PASSWORD','SESSION_SECRET','GITHUB_TOKEN','GITHUB_OWNER','GITHUB_REPO'];
  const missing=names.filter(n=>!process.env[n]);
  if(missing.length)throw new Error('Vercel environment variables are missing: '+missing.join(', '));
  if(process.env.ADMIN_PASSWORD.length<16)throw new Error('ADMIN_PASSWORD must be at least 16 characters.');
  if(process.env.SESSION_SECRET.length<32)throw new Error('SESSION_SECRET must be at least 32 characters.');
}
async function githubRequest(url, options={}) {
  const r=await fetch(url,{
    ...options,
    headers:{
      'Accept':'application/vnd.github+json',
      'Authorization':'Bearer '+process.env.GITHUB_TOKEN,
      'X-GitHub-Api-Version':'2022-11-28',
      'User-Agent':'KBLC-Secure-Publisher',
      ...(options.headers||{})
    }
  });
  const data=await r.json().catch(()=>({}));
  if(!r.ok) {
    const message=data.message||('GitHub API returned '+r.status);
    const err=new Error(message);err.status=r.status;throw err;
  }
  return data;
}
function repoConfig() {
  const owner=process.env.GITHUB_OWNER,repo=process.env.GITHUB_REPO;
  const branch=process.env.GITHUB_BRANCH||'main';
  const path=(process.env.GITHUB_PATH||'devotionals.json').replace(/^\/+|\/+$/g,'');
  const api=`https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${path.split('/').map(encodeURIComponent).join('/')}`;
  return {branch,path,api};
}
async function readPublished() {
  const {branch,api}=repoConfig();
  try {
    const file=await githubRequest(api+'?ref='+encodeURIComponent(branch));
    const decoded=Buffer.from(file.content||'','base64').toString('utf8');
    const parsed=JSON.parse(decoded);
    return {devotionals:Array.isArray(parsed)?parsed:(parsed.devotionals||[]),sha:file.sha};
  } catch(err) {
    if(err.status===404)return {devotionals:[],sha:null};
    throw err;
  }
}
function validateEntries(value) {
  if(!Array.isArray(value))throw new Error('The devotional list is invalid.');
  if(value.length>300)throw new Error('The website file is limited to 300 devotionals per publish.');
  const seen=new Set();
  const clean=value.map((e,i)=>{
    if(!e||typeof e!=='object')throw new Error('Invalid devotional at position '+(i+1)+'.');
    const id=String(e.id||'').trim(),title=String(e.title||'').trim(),description=String(e.description||'').trim();
    if(!id||id.length>120||seen.has(id))throw new Error('Each devotional needs a unique ID.');
    if(!title||title.length>160)throw new Error('Each devotional title must be 1–160 characters.');
    if(!description||description.length>30000)throw new Error('Each devotional message must be 1–30,000 characters.');
    seen.add(id);
    const date=new Date(e.published_at);
    if(!Number.isFinite(date.getTime()))throw new Error('A devotional has an invalid publication date.');
    let image_url='';
    if(e.image_url){try{const u=new URL(e.image_url);if(!['https:','http:'].includes(u.protocol))throw 0;image_url=u.href;}catch(_){throw new Error('A devotional image must use a valid http or https URL.');}}
    return {id,title,published_at:date.toISOString(),description,image_url,published:true,updated_at:new Date().toISOString()};
  });
  const payload={version:1,updated_at:new Date().toISOString(),devotionals:clean};
  const json=JSON.stringify(payload,null,2);
  if(Buffer.byteLength(json,'utf8')>900000)throw new Error('Published content is too large for the GitHub file limit. Reduce image-free text or the number of entries.');
  return json;
}
module.exports = async function handler(req,res) {
  res.setHeader('Cache-Control','no-store, max-age=0');
  try {
    requiredEnv();
    if(!sameOrigin(req))return send(res,403,{error:'Cross-site request blocked.'});
    const secret=process.env.SESSION_SECRET;
    if(req.method==='GET') {
      if(!readCookie(req,secret))return send(res,401,{error:'Please sign in.'});
      const live=await readPublished();
      return send(res,200,{ok:true,devotionals:live.devotionals});
    }
    if(req.method!=='POST')return send(res,405,{error:'Method not allowed.'},{Allow:'GET, POST'});
    const body=await parseBody(req);
    if(body.action==='login') {
      const ip=String(req.headers['x-forwarded-for']||'unknown').split(',')[0].trim();
      const now=Date.now(),record=attempts.get(ip)||{count:0,start:now,blockedUntil:0};
      if(record.blockedUntil>now)return send(res,429,{error:'Too many sign-in attempts. Wait 15 minutes and try again.'});
      if(now-record.start>15*60*1000){record.count=0;record.start=now;record.blockedUntil=0;}
      const supplied=crypto.createHash('sha256').update(String(body.password||'')).digest();
      const expected=crypto.createHash('sha256').update(process.env.ADMIN_PASSWORD).digest();
      if(!crypto.timingSafeEqual(supplied,expected)) {
        record.count++;if(record.count>=8)record.blockedUntil=now+15*60*1000;
        attempts.set(ip,record);
        return send(res,401,{error:'Incorrect administrator password.'});
      }
      attempts.delete(ip);
      const live=await readPublished();
      return send(res,200,{ok:true,devotionals:live.devotionals},{'Set-Cookie':issueCookie(secret)});
    }
    if(body.action==='logout')return send(res,200,{ok:true},{'Set-Cookie':cookieOptions(0)});
    if(body.action==='upload-image') {
      if(!readCookie(req,secret))return send(res,401,{error:'Your session expired. Sign in again.'});
      const encoded=String(body.imageBase64||'');
      if(!encoded || encoded.length>4_200_000 || !/^[A-Za-z0-9+/]+={0,2}$/.test(encoded))
        return send(res,400,{error:'The image is missing or too large. Please try a smaller photo.'});
      const bytes=Buffer.from(encoded,'base64');
      if(!bytes.length || bytes.length>3*1024*1024)
        return send(res,400,{error:'Please upload an image smaller than 3 MB after resizing.'});
      const mime=String(body.imageMimeType||'');
      const extensions={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/gif':'gif'};
      const ext=extensions[mime];
      if(!ext)return send(res,400,{error:'Use a JPG, PNG, WEBP or GIF image.'});
      const {branch}=repoConfig();
      const imagePath=(process.env.GITHUB_IMAGE_PATH||'images/devotionals').replace(/^\/+|\/+$/g,'');
      const filename='kblc-'+Date.now()+'-'+crypto.randomBytes(4).toString('hex')+'.'+ext.toLowerCase();
      const api=`https://api.github.com/repos/${encodeURIComponent(process.env.GITHUB_OWNER)}/${encodeURIComponent(process.env.GITHUB_REPO)}/contents/${(imagePath+'/'+filename).split('/').map(encodeURIComponent).join('/')}`;
      const uploaded=await githubRequest(api,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:'Upload KBLC devotional image',content:bytes.toString('base64'),branch})});
      const imageUrl=uploaded.content&&uploaded.content.download_url;
      if(!imageUrl)throw new Error('GitHub uploaded the image but did not return its public URL.');
      return send(res,200,{ok:true,image_url:imageUrl});
    }
    if(body.action==='analytics') {
      if(!readCookie(req,secret))return send(res,401,{error:'Your session expired. Sign in again.'});
      if(!process.env.GOATCOUNTER_API_KEY)return send(res,503,{error:'Analytics is not connected yet. Add GOATCOUNTER_API_KEY in Vercel Environment Variables.'});
      const days=Math.max(1,Math.min(90,Number(body.days)||7));
      const cacheKey=String(days);
      const cached=analyticsCache.get(cacheKey);
      if(cached && Date.now()-cached.at<45000) return send(res,200,{...cached.data,cached:true});
      const end=new Date(); const start=new Date(Date.now()-days*24*60*60*1000);
      // GoatCounter /stats/total does not accept a limit parameter.
      // The hits and category endpoints do support limit.
      const dateParams=new URLSearchParams({start:start.toISOString(),end:end.toISOString()});
      const limitedParams=new URLSearchParams({start:start.toISOString(),end:end.toISOString(),limit:'20'});
      const base='https://kblcdailydevotional.goatcounter.com/api/v0';
      let lastGoatRequest=0;
      const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
      async function goat(path){
        // GoatCounter rate-limits API tokens. Serialize requests and honor its retry hint.
        const wait=Math.max(0,1100-(Date.now()-lastGoatRequest));
        if(wait) await pause(wait);
        for(let attempt=0;attempt<3;attempt++){
          lastGoatRequest=Date.now();
          const response=await fetch(base+path,{headers:{'Authorization':'Bearer '+process.env.GOATCOUNTER_API_KEY,'Content-Type':'application/json','Accept':'application/json'}});
          const data=await response.json().catch(()=>({}));
          if(response.ok) return data;
          const message=data.error||data.message||'GoatCounter returned '+response.status;
          if(response.status===429 && attempt<2){
            const hint=String(message).match(/try again in\s*([0-9.]+)\s*ms/i);
            const retryMs=hint?Math.ceil(Number(hint[1]))+150:1500;
            await pause(Math.max(1100,Math.min(retryMs,10000)));
            continue;
          }
          const error=new Error(message);error.status=response.status;throw error;
        }
      }
      const total=await goat('/stats/total?'+dateParams);
      const hits=await goat('/stats/hits?'+limitedParams);
      const toprefs=await goat('/stats/toprefs?'+limitedParams);
      const browsers=await goat('/stats/browsers?'+limitedParams);
      const systems=await goat('/stats/systems?'+limitedParams);
      const locations=await goat('/stats/locations?'+limitedParams);
      const campaigns=await goat('/stats/campaigns?'+limitedParams);
      const result={ok:true,total,hits,stats:{toprefs,browsers,systems,locations,campaigns},days};
      analyticsCache.set(cacheKey,{at:Date.now(),data:result});
      return send(res,200,result);
    }
    if(body.action==='publish') {
      if(!readCookie(req,secret))return send(res,401,{error:'Your session expired. Sign in again.'});
      const content=validateEntries(body.devotionals);
      const {branch,api}=repoConfig();
      const current=await readPublished();
      const requestBody={message:'Publish KBLC devotionals from secure admin dashboard',content:Buffer.from(content,'utf8').toString('base64'),branch};
      if(current.sha)requestBody.sha=current.sha;
      const result=await githubRequest(api,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(requestBody)});
      return send(res,200,{ok:true,commit:result.commit&&result.commit.sha?result.commit.sha.slice(0,7):'created',deployment:'GitHub commit submitted'});
    }
    return send(res,400,{error:'Unknown admin action.'});
  } catch(err) {
    console.error('KBLC admin API error:',err);
    const status=err.status&&err.status>=400&&err.status<600?err.status:400;
    const message=err.message||'Admin request failed.';
    return send(res,status,{error:message});
  }
};
