{
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const L=(en,sq)=>Store.lang==='sq'?sq:en, P=a=>Array.isArray(a)?L(a[0],a[1]):a;
const cafe=id=>CAFES.find(c=>c.id===id), pad=n=>String(n).padStart(2,'0');
const hm=h=>pad(Math.floor(h+1e-6))+':'+pad(Math.round((h%1)*60)%60);
const toH=s=>{ const [a,b]=s.split(':'); return +a+b/60 };
const DAYS=()=>L(['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],['E diel','E hënë','E martë','E mërkurë','E enjte','E premte','E shtunë']);
const MON=()=>L(['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],['jan','shk','mar','pri','maj','qer','kor','gus','sht','tet','nën','dhj']);
// Prishtina's clock, wherever the viewer is
const now=()=>{ const p={}; new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Belgrade',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).forEach(x=>p[x.type]=x.value); const date=`${p.year}-${p.month}-${p.day}`; return {date,h:+p.hour+p.minute/60,dow:dow(date)} };
const dow=d=>{ const [y,m,a]=d.split('-').map(Number); return new Date(y,m-1,a).getDay() };
const addDay=(d,n)=>{ const [y,m,a]=d.split('-').map(Number), t=new Date(y,m-1,a+n); return `${t.getFullYear()}-${pad(t.getMonth()+1)}-${pad(t.getDate())}` };
const nice=d=>{ const [,m,a]=d.split('-').map(Number); return `${DAYS()[dow(d)]}, ${a} ${MON()[m-1]}` };
const openAt=(c,d,h)=>{ const x=c.hours?.[d]; return !!x&&h>=x[0]&&h<x[1] };
const onMap=()=>CAFES.filter(c=>c.lat), pl=c=>c.name+(c.addr?', '+c.addr:''), ad=c=>c.addr||L('Address not confirmed','Adresa e pakonfirmuar');
function status(c){ if(!c.hours) return {t:L('Hours not confirmed','Orari i pakonfirmuar')}; const n=now(), x=c.hours[n.dow];
  if(openAt(c,n.dow,n.h)) return {on:true,t:L('Open until ','Hapur deri ')+hm(x[1])};
  if(x&&n.h<x[0]) return {t:L('Opens at ','Hapet në ')+hm(x[0])};
  for(let i=1;i<8;i++){ const y=c.hours[(n.dow+i)%7]; if(y) return {t:L('Opens ','Hapet ')+(i===1?L('tomorrow','nesër'):DAYS()[(n.dow+i)%7])+' '+hm(y[0])} } }
const metres=(a,b)=>{ const k=Math.PI/180, x=(b.lng-a.lng)*k*Math.cos((a.lat+b.lat)/2*k), y=(b.lat-a.lat)*k; return Math.hypot(x,y)*6371000 };
const walk=(a,b)=>Math.max(2,Math.round(metres(a,b)*1.3/78)); // straight line plus 30%, at an easy pace
const maps=c=>c.gmap||'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(c.name+' '+(c.addr||'')+' Prishtina');
const st=c=>{ const s=status(c); return `<span class="st ${s.on?'on':''}">${s.t}</span>` };
const btn=(act,label,cls='',arg='')=>`<button type="button" class="b ${cls}" data-act="${act}" data-arg="${esc(arg)}">${label}</button>`;
const link=(h,label,cls='')=>`<a class="b ${cls}" href="#${h}">${label}</a>`;
const out=(u,label,cls='')=>`<a class="${cls}" href="${u}" target="_blank" rel="noopener">${label}</a>`;
const chip=(act,arg,label,on)=>`<button type="button" class="chip" data-act="${act}" data-arg="${arg}" aria-pressed="${!!on}" id="${act}-${arg}">${label}</button>`;
const saved=id=>Store.all('save').find(s=>s.ref===id);
const heart=(id,big)=>{ const on=!!saved(id); return `<button type="button" class="b sq ${big?'':'ghost'}" data-act="save" data-arg="${id}" id="save-${id}" aria-pressed="${on}" aria-label="${on?L('Remove from saved','Hiq nga të ruajturat'):L('Save','Ruaje')}">${ic('save')}</button>` };

/* session state */
const n0=now();
const V={day:n0.dow, hour:Math.min(23,Math.max(7,Math.round(n0.h*2)/2)), q:'', f:[], openNow:false, map:false, quiz:[], talk:0, read:'all',
  order:{cafe:'pristine-pour',drink:'macchiato',qty:1,milk:'none',decaf:false,go:false},
  sun:{date:n0.date,h:Math.min(20,Math.max(7,Math.round(n0.h*2)/2))}, trip:{ids:['pristine-pour','newborn-brew','kafeine','tartine'],date:n0.date,start:'10:00',stay:45}, inv:null, brew:{m:'v60',dose:15,ratio:16,t:0,run:false}, draft:{}};

/* chrome */
// Colour options for choosing the final look. Remove PALS, pals() and A.pal once one is picked.
const PALS=[['yellow', 'Pastel yellow', 'E verdhë pastel', '#ffefa3', '#ffad93'], ['rose', 'Rose', 'Rozë', '#ffd1dd', '#ffa58c'], ['peach', 'Peach', 'Pjeshkë', '#ffd3b5', '#fff0a8'], ['pistachio', 'Pistachio', 'Fëstëk', '#dbeab8', '#ffb6c9'], ['lilac', 'Lilac', 'Jargavan', '#e0d6ff', '#ffe28f'], ['latte', 'Latte', 'Latte', '#ead8c3', '#ffbfa3']];
let pal='yellow'; try{ pal=localStorage.getItem('kupola-pal')||pal }catch{}
const pals=()=>`<div id="pal" role="group" aria-label="${L('Colours','Ngjyrat')}"><span>${L('Try colours','Provo ngjyrat')}: ${L(...PALS.find(p=>p[0]===pal).slice(1,3))}</span>${PALS.map(p=>`<button type="button" id="pal-${p[0]}" data-act="pal" data-arg="${p[0]}" aria-pressed="${p[0]===pal}" aria-label="${L(p[1],p[2])}"><i style="--a:${p[3]};--b:${p[4]}"></i></button>`).join('')}</div>`;
const NAV=[['cafes','cafes',['Cafés','Kafenetë']],['route','route',['Route','Rruga']],['read','read',['Read','Lexo']],['brew','brew',['Brew','Përgatit']],['passport','pass',['Passport','Pasaporta']]];
function chrome(r){
  const cur=r.split('-')[0]==='cafe'?'cafes':r.startsWith('story')?'read':r;
  $('#top').innerHTML=`<a href="#home" id="logo" aria-label="Kupë">${wordmark()}</a><div class="links">${NAV.map(([h,,t])=>`<a href="#${h}" ${cur===h?'aria-current="page"':''}>${P(t)}</a>`).join('')}</div>
   <button type="button" id="lang" data-act="lang" aria-label="${L('Ndrysho në shqip','Switch to English')}">${L('Shqip','English')}</button><claude-share></claude-share>`;
  $('#tabs').innerHTML=NAV.map(([h,i,t])=>`<a href="#${h}" ${cur===h?'aria-current="page"':''}>${ic(i)}<span>${P(t)}</span></a>`).join('');
  $('#foot').innerHTML=`<div class="band"><div class="fcols"><p>${L('An independent guide, not run by the cafés. Hours were checked on 25 December 2026 and can change on public holidays, so look at the café’s Instagram before a special trip.','Udhërrëfyes i pavarur, jo i menaxhuar nga kafenetë. Oraret u kontrolluan më 25 dhjetor 2026 dhe mund të ndryshojnë në festa, prandaj shiko Instagramin e kafenesë para se të nisesh enkas.')}</p>
   <nav aria-label="${L('More','Më shumë')}"><a href="#taste">${L('Taste match','Gjej shijen')}</a><a href="#sun">${L('Sun outside','Dielli jashtë')}</a><a href="#order">${L('Order card','Karta e porosisë')}</a><a href="#invite">${L('Invite a friend','Fto një mik')}</a><a href="#suggest">${L('Suggest a café','Sugjero një kafene')}</a></nav></div><div class="big">${wordmark()}</div></div>`;
  document.documentElement.lang=Store.lang;
}

/* shared pieces */
const search=c=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(c.name+' '+(c.addr||'')+' Prishtina');
const pic=c=>c.photo?`<img class="art photo" src="${c.photo.src}" alt="${c.name}" loading="lazy">`:art(c.id);
const card=c=>`<article class="cc" style="--c:${c.color}"><a href="#cafe-${c.id}" class="pic">${pic(c)}</a><div class="ct"><h3><a href="#cafe-${c.id}">${c.name}</a></h3>${heart(c.id)}<p>${P(c.line)}</p><p class="meta">${st(c)}<span>${ad(c)}</span></p></div></article>`;
function map(ids,line){
  const all=[...onMap(),LIBRARY], la=all.map(p=>p.lat), lo=all.map(p=>p.lng), k=Math.cos(42.66*Math.PI/180), y0=Math.max(...la), x0=Math.min(...lo), sc=52000;
  const xy=p=>[150+(p.lng-x0)*k*sc, 80+(y0-p.lat)*sc], off={'pristine-pour':[10,48,'middle'],'seven-sundays':[-6,-34,'middle'],fakafe:[30,6,'start'],'newborn-brew':[-28,6,'end'],tartine:[-10,-30,'middle'],lunariaa:[-30,6,'end'],kafeine:[-28,6,'end'],kumo:[-28,6,'end']}, nud={fakafe:20,tartine:-20,lunariaa:-34,'pristine-pour':-20,'seven-sundays':20};
  const at=c=>{ const [x,y]=xy(c); return [x+(nud[c.id]||0),y] }, m250=250/111195*sc, [lx,ly]=xy(LIBRARY);
  const pts=(line||[]).map(i=>at(cafe(i)));
  return `<figure class="map"><svg viewBox="0 0 720 640" role="img" aria-label="${L('Map of the cafés by coordinates','Harta e kafeneve sipas koordinatave')}">
   ${pts.length>1?`<polyline points="${pts.map(p=>p.join()).join(' ')}" fill="none" stroke="var(--on)" stroke-width="5" stroke-dasharray="2 13" stroke-linecap="round"/>`:''}
   <g transform="translate(${lx} ${ly})">${[-20,0,20].map(d=>`<rect x="${d-9}" y="0" width="18" height="16" fill="var(--net)"/><path d="M${d-9} 0a9 9 0 0 1 18 0Z" fill="#fff" stroke="var(--on)" stroke-width="1.5"/>`).join('')}<text y="40" text-anchor="middle" class="lm">${L('National Library','Biblioteka Kombëtare')}</text></g>
   ${onMap().map(c=>{ const [x,y]=at(c), o=off[c.id], i=(line||[]).indexOf(c.id), dim=ids&&!ids.includes(c.id); return `<a href="#cafe-${c.id}" opacity="${dim?.35:1}"><g transform="translate(${x} ${y})"><circle r="20" fill="${c.color}" stroke="#fff" stroke-width="4"/>${i<0?`<circle r="8" fill="${COF}"/>`:`<text y="7" text-anchor="middle" class="num">${i+1}</text>`}<text x="${o[0]}" y="${o[1]}" text-anchor="${o[2]}">${c.name}</text></g></a>` }).join('')}
   <g transform="translate(480 596)"><path d="M0 0H${m250}M0-6V6M${m250}-6V6" stroke="var(--on)" stroke-width="3"/><text x="${m250/2}" y="-14" text-anchor="middle" class="lm">250 m</text></g><g transform="translate(672 70)"><path d="M0-30 11 0H-11Z" fill="var(--on)"/><text y="24" text-anchor="middle" class="lm">${L('N','V')}</text></g></svg>
   <figcaption>${L('Placed by coordinates. Streets are not drawn; open directions for the way there.','Të vendosura sipas koordinatave. Rrugët nuk janë vizatuar; hap udhëzimet për rrugën.')}</figcaption></figure>`;
}
const pct=h=>(h-7)/16*100;
function hoursBoard(){
  const d=V.day,h=V.hour,open=CAFES.filter(c=>openAt(c,d,h));
  return `<h2>${open.length?`${open.length} ${L('places open','vende hapur')}`:L('Nobody is open','Asnjë s’është hapur')} ${L('at','në')} ${hm(h)}</h2>
  <div class="hb">${CAFES.map(c=>{ const x=c.hours?.[d], on=openAt(c,d,h); return `<a href="#cafe-${c.id}" class="hr ${on?'on':''}"><b>${c.name}</b><span class="tr">${x?`<i style="left:${pct(x[0])}%;width:${pct(x[1])-pct(x[0])}%;background:${c.color}">${hm(x[0])}<em>${hm(x[1])}</em></i>`:`<small>${!c.hours?L('Hours not confirmed','Orari i pakonfirmuar'):L('Closed all day','Mbyllur tërë ditën')}</small>`}</span></a>` }).join('')}<span class="ph" aria-hidden="true"><u style="left:${pct(h)}%"></u></span></div>`;
}
/* sun outside */
const sunRuns=(id,date)=>{ const d=Sun.day(id,date), pick=s=>d.filter(x=>x.s===s&&x.b-x.a>=.5); const good=pick(2); return good.length?{k:2,r:good}:{k:1,r:pick(1)} };
const span=r=>r.map(x=>hm(x.a)+'–'+hm(x.b)).join(L(' and ',' dhe '));
const sunText=(id,date)=>{ const {k,r}=sunRuns(id,date); return !r.length?L('Mostly in the shade','Kryesisht në hije'):k===2?L('Sun likely ','Diell ka gjasë ')+span(r):L('Sun possible ','Diell ndoshta ')+span(r) };
const sx=h=>(h-5)/16*100;
const sunBar=(id,date,h)=>`<span class="sb" role="img" aria-label="${sunText(id,date)}">${Sun.day(id,date).filter(x=>x.s>=0).map(x=>{ const a=Math.max(5,x.a), b=Math.min(21,x.b); return b>a?`<i class="s${x.s}" style="left:${sx(a)}%;width:${sx(b)-sx(a)}%"></i>`:'' }).join('')}${h?`<u style="left:${sx(h)}%"></u>`:''}</span>`;
const sunKey=()=>`<p class="key"><span><i class="s2"></i>${L('Sun likely','Diell ka gjasë')}</span><span><i class="s1"></i>${L('Sun possible','Diell ndoshta')}</span><span><i class="s0"></i>${L('Shade','Hije')}</span></p>`;
const SEASONS=()=>{ const n=now().date, y=+n.slice(0,4), next=md=>(`${y}-${md}`>=n?y:y+1)+'-'+md; return [[n,L('Today','Sot')],[next('03-21'),L('March','Mars')],[next('06-21'),L('June','Qershor')],[next('09-21'),L('September','Shtator')]] };
function sunBoard(){
  const {date,h}=V.sun, l=CAFES.filter(c=>Sun.has(c.id)).map(c=>({c,s:Sun.at(c.id,date,h),o:c.has.includes('outdoor')}));
  l.sort((a,b)=>b.o-a.o||b.s-a.s); const up=l[0].s>=0, n=l.filter(x=>x.s===2).length, m=l.filter(x=>x.s===1).length;
  const row=x=>`<a class="sunr" href="#cafe-${x.c.id}"><b>${x.c.name}</b><span>${sunText(x.c.id,date)}</span>${sunBar(x.c.id,date,h)}</a>`;
  return `<h2 aria-live="polite">${!up?L('The sun is down at ','Dielli ka perënduar në ')+hm(h):n?`${n} ${L('likely in the sun at','me gjasë në diell në')} ${hm(h)}`:m?`${m} ${L('possibly in the sun at','ndoshta në diell në')} ${hm(h)}`:L('All in the shade at ','Të gjitha në hije në ')+hm(h)}</h2>${sunKey()}
  <h3>${L('Seats outside','Me ulëse jashtë')}</h3>${l.filter(x=>x.o).map(row).join('')}<h3>${L('Outdoor seats not confirmed','Ulëset jashtë të pakonfirmuara')}</h3>${l.filter(x=>!x.o).map(row).join('')}`;
}
const storyRow=s=>`<a class="sr" href="#story-${s.id}" style="--c:${s.color}"><span class="pic">${art(s.art)}</span><span><small>${s.type==='guide'?L('Guide','Udhërrëfyes'):L('Feature','Artikull')}</small><b>${P(s.t)}</b><span>${P(s.d)}</span></span></a>`;

/* views */
const VIEWS={
home:()=>`<section class="hero"><div class="ht"><h1>${L('Specialty coffee in Prishtina','Kafeja speciale në Prishtinë')}</h1><p>${L('Ten places for coffee and matcha. Find the right one for this hour, this mood and this company.','Dhjetë vende për kafe dhe matcha. Gjej atë që i shkon kësaj ore, këtij humori dhe kësaj shoqërie.')}</p><div class="row">${link('taste',L('Match my taste','Gjej shijen time'),'pink')}${link('cafes',L('See the cafés','Shiko kafenetë'),'line')}</div></div>${pals()}
  <div id="field">${CAFES.map(c=>`<button type="button" data-act="go" data-arg="cafe-${c.id}" style="--c:${c.color}">${c.name}</button>`).join('')}</div></section>
  <section class="band hours"><div class="days" role="group" aria-label="${L('Day','Dita')}">${[1,2,3,4,5,6,0].map(d=>chip('day',d,DAYS()[d].replace('E ','').slice(0,3),V.day===d)).join('')}</div><div id="hb">${hoursBoard()}</div>
  <label class="sl" for="hour"><span class="vh">${L('Hour','Ora')}</span><input type="range" id="hour" min="7" max="23" step="0.5" value="${V.hour}" aria-valuetext="${hm(V.hour)}"></label><div class="row">${link('sun',L('See where the sun is','Shiko ku ka diell'),'cob')}</div></section>
  <section class="band"><h2>${L('Start with these','Nise me këto')}</h2><div class="grid">${['pristine-pour','kumo','fakafe','yuzu','newborn-brew','lunariaa'].map(i=>card(cafe(i))).join('')}</div><div class="row">${link('cafes',L(`See all ${CAFES.length} places`,`Shiko të ${CAFES.length} vendet`),'cob')}</div></section>
  <section class="split pinkb"><div class="band"><h2>${L('Order in Albanian','Porosit si vendas')}</h2><p>${L('Build your drink, then turn the phone around. The card says it for you, politely.','Ndërto pijen dhe ktheje telefonin. Karta e thotë për ty, me mirësjellje.')}</p>${link('order',L('Make an order card','Bëj kartën e porosisë'),'ink')}</div><blockquote lang="sq">Mirëdita! Do të doja një makiato, për këtu, ju lutem.</blockquote></section>
  <section class="split cobb"><div class="band"><h2>${L('Several cups, one walk','Disa filxhanë, një shëtitje')}</h2><p>${L('Pick your stops and a start time. Kupë puts them in the best order and warns you if a door will be shut.','Zgjidh ndalesat dhe orën e nisjes. Kupë i rendit më së miri dhe të lajmëron nëse dera do të jetë e mbyllur.')}</p><div class="row">${link('route',L('Plan a coffee walk','Planifiko shëtitjen'),'pink')}${link('invite',L('Invite a friend','Fto një mik'),'line')}</div></div>${map()}</section>
  <section class="band"><div class="hd"><h2>${L('Read with a cup','Lexo me një filxhan')}</h2><a href="#read">${L('All stories','Të gjitha')}</a></div><div class="srs">${STORIES.slice(0,4).map(storyRow).join('')}</div></section>`,

cafes:()=>`<section class="band"><h1>${L('Cafés','Kafenetë')}</h1><div class="tools"><input type="search" id="q" value="${esc(V.q)}" placeholder="${L('Search a name, street or drink','Kërko emër, rrugë ose pije')}" aria-label="${L('Search','Kërko')}">${chip('opennow','1',L('Open now','Hapur tani'),V.openNow)}${chip('mapon','1',L('Map','Harta'),V.map)}${link('sun',L('Sun outside','Dielli jashtë'),'cob')}</div>
  <div class="chips scroll">${FILTERS.map(f=>chip('filter',f,P(TAGS[f]),V.f.includes(f))).join('')}</div><div id="list">${list()}</div>
  <p class="more">${L('Know one we missed?','Di ndonjë që na ka ikur?')} <a href="#suggest">${L('Suggest a café','Sugjero një kafene')}</a></p></section>`,

sun:()=>`<section class="band sun"><h1>${L('Sun outside','Dielli jashtë')}</h1><p class="lead">${L('Pick a day and an hour to see which cafés the sun can reach.','Zgjidh ditën dhe orën për të parë te cilat kafene arrin dielli.')}</p>
  <div class="chips">${SEASONS().map(([d,t])=>chip('sunday',d,t,V.sun.date===d)).join('')}<label class="dt" for="sundate"><span class="vh">${L('Another day','Ditë tjetër')}</span><input type="date" id="sundate" value="${V.sun.date}"></label></div>
  <label class="sl" for="sunh"><span class="vh">${L('Hour','Ora')}</span><input type="range" id="sunh" min="5" max="21" step="0.25" value="${V.sun.h}" aria-valuetext="${hm(V.sun.h)}"></label>
  <div id="sunb">${sunBoard()}</div>
  <p class="warn">${L('These are estimates for a clear sky. We know the shape of the buildings but the height of only a few, and not which side the tables are on. Trees, awnings and clouds are not counted.','Këto janë vlerësime për qiell të kthjellët. E dimë formën e ndërtesave, por lartësinë vetëm të disave, dhe jo në cilën anë janë tavolinat. Pemët, tendat dhe retë nuk llogariten.')}</p>
  <p>${L('Kumo is missing because its exact spot is not certain, Yuzu because we have no address, and MAÇA because it is inside a mall.','Mungon Kumo sepse vendi i saktë nuk është i sigurt, Yuzu sepse nuk kemi adresë, dhe MAÇA sepse është brenda një qendre tregtare.')}</p>
  <p class="src">${L('Buildings:','Ndërtesat:')} ${out('https://www.openstreetmap.org/copyright','© OpenStreetMap contributors')}, Microsoft, ${out('https://overturemaps.org/','Overture Maps')}</p></section>`,

cafe:id=>{ const c=cafe(id), n=now(), notes=Store.all('note').filter(x=>x.cafe===id); return `<section class="ch" style="--c:${c.color}"><div class="band"><a class="bk" href="#cafes">${ic('back')}${L('Cafés','Kafenetë')}</a><h1>${c.name}</h1><p>${P(c.line)}</p><p class="meta">${st(c)}<span>${ad(c)}</span></p><div class="row">${out(maps(c),c.addr?L('Directions','Udhëzimet'):L('Find it on the map','Gjeje në hartë'),'b ink')}${btn('checkin',L('Check in','Shëno vizitën'),'white',id)}${heart(id,1)}</div>${c.photo?`<p class="cr">${L('Photo:','Foto:')} ${out(c.photo.url,c.photo.by)}</p>`:''}</div>${pic(c)}</section>
  <section class="band two"><div><p class="lead">${P(c.about)}</p>${c.warn?`<p class="warn">${P(c.warn)}</p>`:''}
   ${Sun.has(id)?`<h2>${L('Sun outside today','Dielli jashtë sot')}</h2><p>${sunText(id,n.date)}</p>${sunBar(id,n.date,n.h>5&&n.h<21?n.h:0)}${sunKey()}<p class="src">${c.has.includes('outdoor')?'':L('Seats outside are not confirmed here. ','Ulëset jashtë nuk janë konfirmuar këtu. ')}${L('An estimate from nearby buildings, for a clear sky.','Vlerësim sipas ndërtesave përreth, për qiell të kthjellët.')} <a href="#sun">${L('Compare all cafés','Krahaso kafenetë')}</a></p>`:''}
   <h2>${L('On the bar','Në bar')}</h2><p class="tags">${c.roasts?`<span>${P(TAGS.roasts)}</span>`:''}${c.serves.map(s=>`<span>${P(TAGS[s])}</span>`).join('')}</p>
   <h2>${L('Good to know','Mirë ta dish')}</h2><p class="tags">${c.has.map(s=>`<span>${P(TAGS[s])}</span>`).join('')}</p>
   <div class="row">${btn('orderat',L('Make an order card','Bëj kartën e porosisë'),'cob',id)}${btn('inviteto',L('Invite a friend here','Fto një mik këtu'),'line',id)}</div></div>
   <div><h2>${L('Hours','Orari')}</h2>${!c.hours?`<p>${L('Not confirmed yet.','Ende i pakonfirmuar.')}</p>`:`<table class="wk"><tbody>${[1,2,3,4,5,6,0].map(d=>`<tr ${d===n.dow?'class="td"':''}><th scope="row">${DAYS()[d]}</th><td>${c.hours[d]?hm(c.hours[d][0])+' – '+hm(c.hours[d][1]):L('Closed','Mbyllur')}</td></tr>`).join('')}</tbody></table>`}
   <p class="lk">${c.gmap||c.addr?out(c.gmap||search(c),L('Photos on Google Maps','Fotot në Google Maps')+' '+ic('ext')):''}${c.ig?out('https://www.instagram.com/'+c.ig+'/','Instagram '+ic('ext')):''}${c.tt?out('https://www.tiktok.com/@'+c.tt,'TikTok '+ic('ext')):''}${c.web?out(c.web,L('Website','Uebfaqja')+' '+ic('ext')):''}${c.tel?`<a href="tel:${c.tel.replace(/ /g,'')}">${c.tel}</a>`:''}</p></div></section>
  ${notes.length?`<section class="band"><h2>${L('Your cups here','Filxhanët e tu këtu')}</h2><div class="log">${notes.map(noteRow).join('')}</div></section>`:''}
  <section class="band">${!c.lat?'':`<h2>${L('On foot from here','Në këmbë nga këtu')}</h2><div class="near">${onMap().filter(x=>x!==c).sort((a,b)=>metres(c,a)-metres(c,b)).slice(0,4).map(x=>`<a href="#cafe-${x.id}" style="--c:${x.color}"><b>${x.name}</b><span>${L('about','rreth')} ${walk(c,x)} min</span></a>`).join('')}</div>`}
  <p class="src">${L('Sources','Burimet')}: ${c.src.map(s=>out(s[1],s[0])).join(', ')}</p></section>` },

taste:()=>{ const i=V.quiz.length; if(i>=QUIZ.length) return result(); const q=QUIZ[i];
  return `<section class="quiz"><div class="band"><div class="prog" role="progressbar" aria-valuemin="0" aria-valuemax="5" aria-valuenow="${i}">${QUIZ.map((_,k)=>`<i class="${k<i?'f':k===i?'n':''}"></i>`).join('')}</div><h1>${P(q.q)}</h1><div class="opts">${q.o.map(o=>`<button type="button" data-act="answer" data-arg="${o[0]}">${P(o[1])}</button>`).join('')}</div>${i?btn('unanswer',ic('back')+L('Back','Prapa'),'line'):''}</div></section>` },

order:()=>{ const o=V.order,c=cafe(o.cafe), ds=Object.keys(DRINKS).filter(k=>c.serves.includes(DRINKS[k][3])), s=phrase(o), milky=milkOk(o);
  return `<section class="split pinkb ord"><div class="band"><h1>${L('Order card','Karta e porosisë')}</h1>
   <fieldset><legend>${L('Where','Ku')}</legend><div class="chips">${CAFES.map(x=>chip('ocafe',x.id,x.name,x===c)).join('')}</div></fieldset>
   <fieldset><legend>${L('Drink','Pija')}</legend><div class="chips">${ds.map(k=>chip('odrink',k,Store.lang==='sq'?DRINKS[k][1]:DRINKS[k][0],o.drink===k)).join('')}</div></fieldset>
   <fieldset><legend>${L('How','Si')}</legend><div class="chips">${c.serves.includes('plant')?chip('oplant','1',P(TAGS.plant),o.milk==='plant'&&milky):''}${c.serves.includes('decaf')?chip('odecaf','1',P(TAGS.decaf),o.decaf):''}${chip('ogo','1',L('To go','Me vete'),o.go)}</div></fieldset>
   <div class="step"><button type="button" data-act="oqty" data-arg="-1" id="qminus" aria-label="${L('One less','Një më pak')}" ${o.qty<2?'disabled':''}>−</button><output>${o.qty}</output><button type="button" data-act="oqty" data-arg="1" id="qplus" aria-label="${L('One more','Një më shumë')}" ${o.qty>3?'disabled':''}>+</button></div>
   <p class="small">${L('Specialty menus rotate. Ask what is on today if you do not see your drink.','Menytë ndryshojnë. Pyet çka ka sot nëse nuk e sheh pijen tënde.')}</p></div>
   <div class="say"><blockquote lang="sq">${s.sq}</blockquote>${Store.lang==='en'?`<p><b>Say it</b> ${s.say}</p><p><b>It means</b> ${s.en}</p>`:''}<div class="row">${btn('show',L('Show the barista','Tregoja baristit'),'ink')}${btn('copyorder',L('Copy','Kopjo'),'line')}</div></div></section>` },

route:()=>{ const t=V.trip, r=plan(t); return `<section class="split cobb rt"><div class="band"><h1>${L('Coffee walk','Shëtitje me kafe')}</h1>
   <fieldset><legend>${L('Stops','Ndalesat')}</legend><div class="chips">${onMap().map(c=>chip('stop',c.id,c.name,t.ids.includes(c.id))).join('')}</div></fieldset>
   <div class="fs"><label for="tdate">${L('Day','Dita')}<input type="date" id="tdate" value="${t.date}" min="${now().date}"></label><label for="tstart">${L('Start','Nisja')}<input type="time" id="tstart" value="${t.start}"></label></div>
   <fieldset><legend>${L('Time at each stop','Koha në çdo ndalesë')}</legend><div class="chips">${[30,45,60,90].map(m=>chip('stay',m,m+' min',t.stay===m)).join('')}</div></fieldset></div>${map(t.ids,r.ids)}</section>
   <section class="band"><div class="hd"><h2>${r.ids.length<2?L('Pick at least two stops','Zgjidh së paku dy ndalesa'):`${hm(r.legs[0].at)} – ${hm(r.end)}, ${r.walk} min ${L('on foot','në këmbë')}`}</h2></div>
   ${r.ids.length<2?'':`<ol class="tl">${r.legs.map(l=>`${l.w?`<li class="wk1">${L('Walk about','Ecje rreth')} ${l.w} min</li>`:''}<li style="--c:${l.c.color}"><time>${hm(l.at)}</time><div><a href="#cafe-${l.c.id}"><b>${l.c.name}</b></a><span>${l.c.addr}</span>${l.bad?`<em>${l.bad}</em>`:''}</div></li>`).join('')}</ol>
   <div class="row">${btn('saveroute',L('Save this walk','Ruaje shëtitjen'),'cob')}${out('https://www.google.com/maps/dir/?api=1&travelmode=walking&origin='+ll(r.ids[0])+'&destination='+ll(r.ids.at(-1))+(r.ids.length>2?'&waypoints='+r.ids.slice(1,-1).map(ll).join('%7C'):''),L('Open in Google Maps','Hape në Google Maps'),'b line')}${btn('copyroute',L('Copy as text','Kopjo si tekst'),'line')}</div><p class="small">${L('Walking times are estimates from the distance between coordinates.','Koha e ecjes është vlerësim nga largësia mes koordinatave.')}</p>`}</section>` },

invite:()=>{ const d=V.inv=V.inv||{cafe:'newborn-brew',date:addDay(now().date,1),time:'17:00',who:'',note:''}, c=cafe(d.cafe), pr=problem(d), up=Store.all('plan').sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
  return `<section class="split pinkb"><div class="band"><h1>${d.id?L('Change the plan','Ndrysho planin'):L('Invite a friend','Fto një mik')}</h1><form id="iform" novalidate>
   <fieldset><legend>${L('Where','Ku')}</legend><div class="chips">${CAFES.map(x=>chip('icafe',x.id,x.name,x===c)).join('')}</div></fieldset>
   <div class="fs"><label for="idate">${L('Day','Dita')}<input type="date" id="idate" value="${esc(d.date)}" min="${now().date}"></label><label for="itime">${L('Time','Ora')}<input type="time" id="itime" value="${esc(d.time)}"></label></div>
   <label for="iwho">${L('Who is invited','Kush është i ftuar')}<input id="iwho" maxlength="60" value="${esc(d.who)}" autocomplete="off"></label><label for="inote">${L('Message','Mesazhi')}<input id="inote" maxlength="140" value="${esc(d.note)}" placeholder="${L('First cup is on me','I pari është nga unë')}" autocomplete="off"></label>
   <div id="iprob">${probHtml(pr,d)}</div><div class="row"><button class="b ink" id="isub">${d.id?L('Save changes','Ruaj ndryshimet'):L('Make the invitation','Bëj ftesën')}</button>${d.id?btn('icancel',L('Stop editing','Ndal ndryshimin'),'line'):''}</div></form></div><div class="tk" id="tk">${ticket(d)}</div></section>
   <section class="band"><h2>${L('Your plans','Planet e tua')}</h2>${up.length?`<div class="log">${up.map(p=>planRow(p)).join('')}</div>`:`<p class="empty">${L('Nothing planned yet. Invitations you make are kept here.','Ende asnjë plan. Ftesat që bën ruhen këtu.')}</p>`}<p class="small">${L('This does not book a table. It makes a message for your friend.','Kjo nuk rezervon tavolinë. Bën vetëm një mesazh për mikun tënd.')}</p></section>` },

brew:()=>{ const b=V.brew,m=BREWS[b.m]; return `<section class="brew"><div class="band two"><div><h1>${L('Brew at home','Përgatite në shtëpi')}</h1><div class="chips">${Object.keys(BREWS).map(k=>chip('method',k,BREWS[k].n,k===b.m)).join('')}</div>
   <div class="rng"><label for="dose">${L('Coffee','Kafe')} <b id="dosev">${b.dose} g</b></label><input type="range" id="dose" min="6" max="45" value="${b.dose}"><label for="ratio">${L('Ratio','Raporti')} <b id="ratv">1:${b.ratio}</b></label><input type="range" id="ratio" min="8" max="18" value="${b.ratio}"></div>
   <dl><div><dt>${L('Water','Ujë')}</dt><dd id="wat">${b.dose*b.ratio} g</dd></div><div><dt>${L('Temperature','Temperatura')}</dt><dd>${P(m.temp)}</dd></div><div><dt>${L('Grind','Bluarja')}</dt><dd>${P(m.grind)}</dd></div></dl></div>
   <div class="tm"><svg viewBox="0 0 300 190" aria-hidden="true"><defs><clipPath id="cl"><path d="M20 20H280A130 130 0 0 1 20 20Z"/></clipPath></defs><path d="M10 14H290A140 140 0 0 1 10 14Z" fill="#fff"/><g clip-path="url(#cl)"><rect width="300" height="190" fill="var(--s2)"/><rect id="fill" x="0" y="150" width="300" height="150" fill="${COF}"/></g></svg><div id="clock" role="timer">0:00</div><p id="cue"></p><div class="row">${btn('tgo',L('Start','Nis'),'pink')}${btn('treset',L('Reset','Rifillo'),'line')}</div></div></div></section>
   <section class="band"><h2>${m.n} ${L('step by step','hap pas hapi')}</h2><ol class="stp" id="stp">${stepsHtml()}</ol><div class="row">${btn('checkin',L('Log this cup','Shëno këtë filxhan'),'cob','home')}</div></section>` },

read:()=>{ const k=V.read, ss=STORIES.filter(s=>k==='all'||s.type===k||(k==='saved'&&saved('story-'+s.id))); return `<section class="band"><h1>${L('Read','Lexo')}</h1><div class="chips">${[['all',L('All','Të gjitha')],['guide',L('Guides','Udhërrëfyes')],['feature',L('Features','Artikuj')],['saved',L('Saved','Të ruajturat')]].map(([a,b])=>chip('readf',a,b,k===a)).join('')}</div>
   ${ss.length?`<div class="srs">${ss.map(storyRow).join('')}</div>`:`<p class="empty">${L('No saved stories yet. Open one and tap the bookmark.','Ende asnjë artikull i ruajtur. Hape një dhe prek shenjën.')}</p>`}</section>
   <section class="talk"><div class="band"><h2>${L('Short talk','Bisedë e shkurtër')}</h2><p>${L('Eight questions that get a barista talking. Take one to the counter.','Tetë pyetje që e bëjnë baristin të flasë. Merre një me vete te banaku.')}</p><blockquote><span id="tq">${TALK[V.talk][0]}</span><span lang="sq">${TALK[V.talk][1]}</span></blockquote><div class="row">${btn('talk',ic('back'),'line sq',-1)}<output>${V.talk+1} / ${TALK.length}</output>${btn('talk',ic('next'),'line sq',1)}${btn('talksave',L('Write down the answer','Shëno përgjigjen'),'ink')}</div>
   ${Store.all('answer').length?`<div class="log">${Store.all('answer').map(a=>`<div class="lg"><div><b>${esc(P(TALK[a.q]))}</b><p>${esc(a.text)}</p></div>${btn('del',ic('x'),'ghost sq',a.id)}</div>`).join('')}</div>`:''}</div></section>` },

story:id=>{ const s=STORIES.find(x=>x.id===id), cta={route:['route',L('Plan this walk','Planifiko këtë shëtitje')],order:['order',L('Make an order card','Bëj kartën e porosisë')],cafes:['cafes',L('See the cafés','Shiko kafenetë')],brew:['brew',L('Brew at home','Përgatite në shtëpi')]}[s.cta];
  return `<article><header class="ch" style="--c:${s.color}"><div class="band"><a class="bk" href="#read">${ic('back')}${L('Read','Lexo')}</a><h1>${P(s.t)}</h1><p>${P(s.d)}</p><div class="row">${heart('story-'+id,1)}</div></div>${art(s.art)}</header><div class="band prose">${s.b.map(p=>`<p>${P(p)}</p>`).join('')}${s.src?`<p class="src">${L('Source','Burimi')}: ${s.src.map(x=>out(x[1],x[0])).join(', ')}</p>`:''}<div class="row">${link(cta[0],cta[1],'cob')}</div></div></article><section class="band"><h2>${L('Next','Më pas')}</h2><div class="srs">${STORIES.filter(x=>x!==s).slice(0,2).map(storyRow).join('')}</div></section>` },

passport:()=>{ const notes=Store.all('note').sort((a,b)=>(b.date||'').localeCompare(a.date||'')||b.at-a.at), been=CAFES.filter(c=>notes.some(n=>n.cafe===c.id)), fl={}; notes.forEach(n=>(n.fl||[]).forEach(f=>fl[f]=(fl[f]||0)+1)); const fs=Object.entries(fl).sort((a,b)=>b[1]-a[1]), mx=fs[0]?.[1];
  const sv=Store.all('save'), tr=Store.all('route'), pl=Store.all('plan'), ta=Store.get('taste');
  return `<section class="pp"><div class="band"><h1>${L('Passport','Pasaporta')}</h1><p>${been.length===CAFES.length?L('Every place stamped. The city is yours.','Të gjitha të vulosura. Qyteti është i yti.'):`${been.length} ${L('of','nga')} ${CAFES.length} ${L('stamped','të vulosura')}`}</p><div class="stamps">${CAFES.map(c=>{ const v=notes.filter(n=>n.cafe===c.id), on=v.length; return `<button type="button" class="${on?'on':''}" style="--c:${c.color}" data-act="${on?'go':'checkin'}" data-arg="${on?'cafe-':''}${c.id}"><span>${on?art(c.id):''}</span><b>${c.name}</b><small>${on?v.length+' '+(v.length===1?L('cup','filxhan'):L('cups','filxhanë')):L('Check in','Shëno vizitën')}</small></button>` }).join('')}</div></div></section>
  <section class="band two"><div><div class="hd"><h2>${L('Cups','Filxhanët')}</h2>${btn('checkin',L('Log a cup','Shëno filxhan'),'cob','')}</div>${notes.length?`<div class="log">${notes.map(noteRow).join('')}</div>`:`<p class="empty">${L('No cups yet. Log your first one and write down what you tasted.','Ende asnjë filxhan. Shëno të parin dhe shkruaj çka shijove.')}</p>`}</div>
  <div>${fs.length?`<h2>${L('What you taste most','Çka shijon më së shpeshti')}</h2><div class="bars">${fs.map(([f,k])=>`<div><span>${P(FLAVOURS[f])}</span><i style="width:${k/mx*62}%;background:${FLAVOURS[f][2]}"></i><b>${k}</b></div>`).join('')}</div>`:''}
  <h2>${L('Taste match','Shija jote')}</h2><p>${ta&&cafe(ta.cafe)?`<a href="#cafe-${ta.cafe}">${cafe(ta.cafe).name}</a>. ${P(QUIZ[4].o.find(o=>o[0]===ta.fl)?.[1]||['',''])}. <button type="button" class="tx" data-act="retake">${L('Take it again','Bëje prapë')}</button>`:`<a href="#taste">${L('Answer five questions','Përgjigju pesë pyetjeve')}</a>`}</p>
  <h2>${L('Saved','Të ruajturat')}</h2>${sv.length?`<ul class="sv">${sv.map(x=>{ const s=x.ref.startsWith('story-')&&STORIES.find(y=>'story-'+y.id===x.ref), c=cafe(x.ref); return s||c?`<li><a href="#${s?x.ref:'cafe-'+x.ref}">${s?P(s.t):c.name}</a></li>`:'' }).join('')}</ul>`:`<p class="empty">${L('Tap the bookmark on a café or story.','Prek shenjën te një kafene ose artikull.')}</p>`}
  <h2>${L('Plans and walks','Planet dhe shëtitjet')}</h2>${pl.length+tr.length?`<div class="log">${pl.map(planRow).join('')}${tr.map(t=>`<div class="lg"><div><b>${t.ids.map(i=>cafe(i)?.name).join(', ')}</b><p>${nice(t.date)}, ${esc(t.start)}</p></div><span class="ra">${btn('openroute',L('Open','Hape'),'ghost',t.id)}${btn('del',ic('x'),'ghost sq',t.id)}</span></div>`).join('')}</div>`:`<p class="empty"><a href="#route">${L('Plan a coffee walk','Planifiko një shëtitje')}</a></p>`}
  <h2>${L('Your data','Të dhënat e tua')}</h2><p class="small">${Store.synced?L('Saved privately to your account.','Ruajtur privatisht në llogarinë tënde.'):L('Saved in this browser only.','Ruajtur vetëm në këtë shfletues.')}</p><div class="row">${btn('export',L('Copy my cups','Kopjo filxhanët'),'line')}${btn('wipe',L('Delete everything','Fshij gjithçka'),'line')}</div></div></section>` },

suggest:()=>`<section class="split cobb"><div class="band"><h1>${L('Suggest a café','Sugjero një kafene')}</h1><p>${L('Tell us who roasts the coffee and whether it comes as filter as well as espresso, if you know.','Nëse e di, na trego kush e pjek kafen dhe a shërbehet edhe si filter, jo vetëm si espreso.')}</p><form id="sform" novalidate>
  <label for="sname">${L('Name','Emri')}<input id="sname" maxlength="80" value="${esc(V.draft.sname)}" autocomplete="off"></label><label for="swhere">${L('Street or area','Rruga ose lagjja')}<input id="swhere" maxlength="120" value="${esc(V.draft.swhere)}" autocomplete="off"></label><label for="swhy">${L('Why it belongs here','Pse duhet të jetë këtu')}<textarea id="swhy" rows="3" maxlength="400">${esc(V.draft.swhy)}</textarea></label><p class="err" id="serr" role="alert"></p><button class="b pink" id="ssub">${L('Send suggestion','Dërgo sugjerimin')}</button></form></div>${art('domes')}</section><section class="band"><h2>${L('Suggested so far','Sugjerimet deri tani')}</h2><div class="log" id="slist"></div></section>`
};

/* logic for views */
const ll=id=>encodeURIComponent(pl(cafe(id))+', Prishtina');
function list(){ const n=now(), q=V.q.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const r=CAFES.filter(c=>(!V.openNow||openAt(c,n.dow,n.h))&&V.f.every(f=>f==='roasts'?c.roasts:c.serves.includes(f)||c.has.includes(f))&&(!q||[c.name,c.addr||'',...[...c.serves,...c.has].flatMap(t=>TAGS[t])].join(' ').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').includes(q)));
  return (V.map?`<div class="cobb mapbox">${map(r.map(c=>c.id))}</div>`:'')+(r.length?`<div class="grid">${r.map(card).join('')}</div>`:`<div class="empty"><p>${L('No café matches all of that.','Asnjë kafene nuk i plotëson të gjitha.')}</p>${btn('clearf',L('Clear filters','Hiq filtrat'),'cob')}</div>`) }
const milkOk=o=>(DRINKS[o.drink][3]==='espresso'&&o.drink!=='espresso')||o.drink==='matcha';
function phrase(o){ const d=DRINKS[o.drink], milky=milkOk(o), q=['','një','dy','tre','katër'][o.qty], qs=['','nyuh','dee','treh','KAH-ter'][o.qty];
  return {sq:`Mirëdita! Do të doja ${q} ${d[1]}${milky&&o.milk==='plant'?' me qumësht bimor':''}${o.decaf?', pa kafeinë':''}, ${o.go?'me vete':'për këtu'}, ju lutem.`,
   say:`meer-uh-DEE-tah! doh tuh DOY-ah ${qs} ${d[2]}${milky&&o.milk==='plant'?' meh CHOO-musht bee-MOR':''}${o.decaf?', pah kah-feh-EEN':''}, ${o.go?'meh VEH-teh':'puhr kuh-TOO'}, yoo LOO-tem.`,
   en:`Hello! I would like ${['','one','two','three','four'][o.qty]} ${d[0].toLowerCase()}${milky&&o.milk==='plant'?' with plant milk':''}${o.decaf?', decaf':''}, ${o.go?'to go':'to have here'}, please.`} }
const perms=a=>a.length<2?[a]:a.flatMap((x,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map(p=>[x,...p]));
function plan(t){ const d=dow(t.date), s=toH(t.start||'10:00'); let best=null;
  for(const p of perms(t.ids)){ let h=s,w=0,bad=0; const legs=p.map((id,i)=>{ const c=cafe(id), k=i?walk(cafe(p[i-1]),c):0; h+=k/60; w+=k; const x=c.hours[d], at=h, e=h+t.stay/60; h=e;
      const b=!x?L('Closed on this day','Mbyllur këtë ditë'):at<x[0]?L('Opens at ','Hapet në ')+hm(x[0]):at>=x[1]?L('Already closed, shut at ','E mbyllur që në ')+hm(x[1]):e>x[1]+.01?L('Closes at ','Mbyllet në ')+hm(x[1])+L(', cut it short',', qëndro më pak'):''; if(b) bad++; return {c,at,w:k,bad:b} });
    if(!best||bad<best.bad||(bad===best.bad&&w<best.walk)) best={ids:p,legs,walk:w,bad,end:h} }
  return best||{ids:[],legs:[]} }
const routeText=()=>{ const r=plan(V.trip); return `${L('Coffee walk','Shëtitje me kafe')}, ${nice(V.trip.date)}\n`+r.legs.map(l=>`${hm(l.at)} ${l.c.name}, ${l.c.addr}`).join('\n') };
function problem(d){ if(!d.date||!d.time) return {t:L('Choose a day and a time.','Zgjidh ditën dhe orën.')}; const n=now(), h=toH(d.time), c=cafe(d.cafe); if(d.date<n.date||(d.date===n.date&&h<n.h)) return {t:L('That time has already passed.','Ajo orë ka kaluar.')};
  if(c.hours&&!openAt(c,dow(d.date),h)) return {t:`${c.name} ${L('is closed then.','është e mbyllur atëherë.')}`,alt:CAFES.filter(x=>openAt(x,dow(d.date),h)).slice(0,4)}; return null }
const probHtml=p=>p?`<div class="err" role="alert"><p>${p.t}</p>${p.alt?.length?`<div class="chips">${p.alt.map(x=>`<button type="button" class="chip" data-act="icafe" data-arg="${x.id}">${L('Switch to','Kalo te')} ${x.name}</button>`).join('')}</div>`:''}</div>`:'';
const ticket=d=>{ const c=cafe(d.cafe); return `<div class="tkt" style="--c:${c.color}">${art(c.id)}<div><b>${d.who?esc(d.who)+', '+L('coffee?','kafe?'):L('Coffee?','Kafe?')}</b><p>${pl(c)}</p><p class="wn">${d.date?nice(d.date):''}<br>${esc(d.time)}</p>${d.note?`<p>${esc(d.note)}</p>`:''}</div></div>` };
const inviteText=d=>{ const c=cafe(d.cafe); return `${d.who?d.who+', '+L('coffee?','kafe?'):L('Coffee?','Kafe?')} ${pl(c)}. ${nice(d.date)}, ${d.time}.${d.note?' '+d.note:''}\n${maps(c)}` };
const gcal=d=>{ const c=cafe(d.cafe), a=d.date.replace(/-/g,''), h=toH(d.time), e=Math.min(h+1,23.98), f=x=>pad(Math.floor(x+1e-6))+pad(Math.round((x%1)*60)%60)+'00'; return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(L('Coffee at ','Kafe te ')+c.name)}&dates=${a}T${f(h)}/${a}T${f(e)}&ctz=Europe/Belgrade&location=${encodeURIComponent(pl(c)+', Prishtina')}` };
const planRow=p=>`<div class="lg"><i style="background:${cafe(p.cafe)?.color}"></i><div><b>${cafe(p.cafe)?.name}${p.who?' '+L('with','me')+' '+esc(p.who):''}</b><p>${nice(p.date)}, ${esc(p.time)}</p></div><span class="ra">${btn('openplan',L('Open','Hape'),'ghost',p.id)}${btn('del',ic('x'),'ghost sq',p.id)}</span></div>`;
const beans=k=>`<span class="rt5" role="img" aria-label="${k} / 5">${[1,2,3,4,5].map(i=>`<svg viewBox="0 0 20 11"><path d="M0 1h20a10 10 0 0 1-20 0Z" style="fill:var(${i<=k?'--cup':'--cup0'})"/></svg>`).join('')}</span>`;
const noteRow=n=>`<div class="lg"><i style="background:${cafe(n.cafe)?.color||'#fff'}"></i><div><b>${esc(n.drink)||L('Coffee','Kafe')}, ${cafe(n.cafe)?.name||L('at home','në shtëpi')}</b><p>${n.date?nice(n.date):''} ${n.rate?beans(n.rate):''}</p>${n.fl?.length?`<p class="fl">${n.fl.filter(f=>FLAVOURS[f]).map(f=>`<span><u style="background:${FLAVOURS[f][2]}"></u>${P(FLAVOURS[f])}</span>`).join('')}</p>`:''}${n.text?`<p>${esc(n.text)}</p>`:''}</div><span class="ra">${btn('editnote',L('Edit','Ndrysho'),'ghost',n.id)}${btn('del',ic('x'),'ghost sq',n.id)}</span></div>`;
function score(){ const s=CAFES.map(c=>({c,n:0,why:[]})); QUIZ.forEach((q,i)=>{ if(q.flavour) return; const o=q.o.find(o=>o[0]===V.quiz[i]); o[2].forEach((id,k)=>{ const r=s.find(x=>x.c.id===id); r.n+=1; r.why.push(P(o[3])) }) }); const pref=QUIZ[0].o.find(o=>o[0]===V.quiz[0])[2]; return s.sort((a,b)=>b.n-a.n||((pref.indexOf(a.c.id)+9)%9)-((pref.indexOf(b.c.id)+9)%9)) }
const drinkFor=c=>{ const a=V.quiz[0]; return a==='matcha'&&c.serves.includes('matcha')||!c.serves.includes('espresso')?'matcha':a==='cold'?(['nitro','coldbrew','tonic','matcha'].find(k=>c.serves.includes(k))||'espresso'):a==='black'?(c.serves.includes('chemex')?'chemex':c.serves.includes('filter')?'filter':'espresso'):a==='short'?'espresso':'macchiato' };
function result(){ const [w,...r]=score(), c=w.c, fl=V.quiz[0]==='matcha'?'matcha':V.quiz[4], dr=drinkFor(c); return `<section class="ch" style="--c:${c.color}"><div class="band"><p>${L('Your place is','Vendi yt është')}</p><h1>${c.name}</h1><ul class="why">${w.why.map(x=>`<li>${x[0].toUpperCase()+x.slice(1)}</li>`).join('')}</ul><div class="row">${link('cafe-'+c.id,L('See the café','Shiko kafenenë'),'ink')}${btn('orderthis',L('Order ','Porosit ')+(Store.lang==='sq'?DRINKS[dr][1]:DRINKS[dr][0].toLowerCase()),'white',c.id+'|'+dr)}</div></div>${art(c.id)}</section>
  <section class="band two"><div><h2>${L('What to ask for','Çka të kërkosh')}</h2><p class="lead">${P(ASK[fl])}</p></div><div><h2>${L('How the others did','Si dolën të tjerat')}</h2><div class="bars">${[w,...r].slice(0,5).map(x=>`<div><span>${x.c.name}</span><i style="width:${x.n/4*50}%;background:${x.c.color}"></i><b>${x.n} ${L('of','nga')} 4</b></div>`).join('')}</div><div class="row">${btn('retake',L('Take it again','Bëje prapë'),'line')}</div></div></section>` }

/* brew timer */
const bw=()=>V.brew.dose*V.brew.ratio, mmss=t=>Math.floor(t/60)+':'+pad(Math.floor(t%60));
const stepsHtml=()=>{ const m=BREWS[V.brew.m]; let a=0; return m.steps.map((s,i)=>{ const f=a; a=s[0]; const pw=i?m.steps[i-1][1]:0; return `<li data-to="${s[0]}"><time>${mmss(f)}</time><b>${P(s[2])}</b><span>${s[1]>pw?L('up to','deri në')+' '+Math.round(bw()*s[1])+' g':''}</span></li>` }).join('') };
let tick=0, t0=0;
function paint(){ const b=V.brew,m=BREWS[b.m],end=m.steps.at(-1)[0],c=$('#clock'); if(!c){ return }
  const i=Math.max(0,m.steps.findIndex(s=>b.t<s[0])), done=b.t>=end, s=m.steps[done?m.steps.length-1:i], f0=i?m.steps[i-1][0]:0, w0=i?m.steps[i-1][1]:0, w=done?1:w0+(s[1]-w0)*Math.min(1,(b.t-f0)/(s[0]-f0));
  c.textContent=mmss(b.t); $('#fill').setAttribute('y',150-w*126); $('#cue').textContent=done?L('Done. Enjoy it.','Gati. Të bëftë mirë.'):b.t||b.run?`${P(s[2])}${s[1]>w0?', '+L('to','deri')+' '+Math.round(bw()*s[1])+' g':''}`:L('Press start when the first water goes in.','Shtyp nis kur të hedhësh ujin e parë.');
  $('[data-act=tgo]').textContent=b.run?L('Pause','Ndal'):b.t&&!done?L('Continue','Vazhdo'):L('Start','Nis');
  $$('#stp li').forEach((l,k)=>l.className=done||k<i?'dn':(b.t||b.run)&&k===i?'cu':'') }
function runT(on){ const b=V.brew; clearInterval(tick); b.run=on; if(on){ if(b.t>=BREWS[b.m].steps.at(-1)[0]) b.t=0; t0=performance.now()-b.t*1000; tick=setInterval(()=>{ b.t=(performance.now()-t0)/1000; if(b.t>=BREWS[b.m].steps.at(-1)[0]){ b.t=BREWS[b.m].steps.at(-1)[0]; runT(false); return } paint() },200) } paint() }

/* dialog, toast, copy */
const dlg=$('#dlg');
const sheet=(h,body,cls='')=>{ dlg.className=cls; dlg.innerHTML=`<div class="dh"><h2 id="dlgh">${h}</h2>${btn('close',ic('x'),'ghost sq')}</div>${body}`; if(!dlg.open) dlg.showModal(); dlg.scrollTop=0 };
dlg.addEventListener('click',e=>{ if(e.target===dlg) dlg.close() });
let tt; const toast=(m,undo)=>{ const t=$('#toast'); clearTimeout(tt); t.innerHTML=`<span>${m}</span>${undo?`<button type="button">${L('Undo','Kthe')}</button>`:''}`; t.className='on'; if(undo) t.querySelector('button').onclick=()=>{ undo(); t.className=''; render(true) }; tt=setTimeout(()=>t.className='',undo?7000:3500) };
const copy=async s=>{ try{ await navigator.clipboard.writeText(s); toast(L('Copied','U kopjua')) }catch{ sheet(L('Copy this text','Kopjo këtë tekst'),`<textarea id="cp" rows="7" readonly>${esc(s)}</textarea>`); $('#cp').select() } };
function noteForm(n){ V.nf=n; const c=cafe(n.cafe), ds=Object.keys(DRINKS).filter(k=>!c||c.serves.includes(DRINKS[k][3])).map(k=>DRINKS[k][0]);
  if(!c) ds.push(...Object.values(BREWS).map(b=>b.n).filter(x=>!ds.includes(x)));
  sheet(n.id?L('Edit this cup','Ndrysho filxhanin'):L('Log a cup','Shëno filxhan'),`<form id="nform"><fieldset><legend>${L('Where','Ku')}</legend><div class="chips">${CAFES.map(x=>chip('ncafe',x.id,x.name,n.cafe===x.id)).join('')}${chip('ncafe','home',L('At home','Në shtëpi'),n.cafe==='home')}</div></fieldset>
  <div class="fs"><label for="ndrink">${L('Drink','Pija')}<select id="ndrink">${[...new Set([...ds,...(n.drink?[n.drink]:[])])].map(d=>`<option ${d===n.drink?'selected':''}>${esc(d)}</option>`).join('')}</select></label><label for="ndate">${L('Day','Dita')}<input type="date" id="ndate" value="${n.date}" max="${now().date}"></label></div>
  <fieldset><legend>${L('How was it','Si ishte')}</legend><div class="rate">${[1,2,3,4,5].map(i=>`<button type="button" data-act="nrate" data-arg="${i}" id="nrate-${i}" aria-pressed="${n.rate===i}" aria-label="${i} / 5"><svg viewBox="0 0 40 24"><path d="M2 3h36a18 18 0 0 1-36 0Z" style="fill:var(${i<=n.rate?'--cup':'--cup0'})"/></svg></button>`).join('')}</div></fieldset>
  <fieldset><legend>${L('What did you taste','Çka shijove')}</legend><div class="chips">${Object.keys(FLAVOURS).map(f=>chip('nfl',f,`<u style="background:${FLAVOURS[f][2]}"></u>${P(FLAVOURS[f])}`,n.fl.includes(f))).join('')}</div></fieldset>
  <label for="ntext">${L('Note','Shënim')}<textarea id="ntext" rows="2" maxlength="300">${esc(n.text)}</textarea></label><p class="err" id="nerr" role="alert"></p><button class="b cob" id="nsub">${L('Save cup','Ruaj filxhanin')}</button></form>`) }
const grab=()=>{ const n=V.nf; if($('#ndrink')){ n.drink=$('#ndrink').value; n.date=$('#ndate').value||n.date; n.text=$('#ntext').value } return n };
const refocus=id=>{ const e=id&&document.getElementById(id); e&&e.focus({preventScroll:true}) };

/* actions */
const A={
 go:a=>location.hash=a, pal(p){ pal=p; document.documentElement.dataset.pal=p; try{ localStorage.setItem('kupola-pal',p) }catch{} render(true); refocus('pal-'+p) }, lang(){ Store.lang=Store.lang==='sq'?'en':'sq'; render(true); $('#lang').focus() },
 day(a){ V.day=+a; hb(); $$('[data-act=day]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.arg===a)) },
 save(id){ const s=saved(id); if(s){ const o=Store.del(s.id); toast(L('Removed from saved','U hoq nga të ruajturat'),()=>Store.put(o)) }else{ Store.put({kind:'save',ref:id}); toast(L('Saved to your passport','U ruajt në pasaportë')) } render(true); refocus('save-'+id) },
 opennow(){ V.openNow=!V.openNow; render(true) }, mapon(){ V.map=!V.map; render(true) }, filter(f){ V.f=V.f.includes(f)?V.f.filter(x=>x!==f):[...V.f,f]; const x=$('.chips.scroll').scrollLeft; render(true); $('.chips.scroll').scrollLeft=x },
 clearf(){ V.f=[];V.q='';V.openNow=false; render(true) },
 answer(a){ V.quiz.push(a); if(V.quiz.length===5){ const w=score()[0]; Store.put({id:'taste',kind:'taste',cafe:w.c.id,fl:a,at:Date.now()}) } render(); }, unanswer(){ V.quiz.pop(); render() }, retake(){ V.quiz=[]; if(location.hash==='#taste') render(); else location.hash='taste' },
 orderthis(a){ const [c,d]=a.split('|'); Object.assign(V.order,{cafe:c,drink:d,milk:'none',decaf:false}); location.hash='order' }, orderat(id){ A.ocafe(id,1); location.hash='order' },
 ocafe(id,q){ const o=V.order; o.cafe=id; if(!cafe(id).serves.includes(DRINKS[o.drink][3])) o.drink=Object.keys(DRINKS).find(k=>cafe(id).serves.includes(DRINKS[k][3])); if(!cafe(id).serves.includes('plant')) o.milk='none'; if(!cafe(id).serves.includes('decaf')) o.decaf=false; q===1||render(true) }, odrink(d){ V.order.drink=d; render(true) },
 oplant(){ const o=V.order; if(!milkOk(o)) return toast(L('Pick a milk drink first','Zgjidh së pari një pije me qumësht')); o.milk=o.milk==='plant'?'none':'plant'; render(true) }, odecaf(){ V.order.decaf=!V.order.decaf; render(true) }, ogo(){ V.order.go=!V.order.go; render(true) }, oqty(d){ V.order.qty=Math.min(4,Math.max(1,V.order.qty+ +d)); render(true) },
 show(){ const s=phrase(V.order); sheet(cafe(V.order.cafe).name,`<blockquote lang="sq">${s.sq}</blockquote>`,'full') }, copyorder(){ copy(phrase(V.order).sq) },
 stop(id){ const t=V.trip; t.ids=t.ids.includes(id)?t.ids.filter(x=>x!==id):[...t.ids,id]; render(true) }, stay(m){ V.trip.stay=+m; render(true) },
 saveroute(){ const t=V.trip; Store.put({kind:'route',ids:plan(t).ids,date:t.date,start:t.start,stay:t.stay}); toast(L('Walk saved to your passport','Shëtitja u ruajt në pasaportë')) }, copyroute(){ copy(routeText()) },
 openroute(id){ const r=Store.get(id); V.trip={ids:[...r.ids],date:r.date,start:r.start,stay:r.stay}; location.hash='route' },
 sunday(d){ V.sun.date=d; render(true) },
 inviteto(id){ V.inv=null; VIEWS.invite(); V.inv.cafe=id; const d=V.inv; for(let i=0;i<7&&problem(d);i++) { if(!openAt(cafe(id),dow(d.date),toH(d.time))&&cafe(id).hours?.[dow(d.date)]) d.time='11:00'; else d.date=addDay(d.date,1) } location.hash='invite' },
 icafe(id){ V.inv.cafe=id; render(true) }, icancel(){ V.inv=null; render(true) },
 openplan(id){ const p=Store.get(id), past=p.date<now().date; sheet(L('Invitation','Ftesa'),`${ticket(p)}<div class="row">${btn('copyplan',L('Copy message','Kopjo mesazhin'),'cob',id)}${past?'':out(gcal(p),L('Add to Google Calendar','Shto në Google Calendar'),'b line')}${btn('editplan',L('Change','Ndrysho'),'line',id)}</div>`) },
 copyplan(id){ copy(inviteText(Store.get(id))) }, editplan(id){ V.inv={...Store.get(id)}; dlg.close(); if(location.hash==='#invite') render(); else location.hash='invite' },
 method(m){ clearInterval(tick); V.brew={m,dose:BREWS[m].dose,ratio:BREWS[m].ratio,t:0,run:false}; render(true) }, tgo(){ runT(!V.brew.run) }, treset(){ V.brew.t=0; runT(false) },
 readf(k){ V.read=k; render(true) }, talk(d){ V.talk=(V.talk+ +d+TALK.length)%TALK.length; const f=d>0?1:0; render(true); $$('[data-act=talk]')[f].focus({preventScroll:true}) },
 talksave(){ sheet(P(TALK[V.talk]),`<form id="aform"><label for="atext">${L('What they said','Çka të thanë')}<textarea id="atext" rows="4" maxlength="500"></textarea></label><p class="err" id="aerr" role="alert"></p><button class="b cob" id="asub">${L('Save','Ruaj')}</button></form>`) },
 checkin(id){ const h=id==='home'; noteForm({kind:'note',cafe:id||'pristine-pour',drink:h?BREWS[V.brew.m].n:'',date:now().date,rate:4,fl:[],text:''}) }, editnote(id){ noteForm({fl:[],...JSON.parse(JSON.stringify(Store.get(id)))}) },
 ncafe(id){ grab().cafe=id; noteForm(V.nf); refocus('ncafe-'+id) }, nrate(i){ grab().rate=+i; noteForm(V.nf); refocus('nrate-'+i) }, nfl(f){ const n=grab(); n.fl=n.fl.includes(f)?n.fl.filter(x=>x!==f):[...n.fl,f]; const y=dlg.scrollTop; noteForm(n); dlg.scrollTop=y; refocus('nfl-'+f) },
 del(id){ const o=Store.del(id); if(V.inv?.id===id) V.inv=null; render(true); toast(L('Deleted','U fshi'),()=>Store.put(o)) }, close(){ dlg.close() },
 export(){ const n=Store.all('note'); if(!n.length) return toast(L('No cups to copy yet','Ende s’ka filxhanë për kopjim')); copy(n.map(x=>`${x.date} ${x.drink}, ${cafe(x.cafe)?.name||L('at home','në shtëpi')}, ${x.rate}/5${x.fl?.length?', '+x.fl.map(f=>P(FLAVOURS[f])).join(' + '):''}${x.text?'. '+x.text:''}`).join('\n')) },
 wipe(){ sheet(L('Delete everything?','Të fshihet gjithçka?'),`<p>${L('Your cups, stamps, plans, walks and saved items will be gone. This cannot be undone.','Filxhanët, vulat, planet, shëtitjet dhe të ruajturat do të zhduken. Kjo nuk kthehet.')}</p><div class="row">${btn('wipeyes',L('Delete everything','Fshij gjithçka'),'ink')}${btn('close',L('Keep it','Mbaje'),'line')}</div>`) }, wipeyes(){ Store.clear(); V.quiz=[]; dlg.close(); render(true); toast(L('Everything deleted','Gjithçka u fshi')) }
};
document.addEventListener('click',e=>{ const b=e.target.closest('[data-act]'); if(b&&!b.disabled) A[b.dataset.act](b.dataset.arg);
  if(e.target.id==='skip'){ e.preventDefault(); $('#main').focus() } });
const hb=()=>{ $('#hb').innerHTML=hoursBoard(); $('#hour').setAttribute('aria-valuetext',hm(V.hour)) };
document.addEventListener('input',e=>{ const t=e.target,v=t.value;
  if(t.id==='sunh'){ V.sun.h=+v; t.setAttribute('aria-valuetext',hm(+v)); $('#sunb').innerHTML=sunBoard() } else if(t.id==='hour'){ V.hour=+v; hb() } else if(t.id==='q'){ V.q=v; $('#list').innerHTML=list() }
  else if(t.id==='dose'||t.id==='ratio'){ V.brew[t.id]=+v; $('#dosev').textContent=V.brew.dose+' g'; $('#ratv').textContent='1:'+V.brew.ratio; $('#wat').textContent=bw()+' g'; $('#stp').innerHTML=stepsHtml(); paint() }
  else if(/^i(date|time|who|note)$/.test(t.id)){ V.inv[t.id.slice(1)]=v; $('#tk').innerHTML=ticket(V.inv); if(t.id==='idate'||t.id==='itime') $('#iprob').innerHTML=probHtml(problem(V.inv),V.inv) }
  else if(/^s(name|where|why)$/.test(t.id)) V.draft[t.id]=v });
document.addEventListener('change',e=>{ const t=e.target; if(t.id==='sundate'&&t.value){ V.sun.date=t.value; render(true) } if(t.id==='tdate'&&t.value){ V.trip.date=t.value; render(true) } if(t.id==='tstart'&&t.value){ V.trip.start=t.value; render(true) } });
document.addEventListener('submit',async e=>{ e.preventDefault(); const f=e.target.id;
  if(f==='iform'){ if(problem(V.inv)) return refocus('itime'); const p=Store.put({...V.inv,kind:'plan',who:V.inv.who.trim(),note:V.inv.note.trim()}); V.inv=null; render(true); A.openplan(p.id) }
  if(f==='nform'){ const n=grab(); if(!n.date||n.date>now().date) return $('#nerr').textContent=L('Choose today or an earlier day.','Zgjidh sot ose një ditë më herët.'); n.text=n.text.trim(); const first=cafe(n.cafe)&&!Store.all('note').some(x=>x.cafe===n.cafe&&x.id!==n.id), nu=!n.id; Store.put(n); dlg.close(); render(true); toast(nu&&first?`${cafe(n.cafe).name} ${L('stamped in your passport','u vulos në pasaportë')}`:L('Cup saved','Filxhani u ruajt')) }
  if(f==='aform'){ const v=$('#atext').value.trim(); if(!v) return $('#aerr').textContent=L('Write a few words first.','Shkruaj së pari disa fjalë.'); Store.put({kind:'answer',q:V.talk,text:v}); dlg.close(); render(true); toast(L('Answer saved','Përgjigjja u ruajt')) }
  if(f==='sform'){ const d=V.draft, nm=(d.sname||'').trim(), wh=(d.swhere||'').trim(); if(!nm||!wh) return $('#serr').textContent=L('Add a name and where it is.','Shto emrin dhe vendin.'); const it={name:nm,where:wh,why:(d.swhy||'').trim(),at:Date.now()};
    const b=$('#ssub'); b.disabled=true; let ok=false; try{ if(Store.db){ await Store.db.doc('suggestions/s'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)).set(it); ok=true } }catch{}
    if(ok){ V.draft={}; render(true); toast(L('Suggestion sent. Faleminderit!','Sugjerimi u dërgua. Faleminderit!')) }
    else{ b.disabled=false; $('#serr').innerHTML=L('It could not be sent from here. Your text is still in the form.','Nuk mundi të dërgohet nga këtu. Teksti yt është ende në formular.')+' '; const c=document.createElement('button'); c.type='button'; c.className='tx'; c.textContent=L('Copy it instead','Kopjoje'); c.onclick=()=>copy(`${it.name}, ${it.where}. ${it.why}`); $('#serr').append(c) } } });

let sug=null, sugOn=false;
function sugs(){ const el=$('#slist'); if(!el) return; if(Store.db&&!sugOn){ sugOn=true; try{ Store.db.collection('suggestions').onSnapshot(s=>{ sug=s.docs.map(d=>d.data()).sort((a,b)=>b.at-a.at); sugs() },()=>{}) }catch{} }
  el.innerHTML=sug?.length?sug.map(s=>`<div class="lg"><div><b>${esc(s.name)}</b><p>${esc(s.where)}</p>${s.why?`<p>${esc(s.why)}</p>`:''}</div></div>`).join(''):`<p class="empty">${L('None yet. Yours could be the first.','Ende asnjë. I yti mund të jetë i pari.')}</p>` }

/* router */
let cur='';
function render(stay){
  let r=location.hash.slice(1)||'home', html; const y=scrollY, fid=document.activeElement?.id;
  if(r.startsWith('cafe-')&&cafe(r.slice(5))) html=VIEWS.cafe(r.slice(5)); else if(r.startsWith('story-')&&STORIES.some(s=>s.id===r.slice(6))) html=VIEWS.story(r.slice(6)); else { if(!VIEWS[r]||r==='cafe'||r==='story') r='home'; html=VIEWS[r]() }
  window.Field?.unmount(); if(cur==='brew'&&r!=='brew'&&V.brew.run) runT(false);
  chrome(r); $('#main').innerHTML=html; document.body.dataset.v=r.split('-')[0]; cur=r;
  if(r==='home') window.Field?.mount(id=>location.hash='cafe-'+id); if(r==='brew') paint(); if(r==='suggest') sugs();
  if(stay){ scrollTo(0,y); refocus(fid) } else scrollTo(0,0);
}
addEventListener('hashchange',()=>{ if(dlg.open) dlg.close(); render(); $('#main').focus({preventScroll:true}) });
addEventListener('field-ready',()=>{ if(cur==='home') window.Field.mount(id=>location.hash='cafe-'+id) });
const hot=window.claude?.hot; hot?.snapshot?.(()=>({quiz:V.quiz,order:V.order,trip:V.trip,inv:V.inv,draft:V.draft,brew:{...V.brew,run:false}}));
if(!PALS.some(p=>p[0]===pal)) pal='yellow'; document.documentElement.dataset.pal=pal;
const boot=d=>{ if(d) Object.assign(V,d); render() };
hot?.ready?hot.ready(boot):boot(hot?.data);
Store.connect(()=>{ const a=document.activeElement; if(!dlg.open&&!(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName))&&['passport','suggest','invite','cafes','read'].includes(cur)) render(true); });
}
