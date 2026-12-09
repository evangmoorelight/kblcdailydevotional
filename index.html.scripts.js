
/* Webpushr real push notifications. Paste your PUBLIC key from Webpushr > Integration. */
(function(w,d,s,id){if(typeof(w.webpushr)!=='undefined')return;w.webpushr=w.webpushr||function(){(w.webpushr.q=w.webpushr.q||[]).push(arguments)};var js,fjs=d.getElementsByTagName(s)[0];js=d.createElement(s);js.id=id;js.async=1;js.src="https://cdn.webpushr.com/app.min.js";fjs.parentNode.appendChild(js);}(window,document,'script','webpushr-jssdk'));
webpushr('setup',{'key':'BBSZo9PZPh4TH0kG-wOFDHn4nljCWkgfZUYmh8DT1ns7mQHd63C7yXw6sWccqTUoOZ5cAWx2sHP-L-zGnsbbHXc'});

;

/* Annual birthday countdown: January 28, local device time. */
(function(){
  const ids=['birthdayDays','birthdayHours','birthdayMinutes','birthdaySeconds'];
  const els=ids.map(id=>document.getElementById(id));
  const message=document.getElementById('birthdayMessage');
  if(els.some(el=>!el))return;
  function tick(){
    const now=new Date();
    let target=new Date(now.getFullYear(),0,28,0,0,0,0);
    const isBirthday=now.getMonth()===0&&now.getDate()===28;
    if(target<=now&&!isBirthday)target=new Date(now.getFullYear()+1,0,28,0,0,0,0);
    let ms=Math.max(0,target-now);
    const values=[Math.floor(ms/86400000),Math.floor(ms/3600000)%24,Math.floor(ms/60000)%60,Math.floor(ms/1000)%60];
    els.forEach((el,i)=>el.textContent=String(values[i]).padStart(2,'0'));
    if(message)message.textContent=isBirthday?'🎂 Happy Birthday, Pastor Billmatt! We celebrate you today!':'We are counting down to January 28 — a special day of celebration!';
  }
  tick();setInterval(tick,1000);
})();

;
/* old-browser fail-safe (plain ES5) */
setTimeout(function(){var s=document.getElementById('splash');if(s){s.style.display='none'}document.body.className=document.body.className.replace('splash-active','')},2500);

;
  
/* Splash */  
(function(){const s=document.getElementById('splash');function close(){s.classList.add('hide');document.body.classList.remove('splash-active');setTimeout(()=>s.remove(),650)}setTimeout(close,650)})();  
/* Side menu */  
(function(){const menu=document.getElementById('sideMenu'),overlay=document.getElementById('menuOverlay'),open=document.getElementById('menuToggle'),close=document.getElementById('menuClose');function show(){menu.classList.add('open');overlay.classList.add('show');document.body.classList.add('menu-open');menu.setAttribute('aria-hidden','false');open.setAttribute('aria-expanded','true');close.focus()}function hide(){menu.classList.remove('open');overlay.classList.remove('show');document.body.classList.remove('menu-open');menu.setAttribute('aria-hidden','true');open.setAttribute('aria-expanded','false')}open.addEventListener('click',()=>menu.classList.contains('open')?hide():show());close.addEventListener('click',hide);overlay.addEventListener('click',hide);document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()});const page=location.pathname.split('/').pop()||'index.html';menu.querySelectorAll('.side-link').forEach(a=>{if(a.getAttribute('href')===page){menu.querySelectorAll('.side-link').forEach(x=>x.classList.remove('active'));a.classList.add('active')}if(a.getAttribute('href')!=='#allDevotionals'&&(!a.href.startsWith('http')||a.href.includes(location.host)))a.addEventListener('click',hide)})})();  
/* Theme */  
const themeToggle=document.getElementById('themeToggle'),themeIcon=document.getElementById('themeIcon');function setTheme(t){document.body.classList.toggle('light-theme',t==='light');themeIcon.innerHTML=t==='light'?'<circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path>':'<path d="M21 12.8A8.5 8.5 0 1 1 11.2 3 6.5 6.5 0 0 0 21 12.8Z"></path>';themeToggle.title=t==='light'?'Switch to dark mode':'Switch to light mode';document.querySelector('meta[name="theme-color"]').content=t==='light'?'#f0f5fc':'#071326'}let saved=null;try{saved=localStorage.getItem('kblc_theme')}catch(e){}setTheme(saved||((matchMedia('(prefers-color-scheme: light)').matches)?'light':'dark'));themeToggle.addEventListener('click',()=>{const t=document.body.classList.contains('light-theme')?'dark':'light';setTheme(t);try{localStorage.setItem('kblc_theme',t)}catch(e){}});  
/* KBLC direct written devotional system.
   Public visitors read devotionals.json; the admin page keeps the author's
   working library on the phone and exports the public JSON for deployment.
*/
const params=new URLSearchParams(location.search);let curId=params.get('episode_id'),allEpisodes=[];
const audio=document.getElementById('audioPlayer'),playButton=document.getElementById('playButton'),playIcon=document.getElementById('playIcon'),progress=document.getElementById('progress'),volume=document.getElementById('volume'),currentTime=document.getElementById('currentTime'),duration=document.getElementById('duration'),playerTitle=document.getElementById('playerTitle'),customPlayer=document.getElementById('customPlayer'),fallback=document.getElementById('spreakerFallback'),mainPlayer=document.getElementById('mainPlayer'),speedButton=document.getElementById('speedButton');
let devotionalPages=[],pageIndex=0,bookTitle='',bookDate='',shareSections=[],devotionalImageUrl='',devotionalImageCandidates=[],devotionalImageIndex=0;
function updateCurrentDate(){const now=new Date();const dateText=now.toLocaleDateString(undefined,{weekday:'long',year:'numeric',month:'long',day:'numeric'});const compact=now.toLocaleDateString(undefined,{year:'numeric',month:'short',day:'numeric'});const dateNode=document.querySelector('#referenceDate strong');if(dateNode&&!bookTitle)dateNode.textContent=dateText;const todayNode=document.getElementById('todayDate');if(todayNode)todayNode.textContent=compact;const year=document.getElementById('year');if(year)year.textContent=now.getFullYear();const menuYear=document.getElementById('menuYear');if(menuYear)menuYear.textContent=now.getFullYear();}updateCurrentDate();
function fmt(s){if(!Number.isFinite(s)||s<0)return'0:00';return Math.floor(s/60)+':'+Math.floor(s%60).toString().padStart(2,'0')}function fill(){if(progress)progress.style.setProperty('--pct',progress.value+'%')}function setPlaying(on){if(typeof syncReadBtn==='function')syncReadBtn();if(typeof syncAmbient==='function')syncAmbient();if(customPlayer)customPlayer.classList.toggle('playing',!!on);if(playIcon)playIcon.innerHTML=on?'<rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none"></rect><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none"></rect>':'<path d="M8 5v14l11-7z" fill="currentColor" stroke="none"></path>';if(playButton)playButton.setAttribute('aria-label',on?'Pause':'Play')}
function showFallback(){if(customPlayer)customPlayer.style.display='none';if(fallback)fallback.style.display='none'}function showCustom(){if(customPlayer)customPlayer.style.display='none';if(fallback)fallback.style.display='none'}
function offlineRead(key){try{return JSON.parse(localStorage.getItem(key)||'null')}catch(e){return null}}function offlineWrite(key,value){try{localStorage.setItem(key,JSON.stringify(value))}catch(e){}}
function clean(raw){const doc=new DOMParser().parseFromString(String(raw||'').replace(/<br\s*\/?>/gi,'\n').replace(/<\/(p|div|h[1-6])>/gi,'\n\n').replace(/<\/li>/gi,'\n'),'text/html');return(doc.body.textContent||'').replace(/\u00a0/g,' ').trim()}function esc(s){return String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#039;')}
const BOOKS='(?:[1-3]\\s?)?(?:Genesis|Exodus|Leviticus|Numbers|Deuteronomy|Joshua|Judges|Ruth|Samuel|Kings|Chronicles|Ezra|Nehemiah|Esther|Job|Psalms?|Proverbs|Ecclesiastes|Song of Solomon|Isaiah|Jeremiah|Lamentations|Ezekiel|Daniel|Hosea|Joel|Amos|Obadiah|Jonah|Micah|Nahum|Habakkuk|Zephaniah|Haggai|Zechariah|Malachi|Matthew|Mark|Luke|John|Acts|Romans|Corinthians|Galatians|Ephesians|Philippians|Colossians|Thessalonians|Timothy|Titus|Philemon|Hebrews|James|Peter|Jude|Revelation)\\s\\d{1,3}(?::\\d{1,3}(?:\\s?[-–]\\s?\\d{1,3})?)?(?:\\s?\[A-Za-z]{2,6}\)?';const refRE=new RegExp('\\b('+BOOKS+')','g'),refOnly=new RegExp('^[()\\-–—\\s]*(?:'+BOOKS+')[)\\s.]*$');
const labelRE=/^(today['’]?s\s+(?:word|text|scripture|verse|rhema)|scriptures?(?:\s+reading)?|bible\s+(?:reading|text|passage|study)|key\s+text|text|memory\s+verse|key\s+verse|opening\s+scripture|theme|topic|message|meditation|reflection|devotion|exhortation|application|action\s+(?:step|steps|point|points)|prayer(?:\s+points?)?|prayer\s+focus|confession|confessions|declaration|declarations|affirmation|further\s+study|study|conclusion|point\s+to\s+ponder|thought\s+for\s+the\s+day)\s*(?:[:\-–—]\s*(.*))?$/i;
const meta={scripture:{icon:'📖',name:'Scripture'},message:{icon:'✍️',name:"Today's Message"},prayer:{icon:'🙏',name:'Prayer'},confession:{icon:'🔥',name:'Confession'},action:{icon:'✓',name:'Action Point'}};function typeFor(s){s=s.toLowerCase();if(/scripture|bible|text|verse/.test(s))return'scripture';if(/prayer/.test(s))return'prayer';if(/confession|declaration|affirmation/.test(s))return'confession';if(/action|application|study|ponder/.test(s))return'action';return'message'}function boldRefs(s){return s.replace(refRE,'<strong class="ref">$1</strong>')}function isVerse(s){const ok=/^[“"‘']/.test(s)&&s.length<700&&refRE.test(s);refRE.lastIndex=0;return ok}
function drawPage(){const target=document.getElementById('read');if(!devotionalPages.length){target.textContent='No written devotional is available yet.';document.getElementById('pageControls').hidden=true;return}const page=devotionalPages[pageIndex];target.innerHTML='<div class="book-head"><span>TODAY’S RHEMA WORD • KBLC DAILY DEVOTIONAL</span><span>'+esc(bookDate)+'</span></div><h3 class="book-title">'+esc(bookTitle)+'</h3><div class="book-orn">✦ ✦ ✦</div>'+(devotionalImageUrl?'<figure class="devotional-description-image"><img src="'+esc(devotionalImageUrl)+'" alt="Devotional picture" loading="eager" referrerpolicy="no-referrer"></figure><div class="devotional-image-divider" aria-hidden="true"></div>':'')+page.html+'<div class="book-foot">LISTEN • READ • REFLECT • GROW</div>';const controls=document.getElementById('pageControls');controls.hidden=devotionalPages.length<2;document.getElementById('pageCount').textContent='Page '+(pageIndex+1)+' of '+devotionalPages.length;document.getElementById('pageProgress').style.width=((pageIndex+1)/devotionalPages.length*100)+'%';document.getElementById('prevPage').disabled=pageIndex===0;document.getElementById('nextPage').disabled=pageIndex===devotionalPages.length-1}
function renderBook(text,title,published,imageUrl=''){devotionalImageUrl=imageUrl||'';bookTitle=title||'KBLC Daily Devotional';const parsed=published?new Date(published):new Date();bookDate=(Number.isNaN(parsed.getTime())?new Date():parsed).toLocaleDateString(undefined,{weekday:'long',year:'numeric',month:'long',day:'numeric'});const rd=document.getElementById('referenceDate');if(rd){rd.querySelector('strong').textContent=bookDate;rd.querySelector('small').textContent='KBLC DAILY DEVOTIONAL'}const lines=String(text||'').split(/\n+/).map(s=>s.trim()).filter(Boolean);if(!lines.length){devotionalPages=[];drawPage();return}const sections=[];let current={type:'message',label:'',paras:[],intro:true};lines.forEach(line=>{const m=line.match(labelRE);if(m){if(current.paras.length||current.label)sections.push(current);current={type:typeFor(m[1]),label:m[1],paras:[],intro:false};if(m[2]?.trim())current.paras.push(m[2].trim())}else current.paras.push(line)});if(current.paras.length||current.label)sections.push(current);baseSections=sections.filter(s=>s.paras.length||s.label);baseTitleText=bookTitle;baseSections.forEach(sec=>{sec.rf=sec.paras.map(x=>refOnly.test(x));sec.vf=sec.paras.map(x=>isVerse(x))});buildPagesFrom(baseSections);translateAndRender()}
function buildPagesFrom(secs){shareSections=secs;devotionalPages=secs.map(section=>{const m=meta[section.type]||meta.message,heading=section.intro?m.name:(section.label||m.name),special=section.type==='prayer'?'prayer-section':section.type==='confession'?'confession-section':'';let body='<section class="'+special+'"><h4 class="sec-label"><span class="sec-ico">'+m.icon+'</span>'+esc(heading)+'</h4>';section.paras.forEach((para,i)=>{const e=esc(para);if(section.rf?section.rf[i]:refOnly.test(para))body+='<div class="verse-ref">'+boldRefs(e)+'</div>';else if(section.type==='scripture'||(section.vf?section.vf[i]:isVerse(para)))body+='<blockquote class="verse">'+boldRefs(e)+'</blockquote>';else body+='<p>'+(i===0&&section.type==='message'?'<strong class="lead">'+boldRefs(e)+'</strong>':boldRefs(e))+'</p>'});body+='</section>';return{html:body}});pageIndex=0;drawPage()}
document.getElementById('read').addEventListener('error',e=>{if(e.target&&e.target.matches('.devotional-description-image img')){e.target.closest('.devotional-description-image')?.remove();devotionalImageUrl=''}},true);
document.getElementById('prevPage').addEventListener('click',()=>{if(pageIndex>0){pageIndex--;drawPage()}});document.getElementById('nextPage').addEventListener('click',()=>{if(pageIndex<devotionalPages.length-1){pageIndex++;drawPage()}});
function render(items){const list=document.getElementById('list');if(!items.length){list.innerHTML='<div class="no-results">No devotionals published yet.</div>';return}list.innerHTML=items.map(ep=>{const id=String(ep.id||ep.episode_id),active=id===curId?'episode-active':'',date=(ep.published_at||'').slice(0,10);return'<div class="episode-item '+active+'" role="button" tabindex="0" data-episode-id="'+esc(id)+'"><b>'+esc(ep.title||'Untitled devotional')+'</b><small>'+esc(date||'KBLC Daily Devotional')+'</small></div>'}).join('');list.querySelectorAll('.episode-item').forEach(item=>{const open=()=>{const id=item.dataset.episodeId;if(id)location.href='?episode_id='+encodeURIComponent(id)+'#dailyDevotional'};item.addEventListener('click',open);item.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}})})}
function searchEpisodes(){const q=document.getElementById('episodeSearch').value.toLowerCase().trim();render(allEpisodes.filter(ep=>!q||(ep.title||'').toLowerCase().includes(q)||(ep.description||'').toLowerCase().includes(q)))}document.getElementById('episodeSearch').addEventListener('input',searchEpisodes);
document.getElementById('minimizeBtn').addEventListener('click',()=>{const content=document.getElementById('devotionalContent'),btn=document.getElementById('minimizeBtn'),hide=content.style.display!=='none';content.style.display=hide?'none':'block';btn.textContent=hide?'+':'−';btn.title=hide?'Expand':'Minimize';btn.setAttribute('aria-label',hide?'Expand devotionals':'Minimize devotionals')});
const NOTIFY_KEY='kblc_episode_notifications_enabled',LATEST_KEY='kblc_latest_written_id';let notificationEnabled=false,knownLatest=null,newest=null,ctx=null;try{notificationEnabled=localStorage.getItem(NOTIFY_KEY)==='true';knownLatest=localStorage.getItem(LATEST_KEY)}catch(e){}const notifyBtn=document.getElementById('notificationBtn');function updateNotify(){notifyBtn.querySelector('span').textContent=notificationEnabled?'New Devotional Alerts Enabled':'Enable New Devotional Alerts';notifyBtn.classList.toggle('enabled',notificationEnabled)}updateNotify();function ping(){try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ctx=ctx||new C();if(ctx.state==='suspended')ctx.resume();[880,1174.66].forEach((f,i)=>{const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*.18;o.frequency.value=f;o.type='sine';g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.12,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.25);o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+.26)})}catch(e){}}notifyBtn.addEventListener('click',async()=>{if(!notificationEnabled){if(!('Notification'in window)||!('serviceWorker'in navigator)){alert('Open KBLC from your installed home-screen app or a supported browser to enable alerts.');return}let perm=Notification.permission;if(perm==='default'){try{perm=await Notification.requestPermission()}catch(e){}}if(perm!=='granted'){alert('Please allow notifications in your browser settings.');return}notificationEnabled=true}else notificationEnabled=false;try{localStorage.setItem(NOTIFY_KEY,String(notificationEnabled))}catch(e){}updateNotify();if(notificationEnabled)ping()});function showAlert(ep){newest=ep;document.getElementById('newEpisodeTitle').textContent=ep.title||'New KBLC Daily Devotional';document.getElementById('newEpisodeAlert').classList.add('show');if(notificationEnabled)ping()}document.getElementById('closeEpisodeAlert').addEventListener('click',()=>document.getElementById('newEpisodeAlert').classList.remove('show'));document.getElementById('openNewEpisode').addEventListener('click',()=>{const id=newest&&newest.id;if(id)location.href='?episode_id='+encodeURIComponent(id)+'#dailyDevotional'});
async function readPublicDevotionals(){const cached=offlineRead('kblc_public_devotionals');try{const r=await fetch('./devotionals.json?v='+Date.now(),{cache:'no-store'});if(!r.ok)throw new Error('Public devotional file not found');const d=await r.json();const arr=Array.isArray(d)?d:(d.devotionals||[]);if(!Array.isArray(arr))throw new Error('Invalid devotional file');offlineWrite('kblc_public_devotionals',arr);return arr}catch(e){console.log('Using saved devotional archive:',e);return Array.isArray(cached)?cached:[]}}
async function load(){const titleEl=document.getElementById('title'),readEl=document.getElementById('read'),listEl=document.getElementById('list');if(readEl)readEl.textContent='Loading today’s devotional…';allEpisodes=await readPublicDevotionals();allEpisodes=allEpisodes.filter(x=>x&&x.published!==false).sort((a,b)=>String(b.published_at||'').localeCompare(String(a.published_at||'')));const count=allEpisodes.length;['devotionalCount','devotionalCountHero'].forEach(id=>{const el=document.getElementById(id);if(el)el.textContent=count.toLocaleString()});if(!curId&&count)curId=String(allEpisodes[0].id||allEpisodes[0].episode_id);if(count)render(allEpisodes);else if(listEl)listEl.innerHTML='<div class="no-results">No devotionals have been published yet. Please check back soon.</div>';if(!curId){if(titleEl)titleEl.textContent='KBLC Daily Devotional';if(readEl)readEl.textContent='Your daily written devotional will appear here when it is published.';showFallback();return}const ep=allEpisodes.find(x=>String(x.id||x.episode_id)===String(curId));if(!ep){if(readEl)readEl.textContent='This devotional could not be found. Choose another message from the archive.';showFallback();return}if(titleEl)titleEl.textContent=ep.title||'KBLC Daily Devotional';if(playerTitle)playerTitle.textContent=ep.title||'KBLC Daily Devotional';const desc=clean(ep.description||ep.html_description||'');const image=ep.image_url||ep.image||'';if(desc)renderBook(desc,ep.title,ep.published_at,image);else{if(readEl)readEl.textContent='This devotional has no written message yet.';document.getElementById('pageControls').hidden=true}showCustom();if(knownLatest&&String(knownLatest)!==String(ep.id||ep.episode_id))showAlert(ep);try{localStorage.setItem(LATEST_KEY,String(allEpisodes[0].id||allEpisodes[0].episode_id))}catch(e){}}
setTimeout(async()=>{const fresh=await readPublicDevotionals();const first=fresh.sort((a,b)=>String(b.published_at||'').localeCompare(String(a.published_at||'')))[0];const id=first&&String(first.id||first.episode_id);if(id&&knownLatest&&id!==String(knownLatest))showAlert(first)},25000);
/* Export the devotionalt PNG pages. */  
function wrapCanvasText(ctx,text,maxWidth){const words=String(text).split(/\s+/);const lines=[];let line='';for(const word of words){const pieces=ctx.measureText(word).width>maxWidth?Array.from(word):[word];pieces.forEach((piece,pi)=>{const test=line+(pi===0&&line?' ':'')+piece;if(ctx.measureText(test).width>maxWidth&&line){lines.push(line);line=piece}else line=test})}if(line)lines.push(line);return lines}  
function drawCanvasRoundRect(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.lineTo(x+w-r,y);ctx.quadraticCurveTo(x+w,y,x+w,y+r);ctx.lineTo(x+w,y+h-r);ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);ctx.lineTo(x+r,y+h);ctx.quadraticCurveTo(x,y+h,x,y+h-r);ctx.lineTo(x,y+r);ctx.quadraticCurveTo(x,y,x+r,y);ctx.closePath()}  
function loadChurchLogo(){return new Promise(resolve=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>resolve(null);im.src='kblc-logo.png'})}  
async function loadDevotionalArtwork(url){  
 // Collect every known Spreaker artwork URL, including the image currently  
 // displayed in the devotional reader and any fallback candidates.  
 const sources=[];  
 const add=u=>{if(typeof u==='string'&&u.trim()&&!sources.includes(u.trim()))sources.push(u.trim())};  
 add(url);  
 (devotionalImageCandidates||[]).forEach(add);  
 const visible=document.querySelector('.devotional-description-image img');  
 if(visible){add(visible.currentSrc);add(visible.src);add(visible.getAttribute('src'))}  
 // Try the original URL and several CORS-enabled image proxy routes. Fetching  
 // a Blob first guarantees the canvas receives a same-origin-safe image.  
 const attempts=[];  
 for(const source of sources){  
  attempts.push(source);  
  try{  
   const parsed=new URL(source,location.href);  
   const encoded=encodeURIComponent(parsed.href);  
   const hostPath=encodeURIComponent(parsed.host+parsed.pathname+parsed.search);  
   attempts.push('https://images.weserv.nl/?url='+encodeURIComponent(parsed.host+parsed.pathname+parsed.search));  
   attempts.push('https://wsrv.nl/?url='+encoded);  
   attempts.push('https://images.weserv.nl/?url='+encoded);  
   attempts.push('https://images.weserv.nl/?url='+encodeURIComponent(parsed.host+parsed.pathname+parsed.search)+'&output=jpg');  
  }catch(e){}  
 }  
 const timedFetch=async u=>{  
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),9000);  
  try{return await fetch(u,{mode:'cors',credentials:'omit',cache:'no-store',signal:controller.signal})}  
  finally{clearTimeout(timer)}  
 };  
 for(const candidate of [...new Set(attempts)]){  
  try{  
   const response=await timedFetch(candidate);  
   if(!response.ok)continue;  
   const blob=await response.blob();  
   if(!blob.type.startsWith('image/')||!blob.size)continue;  
   const objectUrl=URL.createObjectURL(blob);  
   const image=await new Promise(resolve=>{  
    const im=new Image();im.onload=()=>resolve(im.naturalWidth&&im.naturalHeight?im:null);  
    im.onerror=()=>resolve(null);im.src=objectUrl;  
   });  
   if(image){image._kblcObjectUrl=objectUrl;return image}  
   URL.revokeObjectURL(objectUrl);  
  }catch(e){/* try the next source/proxy */}  
 }  
 // Last direct attempt: only accept it when the host grants canvas CORS.  
 for(const source of sources){  
  const image=await new Promise(resolve=>{  
   const im=new Image();im.crossOrigin='anonymous';  
   im.onload=()=>resolve(im.naturalWidth&&im.naturalHeight?im:null);  
   im.onerror=()=>resolve(null);im.src=source;  
  });  
  if(image)return image;  
 }  
 console.warn('Could not retrieve devotional artwork for PNG export.',sources);  
 return null;  
}  
function drawLogoWatermark(ctx,logo,cx,cy,size){if(!logo)return;ctx.save();ctx.globalAlpha=.055;ctx.drawImage(logo,cx-size/2,cy-size/2,size,size);ctx.restore()}  
async function shareDevotionalPicture(){  
 const btn=document.getElementById('shareDevotional'),status=document.getElementById('shareStatus');  
 if(!shareSections.length){status.textContent='The devotional is still loading.';return}  
 btn.disabled=true;status.textContent='Preparing clear A4 devotional pages…';  
 try{  
  const W=1240,H=1754,pad=112,inner=W-pad*2,logo=await loadChurchLogo(),artwork=await loadDevotionalArtwork(devotionalImageUrl);  
  if(!artwork){throw new Error('The devotional picture could not be loaded for export. Please check that the devotional image is visible on the page and that its image URL can be accessed. No picture-free PNGs were created.');}  
  const contentBottom=1625;
  const measure=document.createElement('canvas').getContext('2d');
  // Work out exactly how much room each page has for text.
  measure.font='800 34px Georgia';const hdrLines=Math.min(2,wrapCanvasText(measure,bookTitle||'Today’s Devotional',inner-20).length);
  const ruleY0=322+42*hdrLines+43;
  measure.font='800 27px Arial';const ttlLines=Math.min(2,wrapCanvasText(measure,bookTitle||'KBLC Daily Devotional',inner-36).length);
  const artScale=Math.min(340/artwork.naturalWidth,235/artwork.naturalHeight,1),artH=artwork.naturalHeight*artScale;
  const top1=ruleY0+22+91+58+38*ttlLines+22,top0=top1+artH+25;
  const capOf=i=>contentBottom-(i===0?top0:top1);
  function buildPages(bodySize){
   const flow=[];
   for(const sec of shareSections){
    const prayer=sec.type==='prayer',confession=sec.type==='confession';
    flow.push({kind:'section',title:(sec.label||meta[sec.type].name).toUpperCase(),prayer,confession});
    for(const [pIdx,para] of sec.paras.entries()){
     const scripture=sec.type==='scripture'||(sec.vf?sec.vf[pIdx]:isVerse(para));
     const size=scripture?bodySize+1:bodySize;
     measure.font=scripture?'800 '+size+'px Georgia':(prayer||confession?'800 '+size+'px Arial':'700 '+size+'px Arial');
     flow.push({kind:'para',lines:wrapCanvasText(measure,para,inner-38),scripture,prayer,confession,size,lineHeight:Math.round(size*1.52)});
    }
   }
   const pages=[[]];let page=0,used=0,lastSection=null;
   const newPage=cont=>{page++;pages[page]=[];used=0;if(cont&&lastSection){pages[page].push({...lastSection,h:64,continued:true});used=64}};
   for(const block of flow){
    if(block.kind==='section'){
     if(used+64+40>capOf(page)&&used>0)newPage(false);
     pages[page].push({...block,h:64});used+=64;lastSection=block;continue;
    }
    let offset=0;
    while(offset<block.lines.length){
     const lh=block.lineHeight;let count=Math.floor((capOf(page)-used-22)/lh);
     if(count<1){newPage(true);continue}
     count=Math.min(count,block.lines.length-offset);
     pages[page].push({...block,lines:block.lines.slice(offset,offset+count),h:count*lh+20,continued:offset>0});
     used+=count*lh+20;offset+=count;
     if(offset<block.lines.length)newPage(true);
    }
   }
   return pages;
  }
  // Use the largest text size that fits on two pages; shrink gradually so nothing is cut.
  let pages=null;
  for(const size of [27,25,24,23,22,21,20]){pages=buildPages(size);if(pages.length<=2)break}
  // Keep the requested two-page format even for unusually long descriptions.  
  const files=[];  
  for(let pi=0;pi<pages.length;pi++){  
   const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;const ctx=canvas.getContext('2d');  
   ctx.fillStyle='#ffffff';ctx.fillRect(0,0,W,H);  
   const bg=ctx.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#f4f8ff');bg.addColorStop(1,'#ffffff');ctx.fillStyle=bg;drawCanvasRoundRect(ctx,28,28,W-56,H-56,28);ctx.fill();  
   ctx.strokeStyle='#c9dcf3';ctx.lineWidth=3;drawCanvasRoundRect(ctx,28,28,W-56,H-56,28);ctx.stroke();  
   // Export header follows the supplied KBLC sample layout.  
   const cx=W/2;  
   ctx.save();ctx.shadowColor='#1687ff';ctx.shadowBlur=30;ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(cx,105,70,0,Math.PI*2);ctx.fill();ctx.restore();  
   ctx.strokeStyle='#1687ff';ctx.lineWidth=5;ctx.beginPath();ctx.arc(cx,105,70,0,Math.PI*2);ctx.stroke();  
   if(logo){ctx.save();ctx.beginPath();ctx.arc(cx,105,61,0,Math.PI*2);ctx.clip();ctx.drawImage(logo,cx-61,44,122,122);ctx.restore()}  
   ctx.textAlign='center';ctx.fillStyle='#073b8e';ctx.font='900 26px Arial';ctx.fillText('KINGDOM BUILDERS LOVELIFE CHURCH INC.',cx,215);  
   ctx.fillStyle='#0758b9';ctx.font='900 42px Arial';ctx.fillText('KBLC DAILY DEVOTIONAL',cx,274);  
   ctx.fillStyle='#102f56';ctx.font='800 34px Georgia';  
   const titleLines=wrapCanvasText(ctx,bookTitle||'Today’s Devotional',inner-20);  
   let ty=322;titleLines.slice(0,2).forEach(line=>{ctx.fillText(line,cx,ty);ty+=42});  
   // Tagline and website on the same line, as in the supplied sample.  
   ctx.textAlign='left';ctx.fillStyle='#0758b9';ctx.font='800 16px Arial';ctx.fillText('LISTEN  •  READ  •  REFLECT  •  GROW',pad,ty+27);  
   ctx.textAlign='right';ctx.fillText('kblcdailydevotional.vercel.app',W-pad,ty+27);  
   const ruleY=ty+43;ctx.strokeStyle='#c9dcf3';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(pad,ruleY);ctx.lineTo(W-pad,ruleY);ctx.stroke();  // Show the devotional picture on the first A4 page only.
// Page two starts directly below the header so it has more room for text.
let sectionY=ruleY+22;
if(pi===0){
const maxW=340,maxH=235,scale=Math.min(maxW/artwork.naturalWidth,maxH/artwork.naturalHeight,1);
const iw=artwork.naturalWidth*scale,ih=artwork.naturalHeight*scale,ix=(W-iw)/2,iy=ruleY+22;
ctx.save();ctx.shadowColor='#0758b933';ctx.shadowBlur=14;ctx.fillStyle='#ffffff';drawCanvasRoundRect(ctx,ix-8,iy-8,iw+16,ih+16,13);ctx.fill();ctx.restore();
ctx.save();drawCanvasRoundRect(ctx,ix,iy,iw,ih,8);ctx.clip();ctx.drawImage(artwork,ix,iy,iw,ih);ctx.restore();
ctx.strokeStyle='#d2e4f7';ctx.lineWidth=2;drawCanvasRoundRect(ctx,ix,iy,iw,ih,8);ctx.stroke();
sectionY=iy+ih+25;
}

// Today's Message strip, date and devotional title follow the reference.
ctx.fillStyle='#edf5fd';drawCanvasRoundRect(ctx,pad,sectionY,inner,48,8);ctx.fill();
ctx.textAlign='center';ctx.fillStyle='#0758b9';ctx.font='900 23px Arial';ctx.fillText("TODAY'S MESSAGE",cx,sectionY+32);
sectionY+=91;
const dateText=(()=>{const d=new Date();const day=d.getDate();const suffix=day%10===1&&day!==11?'ST':day%10===2&&day!==12?'ND':day%10===3&&day!==13?'RD':'TH';return day+suffix+' '+d.toLocaleDateString('en-US',{month:'long',year:'numeric'}).toUpperCase()})();
ctx.textAlign='left';ctx.fillStyle='#17283d';ctx.font='800 26px Arial';ctx.fillText(dateText,pad+18,sectionY);
sectionY+=58;
ctx.font='800 27px Arial';ctx.fillStyle='#17283d';
const exportedTitleLines=wrapCanvasText(ctx,bookTitle||'KBLC Daily Devotional',inner-36);
exportedTitleLines.slice(0,2).forEach(line=>{ctx.fillText(line,pad+18,sectionY);sectionY+=38});
const pageContentTop=sectionY+22;
// Very light church-logo watermark behind the devotional text.
drawLogoWatermark(ctx,logo,W/2,1190,560);
const capacity=contentBottom-pageContentTop;
let y=pageContentTop;
for(const item of pages[pi]){
if(item.kind==='section'){
const color=item.prayer?'#0758b9':item.confession?'#925000':'#0758b9';const fill=item.prayer?'#e7f1ff':item.confession?'#fff0d9':'#edf4fd';
ctx.fillStyle=fill;drawCanvasRoundRect(ctx,pad,y,inner,48,12);ctx.fill();ctx.font='900 24px Arial';ctx.fillStyle=color;ctx.textAlign='center';ctx.fillText((item.continued?'CONTINUED • ':'')+(item.prayer?'PRAYER • ':'')+(item.confession?'CONFESSION • ':'')+item.title,cx,y+32);y+=64;
}else{
const scripture=item.scripture;ctx.font=scripture?'800 '+item.size+'px Georgia':(item.prayer||item.confession?'800 '+item.size+'px Arial':'700 '+item.size+'px Arial');ctx.fillStyle=scripture?'#123c72':item.prayer?'#0758b9':item.confession?'#854600':'#17283d';const ctr=item.prayer||item.confession;ctx.textAlign=ctr?'center':'left';
for(const line of item.lines){ctx.fillText(line,ctr?cx:pad+18,y+item.size);y+=item.lineHeight}y+=20;
}
}
// Page number and subtle footer.
ctx.strokeStyle='#d6e3f2';ctx.beginPath();ctx.moveTo(pad,1665);ctx.lineTo(W-pad,1665);ctx.stroke();ctx.textAlign='left';ctx.fillStyle='#0758b9';ctx.font='700 16px Arial';ctx.fillText('🌐 kblcdailydevotional.vercel.app',pad,1705);ctx.textAlign='right';ctx.fillStyle='#66809d';ctx.font='700 16px Arial';ctx.fillText('PAGE '+(pi+1)+' OF '+pages.length+'  •  KBLC DAILY DEVOTIONAL',W-pad,1705);
const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('Could not create A4 picture')),'image/png'));
files.push(new File([blob],'KBLC-Devotional-A4-Page-'+(pi+1)+'.png',{type:'image/png'}));
}
if(artwork&&artwork._kblcObjectUrl)URL.revokeObjectURL(artwork._kblcObjectUrl);
if(navigator.share&&navigator.canShare&&navigator.canShare({files})){await navigator.share({files,title:bookTitle||'KBLC Daily Devotional',text:'KBLC Daily Devotional — A4 edition\nhttps://kblcdailydevotional.vercel.app'});status.textContent=artwork?'A4 pages are ready to share. The devotional picture appears on page 1 only.':'A4 pages exported, but the devotional picture could not be retrieved. Check the episode image URL.'}
else{for(const file of files){const url=URL.createObjectURL(file),a=document.createElement('a');a.href=url;a.download=file.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}status.textContent=artwork?'All A4 PNG pages downloaded. The devotional picture appears on page 1 only.':'All A4 PNG pages downloaded, but the devotional picture could not be retrieved.'}
}catch(e){if(e.name==='AbortError')status.textContent='Sharing cancelled.';else{console.error(e);status.textContent=e.message&&e.message.includes('devotional picture')?'The devotional picture could not be accessed for PNG export. Please check the image URL or use a downloadable image source. No picture-free PNGs were created.':'Could not export the A4 pages. Please try again.'}}
finally{btn.disabled=false}
}
document.getElementById('shareDevotional').addEventListener('click',shareDevotionalPicture);

/* Logo visualizer: colourful bars around the circle while the audio plays */
(function(){
 const cv=document.getElementById('logoViz'),stage=document.getElementById('logoStage');if(!cv||!stage)return;
 const ctx2=cv.getContext('2d'),N=72,level=new Array(N).fill(0);let t=0,size=240,dpr=1;
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function fit(){dpr=window.devicePixelRatio||1;size=stage.clientWidth||240;cv.width=size*dpr;cv.height=size*dpr}
 fit();addEventListener('resize',fit);
 function on(){return (!audio.paused&&!audio.ended)||ttsPlaying}
 function frame(){
  t+=0.016;const playing=on()&&!still;stage.classList.toggle('playing',playing);
  ctx2.setTransform(dpr,0,0,dpr,0,0);ctx2.clearRect(0,0,size,size);
  const cx=size/2,cy=size/2,k=size/240,inner=76*k,maxLen=42*k;let any=false;
  for(let i=0;i<N;i++){
   const wave=Math.abs(Math.sin(t*2.4+i*.45)*Math.sin(t*1.3+i*.17)),target=playing?(.18+.82*wave)*(.65+.35*Math.random()):0;
   level[i]+=(target-level[i])*(playing?.35:.12);
   if(level[i]<.015)continue;any=true;
   const a=i/N*Math.PI*2-Math.PI/2,len=Math.max(3*k,level[i]*maxLen),hue=(i/N*360+t*70)%360;
   ctx2.strokeStyle='hsl('+hue+',95%,60%)';ctx2.lineWidth=3.2*k;ctx2.lineCap='round';
   ctx2.beginPath();ctx2.moveTo(cx+Math.cos(a)*inner,cy+Math.sin(a)*inner);ctx2.lineTo(cx+Math.cos(a)*(inner+len),cy+Math.sin(a)*(inner+len));ctx2.stroke();
  }
  requestAnimationFrame(frame);
 }
 requestAnimationFrame(frame);
})();
/* SGE prayer reminder popup shown when the site opens (once per visit) */
(function(){
 const pop=document.getElementById('sgePop');if(!pop)return;
 let seen=false;try{seen=sessionStorage.getItem('kblc_sge_pop')==='1'}catch(e){}
 function hide(){pop.classList.remove('show');document.body.classList.remove('menu-open')}
 ['sgePopX','sgePopLater','sgePopJoin'].forEach(id=>document.getElementById(id).addEventListener('click',hide));
 pop.addEventListener('click',e=>{if(e.target===pop)hide()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()});
 if(!seen)setTimeout(()=>{pop.classList.add('show');try{sessionStorage.setItem('kblc_sge_pop','1')}catch(e){}},3500);
})();
/* Language selector: translates the whole page (devotional, Bible text and menus) with Google Translate */
(function(){
 const LANGS=[['en','English','English'],['yo','Yorùbá','Yoruba'],['ig','Igbo','Igbo'],['ha','Hausa','Hausa'],['fr','Français','French'],['es','Español','Spanish'],['pt','Português','Portuguese'],['sw','Kiswahili','Swahili'],['de','Deutsch','German'],['it','Italiano','Italian'],['ar','العربية','Arabic'],['zh-CN','中文','Chinese'],['hi','हिन्दी','Hindi'],['ru','Русский','Russian'],['tl','Filipino','Filipino']];
 const toggle=document.getElementById('langToggle'),menu=document.getElementById('langMenu');if(!toggle||!menu)return;
 function current(){const m=document.cookie.match(/(?:^|;\s*)googtrans=\/[^/]*\/([^;]+)/);return m?decodeURIComponent(m[1]):'en'}
 const cur=current();
 menu.innerHTML='<div class="lang-title">Read in your language</div>'+LANGS.map(l=>'<button type="button" role="menuitem" data-lang="'+l[0]+'" class="'+(l[0]===cur?'active':'')+'">'+l[1]+'<small>'+l[2]+'</small></button>').join('');
 function setLang(code){
  const gone='Thu, 01 Jan 1970 00:00:00 GMT',host=location.hostname;
  if(code==='en'){document.cookie='googtrans=;expires='+gone+';path=/';document.cookie='googtrans=;expires='+gone+';path=/;domain='+host}
  else{document.cookie='googtrans=/en/'+code+';path=/';document.cookie='googtrans=/en/'+code+';path=/;domain='+host}
  try{localStorage.setItem('kblc_lang',code)}catch(e){}
  location.reload();
 }
 function hide(){menu.classList.remove('show');toggle.setAttribute('aria-expanded','false')}
 toggle.addEventListener('click',e=>{e.stopPropagation();const open=menu.classList.toggle('show');toggle.setAttribute('aria-expanded',String(open))});
 menu.addEventListener('click',e=>{const b=e.target.closest('button[data-lang]');if(b)setLang(b.dataset.lang)});
 document.addEventListener('click',e=>{if(!menu.contains(e.target)&&e.target!==toggle)hide()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()});
 // Only load Google Translate when a non-English language is chosen.
 if(cur&&cur!=='en'){
  window.googleTranslateElementInit=function(){new google.translate.TranslateElement({pageLanguage:'en',includedLanguages:LANGS.map(l=>l[0]).filter(c=>c!=='en').join(','),autoDisplay:false},'google_translate_element')};
  const sc=document.createElement('script');sc.src='https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';sc.async=true;document.head.appendChild(sc);
 }
})();
/* Read in different languages (automatic translation) */
let baseSections=[],baseTitleText='',currentLang='en',langToken=0;const langCache={};
try{currentLang=localStorage.getItem('kblc_lang')||'en'}catch(e){}
(function(){const sel=document.getElementById('langSelect');if(!sel)return;if([...sel.options].some(o=>o.value===currentLang))sel.value=currentLang;else currentLang='en';
 sel.addEventListener('change',()=>{currentLang=sel.value;try{localStorage.setItem('kblc_lang',currentLang)}catch(e){}translateAndRender()})})();
function splitChunks(text,max){const parts=String(text).match(/[^.!?…]+[.!?…]*\s*/g)||[String(text)],out=[];let cur='';for(let p of parts){while(p.length>max){if(cur){out.push(cur);cur=''}out.push(p.slice(0,max));p=p.slice(max)}if((cur+p).length>max){out.push(cur);cur=p}else cur+=p}if(cur)out.push(cur);return out.map(x=>x.trim()).filter(Boolean)}
function fetchT(url,ms){const c=typeof AbortController!=='undefined'?new AbortController():null;const t=c?setTimeout(()=>c.abort(),ms||12000):0;return fetch(url,c?{signal:c.signal}:undefined).then(r=>{clearTimeout(t);return r},e=>{clearTimeout(t);throw e})}
async function gtx(text,lang){const r=await fetchT('https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl='+encodeURIComponent(lang)+'&dt=t&q='+encodeURIComponent(text));if(!r.ok)throw new Error('translate');const d=await r.json();const t=(d[0]||[]).map(x=>x[0]||'').join('');if(!t)throw new Error('empty');return t}
async function mymem(text,lang){const r=await fetchT('https://api.mymemory.translated.net/get?q='+encodeURIComponent(text)+'&langpair=en|'+encodeURIComponent(lang));if(!r.ok)throw new Error('translate');const d=await r.json();const t=d.responseData&&d.responseData.translatedText;if(!t)throw new Error('empty');return t}
async function translateText(text,lang){const key=lang+'|'+text;if(langCache[key])return langCache[key];const out=[];for(const c of splitChunks(text,1200)){try{out.push(await gtx(c,lang))}catch(e){let t='';for(const sc of splitChunks(c,450))t+=(t?' ':'')+await mymem(sc,lang);out.push(t)}}const res=out.join(' ');langCache[key]=res;return res}
async function mapLimit(items,limit,fn){const res=new Array(items.length);let i=0;await Promise.all(Array.from({length:Math.min(limit,items.length)},async()=>{while(i<items.length){const k=i++;res[k]=await fn(items[k])}}));return res}
async function translateAndRender(){
 const status=document.getElementById('langStatus'),readEl=document.getElementById('read'),titleEl=document.getElementById('title'),token=++langToken;
 if(!baseSections.length)return;stopTTS();langState=currentLang==='en'?'idle':'busy';
 if(currentLang==='en'){bookTitle=baseTitleText;if(titleEl)titleEl.textContent=baseTitleText;readEl.removeAttribute('dir');readEl.removeAttribute('lang');buildPagesFrom(baseSections);if(status)status.textContent='';return}
 if(status)status.textContent='Translating…';
 try{
  const lang=currentLang,jobs=[{k:'title',t:baseTitleText}];
  baseSections.forEach((sec,si)=>{if(sec.label)jobs.push({k:'label',si,t:sec.label});sec.paras.forEach((p,pi)=>{if(!sec.rf[pi])jobs.push({k:'para',si,pi,t:p})})});
  const results=await mapLimit(jobs,5,j=>translateText(j.t,lang));
  if(token!==langToken)return;
  const secs=baseSections.map(sec=>({...sec,paras:sec.paras.slice()}));let title=baseTitleText;
  jobs.forEach((j,n)=>{if(j.k==='title')title=results[n];else if(j.k==='label')secs[j.si].label=results[n];else secs[j.si].paras[j.pi]=results[n]});
  bookTitle=title;if(titleEl)titleEl.textContent=title;
  readEl.setAttribute('lang',lang);if(lang==='ar')readEl.setAttribute('dir','rtl');else readEl.removeAttribute('dir');
  buildPagesFrom(secs);
  langState='ready';if(status)status.textContent='Translated automatically — wording may not be perfect.'+voiceNote();
 }catch(e){
  if(token!==langToken)return;console.log('Translation failed',e);langState='failed';
  bookTitle=baseTitleText;buildPagesFrom(baseSections);
  if(status)status.textContent='Translation is unavailable right now. Showing English.';
 }
}
/* Spoken reading: online voices only (English and every other language) */
let langState='idle',ttsPlaying=false,ttsQueue=[],ttsIdx=0,ttsToken=0,ttsStarted=false,ttsErrors=0,ttsSrc=0;
const ttsAudio=new Audio();ttsAudio.preload='auto';
function ttsLang(){return(currentLang==='en'||langState!=='ready')?'en':currentLang}
function onlineVoiceURL(text,lang,k){
 if(lang==='en'){
  if(k===0)return 'https://api.streamelements.com/kappa/v2/speech?voice=Joanna&text='+encodeURIComponent(text);   // natural American English (US) voice
  if(k===1)return 'https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=en-US&q='+encodeURIComponent(text);
  return 'https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&tl=en-US&q='+encodeURIComponent(text);
 }
 const q='&tl='+encodeURIComponent(lang)+'&q='+encodeURIComponent(text);
 return k===1?'https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx'+q:'https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob'+q;
}
function voiceNote(){return ' Press Play to hear it read aloud in this language.'}
function langMsg(m){const el=document.getElementById('langStatus');if(el)el.textContent=m}
function buildTTSQueue(){const parts=[bookTitle];shareSections.forEach(sec=>{if(sec.label&&sec.type!=='message')parts.push(sec.label);sec.paras.forEach((t,i)=>{if(sec.rf&&sec.rf[i])return;parts.push(t)})});ttsQueue=parts.filter(Boolean).flatMap(t=>splitChunks(t,180));ttsIdx=0}
function detachTTSAudio(){ttsAudio.onended=null;ttsAudio.onerror=null;ttsAudio.onplaying=null;try{ttsAudio.pause()}catch(e){}}
function stopTTS(){ttsSrc=0;ttsToken++;detachTTSAudio();ttsQueue=[];ttsIdx=0;if(ttsPlaying){ttsPlaying=false;setPlaying(!audio.paused)}progress.value=0;fill()}
function pauseTTS(){ttsToken++;detachTTSAudio();ttsPlaying=false;setPlaying(false)}
function finishTTS(){ttsPlaying=false;ttsQueue=[];ttsIdx=0;setPlaying(false);progress.value=0;fill()}
function advanceTTS(tok){if(tok!==ttsToken)return;ttsIdx++;progress.value=ttsQueue.length?ttsIdx/ttsQueue.length*100:0;fill();playOnline(tok)}
function playOnline(tok){
 if(tok!==ttsToken)return;
 if(ttsIdx>=ttsQueue.length){detachTTSAudio();finishTTS();return}
 ttsAudio.onplaying=()=>{if(tok!==ttsToken)return;ttsStarted=true;ttsErrors=0};
 ttsAudio.onended=()=>advanceTTS(tok);
 ttsAudio.onerror=()=>onlineFail(tok);
 ttsAudio.src=onlineVoiceURL(ttsQueue[ttsIdx],ttsLang(),ttsSrc);
 const pr=ttsAudio.play();
 if(pr&&pr.catch)pr.catch(e=>{if(tok!==ttsToken)return;if(e&&e.name==='NotAllowedError'){pauseTTS();return}if(e&&e.name==='AbortError')return;onlineFail(tok)});
}
function onlineFail(tok){
 if(tok!==ttsToken)return;
 if(!ttsStarted){                      // try the next online voice source
  const last=ttsLang()==='en'?2:1;
  if(ttsSrc<last){ttsSrc++;detachTTSAudio();playOnline(tok);return}
  ttsSrc=0;pauseTTS();langMsg('An online voice could not be loaded for this language right now. Please check your internet connection and try again.');return;
 }
 if(++ttsErrors>=3){pauseTTS();langMsg('The voice stopped because the connection was interrupted. Press Play to continue.');return}
 advanceTTS(tok);
}
function updateMediaSession(){if(!('mediaSession' in navigator)||typeof MediaMetadata==='undefined')return;try{navigator.mediaSession.metadata=new MediaMetadata({title:bookTitle||'KBLC Daily Devotional',artist:'Kingdom Builders Lovelife Church',album:'KBLC Daily Devotional',artwork:[{src:'kblc-logo.png'}]});['play','pause'].forEach(a=>{try{navigator.mediaSession.setActionHandler(a,()=>toggleReadAloud())}catch(e){}})}catch(e){}}
function startTTS(){
 updateMediaSession();
 if(!ttsQueue.length)buildTTSQueue();if(!ttsQueue.length)return false;
 ttsToken++;const tok=ttsToken;ttsStarted=false;ttsErrors=0;ttsPlaying=true;setPlaying(true);
 if(ttsSrc>(ttsLang()==='en'?2:1))ttsSrc=0;
 playOnline(tok);return true;
}
/* Background music (background_music.mp3) while the voice is playing */
let bgEl=null,bgCtx=null,bgGain=null,bgStopTimer=null;const BG_VOLUME=.22;
function bgFade(to,secs){
 if(bgGain&&bgCtx){const t=bgCtx.currentTime;bgGain.gain.cancelScheduledValues(t);bgGain.gain.setValueAtTime(bgGain.gain.value,t);bgGain.gain.linearRampToValueAtTime(to,t+secs);return}
 if(!bgEl)return;const from=bgEl.volume,steps=12;let i=0;const iv=setInterval(()=>{i++;try{bgEl.volume=Math.min(1,Math.max(0,from+(to-from)*i/steps))}catch(e){}if(i>=steps)clearInterval(iv)},secs*1000/steps);
}
function ambientStart(){
 try{
  if(!bgEl){bgEl=new Audio('background_music.mp3');bgEl.loop=true;bgEl.preload='auto'}
  const AC=window.AudioContext||window.webkitAudioContext;
  if(AC&&!bgGain&&/^https?:$/.test(location.protocol)){try{bgCtx=new AC();const src=bgCtx.createMediaElementSource(bgEl);bgGain=bgCtx.createGain();bgGain.gain.value=.0001;src.connect(bgGain);bgGain.connect(bgCtx.destination)}catch(e){bgGain=null;bgCtx=null}}
  if(bgCtx&&bgCtx.state==='suspended')bgCtx.resume();
  clearTimeout(bgStopTimer);
  if(!bgGain)bgEl.volume=.0001;
  const p=bgEl.play();if(p&&p.catch)p.catch(()=>{});
  bgFade(BG_VOLUME,2.5);
 }catch(e){}
}
function ambientStop(){
 if(!bgEl)return;
 try{bgFade(.0001,1.2)}catch(e){}
 clearTimeout(bgStopTimer);bgStopTimer=setTimeout(()=>{try{bgEl.pause()}catch(e){}},1400);
}
function syncAmbient(){ttsPlaying?ambientStart():ambientStop()}
function syncReadBtn(){const b=document.getElementById('readAloudBtn');if(!b)return;const sp=b.querySelector('span');if(sp)sp.textContent=ttsPlaying?'Pause':'Play';b.classList.toggle('enabled',!!ttsPlaying)}
function toggleReadAloud(){
 if(ttsPlaying){pauseTTS();return}
 if(currentLang!=='en'&&langState==='busy'){langMsg('Translating… please wait a moment, then press Play.');return}
 if(!shareSections.length){langMsg('The devotional is still loading.');return}
 if(!audio.paused)audio.pause();
 if(!startTTS())langMsg('Nothing to read yet.');
}
document.getElementById('readAloudBtn').addEventListener('click',toggleReadAloud);
function handleTTSClick(){if(ttsPlaying)pauseTTS();return false}
setPlaying(false);load();

;

/* KBLC offline support: register the service worker and offer home-screen installation. */
(function(){
 if(!("serviceWorker" in navigator))return;
 let installPrompt=null;const installBtn=document.getElementById("installAppBtn");
 function status(){const el=document.getElementById("connectionStatus");if(!el)return;const offline=!navigator.onLine;el.textContent=offline?"You are offline — showing saved KBLC devotional content where available.":"You are back online — KBLC can refresh its content.";el.classList.toggle("offline",offline);el.classList.add("show");clearTimeout(status.timer);status.timer=setTimeout(()=>el.classList.remove("show"),offline?6500:3000)}
 window.addEventListener("offline",status);window.addEventListener("online",status);
 window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installPrompt=e;if(installBtn)installBtn.classList.add("show")});
 if(installBtn&&!window.matchMedia("(display-mode: standalone)").matches)installBtn.classList.add("show");
 if(installBtn)installBtn.addEventListener("click",async()=>{if(!installPrompt){alert("To install KBLC, open your browser menu and choose ‘Add to Home screen’ or ‘Install app’. Visit the site once while online first so it can save its offline files.");return}installPrompt.prompt();try{await installPrompt.userChoice}catch(e){}installPrompt=null;installBtn.classList.remove("show")});
 window.addEventListener("appinstalled",()=>{if(installBtn)installBtn.classList.remove("show")});
 navigator.serviceWorker.register("./service-worker.js").then(reg=>{if(reg.waiting)reg.waiting.postMessage({type:"SKIP_WAITING"})}).catch(err=>console.log("KBLC offline setup unavailable:",err));
})();
