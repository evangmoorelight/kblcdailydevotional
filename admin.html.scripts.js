
(()=>{
const DB_NAME='kblc-devotional-phone-library',STORE='entries',DB_VERSION=1;let db=null,editingId=null,entries=[];
const $=id=>document.getElementById(id);const today=()=>{const d=new Date();return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10)};$('date').value=today();
function showStatus(message,target='status'){const el=$(target);el.textContent=message;el.classList.add('show')}
function openDB(){return new Promise((resolve,reject)=>{const req=indexedDB.open(DB_NAME,DB_VERSION);req.onupgradeneeded=()=>{const d=req.result;if(!d.objectStoreNames.contains(STORE))d.createObjectStore(STORE,{keyPath:'id'})};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
function tx(mode,action){return new Promise((resolve,reject)=>{const t=db.transaction(STORE,mode),s=t.objectStore(STORE);let req;try{req=action(s)}catch(e){reject(e);return}if(req){req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)}else{t.oncomplete=()=>resolve();t.onerror=()=>reject(t.error)}})}
async function all(){return(await tx('readonly',s=>s.getAll())||[]).sort((a,b)=>String(b.published_at).localeCompare(String(a.published_at)))}
function makeDescription(){const out=[];const scripture=$('scripture').value.trim(),message=$('message').value.trim(),prayer=$('prayer').value.trim();if(scripture)out.push('SCRIPTURE: '+scripture);out.push('MESSAGE:',message);if(prayer)out.push('PRAYER:',prayer);return out.join('\n\n')}
function readForm(published){const date=$('date').value;if(!date)throw new Error('Choose a publication date.');const title=$('title').value.trim(),message=$('message').value.trim();if(!title||!message)throw new Error('Enter a title and today’s message.');return{id:editingId||('kblc-'+Date.now()+'-'+Math.random().toString(36).slice(2,7)),title,published_at:new Date(date+'T12:00:00').toISOString(),description:makeDescription(),image_url:$('image').value.trim(),published:!!published,updated_at:new Date().toISOString()}}
async function save(published){try{const item=readForm(published);const old=entries.find(x=>x.id===item.id);if(old)item.created_at=old.created_at;else item.created_at=new Date().toISOString();await tx('readwrite',s=>s.put(item));editingId=item.id;await refresh();showStatus(published?'Saved on this phone and marked for website publishing. Sign in and tap Publish directly to live website when ready.':'Draft saved on this phone.');}catch(e){showStatus(e.message)}}
function clearForm(){editingId=null;$('devotionalForm').reset();$('date').value=today();$('formHeading').textContent='Write a devotional'}
async function refresh(){entries=await all();$('count').textContent=entries.length+' devotional'+(entries.length===1?'':'s');const root=$('entries');if(!entries.length){root.innerHTML='<div class="empty">No devotionals saved on this phone yet.</div>';return}root.innerHTML=entries.map(e=>`<article class="entry"><strong>${escapeHTML(e.title)}</strong><small>${escapeHTML((e.published_at||'').slice(0,10))} · ${e.published?'Marked for publishing':'Draft'}</small><div class="entry-actions"><button class="btn secondary" data-edit="${escapeHTML(e.id)}">Edit</button><button class="btn secondary" data-toggle="${escapeHTML(e.id)}">${e.published?'Unpublish':'Mark to publish'}</button><button class="btn danger" data-delete="${escapeHTML(e.id)}">Delete</button></div></article>`).join('');root.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>edit(b.dataset.edit));root.querySelectorAll('[data-toggle]').forEach(b=>b.onclick=()=>toggle(b.dataset.toggle));root.querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>remove(b.dataset.delete))}
function escapeHTML(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function edit(id){const e=entries.find(x=>x.id===id);if(!e)return;editingId=id;$('title').value=e.title||'';$('date').value=(e.published_at||today()).slice(0,10);$('image').value=e.image_url||'';const raw=e.description||'';const sec=raw.match(/SCRIPTURE:\s*([\s\S]*?)(?=\n\s*MESSAGE:|$)/i);const msg=raw.match(/MESSAGE:\s*([\s\S]*?)(?=\n\s*PRAYER:|$)/i);const pray=raw.match(/PRAYER:\s*([\s\S]*)$/i);$('scripture').value=sec?sec[1].trim():'';$('message').value=msg?msg[1].trim():raw;$('prayer').value=pray?pray[1].trim():'';$('formHeading').textContent='Edit devotional';window.scrollTo({top:0,behavior:'smooth'})}
async function toggle(id){const e=entries.find(x=>x.id===id);if(!e)return;e.published=!e.published;await tx('readwrite',s=>s.put(e));await refresh()}
async function remove(id){if(!confirm('Delete this devotional from this phone?'))return;await tx('readwrite',s=>s.delete(id));if(editingId===id)clearForm();await refresh()}
function download(name,data){const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000)}
$('saveDraft').onclick=()=>save(false);$('devotionalForm').onsubmit=e=>{e.preventDefault();save(true)};$('clearForm').onclick=clearForm;
$('exportPublic').onclick=()=>{const published=entries.filter(e=>e.published).map(({id,title,published_at,description,image_url})=>({id,title,published_at,description,image_url,published:true})).sort((a,b)=>String(b.published_at).localeCompare(String(a.published_at)));download('devotionals.json',{version:1,updated_at:new Date().toISOString(),devotionals:published});showStatus('Exported '+published.length+' published devotional(s) as a backup.','exportStatus')};
$('importLegacy').onclick=async()=>{if(!confirm('Import your existing public Spreaker text descriptions into this phone library? This is a one-time migration; future publishing will use your direct website system.'))return;showStatus('Connecting to your old devotional archive…','exportStatus');const endpoint='https://api.spreaker.com/v2/shows/7392727/episodes?limit=100';const urls=[endpoint,'https://corsproxy.io/?url='+encodeURIComponent(endpoint),'https://api.allorigins.win/raw?url='+encodeURIComponent(endpoint),'https://api.allorigins.win/get?url='+encodeURIComponent(endpoint)];let data=null;for(const url of urls){try{const r=await fetch(url);if(!r.ok)continue;let d=await r.json();if(typeof d.contents==='string'){try{d=JSON.parse(d.contents)}catch(_){}}if(d.response?.items||d.items){data=d.response?.items||d.items;break}}catch(_){}}if(!data){showStatus('Could not reach the old archive. Try again while online, or continue with new devotionals.','exportStatus');return}let imported=0;for(const ep of data){const description=ep.html_description||ep.description||'';if(!description.trim())continue;const item={id:'legacy-'+String(ep.episode_id||ep.id),title:ep.title||'KBLC Daily Devotional',published_at:ep.published_at||new Date().toISOString(),description,image_url:ep.image_original_url||ep.image_url||'',published:true,legacy_source:'Spreaker archive migration',created_at:new Date().toISOString()};await tx('readwrite',s=>s.put(item));imported++}await refresh();showStatus('Imported '+imported+' written devotional(s) into your phone library. Export the website publishing file to make them public on the new system.','exportStatus')};
$('backupAll').onclick=()=>{download('kblc-phone-backup.json',{version:1,exported_at:new Date().toISOString(),devotionals:entries});showStatus('Full phone-library backup downloaded. Keep a copy somewhere safe.','exportStatus')};
$('restoreFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const d=JSON.parse(await f.text()),arr=Array.isArray(d)?d:(d.devotionals||[]);if(!Array.isArray(arr))throw new Error('The selected JSON file has no devotional list.');for(const item of arr){if(item&&item.id&&item.title)await tx('readwrite',s=>s.put({...item,published:!!item.published}))}await refresh();showStatus('Restored '+arr.length+' devotional record(s) to this phone.','exportStatus')}catch(err){showStatus('Could not restore this file: '+err.message,'exportStatus')}e.target.value=''};

// Secure direct publishing: the browser only talks to this site's protected API.
// No GitHub/Vercel secrets are stored in this page.
let adminSignedIn = false;
async function adminRequest(url, options={}) {
  const response = await fetch(url, {credentials:'same-origin', cache:'no-store', ...options,
    headers:{'Content-Type':'application/json', ...(options.headers||{})}});
  let data={}; try { data=await response.json(); } catch (_) {}
  if(!response.ok) throw new Error(data.error || ('Request failed ('+response.status+')'));
  return data;
}

function imageUploadMessage(message, good=false) {
  const el=$('imageUploadStatus'); el.textContent=message; el.classList.add('show');
  el.style.background=good?'#e9f8ef':'#edf5ff'; el.style.color=good?'#176b39':'#0758b9';
}
async function preparePhoneImage(file) {
  if(!file || !file.type.startsWith('image/')) throw new Error('Please choose an image file.');
  if(file.size > 15*1024*1024) throw new Error('Choose an image smaller than 15 MB.');
  if(!('createImageBitmap' in window)) {
    if(file.size > 1200*1024) throw new Error('This browser cannot resize the photo. Please choose an image under 1.2 MB.');
    return {base64:await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result).split(',')[1]);reader.onerror=()=>reject(new Error('Could not read this photo.'));reader.readAsDataURL(file)}),mimeType:file.type};
  }
  const bitmap=await createImageBitmap(file);
  const scale=Math.min(1,1600/Math.max(bitmap.width,bitmap.height));
  const canvas=document.createElement('canvas'); canvas.width=Math.round(bitmap.width*scale); canvas.height=Math.round(bitmap.height*scale);
  const ctx=canvas.getContext('2d'); ctx.drawImage(bitmap,0,0,canvas.width,canvas.height); bitmap.close();
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',0.82));
  if(!blob) throw new Error('Could not prepare this photo.');
  if(blob.size>3*1024*1024) throw new Error('The resized photo is still too large. Please choose another image.');
  return {base64:await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result).split(',')[1]);reader.onerror=()=>reject(new Error('Could not read the prepared photo.'));reader.readAsDataURL(blob)}),mimeType:'image/jpeg'};
}
$('imageFile').addEventListener('change',async()=>{
  const file=$('imageFile').files[0]; if(!file)return;
  if(!adminSignedIn){imageUploadMessage('Please sign in securely before uploading a photo.');$('imageFile').value='';return;}
  const input=$('imageFile');input.disabled=true;imageUploadMessage('Preparing and uploading your photo…');
  try {
    const prepared=await preparePhoneImage(file);
    const result=await adminRequest('/api/admin',{method:'POST',body:JSON.stringify({action:'upload-image',imageBase64:prepared.base64,imageMimeType:prepared.mimeType,originalName:file.name})});
    $('image').value=result.image_url;
    $('imagePreview').src=result.image_url;$('imagePreview').hidden=false;$('imagePreview').style.display='block';
    imageUploadMessage('Photo uploaded successfully and attached to this devotional.',true);
  } catch(err) { imageUploadMessage(err.message||'Photo upload failed.'); }
  finally {input.disabled=false;input.value='';}
});
$('image').addEventListener('change',()=>{const url=$('image').value.trim();if(url){$('imagePreview').src=url;$('imagePreview').hidden=false;$('imagePreview').style.display='block';}else{$('imagePreview').hidden=true;$('imagePreview').style.display='none';}});
function authMessage(message, good=false) {
  const el=$('authStatus'); el.textContent=message; el.classList.add('show');
  el.style.background=good?'#e9f8ef':'#edf5ff'; el.style.color=good?'#176b39':'#0758b9';
}
function setAdminState(signedIn) {
  adminSignedIn=!!signedIn;
  $('authState').textContent=adminSignedIn?'Signed in securely':'Not signed in';
  $('adminLoginBtn').hidden=adminSignedIn;
  $('adminPassword').disabled=adminSignedIn;
  $('adminLogoutBtn').hidden=!adminSignedIn;
  $('publishNow').disabled=!adminSignedIn;
  if(adminSignedIn) authMessage('Administrator session active. Direct publishing is available.',true);
}
async function mergeRemoteEntries(remote) {
  const local=await all();
  const byId=new Map(local.map(x=>[x.id,x]));
  for(const item of (remote||[])) {
    if(!item || !item.id || !item.title) continue;
    const current=byId.get(item.id);
    const remoteTime=Date.parse(item.updated_at||item.published_at||0)||0;
    const localTime=Date.parse(current?.updated_at||current?.created_at||current?.published_at||0)||0;
    if(!current || remoteTime>=localTime) {
      const merged={...item,published:true};
      await tx('readwrite',s=>s.put(merged));
      byId.set(item.id,merged);
    }
  }
  await refresh();
}
async function checkAdminSession() {
  try {
    const data=await adminRequest('/api/admin?mode=load',{method:'GET',headers:{}});
    setAdminState(true);
    await mergeRemoteEntries(data.devotionals||[]);
  } catch (_) {
    setAdminState(false);
    $('authState').textContent='Sign in required';
  }
}
$('adminLoginForm').addEventListener('submit',async e=>{
  e.preventDefault();
  const password=$('adminPassword').value;
  if(!password) return;
  $('adminLoginBtn').disabled=true;
  try {
    const data=await adminRequest('/api/admin',{method:'POST',body:JSON.stringify({action:'login',password})});
    $('adminPassword').value='';
    setAdminState(true);
    await mergeRemoteEntries(data.devotionals||[]);
    authMessage('Signed in. Your published website entries have been loaded.',true);
  } catch(err) {
    setAdminState(false);
    authMessage(err.message||'Sign-in failed.');
  } finally { $('adminLoginBtn').disabled=false; }
});
$('adminLogoutBtn').addEventListener('click',async()=>{
  try { await adminRequest('/api/admin',{method:'POST',body:JSON.stringify({action:'logout'})}); } catch (_) {}
  setAdminState(false); authMessage('You have signed out.');
});
$('publishNow').addEventListener('click',async()=>{
  if(!adminSignedIn){authMessage('Please sign in before publishing.');return;}
  const published=entries.filter(e=>e.published).map(({id,title,published_at,description,image_url,updated_at})=>({
    id,title,published_at,description,image_url,published:true,updated_at:updated_at||new Date().toISOString()
  })).sort((a,b)=>String(b.published_at).localeCompare(String(a.published_at)));
  if(!confirm('Publish '+published.length+' devotional(s) to the live KBLC website now? Vercel will deploy the GitHub commit.'))return;
  const btn=$('publishNow');btn.disabled=true;btn.textContent='Publishing…';
  try {
    const result=await adminRequest('/api/admin',{method:'POST',body:JSON.stringify({action:'publish',devotionals:published})});
    authMessage('Published successfully. GitHub commit '+(result.commit||'created')+'. Vercel deployment should start automatically.',true);
    showStatus('Published '+published.length+' devotional(s) to GitHub. Allow Vercel a short time to finish deploying.','exportStatus');
  } catch(err) {
    authMessage(err.message||'Publishing failed. Your local drafts are still saved.');
  } finally {btn.disabled=!adminSignedIn;btn.textContent='Publish directly to live website';}
});

async function init(){if(!('indexedDB'in window)){showStatus('This browser does not support local phone storage. Please use Chrome on Android.');return}db=await openDB();entries=await all();if(!entries.length){try{const r=await fetch('./devotionals.json',{cache:'no-store'});if(r.ok){const d=await r.json(),arr=Array.isArray(d)?d:(d.devotionals||[]);for(const item of arr)if(item&&item.id)await tx('readwrite',s=>s.put({...item,published:item.published!==false}))}}catch(e){/* first install or offline: start with an empty library */}}await refresh(); await checkAdminSession()}
init().catch(e=>showStatus('Phone storage could not be opened: '+e.message));
})();
