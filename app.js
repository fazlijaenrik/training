'use strict';
/* ---------- Übungen und Plan ---------- */
/* Typ: r = Wiederholungen, rk = Wiederholungen + kg, s = Sekunden, sk = Sekunden + kg */
const EX={
lieg:{n:'Liegestütze erhöht',t:'r',h:'Hände etwas breiter als die Schultern auf eine feste Arbeitsplatte. Körper gerade, Bauch und Po anspannen. Brust langsam zur Kante senken, Ellbogen schräg nach hinten, dann hochdrücken.',up:'Stütz die Hände tiefer ab, zum Beispiel mit „Liegestütze tief erhöht“.'},
rud:{n:'Rudern mit Rucksack',t:'rk',h:'Knie leicht beugen, Oberkörper mit geradem Rücken vorneigen. Rucksack zum Bauchnabel ziehen, Schulterblätter zusammendrücken, langsam ablassen.'},
kreuz:{n:'Rucksack-Kreuzheben',t:'rk',h:'Rucksack steht nah an den Füßen. Hüfte nach hinten, Knie beugen, Rücken gerade, dann aus Beinen und Po aufstehen.'},
curl:{n:'Bizepscurls',t:'rk',h:'Rucksack an den Seiten oder am Griff halten. Ellbogen bleiben am Körper, kein Schwung.'},
plank:{n:'Unterarmstütz',t:'s',h:'Ellbogen unter den Schultern, Körper gerade. Beende den Satz, wenn die Hüfte durchhängt.',up:'Halte 5 bis 10 Sekunden länger.'},
press:{n:'Schulterdrücken',t:'rk',h:'Rucksack vor der Brust halten und über den Kopf drücken. Bauch fest, kein Hohlkreuz.'},
rud1:{n:'Einarmiges Rudern',t:'rk',side:1,h:'Eine Hand auf einem stabilen Stuhl abstützen, mit der anderen den Rucksack zur Hüfte ziehen. Oberkörper nicht verdrehen.'},
eng:{n:'Enge Liegestütze erhöht',t:'r',h:'Wie erhöhte Liegestütze, aber Hände schulterbreit und Ellbogen nah am Körper.',up:'Stütz die Hände tiefer ab.'},
knie:{n:'Kniebeugen',t:'r',h:'Füße schulterbreit, Po nach hinten unten, Fersen am Boden.',up:'Wechsle zu „Kniebeugen mit Rucksack“.'},
trag:{n:'Taschen tragen',t:'sk',h:'Zwei gleich schwere Taschen, aufrecht gehen, Schultern unten. Trag das Gewicht beider Taschen zusammen ein.'},
lieg2:{n:'Liegestütze tief erhöht',t:'r',h:'Hände auf einer stabilen, niedrigen Kante, zum Beispiel einer Treppenstufe. Sonst wie erhöhte Liegestütze.',up:'Wechsle zu „Liegestütze am Boden“.'},
lieg3:{n:'Liegestütze am Boden',t:'r',h:'Hände etwas breiter als die Schultern, Körper gerade, Brust bis knapp über den Boden senken.',up:'Senk dich langsamer ab, etwa 3 bis 4 Sekunden.'},
knie2:{n:'Kniebeugen mit Rucksack',t:'rk',h:'Rucksack vor der Brust halten. Füße schulterbreit, Po nach hinten unten, Fersen am Boden.'},
klimm:{n:'Klimmzüge',t:'r',h:'Schulterblätter nach unten ziehen, dann das Kinn über die Stange. Langsam ablassen.',up:'Senk dich langsamer ab, etwa 3 bis 4 Sekunden.'}
};
const PLAN={A:[['lieg',3,6,12],['rud',3,8,12],['kreuz',2,10,12],['curl',2,10,15],['plank',2,20,40]],
B:[['press',3,8,12],['rud1',3,8,12],['eng',2,6,10],['knie',2,10,15],['trag',2,30,40]],
C:[['lieg',3,6,12],['rud',3,8,12],['press',2,8,12],['curl',2,10,15],['trag',2,30,40]]};
const DEF={r:[8,0],rk:[8,5],s:[20,0],sk:[30,10]};
const WK={TraditionalStrengthTraining:'Krafttraining',FunctionalStrengthTraining:'Funktionelles Krafttraining',Walking:'Gehen',Running:'Laufen',Hiking:'Wandern',Cycling:'Radfahren',CoreTraining:'Rumpftraining',HighIntensityIntervalTraining:'Intervalltraining',Swimming:'Schwimmen',Yoga:'Yoga'};

/* ---------- Speicher ---------- */
const KEY='training.v1';
const fresh=()=>({v:1,plan:[{from:'2026-12-19',days:{1:'A',3:'B',6:'C'}}],goal:75,rest:75,log:{},kg:{},sore:{},custom:{},health:{days:{},workouts:[],at:''},backup:'',theme:'auto',stepGoal:6000,goals:{},use:{},me:{vor:'',nach:'',geb:'',cm:0}});
const isDate=s=>/^\d{4}-\d\d-\d\d$/.test(s);
const num=(v,a,b)=>typeof v==='number'&&isFinite(v)&&v>=a&&v<=b;
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
/* Prüft gespeicherte Daten und Backups, übernimmt nur gültige Werte. */
function clean(x){
  x=obj(x);const o=fresh();
  for(const[k,e]of Object.entries(obj(x.custom)))if(/^c\w+$/.test(k)&&e&&DEF[e.t])o.custom[k]={n:String(e.n).slice(0,60),t:e.t};
  const p=(Array.isArray(x.plan)?x.plan:[]).filter(e=>e&&isDate(e.from)).map(e=>({from:e.from,days:Object.fromEntries(Object.entries(obj(e.days)).filter(([k,v])=>/^[0-6]$/.test(k)&&PLAN[v]))})).sort((a,b)=>a.from<b.from?-1:1);
  if(p.length)o.plan=p;
  const me=obj(x.me);o.me={vor:String(me.vor||'').slice(0,40),nach:String(me.nach||'').slice(0,40),geb:isDate(me.geb)?me.geb:'',cm:num(me.cm,100,250)?me.cm:0};
  if(['auto','light','dark'].includes(x.theme))o.theme=x.theme;if(num(x.stepGoal,500,60000))o.stepGoal=x.stepGoal;
  for(const[k,v]of Object.entries(obj(x.goals)))if((EX[k]||o.custom[k])&&num(v,.5,9999))o.goals[k]=v;
  for(const[d,v]of Object.entries(obj(x.use)))if(isDate(d)&&PLAN[v])o.use[d]=v;
  if(num(x.goal,30,250))o.goal=x.goal;if(num(x.rest,0,600))o.rest=x.rest;
  for(const[d,l]of Object.entries(obj(x.log)))if(isDate(d)&&Array.isArray(l)){const s=l.filter(e=>e&&(EX[e.e]||o.custom[e.e])&&num(e.r,1,9999)&&num(e.k||0,0,999)).map(e=>({e:e.e,r:e.r,k:e.k||0}));if(s.length)o.log[d]=s}
  for(const[d,v]of Object.entries(obj(x.kg)))if(isDate(d)&&num(v,20,400))o.kg[d]=v;
  for(const[d,v]of Object.entries(obj(x.sore)))if(isDate(d)&&num(v,1,10))o.sore[d]=Math.round(v);
  const h=obj(x.health);for(const[d,v]of Object.entries(obj(h.days)))if(isDate(d)){const c={};for(const k of['steps','rhr','sleep','kcal','min','hrv','rr'])if(num(obj(v)[k],0,1e6))c[k]=v[k];o.health.days[d]=c}
  if(Array.isArray(h.workouts))o.health.workouts=h.workouts.filter(w=>w&&isDate(w.d)).map(w=>({d:w.d,t:String(w.t).slice(0,5),k:String(w.k).slice(0,60),m:+w.m||0}));
  if(isDate(h.at))o.health.at=h.at;if(isDate(x.backup))o.backup=x.backup;
  return o}
let S;try{S=clean(JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){S=fresh()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));return true}catch(e){toast('Speichern fehlgeschlagen. Sichere deine Daten als Backup.');return false}}

/* ---------- Hilfen ---------- */
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const D=s=>new Date(+s.slice(0,4),s.slice(5,7)-1,+s.slice(8,10),12);
const plus=(s,n)=>{const d=D(s);d.setDate(d.getDate()+n);return iso(d)};
const diff=(a,b)=>Math.round((D(b)-D(a))/864e5);
const today=()=>iso(new Date());
const mon=s=>plus(s,-((D(s).getDay()+6)%7));
const fd=(s,o)=>D(s).toLocaleDateString('de-DE',o||{day:'numeric',month:'short'});
const nf=(n,d=1)=>n.toLocaleString('de-DE',{maximumFractionDigits:d});
const parse=s=>parseFloat(String(s).replace(',','.'));
const avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
const ex=id=>EX[id]||S.custom[id];
const timed=id=>ex(id).t[0]==='s',loaded=id=>ex(id).t.endsWith('k');
const letter=d=>{let r;for(const p of S.plan)if(p.from<=d)r=p;return r?r.days[D(d).getDay()]||'':''};
const lp=d=>letter(d)||S.use[d]||'';
const early=d=>{const n=diff(S.plan[0].from,d);return n>=0&&n<14};
const target=(id,d)=>{const p=(PLAN[lp(d)]||[]).find(x=>x[0]===id)||Object.values(PLAN).flat().find(x=>x[0]===id);return p?{sets:early(d)?Math.min(2,p[1]):p[1],lo:p[2],hi:p[3]}:null};
const setsOf=(d,id)=>(S.log[d]||[]).filter(x=>x.e===id);
const trained=d=>!!(S.log[d]&&S.log[d].length);
const lastTime=(id,before)=>Object.keys(S.log).filter(d=>d<before&&setsOf(d,id).length).sort().pop();
const score=(id,s)=>ex(id).t==='rk'?s.k*(1+s.r/30):ex(id).t==='sk'?s.k*s.r:s.r;
const unit=id=>({r:'Wdh.',rk:'Punkte',s:'Sek.',sk:'kg × Sek.'})[ex(id).t];
function status(d){const p=letter(d),t=today();if(trained(d))return p?'done':'extra';if(!p)return'';return d<t?'miss':'plan'}
const ST={done:'Trainiert',extra:'Zusätzlich trainiert',miss:'Nicht trainiert',plan:'Geplant','':'Kein Training geplant'};
/* Nachgeholte Einheiten zählen, solange sie in derselben Woche liegen. */
function weekStat(m){let due=0,n=0;const t=today();for(let i=0;i<7;i++){const d=plus(m,i);if(trained(d))n++;if(letter(d)&&(d<t||(d===t&&trained(d))))due++}return{m,due,n,ok:Math.min(due,n)}}
let tt;function toast(m){const e=$('#toast');e.textContent=m;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),2600)}
const I={l:'<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',r:'<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',g:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M8 12.500l2.800 2.800L16 9.500"/></svg>',w:'<svg viewBox="0 0 24 24"><path d="M12 4l9 16H3zM12 10.500v4M12 17.300v.1"/></svg>',n:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.1"/></svg>'};
const sel=(attrs,opts)=>`<span class="sel"><select ${attrs}>${opts}</select></span>`;
const opt=(v,l,c)=>`<option value="${esc(v)}"${v===c?' selected':''}>${esc(l)}</option>`;

/* ---------- Ansicht ---------- */
const U={tab:'start',per:today().slice(0,7),sub:'ueberblick',stepv:'tag',day:today(),ex:'',r:0,k:0,month:today().slice(0,7),cal:today(),body:'gewicht',soreDay:today(),soreMonth:today().slice(0,7),opened:today()};
const TITLE={start:'Start',kalender:'Kalender',training:'Training',koerper:'Körper',analyse:'Analyse'};
function render(){
  P=points();const hm=U.tab==='start',t=today();$('#title').innerHTML=hm?`${fd(t,{weekday:'long'})}<small>${fd(t,{day:'numeric',month:'long',year:'numeric'})}</small>`:TITLE[U.tab];
  const ini=[S.me.vor,S.me.nach].map(x=>[...x.trim()][0]||'').join('').toUpperCase();$('#ava').innerHTML=`<span>${ini?esc(ini):'<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.8"/><path d="M5 20c.6-4 3.400-6 7-6s6.400 2 7 6"/></svg>'}</span>`;
  document.querySelectorAll('[data-tab]').forEach(b=>b.dataset.tab===U.tab?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
  $('#main').innerHTML=({start:vHome,kalender:vCal,training:vTrain,koerper:vBody,analyse:vAna})[U.tab]();
  drawCharts();const ch=$('.chips [aria-pressed=true]');if(ch)ch.parentNode.scrollLeft=ch.offsetLeft-ch.parentNode.clientWidth/2+ch.offsetWidth/2}

/* Training */
function pick(id){U.ex=id;const now=setsOf(U.day,id),l=lastTime(id,U.day),src=now.length?now[now.length-1]:l?setsOf(l,id)[0]:null,t=target(id,U.day);
  U.r=src?src.r:t?t.lo:DEF[ex(id).t][0];U.k=src?src.k:DEF[ex(id).t][1]}
function nextOpen(){for(const[id]of PLAN[lp(U.day)]||[])if(setsOf(U.day,id).length<target(id,U.day).sets)return id;return''}
const setText=(id,s)=>loaded(id)?`${s.r}${timed(id)?' Sek.':''} mit ${nf(s.k)} kg`:`${s.r}${timed(id)?' Sek.':''}`;
function advice(id){const l=lastTime(id,U.day),t=target(id,U.day);if(!l)return'';const s=setsOf(l,id);let h=`<p>Letztes Mal am ${fd(l)}: ${s.map(x=>setText(id,x)).join(', ')}</p>`;
  if(t&&s.length>=t.sets&&s.every(x=>x.r>=t.hi))h+=`<p><b>Zeit zum Steigern.</b> ${ex(id).up||'Nimm heute 1 bis 2 kg mehr.'}</p>`;return`<div class="hint">${h}</div>`}
const stepper=(k,l,v,st)=>`<div class="step"><label for="i-${k}">${l}</label><div><button data-act="step" data-k="${k}" data-s="${-st}" aria-label="${l} verringern">−</button><input id="i-${k}" data-k="${k}" inputmode="decimal" value="${nf(v)}" autocomplete="off"><button data-act="step" data-k="${k}" data-s="${st}" aria-label="${l} erhöhen">+</button></div></div>`;
function exOptions(c){const p=(PLAN[lp(U.day)]||[]).map(x=>x[0]),cu=Object.keys(S.custom),o=Object.keys(EX).filter(i=>!p.includes(i)),g=(l,a)=>a.length?`<optgroup label="${l}">${a.map(i=>opt(i,ex(i).n,c)).join('')}</optgroup>`:'';
  return g(U.day===today()?'Heute im Plan':'An diesem Tag im Plan',p)+g('Weitere Übungen',o)+g('Eigene Übungen',cu)+'<option value="+">Eigene Übung anlegen …</option>'}
function vTrain(){
  const d=U.day,t=today(),L=lp(d),fut=d>t;
  if(!U.ex||!ex(U.ex))pick(nextOpen()||(PLAN[L]||[['lieg']])[0][0]);
  const id=U.ex,tg=target(id,d),ids=[...new Set([...(PLAN[L]||[]).map(x=>x[0]),...(S.log[d]||[]).map(x=>x.e)])];
  const name=d===t?'Heute':d===plus(t,-1)?'Gestern':d===plus(t,1)?'Morgen':fd(d,{weekday:'long'});
  const list=ids.map(i=>{const s=setsOf(d,i),p=(PLAN[L]||[]).find(x=>x[0]===i),g=p&&target(i,d),open=g?Math.max(0,g.sets-s.length):0;
    return`<div class="ex"><button class="exh" data-act="pick" data-id="${i}" aria-pressed="${i===id}"><b>${esc(ex(i).n)}</b><span class="mu sm num">${g?`${g.sets} × ${g.lo}–${g.hi}${timed(i)?' Sek.':''}${ex(i).side?' je Seite':''}`:''}</span></button><div class="sets">${s.map((x,n)=>`<button class="set${U.pop&&i===id&&n===s.length-1?' new':''}" data-act="edit" data-id="${i}" data-n="${n}" aria-label="Satz ${n+1} bearbeiten: ${setText(i,x)}">${x.r}${timed(i)?' s':''}${loaded(i)?`<small>${nf(x.k)} kg</small>`:''}</button>`).join('')}${Array.from({length:open},(_,n)=>`<button class="set open" data-act="pick" data-id="${i}" aria-label="${esc(ex(i).n)}, Satz ${s.length+n+1} offen">Satz ${s.length+n+1}</button>`).join('')}</div></div>`}).join('');
  U.pop=0;
  return`<div class="datebar"><button data-act="day" data-n="-1" aria-label="Tag zurück">${I.l}</button><label class="mid">${name}<small>${fd(d,{day:'numeric',month:'long',year:'numeric'})}${L?`, Tag ${L}`:''}</small><input type="date" data-in="day" value="${d}" aria-label="Datum wählen"></label><button data-act="day" data-n="1" aria-label="Tag vor">${I.r}</button></div>
  ${fut?`<section><div class="hint">Dieser Tag liegt in der Zukunft. Eintragen kannst du, sobald er da ist.</div></section>`:`<section class="panel"><label class="field"><span>Übung</span>${sel('data-in="ex" aria-label="Übung wählen"',exOptions(id))}</label>
  ${advice(id)}
  <div class="two${loaded(id)?'':' solo'}">${stepper('r',timed(id)?'Sekunden':ex(id).side?'Wdh. je Seite':'Wiederholungen',U.r,timed(id)?5:1)}${loaded(id)?stepper('k','Gewicht in kg',U.k,.5):''}</div>
  <button class="btn" data-act="add" style="margin-top:12px">Satz ${setsOf(d,id).length+1} eintragen</button>
  ${ex(id).h?`<details><summary>So geht die Übung</summary><p class="mu">${ex(id).h} Lass dir beim Ablassen 2 bis 3 Sekunden Zeit. Brich bei stechendem Schmerz ab.</p></details>`:''}</section>`}
  <section><h2>${L?`Plan für Tag ${L}`:ids.length?'Eingetragen':'Kein Training geplant'}</h2>${L&&early(d)?'<p class="mu sm" style="margin:-4px 0 10px">In den ersten zwei Wochen reichen 2 Sätze pro Übung.</p>':''}${ids.length?`<div class="panel">${list}</div>`:`<p class="mu">${d<S.plan[0].from?`Dein Plan startet am ${fd(S.plan[0].from,{weekday:'long',day:'numeric',month:'long'})}. Du kannst trotzdem schon trainieren: Wähl ${fut?'am Tag selbst':'oben'} eine Übung.`:`Ein Tag Pause.${fut?'':' Trainierst du trotzdem, wähl oben eine Übung.'}`}</p>`}${!letter(d)&&!fut?`<p class="mu sm" style="margin:16px 0 8px">Plan für diesen Tag nutzen</p>${seg('use',S.use[d]||'',[['A','Tag A'],['B','Tag B'],['C','Tag C']])}`:''}</section>`}

/* Kalender */
function monthGrid(m,cell){const f=m+'-01',st=mon(f),n=new Date(+m.slice(0,4),+m.slice(5,7),0).getDate(),pad=diff(st,f);
  return`<div class="cal">${['Mo','Di','Mi','Do','Fr','Sa','So'].map(x=>`<i>${x}</i>`).join('')}${'<div></div>'.repeat(pad)}${Array.from({length:n},(_,i)=>cell(plus(f,i),i+1)).join('')}</div>`}
const monthBar=(m,w)=>`<div class="datebar"><button data-act="month" data-w="${w}" data-n="-1" aria-label="Monat zurück">${I.l}</button><div class="mid">${fd(m+'-01',{month:'long',year:'numeric'})}</div><button data-act="month" data-w="${w}" data-n="1" aria-label="Monat vor">${I.r}</button></div>`;
function vCal(){
  const m=U.month,t=today(),n=new Date(+m.slice(0,4),+m.slice(5,7),0).getDate();let due=0,ok=0,ext=0;
  for(let i=0;i<n;i++){const s=status(plus(m+'-01',i));if(s==='done'){due++;ok++}if(s==='miss')due++;if(s==='extra')ext++}
  const d=U.cal,L=letter(d),sets=S.log[d]||[],h=S.health.days[d],w=S.health.workouts.filter(x=>x.d===d),ids=[...new Set(sets.map(x=>x.e))];
  const facts=[S.kg[d]&&['Gewicht',nf(S.kg[d])+' kg'],S.sore[d]&&['Muskelkater',S.sore[d]+' von 10'],h&&h.steps&&['Schritte',nf(h.steps,0)],h&&h.sleep&&['Schlaf',nf(h.sleep)+' Std.'],...w.map(x=>['Apple Watch: '+esc(WK[x.k]||x.k),x.m+' Min.'])].filter(Boolean);
  return monthBar(m,'month')+`<section class="panel">${monthGrid(m,(x,i)=>{const s=status(x);return`<button class="d ${s}${x===t?' today':''}" data-act="cal" data-d="${x}" aria-pressed="${x===d}" aria-label="${fd(x,{weekday:'long',day:'numeric',month:'long'})}: ${ST[s]}"><span>${i}</span></button>`})}
  <div class="legend"><span><i class="lg done"></i>Trainiert</span><span><i class="lg plan"></i>Geplant</span><span><i class="lg miss"></i>Verpasst</span><span><i class="lg extra"></i>Zusätzlich</span></div></section>
  <section><p>${due?`<b>${ok} von ${due} Terminen eingehalten</b>${ext?`, dazu ${ext} zusätzliche${ext===1?'s':''} Training${ext===1?'':'s'}`:''}`:ext?`${ext} zusätzliche${ext===1?'s':''} Training${ext===1?'':'s'}`:'In diesem Monat war noch kein Termin fällig.'}</p></section>
  <section><h2>${fd(d,{weekday:'long',day:'numeric',month:'long'})}</h2><div class="panel"><p>${L?`Tag ${L}: `:''}${ST[status(d)]}</p>
  ${ids.length||facts.length?`<div class="list" style="margin-top:8px">${ids.map(i=>`<div><span>${esc(ex(i).n)}</span><span class="num mu">${sets.filter(x=>x.e===i).map(x=>x.r+(timed(i)?' s':'')+(loaded(i)?` × ${nf(x.k)} kg`:'')).join(', ')}</span></div>`).join('')}${facts.map(f=>`<div><span>${f[0]}</span><span class="num mu">${f[1]}</span></div>`).join('')}</div>`:''}
  <button class="btn q" data-act="goto" data-d="${d}" style="margin-top:14px">${d>t?'Plan ansehen':'Training öffnen'}</button></div></section>`}

/* Körper */
const soreBg=v=>`color-mix(in oklab,var(--so) ${10+v*9}%,var(--sf))`;
const soreFg=v=>v>=7?'#fff':'var(--ink)';
const soreWord=v=>v<=2?'kaum spürbar':v<=4?'leicht':v<=6?'deutlich':v<=8?'stark':'sehr stark';
function vBody(){
  const seg=`<div class="seg"><button data-act="body" data-v="gewicht" aria-pressed="${U.body==='gewicht'}">Gewicht</button><button data-act="body" data-v="kater" aria-pressed="${U.body==='kater'}">Muskelkater</button></div>`;
  if(U.body==='gewicht'){const k=Object.keys(S.kg).sort(),l=k[k.length-1];
    return seg+`<section class="panel"><div class="two"><label class="field"><span>Datum</span><input class="in" type="date" id="kg-d" value="${today()}" max="${today()}"></label><label class="field"><span>Gewicht in kg</span><input class="in num" id="kg-v" inputmode="decimal" placeholder="${l?nf(S.kg[l]):'65,0'}" autocomplete="off"></label></div><button class="btn" data-act="kg">Gewicht speichern</button></section>
    ${l?`<section><h2>Verlauf</h2><div class="panel"><p class="big num">${nf(S.kg[l])} kg</p><p class="mu sm">${S.kg[l]<S.goal?`Noch ${nf(S.goal-S.kg[l])} kg bis ${nf(S.goal)} kg`:`Ziel von ${nf(S.goal)} kg erreicht`}</p>${chart('kg',k.map(d=>({d,v:S.kg[d]})),{c:'--we',u:'kg',one:1})}</div></section>
    <section><h2>Einträge</h2><div class="panel list">${k.slice().reverse().slice(0,U.all?9999:8).map(d=>`<div><span>${fd(d,{weekday:'short',day:'numeric',month:'short',year:'numeric'})}</span><span class="row"><b class="num">${nf(S.kg[d])} kg</b><button class="x" data-act="delkg" data-d="${d}" aria-label="Eintrag vom ${fd(d)} löschen">×</button></span></div>`).join('')}</div>${k.length>8&&!U.all?'<button class="link" data-act="all">Alle Einträge zeigen</button>':''}</section>`:`<p class="mu">Trag dein erstes Gewicht ein. Wieg dich am besten morgens, zwei- bis dreimal pro Woche.</p>`}`}
  const m=U.soreMonth,d=U.soreDay,v=S.sore[d],t=today();
  return seg+monthBar(m,'soreMonth')+`<section class="panel">${monthGrid(m,(x,i)=>{const s=S.sore[x];return`<button class="d${x===t?' today':''}" data-act="soreday" data-d="${x}" aria-pressed="${x===d}" ${x>t?'disabled style="opacity:.4"':''} aria-label="${fd(x,{day:'numeric',month:'long'})}: ${s?`Muskelkater ${s} von 10`:'kein Eintrag'}"><span${s?` style="background:${soreBg(s)};color:${soreFg(s)};font-weight:700"`:''}>${i}</span></button>`})}<p class="mu sm" style="margin-top:10px">Je kräftiger die Farbe, desto stärker der Muskelkater.</p></section>
  <section><h2>${d===t?'Heute':fd(d,{weekday:'long',day:'numeric',month:'long'})}</h2><div class="panel"><p style="margin-bottom:12px">${v?`${v} von 10, ${soreWord(v)}`:'Wie stark ist dein Muskelkater?'}</p><div class="scale">${Array.from({length:10},(_,i)=>i+1).map(n=>`<button data-act="sore" data-v="${n}" aria-pressed="${n===v}" aria-label="${n} von 10, ${soreWord(n)}" style="background:${soreBg(n)};color:${soreFg(n)}">${n}</button>`).join('')}</div><div class="row sm mu" style="margin-top:8px"><span>1: kaum spürbar</span><span>10: sehr stark</span></div>${v?'<button class="link" data-act="delsore">Eintrag löschen</button>':''}</div></section>`}

/* ---------- Diagramme ---------- */
let CH={};
function chart(id,pts,o){CH[id]={pts,o};
  if(!pts.length)return'';if(pts.length<2&&!o.bar)return`<p class="mu sm" style="margin-top:8px">Ab dem zweiten Eintrag siehst du hier die Kurve.</p>`;
  return`<div class="chart" data-ch="${id}" role="img" aria-label="${esc(o.l||'Verlauf')} von ${fd(pts[0].d)} bis ${fd(pts[pts.length-1].d)}"><p class="read"></p><div></div></div><details><summary class="sm">Werte als Tabelle</summary><div class="scroll"><table>${pts.slice().reverse().map(p=>`<tr><td>${p.l?nam(p,o):(o.bar==='week'?'Woche ab ':'')+fd(p.d,{day:'numeric',month:'short',year:'numeric'})}</td><td>${lab(p,o)}</td></tr>`).join('')}</table></div></details>`}
const lab=(p,o)=>p.t||`${nf(p.v,o.dec==null?1:o.dec)} ${o.u}`;
const nam=(p,o)=>p.n||p.l||(o.bar==='week'?'Woche ab ':'')+fd(p.d);
function drawCharts(){document.querySelectorAll('[data-ch]').forEach(el=>{
  if(!CH[el.dataset.ch])return;
  const{pts,o}=CH[el.dataset.ch],W=el.clientWidth,H=170,L=46,R=10,T=10,B=24,vs=pts.map(p=>p.v);
  let lo=o.min!=null?o.min:Math.min(...vs),hi=o.max!=null?o.max:Math.max(...vs);
  if(o.min==null){const p=Math.max((hi-lo)*.15,o.one?.5:hi*.05||1);lo=Math.max(0,lo-p);hi+=p}
  if(hi<=lo)hi=lo+1;
  const raw=(hi-lo)/4.5,e=10**Math.floor(Math.log10(raw)),st=o.step||[1,2,5,10].map(x=>x*e).find(x=>x>=raw);
  const tk=[];for(let v=Math.ceil(lo/st-1e-9)*st;v<=hi+1e-9;v+=st)tk.push(Math.abs(v)<1e-9?0:v);
  const n=pts.length,a=+D(pts[0].d),z=+D(pts[n-1].d),bw=(W-L-R)/n,
   X=i=>o.bar?L+bw*(i+.5):L+4+(W-L-R-8)*(+D(pts[i].d)-a)/(z-a||1),Y=v=>T+(H-T-B)*(1-(v-lo)/(hi-lo));
  let s=tk.map(v=>`<path d="M${L} ${Y(v)}H${W-R}" stroke="var(--ln)" stroke-width="1"/><text x="${L-7}" y="${Y(v)+4}" text-anchor="end">${nf(v,st<1?1:0)}</text>`).join('');
  const col=`var(${o.c})`;
  if(o.bar){const w=Math.max(1,Math.min(24,bw-2)),y0=Y(lo);s+=pts.map((p,i)=>{const x=X(i)-w/2,y=Y(p.v),r=Math.min(4,w/2,Math.max(0,y0-y)),g=p.of?`<rect x="${x}" y="${Y(p.of)}" width="${w}" height="${y0-Y(p.of)}" rx="${Math.min(4,w/2)}" fill="var(--fill)"/>`:'';return g+(p.v>lo?`<path d="M${x} ${y0}V${y+r}q0 ${-r} ${r} ${-r}H${x+w-r}q${r} 0 ${r} ${r}V${y0}z" fill="${col}"/>`:'')}).join('')}
  if(o.goal&&o.goal<=hi&&o.goal>=lo)s+=`<path d="M${L} ${Y(o.goal)}H${W-R}" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="2 5"/>`;
  if(!o.bar){
   s+=`<path d="${pts.map((p,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(p.v).toFixed(1)).join('')}" fill="none" stroke="${col}" stroke-width="2"/>`;
   if(n<=31)s+=pts.map((p,i)=>`<circle cx="${X(i)}" cy="${Y(p.v)}" r="4" fill="${col}" stroke="var(--sf)" stroke-width="2"/>`).join('')}
  s+=pts[0].l?pts.map((p,i)=>`<text x="${X(i)}" y="${H-4}" text-anchor="middle">${p.l}</text>`).join(''):`<text x="${o.bar?(n<4?X(0):L):L}" y="${H-4}" ${o.bar&&n<4?'text-anchor="middle"':''}>${fd(pts[0].d)}</text>${n>1?`<text x="${W-R}" y="${H-4}" text-anchor="end">${fd(pts[n-1].d)}</text>`:''}`;
  s+=`<path class="cur" stroke="var(--mu)" stroke-width="1"/>`;
  el.lastElementChild.innerHTML=`<svg viewBox="0 0 ${W} ${H}" height="${H}" aria-hidden="true">${s}</svg>`;
  const rd=el.querySelector('.read'),cur=el.querySelector('.cur'),show=i=>{rd.textContent=`${nam(pts[i],o)}: ${lab(pts[i],o)}`};show(n-1);
  const mv=ev=>{const x=ev.clientX-el.getBoundingClientRect().left;let b=0;for(let i=1;i<n;i++)if(Math.abs(X(i)-x)<Math.abs(X(b)-x))b=i;show(b);cur.setAttribute('d',`M${X(b)} ${T}V${H-B}`)};
  el.onpointermove=mv;el.onpointerdown=mv;el.onpointerleave=()=>{show(n-1);cur.removeAttribute('d')}})}

function trend(days){ /* kg pro Woche, lineare Regression */
  const from=plus(today(),-days),p=Object.keys(S.kg).filter(d=>d>=from).sort().map(d=>[diff(from,d),S.kg[d]]);
  if(p.length<3||p[p.length-1][0]-p[0][0]<13)return null;
  const mx=avg(p.map(x=>x[0])),my=avg(p.map(x=>x[1]));return 7*p.reduce((s,x)=>s+(x[0]-mx)*(x[1]-my),0)/p.reduce((s,x)=>s+(x[0]-mx)**2,0)}
const bestOf=(id,d)=>Math.max(...setsOf(d,id).map(s=>score(id,s)));
/* ---------- Punkte, Serie, Rating ---------- */
const LV=[[0,'Einsteiger'],[250,'Dranbleiber'],[600,'Solide'],[1200,'Stark'],[2200,'Athlet'],[4000,'Elite']];
const level=p=>{let i=0;while(LV[i+1]&&p>=LV[i+1][0])i++;return{i,n:LV[i][1],from:LV[i][0],next:LV[i+1]}};
/* Jede Gutschrift hat ein Datum, damit sie sich einem Monat zuordnen lässt. */
function points(){
  const t=today(),ld=Object.keys(S.log).filter(d=>d<=t).sort(),ev=[],top={},weeks=[];let streak=0,best=0;
  const a=[S.plan[0].from,ld[0]].filter(Boolean).sort()[0],add=(d,p,x)=>ev.push({d,p,x});
  for(let m=mon(a);m<=t;m=plus(m,7)){
    const days=Array.from({length:7},(_,i)=>plus(m,i)),plan=days.filter(letter).length,td=days.filter(d=>d<=t&&trained(d)),end=plus(m,6);let rec=0;
    td.slice(0,plan).forEach(d=>add(d,10,'Training'));
    for(const d of td)for(const id of new Set(S.log[d].map(x=>x.e))){const b=bestOf(id,d);if(top[id]&&b>top[id]+1e-9&&rec<3){rec++;add(d,5,'Rekord: '+ex(id).n)}top[id]=Math.max(top[id]||0,b)}
    const w=days.find(d=>d<=t&&S.kg[d]);if(plan&&w)add(w,5,'Gewicht eingetragen');
    const ok=plan>0&&td.length>=plan;
    if(ok){streak++;best=Math.max(best,streak);add(td[plan-1],10*plan,'Woche komplett');if(streak>1)add(td[plan-1],Math.min(25,5*(streak-1)),`Serie: ${streak} Wochen`)}
    else if(plan&&end<t)streak=0;
    weeks.push({m,plan,n:td.length,ok})}
  return{ev,total:ev.reduce((s,e)=>s+e.p,0),streak,best,weeks}}
let P;
const wk=n=>n===1?'1 Woche':n+' Wochen';

/* ---------- Zeiträume: immer 1. bis Monatsletzter, der erste ab Beginn ---------- */
function begin(){const p=S.plan[0].from,c=[p,...Object.keys(S.log),...Object.keys(S.sore)].sort()[0];return c<today()?c:today()}
const monthEnd=m=>iso(new Date(+m.slice(0,4),+m.slice(5,7),0,12));
function period(k){const t=today(),b=begin();if(k==='all')return{k,from:b,to:t,end:t,all:1};
  const f=k+'-01',from=f<b?b:f,end=monthEnd(k);return{k,from,to:end<t?end:t,end}}
const shift=(m,n)=>{const d=D(m+'-01');d.setMonth(d.getMonth()+n);return iso(d).slice(0,7)};
const inP=(o,p)=>Object.keys(o).filter(d=>d>=p.from&&d<=p.to).sort();

/* ---------- Ziele und Kennzahlen ---------- */
const metric=(id,s)=>loaded(id)?s.k:s.r;
const gUnit=id=>loaded(id)?'kg':timed(id)?'Sek.':'Wdh.';
const rangeOf=id=>Object.values(PLAN).flat().find(x=>x[0]===id);
/* Beim Gewicht zählen nur Sätze, die mindestens die untere Wiederholungszahl erreichen. */
const bestG=(id,ds)=>{const r=rangeOf(id),lo=loaded(id)&&r?r[2]:0;return Math.max(0,...ds.flatMap(d=>setsOf(d,id)).filter(s=>s.r>=lo).map(s=>metric(id,s)))};
const daysOf=(id,a='0',b='9')=>Object.keys(S.log).filter(d=>d>=a&&d<=b&&setsOf(d,id).length).sort();
function goalOf(id){if(S.goals[id])return S.goals[id];const r=rangeOf(id);if(!loaded(id)&&r)return r[3];const f=daysOf(id)[0];if(!f)return 0;const b=Math.max(...setsOf(f,id).map(s=>metric(id,s)));return b+(timed(id)&&!loaded(id)?10:3)}
function exStat(id,p){const x=daysOf(id,p.from,p.to);if(!x.length)return{id,n:0};const before=daysOf(id,'0',plus(p.from,-1)).pop(),ref=before||x[0],last=x[x.length-1],g=goalOf(id),now=bestG(id,x);
  return{id,n:x.length,x,g,now,hit:now>=g,d:ref!==last?bestOf(id,last)/bestOf(id,ref)-1:null}}
const allEx=()=>[...new Set([...Object.values(PLAN).flat().map(x=>x[0]),...Object.values(S.log).flat().map(x=>x.e)])];
function weeksIn(p){const r=[];for(let m=mon(p.from);m<=p.to;m=plus(m,7)){let due=0,n=0;for(let i=0;i<7;i++){const d=plus(m,i);if(d<p.from||d>p.to)continue;if(trained(d))n++;if(letter(d)&&(d<today()||trained(d)))due++}r.push({d:m<p.from?p.from:m,due,n,ok:Math.min(due,n)})}return r}
const sum=(a,k)=>a.reduce((s,x)=>s+x[k],0);
function weightStat(p){const k=Object.keys(S.kg).filter(d=>d<=p.to).sort(),f=p.from===begin()?plus(p.from,-7):p.from,x=k.filter(d=>d>=f);if(!x.length)return null;
  const r=k.filter(d=>d<p.from&&d>=plus(p.from,-14)).pop()||x[0],l=x[x.length-1],n=diff(r,l),days=diff(r,p.end);
  return{x,ref:S.kg[r],now:S.kg[l],d:S.kg[l]-S.kg[r],wk:n>=10?(S.kg[l]-S.kg[r])/n*7:null,goal:p.all?S.goal:Math.min(S.goal,Math.round((S.kg[r]+.3*days/7)*10)/10)}}
function steps(p){const H=S.health.days,x=inP(H,p).filter(d=>H[d].steps&&d!==S.health.at);return x.length?{x,avg:avg(x.map(d=>H[d].steps)),hit:x.filter(d=>H[d].steps>=S.stepGoal).length}:null}
/* Rating 0 bis 100: 60 % Termine, 20 % Kraft, 20 % Gewichtstempo. Fehlende Teile fallen heraus. */
function rating(p){const w=weeksIn(p),due=sum(w,'due');if(!due)return null;
  const c=[['Termine',60,sum(w,'ok')/due,`${sum(w,'ok')} von ${due} eingehalten`]],e=allEx().map(i=>exStat(i,p)).filter(x=>x.n&&x.d!=null);
  if(e.length){const g=e.filter(x=>x.d>=-.001).length;c.push(['Kraft',20,g/e.length,`${g} von ${e.length} gehalten oder besser`])}
  const k=weightStat(p);if(k&&k.wk!=null){const q=k.now>=S.goal-1?1:k.wk<0?0:k.wk<.1?.5:k.wk<=.5?1:.5;c.push(['Gewicht',20,q,k.now>=S.goal-1?'Ziel erreicht':`${sg(k.wk,2)} kg pro Woche`])}
  const s=Math.round(100*c.reduce((a,x)=>a+x[1]*x[2],0)/sum(c,1));return{s,c,g:grade(s)}}
const grade=s=>s>=95?'A+':s>=85?'A':s>=70?'B':s>=50?'C':'D';
const sg=(v,n=1)=>(v>=0?'+':'−')+nf(Math.abs(v),n);

/* ---------- Belastung aus Health: Vergleich mit den eigenen letzten 6 Wochen ---------- */
const LF={hrv:[-1,.4,5,'Herzratenvariabilität','ms',0],rhr:[1,.3,1.5,'Ruhepuls','Schläge/Min.',0],sleep:[-1,.2,.5,'Schlaf','Std.',1],rr:[1,.1,.4,'Atemfrequenz','pro Min.',1]};
function load(d){const H=S.health.days,h=H[d];if(!h||!(h.hrv||h.rhr))return null;let z=0,w=0;const f=[];
  for(const k in LF){if(!h[k])continue;const b=[];for(let i=1;i<=42;i++){const x=H[plus(d,-i)];if(x&&x[k])b.push(x[k])}if(b.length<10)continue;
    const[s,g,min]=LF[k],m=avg(b),sd=Math.max(min,Math.sqrt(avg(b.map(x=>(x-m)**2)))),q=Math.max(-3,Math.min(3,s*(h[k]-m)/sd));z+=g*q;w+=g;f.push({k,v:h[k],m,q})}
  return f.some(x=>x.k==='hrv'||x.k==='rhr')?{d,v:Math.round(Math.max(0,Math.min(100,50+18*z/w))),f}:null}
const loadWord=v=>v<35?'niedrig':v<60?'normal':v<75?'erhöht':'hoch';
function lastLoad(){const t=today();for(let i=0;i<4;i++){const l=load(plus(t,-i));if(l)return l}return null}

/* ---------- Bausteine ---------- */
const bar=(q,c='--ac')=>`<span class="bar"><i style="width:${Math.round(100*Math.max(0,Math.min(1,q||0)))}%;background:var(${c})"></i></span>`;
function spark(v,c){if(v.length<2)return'';const a=Math.min(...v),b=Math.max(...v),y=x=>30-26*(x-a)/(b-a||1);return`<svg class="spark" viewBox="0 0 100 34" preserveAspectRatio="none" aria-hidden="true"><path d="${v.map((x,i)=>(i?'L':'M')+(i/(v.length-1)*100).toFixed(1)+' '+y(x).toFixed(1)).join('')}" stroke="var(${c})" vector-effect="non-scaling-stroke"/></svg>`}
const goalRow=(l,t,q,c)=>`<div class="goal"><div class="row"><b>${l}</b><span class="mu sm num">${t}</span></div>${bar(q,c)}</div>`;
const stat=(v,l)=>`<div><b class="num">${v}</b><span>${l}</span></div>`;
const seg=(act,cur,o,c='')=>`<div class="seg ${c}">${o.map(([v,l])=>`<button data-act="${act}" data-v="${v}" aria-pressed="${String(v)===String(cur)}">${l}</button>`).join('')}</div>`;

/* ---------- Start ---------- */
function vHome(){
  const t=today(),L=lp(t),w=mon(t),cur=P.weeks[P.weeks.length-1],lv=level(P.total);
  const strip=`<div class="strip">${Array.from({length:7},(_,i)=>plus(w,i)).map(d=>{const s=status(d);return`<button class="d ${s}${d===t?' now':''}" data-act="tocal" data-d="${d}" aria-label="${fd(d,{weekday:'long',day:'numeric',month:'long'})}: ${ST[s]}"><i>${fd(d,{weekday:'short'}).slice(0,2)}</i><span>${+d.slice(8)}</span></button>`}).join('')}</div>`;
  let hero;const sets=(S.log[t]||[]).length;
  if(L){const pl=PLAN[L],tot=pl.reduce((s,x)=>s+target(x[0],t).sets,0),dn=pl.reduce((s,x)=>s+Math.min(target(x[0],t).sets,setsOf(t,x[0]).length),0),fin=dn>=tot;
    hero=`<h2>${fin?'Training geschafft':`Heute: Tag ${L}`}</h2><p>${fin?`${sets} Sätze eingetragen. Jetzt ist Erholung dran.`:pl.map(x=>ex(x[0]).n).join(', ')}</p><div class="ticks" aria-label="${dn} von ${tot} Sätzen">${Array.from({length:tot},(_,i)=>`<i${i<dn?' class="on"':''}></i>`).join('')}</div><button data-act="goto" data-d="${t}">${fin?'Training ansehen':dn?'Weiter trainieren':'Training starten'}</button>`}
  else{let n=1;while(n<60&&!letter(plus(t,n)))n++;const nx=plus(t,n),miss=cur?weekStat(w):{due:0,n:0},open=miss.due>miss.n;
    hero=`<h2>${sets?'Zusätzlich trainiert':open?'Training nachholen':'Heute ist Pause'}</h2><p>${open?'Diese Woche ist noch ein Termin offen. Holst du ihn bis Sonntag nach, zählt die Woche trotzdem.':n<60?`Nächstes Training: ${n===1?'morgen':fd(nx,{weekday:'long',day:'numeric',month:'long'})}, Tag ${letter(nx)}.`:'In deinem Plan sind keine Trainingstage eingetragen.'}</p><button data-act="goto" data-d="${open||n>=60?t:nx}">${open?'Jetzt nachholen':'Plan ansehen'}</button>`}
  const ks=Object.keys(S.kg).sort(),lk=ks[ks.length-1],so=S.sore[t],H=S.health.days,hs=Object.keys(H).filter(d=>H[d].steps&&d<=t).sort(),ls=hs[hs.length-1],ll=lastLoad(),per=period(t.slice(0,7)),r=rating(per);
  const tile=(act,l,v,s,x='')=>`<button class="tile" ${act}><span class="mu sm">${l}</span><b class="num">${v}</b><small>${s}</small>${x}</button>`;
  return strip+`<section class="hero">${hero}</section>
  <section><button class="panel streak" data-act="points"><div class="row"><div><b class="big num">${wk(P.streak)}</b><p class="mu">in Folge komplett</p></div><div style="text-align:right"><b class="big num">${cur?`${Math.min(cur.n,cur.plan)}/${cur.plan}`:'0/0'}</b><p class="mu">diese Woche</p></div></div><div class="lvl"><div class="row sm"><b>${lv.n}</b><span class="mu num">${nf(P.total,0)} Punkte</span></div>${bar(lv.next?(P.total-lv.from)/(lv.next[0]-lv.from):1)}<p class="mu sm">${lv.next?`Noch ${nf(lv.next[0]-P.total,0)} Punkte bis ${lv.next[1]}`:'Höchste Stufe erreicht'}</p></div></button></section>
  <section class="tiles">
  ${tile('data-act="tobody" data-v="gewicht"','Gewicht',lk?nf(S.kg[lk])+' kg':'Eintragen',lk?(S.kg[lk]<S.goal?`noch ${nf(S.goal-S.kg[lk])} kg bis ${nf(S.goal)}`:'Ziel erreicht'):'Noch kein Wert',spark(ks.slice(-12).map(d=>S.kg[d]),'--we'))}
  ${tile('data-act="tobody" data-v="kater"','Muskelkater',so?so+' von 10':'Eintragen',so?soreWord(so):'Heute noch offen',`<div class="dots" aria-hidden="true">${Array.from({length:7},(_,i)=>plus(t,i-6)).map(d=>`<i${S.sore[d]?` style="background:${soreBg(S.sore[d])}"`:''}></i>`).join('')}</div>`)}
  ${tile(ls?'data-act="toana" data-v="schritte"':'data-act="settings"','Schritte',ls?nf(H[ls].steps,0):'Importieren',ls?`${ls===t?'heute':'am '+fd(ls)}, Ziel ${nf(S.stepGoal,0)}`:'Aus Apple Health',ls?bar(H[ls].steps/S.stepGoal):'')}
  ${tile(ll||ls?'data-act="toana" data-v="erholung"':'data-act="settings"','Belastung',ll?ll.v+' von 100':ls?'Offen':'Importieren',ll?`${loadWord(ll.v)}, ${ll.d===t?'heute':'am '+fd(ll.d)}`:ls?'Zu wenig aktuelle Werte':'Aus Apple Health',ll?bar(ll.v/100,ll.v>=75?'--so':'--we'):'')}
  </section>
  <section><button class="panel row rate" data-act="toana" data-v="ueberblick"><div style="text-align:left"><b>Rating ${fd(t,{month:'long'})}</b><p class="mu sm">${r?`${r.s} von 100`:'Startet mit deinem ersten Termin'}</p></div><span class="grade num">${r?r.g:'–'}</span></button></section>`}

function pointsSheet(){const lv=level(P.total),ev=P.ev.slice().sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:0);
  sheet(head('Punkte und Serie')+`<section class="panel"><div class="stats">${stat(nf(P.total,0),'Punkte')}${stat(P.streak,'Wochenserie')}${stat(P.best,'Beste Serie')}</div></section>
  <section><h2>Stufen</h2><div class="panel list">${LV.map(([p,n],i)=>`<div${i===lv.i?' aria-current="true"':''}><span>${i===lv.i?`<b>${n}</b> <span class="mu sm">deine Stufe</span>`:n}</span><span class="num mu">${p?'ab '+nf(p,0):'Start'}</span></div>`).join('')}</div></section>
  <section><h2>So sammelst du Punkte</h2><div class="panel list">${[['Geplantes Training','10'],['Woche komplett, pro Termin','+10'],['Serie, ab der zweiten Woche','+5 bis +25'],['Neuer Rekord, höchstens 3 pro Woche','5'],['Gewicht eingetragen, einmal pro Woche','5']].map(x=>`<div><span>${x[0]}</span><b class="num">${x[1]}</b></div>`).join('')}</div><p class="mu sm" style="margin-top:10px">Eine Woche läuft von Montag bis Sonntag. Nachholen zählt. Zusätzliche Trainings geben keine Punkte, weil du auch Pausen brauchst.</p></section>
  ${ev.length?`<section><h2>Verlauf</h2><div class="panel list">${ev.slice(0,40).map(e=>`<div><span>${esc(e.x)}<br><span class="mu sm">${fd(e.d,{weekday:'short',day:'numeric',month:'short'})}</span></span><b class="num">+${e.p}</b></div>`).join('')}</div></section>`:''}`)}

/* ---------- Analyse ---------- */
const SUB=[['ueberblick','Überblick'],['uebungen','Übungen'],['schritte','Schritte'],['koerper','Körper'],['erholung','Erholung']];
const none=(h,t,b='')=>`<section class="panel"><h2>${h}</h2><p class="mu" style="margin-top:6px">${t}</p>${b}</section>`;
const imp='<button class="btn q" data-act="settings" style="margin-top:14px">Zum Import</button>';
function vAna(){
  const cm=today().slice(0,7),bm=begin().slice(0,7);if(U.per!=='all'){if(U.per>cm)U.per=cm;if(U.per<bm)U.per=bm}
  const p=period(U.per),a=p.all;
  return seg('permode',a?'all':'m',[['m','Monat'],['all','Gesamt']])+`<div class="datebar">${a?'':`<button data-act="per" data-n="-1" aria-label="Monat zurück"${p.k<=bm?' disabled':''}>${I.l}</button>`}<div class="mid" style="flex:1">${a?'Gesamter Zeitraum':fd(p.k+'-01',{month:'long',year:'numeric'})}<small>${fd(p.from,{day:'numeric',month:'long',...(a?{year:'numeric'}:{})})} bis ${a?'heute':fd(p.end,{day:'numeric',month:'long'})}</small></div>${a?'':`<button data-act="per" data-n="1" aria-label="Monat vor"${p.k>=cm?' disabled':''}>${I.r}</button>`}</div>
  <div class="chips">${SUB.map(([v,l])=>`<button data-act="sub" data-v="${v}" aria-pressed="${U.sub===v}">${l}</button>`).join('')}</div>`+({ueberblick:aMain,uebungen:aEx,schritte:aSteps,koerper:aBody,erholung:aLoad})[U.sub](p)}

function aMain(p){
  const r=rating(p),ws=weeksIn(p),es=allEx().map(i=>exStat(i,p)).filter(x=>x.n),k=weightStat(p),st=steps(p),pts=P.ev.filter(e=>e.d>=p.from&&e.d<=p.to).reduce((s,e)=>s+e.p,0);
  let plan=0;for(let d=p.from;d<=p.end;d=plus(d,1))if(letter(d))plan++;
  const done=sum(ws,'ok'),hit=es.filter(x=>x.hit).length,prev=!p.all&&p.k>begin().slice(0,7)?rating(period(shift(p.k,-1))):null;
  let h=`<section class="panel">${r?`<div class="row"><div><h2>Rating</h2><p class="mu sm">${r.s} von 100${prev?`, Vormonat ${prev.s}`:''}</p></div><span class="grade xl num">${r.g}</span></div><div class="goals">${r.c.map(c=>goalRow(`${c[0]} <span class="mu sm">${c[1]}\u00a0%</span>`,c[3],c[2])).join('')}</div><details><summary class="sm">So entsteht das Rating</summary><p class="mu sm">Termine zählen 60 %, Kraft 20 %, Gewichtstempo 20 %. Fehlt ein Teil, zählen die anderen entsprechend mehr. A+ ab 95, A ab 85, B ab 70, C ab 50, darunter D. Beim Gewicht sind 0,1 bis 0,5 kg mehr pro Woche ideal.</p></details>`:`<h2>Noch kein Rating</h2><p class="mu" style="margin-top:6px">Es erscheint nach deinem ersten Trainingstermin in diesem Zeitraum.</p>`}</section>`;
  h+=`<section><h2>${p.all?'Gesamtziele':'Ziele für den Monat'}</h2><div class="panel goals">${goalRow('Trainings',`${done} von ${plan}`,plan?done/plan:0)}${es.length?goalRow('Übungsziele',`${hit} von ${es.length} erreicht`,hit/es.length):goalRow('Übungsziele','Noch kein Training',0)}${k?goalRow('Gewicht',`${nf(k.now)} von ${nf(k.goal)} kg`,k.goal>k.ref?(k.now-k.ref)/(k.goal-k.ref):1,'--we'):goalRow('Gewicht','Noch kein Wert',0)}${st?goalRow('Schritte pro Tag',`${nf(st.avg,0)} von ${nf(S.stepGoal,0)}`,st.avg/S.stepGoal):''}</div></section>`;
  const sets=inP(S.log,p).flatMap(d=>S.log[d]),ton=sets.filter(s=>ex(s.e).t==='rk').reduce((s,x)=>s+x.r*x.k*(ex(x.e).side?2:1),0);
  h+=`<section class="panel"><div class="stats">${stat(nf(pts,0),'Punkte')}${stat(nf(sets.length,0),'Sätze')}${stat(nf(ton,0)+' kg','bewegt')}</div></section>`;
  if(sum(ws,'due')+sum(ws,'n'))h+=`<section><h2>Trainings pro Woche</h2><div class="panel">${chart('wk',ws.map(w=>({d:w.d,v:w.n,of:w.due,t:`${w.n} trainiert, ${w.due} fällig`})),{bar:'week',c:'--ac',min:0,max:Math.max(3,...ws.map(w=>w.n)),step:1,l:'Trainings pro Woche'})}<p class="mu sm">Heller Balken: fällige Termine</p></div></section>`;
  return h}

function aEx(p){const s=allEx().map(i=>exStat(i,p)),on=s.filter(x=>x.n),hit=on.filter(x=>x.hit).length,up=on.filter(x=>x.d!=null),m=up.length?up.map(x=>x.d).sort((a,b)=>a-b)[up.length>>1]:null;
  return`<section class="panel"><div class="stats">${stat(`${hit}/${on.length}`,'Ziele erreicht')}${stat(up.filter(x=>x.d>.001).length,'gesteigert')}${stat(m==null?'–':sg(m*100,0)+' %','mittlere Kraft')}</div></section>
  <section><h2>Alle Übungen</h2><div class="panel goals">${s.sort((a,b)=>!!b.n-!!a.n).map(x=>`<button class="goal" data-act="exsheet" data-id="${x.id}"><div class="row"><b>${esc(ex(x.id).n)}</b><span class="mu sm num">${x.n?`${nf(x.now)} von ${nf(x.g)} ${gUnit(x.id)}`:'nicht trainiert'}</span></div>${bar(x.n?x.now/x.g:0,x.hit?'--we':'--ac')}${x.n?`<p class="sm mu">${x.hit?'Ziel erreicht':''}${x.hit&&x.d!=null?', ':''}${x.d!=null?`${sg(x.d*100,0)} % Kraft`:''}${!x.hit&&x.d==null?'Erstes Training in der App':''}</p>`:''}</button>`).join('')}</div><p class="mu sm" style="margin-top:10px">Tipp auf eine Übung für Verlauf und eigenes Ziel.</p></section>`}
function exSheet(id){const p=period(U.per),s=exStat(id,p),g=goalOf(id);U.gid=id;U.g=g||DEF[ex(id).t][loaded(id)?1:0];
  sheet(head(esc(ex(id).n))+(s.n?`<section class="panel"><div class="stats">${stat(nf(s.now),'Bestwert '+gUnit(id))}${stat(s.n,s.n===1?'Training':'Trainings')}${stat(s.d==null?'–':sg(s.d*100,0)+' %','Kraft')}</div>${chart('ex',s.x.map(d=>{const b=setsOf(d,id).reduce((a,c)=>score(id,c)>score(id,a)?c:a);return{d,v:metric(id,b),t:setText(id,b)+(loaded(id)||timed(id)?'':' Wdh.')}}),{c:'--ac',u:gUnit(id),goal:g,one:1,l:ex(id).n})}${s.n>1?'<p class="mu sm">Dein bester Satz pro Training. Gestrichelt: dein Ziel.</p>':''}</section>`:`<section><p class="mu">In diesem Zeitraum hast du die Übung nicht trainiert.</p></section>`)+`<section><h2>Dein Ziel</h2><div class="two solo">${stepper('g',`Bester Satz in ${gUnit(id)}`,U.g,loaded(id)?.5:timed(id)?5:1)}</div><button class="btn" data-act="savegoal" style="margin-top:12px">Ziel speichern</button>${S.goals[id]?'<button class="btn danger" data-act="autogoal">Wieder Vorschlag nutzen</button>':'<p class="mu sm" style="margin-top:10px">Aktuell gilt der Vorschlag der App.</p>'}</section>`);drawCharts()}

function aSteps(p){const st=steps(p),H=S.health.days,all=Object.keys(H).filter(d=>H[d].steps&&d!==S.health.at&&d<=today()).sort();
  if(!all.length)return none('Noch keine Schritte','Importiere deinen Export aus Apple Health, dann siehst du hier Tage, Wochen, Wochentage und Monate.',imp);
  const by=(x,f)=>{const g={};for(const d of x)(g[f(d)]||(g[f(d)]=[])).push(H[d].steps);return g},v=U.stepv;let pts=[],o={bar:'day'},note='';
  if(st||v==='mon'){if(v==='tag'){pts=st.x.map(d=>({d,v:H[d].steps}));if(pts.length>62){pts=pts.slice(-62);note='Letzte 62 Tage'}}
    else if(v==='wo'){const g=by(st.x,mon);pts=Object.keys(g).sort().map(m=>({d:m<p.from?p.from:m,v:avg(g[m])}));o.bar='week';note='Durchschnitt pro Tag'}
    else if(v==='wt'){const g=by(st.x,d=>(D(d).getDay()+6)%7);pts=[0,1,2,3,4,5,6].map(i=>({d:plus('2024-01-01',i),l:['Mo','Di','Mi','Do','Fr','Sa','So'][i],v:g[i]?avg(g[i]):0}));note='Durchschnitt je Wochentag'}
    else{const g=by(all,d=>d.slice(0,7));pts=Object.keys(g).sort().slice(-12).map(m=>({d:m+'-01',l:fd(m+'-01',{month:'short'}),n:fd(m+'-01',{month:'long',year:'numeric'}),v:avg(g[m])}));note='Durchschnitt pro Tag, auch aus der Zeit vor deinem Start'}}
  const tr=st?st.x.filter(trained):[],rs=st?st.x.filter(d=>!trained(d)):[],m=a=>a.length?nf(avg(a.map(d=>H[d].steps)),0):'–';
  return(st?`<section class="panel"><div class="row"><div><p class="big num">${nf(st.avg,0)}</p><p class="mu">Schritte pro Tag im Schnitt</p></div></div><div class="goals">${goalRow(`Ziel ${nf(S.stepGoal,0)}`,`an ${st.hit} von ${st.x.length} Tagen erreicht`,st.hit/st.x.length)}</div></section>`:none('Keine Schritte in diesem Zeitraum','Importiere einen neuen Health-Export, um ihn zu füllen.',imp))
  +`<section>${seg('stepv',v,[['tag','Tage'],['wo','Wochen'],['wt','Wochentage'],['mon','Monate']])}${pts.length?`<div class="panel">${chart('st',pts,{...o,c:'--ac',u:'Schritte',dec:0,min:0,max:Math.max(S.stepGoal,...pts.map(x=>x.v))*1.06,goal:S.stepGoal,l:'Schritte'})}<p class="mu sm">${note?note+'. ':''}Gestrichelt: dein Ziel.</p></div>`:''}</section>
  ${st?`<section><h2>Im Detail</h2><div class="panel list">${[['Gesamt',nf(sum(st.x.map(d=>H[d]),'steps'),0)],['Bester Tag',(d=>`${nf(H[d].steps,0)} <span class="mu sm">${fd(d)}</span>`)(st.x.reduce((a,d)=>H[d].steps>H[a].steps?d:a))],['An Trainingstagen',m(tr)],['An Pausentagen',m(rs)]].map(x=>`<div><span>${x[0]}</span><b class="num">${x[1]}</b></div>`).join('')}</div></section>`:''}`}

function aBody(p){const k=weightStat(p),sd=inP(S.sore,p),t=trend(42);let h='';
  if(k){const v=k.wk==null?'Ab zwei Einträgen im Abstand von 10 Tagen siehst du hier dein Tempo.':k.now>=S.goal?'Du hast dein Zielgewicht erreicht.':k.wk<.1?'Du nimmst kaum zu. Iss täglich etwa 200 kcal mehr.':k.wk>.5?'Du nimmst schnell zu. Ein größerer Teil davon dürfte Fett sein.':'Gutes Tempo für Muskelaufbau.';
    h+=`<section><h2>Gewicht</h2><div class="panel"><p class="big num">${nf(k.now)} kg</p><p class="mu">${v}</p><div class="stats" style="margin-top:14px">${stat(sg(k.d)+' kg','im Zeitraum')}${stat(k.wk==null?'–':sg(k.wk,2)+' kg','pro Woche')}${stat(t>.05&&k.now<S.goal?fd(plus(today(),Math.round((S.goal-k.now)/t*7)),{month:'short',year:'2-digit'}):'–',`${nf(S.goal)} kg etwa`)}</div>${chart('kg',k.x.map(d=>({d,v:S.kg[d]})),{c:'--we',u:'kg',one:1,goal:S.goal,l:'Gewicht'})}</div></section>`}
  else h+=none('Noch kein Gewicht','Trag es unter „Körper“ ein, am besten zwei- bis dreimal pro Woche.');
  if(sd.length){const by={};for(const d of sd)for(const b of[1,2]){const q=plus(d,-b);if(trained(q)){const L=letter(q)||S.use[q]||'Frei';(by[L]||(by[L]=[])).push(S.sore[d]);break}}const a=avg(sd.map(d=>S.sore[d]));
    h+=`<section><h2>Muskelkater</h2><div class="panel"><p class="big num">${nf(a)} von 10</p><p class="mu">${a>6?'Im Schnitt stark. Mach einen Satz weniger oder einen Tag länger Pause.':`Im Schnitt ${soreWord(a)}`}</p>${chart('so',sd.map(d=>({d,v:S.sore[d],t:`${S.sore[d]} von 10`})),{c:'--so',min:0,max:10,step:5,l:'Muskelkater'})}${Object.keys(by).length?`<table><tr><th>1 bis 2 Tage nach</th><th>Durchschnitt</th></tr>${Object.keys(by).sort().map(L=>`<tr><td>${PLAN[L]?'Tag '+L:'freiem Training'}</td><td>${nf(avg(by[L]))} von 10</td></tr>`).join('')}</table>`:''}</div></section>`}
  else h+=none('Noch kein Muskelkater','Trag ihn unter „Körper“ ein, um zu sehen, nach welchem Training er am stärksten ist.');
  return h}

function aLoad(p){const H=S.health.days,x=inP(H,p),ls=x.map(load).filter(Boolean),l=ls[ls.length-1];
  if(!Object.keys(H).length)return none('Noch keine Health-Daten','Die App vergleicht Herzratenvariabilität, Ruhepuls, Schlaf und Atemfrequenz deiner Apple Watch mit deinen eigenen Normalwerten.',imp);
  let h='';
  if(l){const hi=ls.filter(a=>a.v>=60);h+=`<section class="panel"><div class="row"><div><p class="big num">${l.v} von 100</p><p class="mu">Belastung ${loadWord(l.v)}, ${fd(l.d,{day:'numeric',month:'long'})}</p></div></div>${chart('ld',ls.map(a=>({d:a.d,v:a.v,t:`${a.v} von 100, ${loadWord(a.v)}`})),{c:'--so',min:0,max:100,step:50,l:'Belastung'})}<p class="mu sm">50 ist dein Normalwert. An ${hi.length} von ${ls.length} Tagen war die Belastung erhöht.</p></section>
    <section><h2>Was dahintersteckt</h2><div class="panel list">${l.f.map(f=>{const[,,,n,u,dc]=LF[f.k],w=f.q>.75?['w','belastet']:f.q<-.75?['g','entlastet']:['n','normal'];return`<div><span>${n}<br><span class="mu sm">Normal: ${nf(f.m,dc)} ${u}</span></span><span style="text-align:right"><b class="num">${nf(f.v,dc)} ${u}</b><br><span class="sm ${w[0]}">${w[1]}</span></span></div>`}).join('')}</div><p class="mu sm" style="margin-top:10px">Die Apple Watch misst Stress nicht direkt. Das hier ist eine Schätzung aus Körperwerten und keine Diagnose. Auch Krankheit, Alkohol oder hartes Training verändern sie. Bei Beschwerden frag einen Arzt.</p></section>`;
    if(hi.length){const c=hi.filter(a=>trained(plus(a.d,-1))).length,s=hi.filter(a=>H[a.d].sleep&&H[a.d].sleep<7).length;h+=`<section><h2>An Tagen mit erhöhter Belastung</h2><div class="panel list"><div><span>Training am Vortag</span><b class="num">${c} von ${hi.length}</b></div><div><span>Weniger als 7 Std. Schlaf</span><b class="num">${s} von ${hi.length}</b></div></div></section>`}}
  else h+=none('Noch keine Belastung berechenbar','Dafür braucht die App mindestens 10 Tage mit Herzratenvariabilität oder Ruhepuls. Hast du vor diesem Update importiert, importiere einmal neu.',imp);
  for(const k of['hrv','rhr','sleep']){const y=x.filter(d=>H[d][k]);if(!y.length)continue;const[,,,n,u,dc]=LF[k];h+=`<section><h2>${n}</h2><div class="panel"><p class="big num">${nf(avg(y.map(d=>H[d][k])),dc)} <span class="unit">${u} im Schnitt</span></p>${chart('h'+k,y.map(d=>({d,v:H[d][k]})),{c:k==='sleep'?'--we':'--ac',u,dec:dc,l:n})}</div></section>`}
  return h}

/* ---------- Dialoge ---------- */
const sheet=h=>{const s=$('#sheet');s.innerHTML=h;if(!s.open)s.showModal();s.scrollTop=0};
const close=()=>$('#sheet').close();
const head=t=>`<div class="row"><h2>${t}</h2><button class="pill" data-act="close">Fertig</button></div>`;
function settings(){const p=S.plan[S.plan.length-1],n=Object.keys(S.health.days).length;
  sheet(head('Einstellungen')+`<section><h2>Darstellung</h2>${seg('theme',S.theme,[['auto','Automatisch'],['light','Hell'],['dark','Dunkel']])}</section><section><h2>Trainingstage</h2><div class="panel"><div class="days">${[1,2,3,4,5,6,0].map(i=>`<label>${['So','Mo','Di','Mi','Do','Fr','Sa'][i]}${sel(`data-in="plan" data-i="${i}"`,opt('','frei',p.days[i]||'')+['A','B','C'].map(x=>opt(x,x,p.days[i])).join(''))}</label>`).join('')}</div><p class="mu sm">A, B und C sind deine Trainingstage im Plan. Änderungen gelten ab heute. Vergangene Termine bleiben unverändert.</p></div></section>
  <section><h2>Ziele</h2><div class="panel"><div class="two"><label class="field"><span>Planstart</span><input class="in" type="date" data-in="start" value="${S.plan[0].from}"></label><label class="field"><span>Zielgewicht in kg</span><input class="in" inputmode="decimal" data-in="goal" value="${nf(S.goal)}"></label></div><label class="field"><span>Schritte pro Tag</span><input class="in" inputmode="numeric" data-in="stepgoal" value="${S.stepGoal}"></label><label class="field" style="margin:0"><span>Pause zwischen Sätzen</span>${sel('data-in="rest"',[0,45,60,75,90,120].map(x=>opt(x,x?x+' Sekunden':'Kein Timer',S.rest)).join(''))}</label></div></section>
  <section><h2>Apple Health</h2><div class="panel"><p class="mu sm" style="margin-bottom:12px">In der Health-App: Profilbild antippen, „Alle Gesundheitsdaten exportieren“, in Dateien sichern. Dann hier die Datei Export.zip wählen. Die Auswertung läuft nur auf deinem iPhone.</p>${n?`<p class="sm" style="margin-bottom:12px">${nf(n,0)} Tage importiert, zuletzt am ${fd(S.health.at)}.</p>`:''}<div id="hp"><button class="btn q" data-act="health">Export auswählen</button></div>${n?'<button class="btn danger" data-act="delhealth">Health-Daten entfernen</button>':''}<input type="file" id="fh" accept=".zip,.xml,application/zip,text/xml" hidden></div></section>
  <section><h2>Backup</h2><div class="panel"><p class="mu sm" style="margin-bottom:12px">Deine Daten liegen nur auf diesem iPhone. Löschst du die App, sind sie weg. Sichere sie einmal im Monat. ${S.backup?`Letztes Backup: ${fd(S.backup)}.`:'Noch kein Backup.'}</p><button class="btn" data-act="backup">Backup sichern</button><button class="btn q" data-act="restore" style="margin-top:10px">Backup einspielen</button><input type="file" id="fb" accept=".json,application/json" hidden></div></section>`)}
const age=g=>{const t=today();return t.slice(0,4)-g.slice(0,4)-(t.slice(5)<g.slice(5)?1:0)};
function profile(){const m=S.me,k=Object.keys(S.kg).sort().pop(),nm=[m.vor,m.nach].filter(Boolean).join(' '),f=[m.geb&&age(m.geb)+' Jahre',m.cm&&nf(m.cm,0)+' cm',k&&nf(S.kg[k])+' kg'].filter(Boolean).join(', ');
  sheet(head('Profil')+`<section>${nm||f?`<p class="big" style="font-size:26px;overflow-wrap:anywhere">${esc(nm)}</p><p class="mu" style="margin-bottom:16px">${f}</p>`:''}<div class="panel"><div class="two"><label class="field"><span>Vorname</span><input class="in" id="p-v" maxlength="40" autocomplete="given-name" value="${esc(m.vor)}"></label><label class="field"><span>Nachname</span><input class="in" id="p-n" maxlength="40" autocomplete="family-name" value="${esc(m.nach)}"></label><label class="field"><span>Geburtsdatum</span><input class="in" type="date" id="p-g" min="1900-01-01" max="${today()}" value="${m.geb}"></label><label class="field"><span>Größe in cm</span><input class="in" id="p-c" inputmode="numeric" autocomplete="off" value="${m.cm||''}"></label></div><button class="btn" data-act="saveme">Profil speichern</button></div><p class="mu sm" style="margin-top:12px">Dein Alter rechnet die App aus dem Geburtsdatum aus. Alle Angaben sind freiwillig und bleiben auf diesem iPhone.</p></section>`)}
function editSheet(id,n){const s=setsOf(U.day,id)[n];U.ed={id,n,r:s.r,k:s.k};
  sheet(head(`${esc(ex(id).n)}, Satz ${n+1}`)+`<section><div class="two${loaded(id)?'':' solo'}">${stepper('er',timed(id)?'Sekunden':'Wiederholungen',s.r,timed(id)?5:1)}${loaded(id)?stepper('ek','Gewicht in kg',s.k,.5):''}</div><button class="btn" data-act="savedit" style="margin-top:14px">Satz speichern</button><button class="btn danger" data-act="delset">Satz löschen</button></section>`)}
const customSheet=()=>sheet(head('Eigene Übung')+`<section class="panel"><label class="field"><span>Name</span><input class="in" id="c-n" maxlength="60" autocomplete="off"></label><label class="field"><span>Was trägst du ein?</span>${sel('id="c-t"',opt('r','Wiederholungen')+opt('rk','Wiederholungen und Gewicht')+opt('s','Sekunden')+opt('sk','Sekunden und Gewicht'))}</label><button class="btn" data-act="custom">Übung anlegen</button></section>`);

/* ---------- Pausentimer ---------- */
let tEnd=0,tInt,ac;
function startTimer(){if(!S.rest)return;tEnd=Date.now()+S.rest*1000;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){}
  clearInterval(tInt);tInt=setInterval(tick,250);tick()}
function stopTimer(){clearInterval(tInt);tEnd=0;$('#timer').hidden=true}
function tick(){const l=Math.ceil((tEnd-Date.now())/1000),e=$('#timer');e.hidden=false;
  if(l<=0){clearInterval(tInt);e.innerHTML='<b>Weiter geht’s</b><button data-act="tstop">Schließen</button>';if(l>-3)beep();setTimeout(()=>{if(tEnd&&Date.now()>tEnd)stopTimer()},6000);return}
  const m=`${Math.floor(l/60)}:${String(l%60).padStart(2,'0')}`;if(e.dataset.m!==m||!e.querySelector('[data-p]')){e.dataset.m=m;e.innerHTML=`<span data-p>Pause <b>${m}</b></span><span><button data-act="tplus">+15 Sek.</button><button data-act="tstop">Beenden</button></span>`}}
function beep(){try{[0,.25].forEach(x=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=880;g.gain.value=.15;o.connect(g).connect(ac.destination);o.start(ac.currentTime+x);o.stop(ac.currentTime+x+.15)})}catch(e){}}

/* ---------- Aktionen ---------- */
const KEYS={g:[U,'g'],r:[U,'r'],k:[U,'k'],er:[0,'r'],ek:[0,'k']};
const slot=k=>[KEYS[k][0]||U.ed,KEYS[k][1]];
function readVals(o,id){if(!num(o.r,1,9999)){toast(timed(id)?'Trag die Sekunden ein.':'Trag die Wiederholungen ein.');return null}
  if(loaded(id)&&!num(o.k,.1,999)){toast('Trag das Gewicht ein.');return null}return{e:id,r:Math.round(o.r),k:loaded(id)?o.k:0}}
const nth=(id,n)=>S.log[U.day].indexOf(setsOf(U.day,id)[n]);
const ACT={
 day(b){U.day=plus(U.day,+b.dataset.n);U.ex='';render()},
 pick(b){pick(b.dataset.id);render();scrollTo({top:0,behavior:'smooth'})},
 step(b){const[o,p]=slot(b.dataset.k),s=+b.dataset.s;o[p]=Math.max(p==='r'?1:.5,Math.round(((o[p]||0)+s)*10)/10);b.parentNode.querySelector('input').value=nf(o[p])},
 add(){const id=U.ex,x=readVals(U,id);if(!x)return;const b4=points();(S.log[U.day]||(S.log[U.day]=[])).push(x);if(!save())return;
  const t=target(id,U.day),n=setsOf(U.day,id).length,inPlan=(PLAN[lp(U.day)]||[]).some(p=>p[0]===id);U.pop=1;
  if(U.day===today())startTimer();
  if(inPlan&&n===t.sets){const nx=nextOpen();if(nx){render();toast(`Geschafft. Weiter mit ${ex(nx).n}.`);pick(nx)}else{toast('Training komplett. Stark!');stopTimer()}}render();
  const up=P.total-b4.total;if(up>0)toast(level(P.total).i>level(b4.total).i?`Neue Stufe: ${level(P.total).n}!`:P.weeks.filter(w=>w.ok).length>b4.weeks.filter(w=>w.ok).length?`Woche komplett. +${up} Punkte, Serie: ${wk(P.streak)}.`:`+${up} Punkte`)},
 edit(b){editSheet(b.dataset.id,+b.dataset.n)},
 savedit(){const x=readVals(U.ed,U.ed.id);if(!x)return;S.log[U.day][nth(U.ed.id,U.ed.n)]=x;save();close();render();toast('Satz gespeichert')},
 delset(){S.log[U.day].splice(nth(U.ed.id,U.ed.n),1);if(!S.log[U.day].length)delete S.log[U.day];save();close();render();toast('Satz gelöscht')},
 custom(){const n=$('#c-n').value.trim();if(!n)return toast('Gib der Übung einen Namen.');const id='c'+Date.now().toString(36);S.custom[id]={n,t:$('#c-t').value};save();pick(id);close();render();toast('Übung angelegt')},
 month(b){const w=b.dataset.w,d=D(U[w]+'-01');d.setMonth(d.getMonth()+ +b.dataset.n);U[w]=iso(d).slice(0,7);render()},
 cal(b){U.cal=b.dataset.d;render()},
 goto(b){U.day=b.dataset.d;U.ex='';go('training')},
 body(b){U.body=b.dataset.v;render()},
 kg(){const d=$('#kg-d').value,v=parse($('#kg-v').value);if(!isDate(d)||d>today())return toast('Wähl ein Datum bis heute.');if(!num(v,20,400))return toast('Trag dein Gewicht in kg ein, zum Beispiel 65,4.');S.kg[d]=Math.round(v*10)/10;save();render();toast('Gewicht gespeichert')},
 delkg(b){if(!confirm(`Gewicht vom ${fd(b.dataset.d)} löschen?`))return;delete S.kg[b.dataset.d];save();render()},
 all(){U.all=1;render()},
 soreday(b){U.soreDay=b.dataset.d;render()},
 sore(b){S.sore[U.soreDay]=+b.dataset.v;save();render();toast('Muskelkater gespeichert')},
 delsore(){delete S.sore[U.soreDay];save();render()},
 per(b){U.per=shift(U.per,+b.dataset.n);render()},
 permode(b){U.per=b.dataset.v==='all'?'all':today().slice(0,7);render()},
 sub(b){U.sub=b.dataset.v;render()},stepv(b){U.stepv=b.dataset.v;render()},
 toana(b){U.sub=b.dataset.v;U.per=today().slice(0,7);go('analyse')},
 tobody(b){U.body=b.dataset.v;go('koerper')},
 tocal(b){U.cal=b.dataset.d;U.month=b.dataset.d.slice(0,7);go('kalender')},
 use(b){if(S.use[U.day]===b.dataset.v)delete S.use[U.day];else S.use[U.day]=b.dataset.v;U.ex='';save();render()},
 theme(b){S.theme=b.dataset.v;save();theme();settings()},
 points:pointsSheet,exsheet(b){exSheet(b.dataset.id)},
 savegoal(){if(!num(U.g,.5,9999))return toast('Trag ein Ziel ein.');S.goals[U.gid]=U.g;save();close();render();toast('Ziel gespeichert')},
 autogoal(){delete S.goals[U.gid];save();close();render()},
 settings,close,profile,
 saveme(){const g=$('#p-g').value,r=$('#p-c').value.trim(),c=Math.round(parse(r));if(g&&(!isDate(g)||g>today()||g<'1900'))return toast('Prüf dein Geburtsdatum.');if(r&&!num(c,100,250))return toast('Trag deine Größe in cm ein, zum Beispiel 180.');
  S.me={vor:$('#p-v').value.trim(),nach:$('#p-n').value.trim(),geb:g,cm:r?c:0};if(!save())return;close();render();toast('Profil gespeichert')},
 tstop:stopTimer,tplus(){tEnd+=15e3;tick()},
 health(){$('#fh').click()},restore(){$('#fb').click()},
 delhealth(){if(!confirm('Alle importierten Health-Daten entfernen? Deine Trainings und Gewichte bleiben.'))return;S.health=fresh().health;save();settings();render()},
 async backup(){const f=new File([JSON.stringify(S)],`Training-Backup-${today()}.json`,{type:'application/json'});
  try{if(navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f]});else{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3)}S.backup=today();save();settings();toast('Backup erstellt')}catch(e){if(e.name!=='AbortError')toast('Backup fehlgeschlagen. Versuch es noch einmal.')}}
};
function go(t){U.tab=t;U.all=0;render();scrollTo(0,0)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act],[data-tab]');if(b){if(b.dataset.tab)go(b.dataset.tab);else ACT[b.dataset.act](b)}else if(e.target===$('#sheet'))close()});
document.addEventListener('input',e=>{const k=e.target.dataset.k;if(k){const[o,p]=slot(k);o[p]=parse(e.target.value)}});
document.addEventListener('focusin',e=>{if(e.target.matches('input[data-k]'))e.target.select()});
document.addEventListener('change',async e=>{const t=e.target,v=t.value;
  if(t.id==='fh'&&t.files[0])return importHealth(t.files[0]);
  if(t.id==='fb'&&t.files[0]){try{const x=JSON.parse(await t.files[0].text());if(!x||x.v!==1||!x.log)throw 0;if(confirm('Backup einspielen? Es ersetzt alle Daten, die jetzt in der App sind.')){S=clean(x);save();theme();U.ex='';close();render();toast('Backup eingespielt')}}catch(_){toast('Das ist kein Backup dieser App.')}t.value='';return}
  switch(t.dataset.in){
   case'day':if(isDate(v)){U.day=v;U.ex='';render()}break;
   case'ex':if(v==='+'){render();customSheet()}else{pick(v);render()}break;
   case'rest':S.rest=+v;save();break;
   case'goal':{const g=parse(v);if(num(g,30,250)){S.goal=g;save();render()}else{t.value=nf(S.goal);toast('Trag ein Gewicht zwischen 30 und 250 kg ein.')}break}
   case'stepgoal':{const g=Math.round(parse(v.replace(/\./g,'')));if(num(g,500,60000)){S.stepGoal=g;save();render()}else{t.value=S.stepGoal;toast('Trag eine Schrittzahl ab 500 ein.')}break}
   case'start':if(isDate(v)){const at=S.plan.filter(p=>p.from<=v).pop()||S.plan[0];S.plan=[{from:v,days:{...at.days}},...S.plan.slice(1).filter(p=>p.from>v)];save();U.ex='';render()}break;
   case'plan':{const d=today();let p=S.plan[S.plan.length-1];if(p.from<d){p={from:d,days:{...p.days}};S.plan.push(p)}if(v)p.days[t.dataset.i]=v;else delete p.days[t.dataset.i];save();U.ex='';render()}}
});
async function importHealth(f){const box=$('#hp');box.innerHTML='<progress max="1" value="0"></progress><p class="sm mu">Export wird gelesen. Das kann ein paar Minuten dauern. Lass die App offen.</p>';
  try{const r=await Health.read(f,plus(today(),-730),p=>{const e=box.querySelector('progress');if(e)e.value=p});
    let n=0;Object.assign(S.health.days,r.days);S.health.workouts=r.workouts;S.health.at=today();
    for(const d in r.weights)if(!S.kg[d]&&num(r.weights[d],20,400)){S.kg[d]=r.weights[d];n++}
    if(!save())return;render();if($('#sheet').open)settings();toast(`${nf(Object.keys(r.days).length,0)} Tage importiert${n?`, ${n} Gewichtswert${n===1?'':'e'} ergänzt`:''}`)}
  catch(e){console.error(e);if($('#sheet').open)settings();toast(e.message||'Import fehlgeschlagen.')}}
/* Nach Mitternacht beim Zurückkehren auf den neuen Tag springen */
document.addEventListener('visibilitychange',()=>{if(document.hidden)return;if(U.opened!==today()){U.opened=U.day=U.cal=U.soreDay=today();U.month=U.soreMonth=U.per=today().slice(0,7);U.ex='';render()}});
const mq=matchMedia('(prefers-color-scheme: dark)');
function theme(){const k=S.theme==='auto'?mq.matches:S.theme==='dark';document.documentElement.dataset.theme=k?'dark':'light';$('meta[name=theme-color]').content=k?'#0B0E17':'#F3F5F9'}
mq.addEventListener('change',theme);theme();
let rw=innerWidth;addEventListener('resize',()=>{if(innerWidth!==rw){rw=innerWidth;drawCharts()}});
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
render();
