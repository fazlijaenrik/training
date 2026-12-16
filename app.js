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
const fresh=()=>({v:1,plan:[{from:'2026-12-19',days:{1:'A',3:'B',6:'C'}}],goal:75,rest:75,log:{},kg:{},sore:{},custom:{},health:{days:{},workouts:[],at:''},backup:''});
const isDate=s=>/^\d{4}-\d\d-\d\d$/.test(s);
const num=(v,a,b)=>typeof v==='number'&&isFinite(v)&&v>=a&&v<=b;
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
/* Prüft gespeicherte Daten und Backups, übernimmt nur gültige Werte. */
function clean(x){
  x=obj(x);const o=fresh();
  for(const[k,e]of Object.entries(obj(x.custom)))if(/^c\w+$/.test(k)&&e&&DEF[e.t])o.custom[k]={n:String(e.n).slice(0,60),t:e.t};
  const p=(Array.isArray(x.plan)?x.plan:[]).filter(e=>e&&isDate(e.from)).map(e=>({from:e.from,days:Object.fromEntries(Object.entries(obj(e.days)).filter(([k,v])=>/^[0-6]$/.test(k)&&PLAN[v]))})).sort((a,b)=>a.from<b.from?-1:1);
  if(p.length)o.plan=p;
  if(num(x.goal,30,250))o.goal=x.goal;if(num(x.rest,0,600))o.rest=x.rest;
  for(const[d,l]of Object.entries(obj(x.log)))if(isDate(d)&&Array.isArray(l)){const s=l.filter(e=>e&&(EX[e.e]||o.custom[e.e])&&num(e.r,1,9999)&&num(e.k||0,0,999)).map(e=>({e:e.e,r:e.r,k:e.k||0}));if(s.length)o.log[d]=s}
  for(const[d,v]of Object.entries(obj(x.kg)))if(isDate(d)&&num(v,20,400))o.kg[d]=v;
  for(const[d,v]of Object.entries(obj(x.sore)))if(isDate(d)&&num(v,1,10))o.sore[d]=Math.round(v);
  const h=obj(x.health);for(const[d,v]of Object.entries(obj(h.days)))if(isDate(d)){const c={};for(const k of['steps','rhr','sleep','kcal','min'])if(num(obj(v)[k],0,1e6))c[k]=v[k];o.health.days[d]=c}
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
const early=d=>{const n=diff(S.plan[0].from,d);return n>=0&&n<14};
const target=(id,d)=>{const p=(PLAN[letter(d)]||[]).find(x=>x[0]===id)||Object.values(PLAN).flat().find(x=>x[0]===id);return p?{sets:early(d)?Math.min(2,p[1]):p[1],lo:p[2],hi:p[3]}:null};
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
const U={tab:'training',day:today(),ex:'',r:0,k:0,month:today().slice(0,7),cal:today(),body:'gewicht',soreDay:today(),soreMonth:today().slice(0,7),range:90,aex:'',opened:today()};
const TITLE={kalender:'Kalender',training:'Training',koerper:'Körper',analyse:'Analyse'};
function render(){
  $('#title').textContent=TITLE[U.tab];
  document.querySelectorAll('[data-tab]').forEach(b=>b.dataset.tab===U.tab?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
  $('#main').innerHTML=({kalender:vCal,training:vTrain,koerper:vBody,analyse:vAna})[U.tab]();
  drawCharts()}

/* Training */
function pick(id){U.ex=id;const now=setsOf(U.day,id),l=lastTime(id,U.day),src=now.length?now[now.length-1]:l?setsOf(l,id)[0]:null,t=target(id,U.day);
  U.r=src?src.r:t?t.lo:DEF[ex(id).t][0];U.k=src?src.k:DEF[ex(id).t][1]}
function nextOpen(){for(const[id]of PLAN[letter(U.day)]||[])if(setsOf(U.day,id).length<target(id,U.day).sets)return id;return''}
const setText=(id,s)=>loaded(id)?`${s.r}${timed(id)?' Sek.':''} mit ${nf(s.k)} kg`:`${s.r}${timed(id)?' Sek.':''}`;
function advice(id){const l=lastTime(id,U.day),t=target(id,U.day);if(!l)return'';const s=setsOf(l,id);let h=`<p>Letztes Mal am ${fd(l)}: ${s.map(x=>setText(id,x)).join(', ')}</p>`;
  if(t&&s.length>=t.sets&&s.every(x=>x.r>=t.hi))h+=`<p><b>Zeit zum Steigern.</b> ${ex(id).up||'Nimm heute 1 bis 2 kg mehr.'}</p>`;return`<div class="hint">${h}</div>`}
const stepper=(k,l,v,st)=>`<div class="step"><label for="i-${k}">${l}</label><div><button data-act="step" data-k="${k}" data-s="${-st}" aria-label="${l} verringern">−</button><input id="i-${k}" data-k="${k}" inputmode="decimal" value="${nf(v)}" autocomplete="off"><button data-act="step" data-k="${k}" data-s="${st}" aria-label="${l} erhöhen">+</button></div></div>`;
function exOptions(c){const p=(PLAN[letter(U.day)]||[]).map(x=>x[0]),cu=Object.keys(S.custom),o=Object.keys(EX).filter(i=>!p.includes(i)),g=(l,a)=>a.length?`<optgroup label="${l}">${a.map(i=>opt(i,ex(i).n,c)).join('')}</optgroup>`:'';
  return g(U.day===today()?'Heute im Plan':'An diesem Tag im Plan',p)+g('Weitere Übungen',o)+g('Eigene Übungen',cu)+'<option value="+">Eigene Übung anlegen …</option>'}
function vTrain(){
  const d=U.day,t=today(),L=letter(d),fut=d>t;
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
  <section><h2>${L?`Plan für Tag ${L}`:ids.length?'Eingetragen':'Kein Training geplant'}</h2>${L&&early(d)?'<p class="mu sm" style="margin:-4px 0 10px">In den ersten zwei Wochen reichen 2 Sätze pro Übung.</p>':''}${ids.length?`<div class="panel">${list}</div>`:`<p class="mu">${d<S.plan[0].from?`Dein Plan startet am ${fd(S.plan[0].from,{weekday:'long',day:'numeric',month:'long'})}. Du kannst trotzdem schon trainieren: Wähl ${fut?'am Tag selbst':'oben'} eine Übung.`:`Ein Tag Pause.${fut?'':' Trainierst du trotzdem, wähl oben eine Übung.'}`}</p>`}</section>`}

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
  return`<div class="chart" data-ch="${id}" role="img" aria-label="${esc(o.l||'Verlauf')} von ${fd(pts[0].d)} bis ${fd(pts[pts.length-1].d)}"><p class="read"></p><div></div></div><details><summary class="sm">Werte als Tabelle</summary><div class="scroll"><table>${pts.slice().reverse().map(p=>`<tr><td>${o.bar==='week'?'Woche ab ':''}${fd(p.d,{day:'numeric',month:'short',year:'numeric'})}</td><td>${lab(p,o)}</td></tr>`).join('')}</table></div></details>`}
const lab=(p,o)=>p.t||`${nf(p.v,o.dec==null?1:o.dec)} ${o.u}`;
function drawCharts(){document.querySelectorAll('[data-ch]').forEach(el=>{
  const{pts,o}=CH[el.dataset.ch],W=el.clientWidth,H=170,L=46,R=10,T=10,B=24,vs=pts.map(p=>p.v);
  let lo=o.min!=null?o.min:Math.min(...vs),hi=o.max!=null?o.max:Math.max(...vs);
  if(o.min==null){const p=Math.max((hi-lo)*.15,o.one?.5:hi*.05||1);lo=Math.max(0,lo-p);hi+=p}
  if(hi<=lo)hi=lo+1;
  const raw=(hi-lo)/3,e=10**Math.floor(Math.log10(raw)),st=o.step||[1,2,5,10].map(x=>x*e).find(x=>x>=raw);
  const tk=[];for(let v=Math.ceil(lo/st-1e-9)*st;v<=hi+1e-9;v+=st)tk.push(Math.abs(v)<1e-9?0:v);
  const n=pts.length,a=+D(pts[0].d),z=+D(pts[n-1].d),bw=(W-L-R)/n,
   X=i=>o.bar?L+bw*(i+.5):L+4+(W-L-R-8)*(+D(pts[i].d)-a)/(z-a||1),Y=v=>T+(H-T-B)*(1-(v-lo)/(hi-lo));
  let s=tk.map(v=>`<path d="M${L} ${Y(v)}H${W-R}" stroke="var(--ln)" stroke-width="1"/><text x="${L-7}" y="${Y(v)+4}" text-anchor="end">${nf(v,st<1?1:0)}</text>`).join('');
  const col=`var(${o.c})`;
  if(o.bar){const w=Math.max(1,Math.min(24,bw-2)),y0=Y(lo);s+=pts.map((p,i)=>{const x=X(i)-w/2,y=Y(p.v),r=Math.min(4,w/2,Math.max(0,y0-y)),g=p.of?`<rect x="${x}" y="${Y(p.of)}" width="${w}" height="${y0-Y(p.of)}" rx="${Math.min(4,w/2)}" fill="var(--fill)"/>`:'';return g+(p.v>lo?`<path d="M${x} ${y0}V${y+r}q0 ${-r} ${r} ${-r}H${x+w-r}q${r} 0 ${r} ${r}V${y0}z" fill="${col}"/>`:'')}).join('')}
  else{if(o.goal&&o.goal<=hi&&o.goal>=lo)s+=`<path d="M${L} ${Y(o.goal)}H${W-R}" stroke="var(--mu)" stroke-dasharray="3 4"/>`;
   s+=`<path d="${pts.map((p,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(p.v).toFixed(1)).join('')}" fill="none" stroke="${col}" stroke-width="2"/>`;
   if(n<=31)s+=pts.map((p,i)=>`<circle cx="${X(i)}" cy="${Y(p.v)}" r="4" fill="${col}" stroke="var(--sf)" stroke-width="2"/>`).join('')}
  s+=`<text x="${o.bar?X(0):L}" y="${H-4}" ${o.bar&&n<4?'text-anchor="middle"':''}>${fd(pts[0].d)}</text>${n>1?`<text x="${W-R}" y="${H-4}" text-anchor="end">${fd(pts[n-1].d)}</text>`:''}<path class="cur" stroke="var(--mu)" stroke-width="1"/>`;
  el.lastElementChild.innerHTML=`<svg viewBox="0 0 ${W} ${H}" height="${H}" aria-hidden="true">${s}</svg>`;
  const rd=el.querySelector('.read'),cur=el.querySelector('.cur'),show=i=>{rd.textContent=`${o.bar==='week'?'Woche ab ':''}${fd(pts[i].d)}: ${lab(pts[i],o)}`};show(n-1);
  const mv=ev=>{const x=ev.clientX-el.getBoundingClientRect().left;let b=0;for(let i=1;i<n;i++)if(Math.abs(X(i)-x)<Math.abs(X(b)-x))b=i;show(b);cur.setAttribute('d',`M${X(b)} ${T}V${H-B}`)};
  el.onpointermove=mv;el.onpointerdown=mv;el.onpointerleave=()=>{show(n-1);cur.removeAttribute('d')}})}

/* ---------- Analyse ---------- */
function trend(days){ /* kg pro Woche, lineare Regression */
  const from=plus(today(),-days),p=Object.keys(S.kg).filter(d=>d>=from).sort().map(d=>[diff(from,d),S.kg[d]]);
  if(p.length<3||p[p.length-1][0]-p[0][0]<13)return null;
  const mx=avg(p.map(x=>x[0])),my=avg(p.map(x=>x[1]));return 7*p.reduce((s,x)=>s+(x[0]-mx)*(x[1]-my),0)/p.reduce((s,x)=>s+(x[0]-mx)**2,0)}
const best=(id,d)=>Math.max(...setsOf(d,id).map(s=>score(id,s)));
function strength(from){const r=[],ds=Object.keys(S.log).filter(d=>d>=from).sort();
  for(const id of new Set(ds.flatMap(d=>S.log[d].map(x=>x.e)))){const x=ds.filter(d=>setsOf(d,id).length);if(x.length>=3){const a=best(id,x[0]),b=best(id,x[x.length-1]);if(a>0)r.push(b/a-1)}}
  if(!r.length)return null;r.sort((a,b)=>a-b);const m=r.length>>1;return{v:r.length%2?r[m]:(r[m-1]+r[m])/2,n:r.length}}
function vAna(){
  CH={};const t=today(),first=[...Object.keys(S.log),...Object.keys(S.kg),...Object.keys(S.sore)].sort()[0];
  const seg=`<div class="seg">${[[28,'4 Wochen'],[90,'3 Monate'],[365,'1 Jahr'],[0,'Alles']].map(([v,l])=>`<button data-act="range" data-v="${v}" aria-pressed="${U.range===v}">${l}</button>`).join('')}</div>`;
  const hd=Object.keys(S.health.days).length;
  if(!first&&!hd)return`<section class="panel"><h2>Noch keine Daten</h2><p class="mu" style="margin:8px 0 16px">Sobald du trainierst, dein Gewicht oder deinen Muskelkater einträgst, erscheint hier die Auswertung.</p><button class="btn" data-act="goto" data-d="${t}">Training eintragen</button></section>`;
  const from=U.range?plus(t,-U.range+1):'0000-01-01',inR=o=>Object.keys(o).filter(d=>d>=from&&d<=t).sort();
  const start=[S.plan[0].from,Object.keys(S.log).sort()[0]].filter(Boolean).sort()[0],ws=[];
  for(let w=mon(start>from?start:from);w<=t;w=plus(w,7))ws.push(weekStat(w));
  const due=ws.reduce((s,w)=>s+w.due,0),ok=ws.reduce((s,w)=>s+w.ok,0),q=due?ok/due:null;
  const V=[],v=(c,h,x)=>V.push(`<div class="verd"><span class="${c}">${I[c==='b'?'w':c]}</span><div><b>${h}</b><p class="mu">${x}</p></div></div>`);
  if(q!=null)v(q>=.8?'g':q>=.5?'w':'b',q>=.8?'Du bleibst dran':q>=.5?'Fast im Rhythmus':'Zu viele Ausfälle',`${ok} von ${due} Terminen eingehalten (${nf(q*100,0)}\u00a0%).${q<.8?' Lieber eine kurze Einheit mit einem Satz pro Übung als gar keine.':''}`);
  const sg=strength(from);
  if(sg)v(sg.v>=.03?'g':sg.v>-.05?'n':'w',sg.v>=.03?'Du wirst stärker':sg.v>-.05?'Kraft ist stabil':'Kraft geht zurück',`${sg.v>=0?'+':'−'}${nf(Math.abs(sg.v)*100,0)} % im Mittel über ${sg.n} ${sg.n===1?'Übung':'Übungen'} seit Beginn des Zeitraums.${sg.v<=-.05?' Achte auf Schlaf, Essen und genug Pause.':''}`);
  else v('n','Kraft','Ab drei Einheiten mit derselben Übung siehst du, ob du stärker wirst.');
  const tr=trend(42),ks=Object.keys(S.kg).sort(),lk=ks.length?S.kg[ks[ks.length-1]]:0;
  if(lk&&lk>=S.goal)v('g','Gewichtsziel erreicht',`${nf(lk)} kg bei einem Ziel von ${nf(S.goal)} kg.`);
  else if(tr!=null){const wk=(S.goal-lk)/tr,p=`${tr>=0?'+':'−'}${nf(Math.abs(tr),2)} kg pro Woche in den letzten 6 Wochen.`;
    if(tr<.1)v('w','Du nimmst kaum zu',p+' Iss täglich etwa 200 kcal mehr.');
    else if(tr>.5)v('w','Du nimmst schnell zu',p+' Ein größerer Teil davon dürfte Fett sein. Iss etwas weniger.');
    else v('g','Gewicht entwickelt sich gut',p+` In diesem Tempo bist du etwa im ${fd(plus(t,Math.round(wk*7)),{month:'long',year:'numeric'})} bei ${nf(S.goal)} kg.`)}
  else v('n','Gewicht','Ab drei Einträgen über zwei Wochen siehst du hier dein Tempo.');
  const sd=inR(S.sore);
  if(sd.length>=3){const a=avg(sd.slice(-7).map(d=>S.sore[d]));v(a<=4?'g':a<=6?'n':'w',a<=4?'Muskelkater gut verträglich':a<=6?'Muskelkater deutlich':'Muskelkater sehr stark',`Im Schnitt ${nf(a)} von 10 bei den letzten ${Math.min(7,sd.length)} Einträgen.${a>6?' Mach einen Satz weniger oder einen Tag länger Pause.':''}`)}
  let h=seg+`<section class="panel">${V.join('')}</section>`;
  if(ws.length&&due+ws.reduce((s,w)=>s+w.n,0))h+=`<section><h2>Trainings pro Woche</h2><div class="panel">${chart('wk',ws.map(w=>({d:w.m,v:w.n,of:w.due,t:`${w.n} trainiert, ${w.due} fällig`})),{bar:'week',c:'--ac',min:0,max:Math.max(3,...ws.map(w=>w.n)),step:1,l:'Trainings pro Woche'})}<p class="mu sm">Grauer Balken: fällige Termine. Nachholen zählt in derselben Woche.</p></div></section>`;
  const ds=inR(S.log),ids=[...new Set(ds.flatMap(d=>S.log[d].map(x=>x.e)))];
  if(ids.length){if(!ids.includes(U.aex))U.aex=ids[0];const i=U.aex,x=ds.filter(d=>setsOf(d,i).length),b=x.map(d=>best(i,d)),ty=ex(i).t;
    h+=`<section><h2>Fortschritt je Übung</h2><div class="panel">${sel('data-in="aex" aria-label="Übung für Auswertung"',ids.map(y=>opt(y,ex(y).n,i)).join(''))}${chart('ex',x.map((d,n)=>({d,v:b[n],t:`${nf(b[n],0)} ${unit(i)}, bester Satz ${setText(i,setsOf(d,i).reduce((p,c)=>score(i,c)>score(i,p)?c:p))}`})),{c:'--ac',u:unit(i),dec:0,l:'Fortschritt'})}<p class="mu sm">${ty==='rk'?'Punkte verrechnen Gewicht und Wiederholungen deines besten Satzes. Mehr Punkte heißt mehr Kraft.':ty==='sk'?'Gewicht mal Sekunden deines besten Satzes.':'Dein bester Satz pro Training.'}</p></div></section>`}
  const kd=inR(S.kg);
  if(kd.length){const df=S.kg[kd[kd.length-1]]-S.kg[kd[0]];h+=`<section><h2>Gewicht</h2><div class="panel"><p class="big num">${nf(S.kg[kd[kd.length-1]])} kg</p><p class="mu sm">${kd.length>1?`${df>=0?'+':'−'}${nf(Math.abs(df))} kg im Zeitraum, `:''}Ziel ${nf(S.goal)} kg</p>${chart('kg',kd.map(d=>({d,v:S.kg[d]})),{c:'--we',u:'kg',one:1,goal:S.goal,l:'Gewicht'})}</div></section>`}
  if(sd.length){const by={};for(const d of sd)for(const b of[1,2]){const p=plus(d,-b);if(trained(p)){const L=letter(p)||'Zusätzlich';(by[L]||(by[L]=[])).push(S.sore[d]);break}}
    h+=`<section><h2>Muskelkater</h2><div class="panel">${chart('so',sd.map(d=>({d,v:S.sore[d],t:`${S.sore[d]} von 10`})),{c:'--so',min:0,max:10,step:5,l:'Muskelkater'})}${Object.keys(by).length?`<table style="margin-top:6px"><tr><th>1 bis 2 Tage nach</th><th>Durchschnitt</th></tr>${Object.keys(by).sort().map(L=>`<tr><td>${PLAN[L]?'Tag '+L:L}</td><td>${nf(avg(by[L]))} von 10</td></tr>`).join('')}</table>`:''}</div></section>`}
  const H=S.health.days,hk=inR(H),M=[['steps','Schritte pro Tag','Schritte',0],['sleep','Schlaf pro Nacht','Std.',1],['rhr','Ruhepuls','Schläge/Min.',0],['min','Aktive Minuten pro Tag','Min.',0]];
  for(const[k,l,u,dec]of M){const x=hk.filter(d=>H[d][k]);if(!x.length)continue;const w={};for(const d of x)(w[mon(d)]||(w[mon(d)]=[])).push(H[d][k]);const p=Object.keys(w).sort().map(d=>({d,v:avg(w[d])}));
    h+=`<section><h2>${l}</h2><div class="panel"><p class="big num">${nf(avg(x.map(d=>H[d][k])),dec)} <span class="mu" style="font-size:17px">${u} im Schnitt</span></p>${chart('h'+k,p,{bar:k==='rhr'?0:'week',c:'--ac',u,dec,...(k==='rhr'?{}:{min:0,max:Math.max(...p.map(q=>q.v))*1.05}),l})}<p class="mu sm">Wochendurchschnitt aus Apple Health</p></div></section>`}
  if(!hd)h+=`<section><h2>Apple Health</h2><div class="panel"><p class="mu" style="margin-bottom:14px">Hol Schritte, Schlaf, Ruhepuls und Watch-Trainings aus deinem Health-Export.</p><button class="btn q" data-act="settings">Zum Import</button></div></section>`;
  return h}

/* ---------- Dialoge ---------- */
const sheet=h=>{const s=$('#sheet');s.innerHTML=h;if(!s.open)s.showModal();s.scrollTop=0};
const close=()=>$('#sheet').close();
const head=t=>`<div class="row"><h2>${t}</h2><button class="link" data-act="close">Fertig</button></div>`;
function settings(){const p=S.plan[S.plan.length-1],n=Object.keys(S.health.days).length;
  sheet(head('Einstellungen')+`<section><h2>Trainingstage</h2><div class="panel"><div class="days">${[1,2,3,4,5,6,0].map(i=>`<label>${['So','Mo','Di','Mi','Do','Fr','Sa'][i]}${sel(`data-in="plan" data-i="${i}"`,opt('','frei',p.days[i]||'')+['A','B','C'].map(x=>opt(x,x,p.days[i])).join(''))}</label>`).join('')}</div><p class="mu sm">A, B und C sind deine Trainingstage im Plan. Änderungen gelten ab heute. Vergangene Termine bleiben unverändert.</p></div></section>
  <section><h2>Ziele</h2><div class="panel"><div class="two"><label class="field"><span>Planstart</span><input class="in" type="date" data-in="start" value="${S.plan[0].from}"></label><label class="field"><span>Zielgewicht in kg</span><input class="in" inputmode="decimal" data-in="goal" value="${nf(S.goal)}"></label></div><label class="field" style="margin:0"><span>Pause zwischen Sätzen</span>${sel('data-in="rest"',[0,45,60,75,90,120].map(x=>opt(x,x?x+' Sekunden':'Kein Timer',S.rest)).join(''))}</label></div></section>
  <section><h2>Apple Health</h2><div class="panel"><p class="mu sm" style="margin-bottom:12px">In der Health-App: Profilbild antippen, „Alle Gesundheitsdaten exportieren“, in Dateien sichern. Dann hier die Datei Export.zip wählen. Die Auswertung läuft nur auf deinem iPhone.</p>${n?`<p class="sm" style="margin-bottom:12px">${nf(n,0)} Tage importiert, zuletzt am ${fd(S.health.at)}.</p>`:''}<div id="hp"><button class="btn q" data-act="health">Export auswählen</button></div>${n?'<button class="btn danger" data-act="delhealth">Health-Daten entfernen</button>':''}<input type="file" id="fh" accept=".zip,.xml,application/zip,text/xml" hidden></div></section>
  <section><h2>Backup</h2><div class="panel"><p class="mu sm" style="margin-bottom:12px">Deine Daten liegen nur auf diesem iPhone. Löschst du die App, sind sie weg. Sichere sie einmal im Monat. ${S.backup?`Letztes Backup: ${fd(S.backup)}.`:'Noch kein Backup.'}</p><button class="btn" data-act="backup">Backup sichern</button><button class="btn q" data-act="restore" style="margin-top:10px">Backup einspielen</button><input type="file" id="fb" accept=".json,application/json" hidden></div></section>`)}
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
const KEYS={r:[U,'r'],k:[U,'k'],er:[0,'r'],ek:[0,'k']};
const slot=k=>[KEYS[k][0]||U.ed,KEYS[k][1]];
function readVals(o,id){if(!num(o.r,1,9999)){toast(timed(id)?'Trag die Sekunden ein.':'Trag die Wiederholungen ein.');return null}
  if(loaded(id)&&!num(o.k,.1,999)){toast('Trag das Gewicht ein.');return null}return{e:id,r:Math.round(o.r),k:loaded(id)?o.k:0}}
const nth=(id,n)=>S.log[U.day].indexOf(setsOf(U.day,id)[n]);
const ACT={
 day(b){U.day=plus(U.day,+b.dataset.n);U.ex='';render()},
 pick(b){pick(b.dataset.id);render();scrollTo({top:0,behavior:'smooth'})},
 step(b){const[o,p]=slot(b.dataset.k),s=+b.dataset.s;o[p]=Math.max(p==='r'?1:.5,Math.round(((o[p]||0)+s)*10)/10);b.parentNode.querySelector('input').value=nf(o[p])},
 add(){const id=U.ex,x=readVals(U,id);if(!x)return;(S.log[U.day]||(S.log[U.day]=[])).push(x);if(!save())return;
  const t=target(id,U.day),n=setsOf(U.day,id).length,inPlan=(PLAN[letter(U.day)]||[]).some(p=>p[0]===id);U.pop=1;
  if(U.day===today())startTimer();
  if(inPlan&&n===t.sets){const nx=nextOpen();if(nx){render();toast(`Geschafft. Weiter mit ${ex(nx).n}.`);pick(nx)}else{toast('Training komplett. Stark!');stopTimer()}}render()},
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
 range(b){U.range=+b.dataset.v;render()},
 settings,close,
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
  if(t.id==='fb'&&t.files[0]){try{const x=JSON.parse(await t.files[0].text());if(!x||x.v!==1||!x.log)throw 0;if(confirm('Backup einspielen? Es ersetzt alle Daten, die jetzt in der App sind.')){S=clean(x);save();U.ex='';close();render();toast('Backup eingespielt')}}catch(_){toast('Das ist kein Backup dieser App.')}t.value='';return}
  switch(t.dataset.in){
   case'day':if(isDate(v)){U.day=v;U.ex='';render()}break;
   case'ex':if(v==='+'){render();customSheet()}else{pick(v);render()}break;
   case'aex':U.aex=v;{const y=scrollY;render();scrollTo(0,y)}break;
   case'rest':S.rest=+v;save();break;
   case'goal':{const g=parse(v);if(num(g,30,250)){S.goal=g;save();render()}else{t.value=nf(S.goal);toast('Trag ein Gewicht zwischen 30 und 250 kg ein.')}break}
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
document.addEventListener('visibilitychange',()=>{if(document.hidden)return;if(U.opened!==today()){U.opened=U.day=U.cal=U.soreDay=today();U.month=U.soreMonth=today().slice(0,7);U.ex='';render()}});
let rw=innerWidth;addEventListener('resize',()=>{if(innerWidth!==rw){rw=innerWidth;drawCharts()}});
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
render();
