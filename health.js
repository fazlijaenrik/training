'use strict';
/* Liest den Apple-Health-Export (Export.zip oder Export.xml) komplett auf dem Gerät aus. */
const Health=(()=>{
const Q='HKQuantityTypeIdentifier';
const T={[Q+'StepCount']:'steps',[Q+'RestingHeartRate']:'rhr',[Q+'BodyMass']:'kg',[Q+'HeartRateVariabilitySDNN']:'hrv',[Q+'RespiratoryRate']:'rr',HKCategoryTypeIdentifierSleepAnalysis:'sleep'};
const attr=(l,n)=>{const i=l.indexOf(' '+n+'="');if(i<0)return'';const s=i+n.length+3;return l.slice(s,l.indexOf('"',s))};
const ms=s=>Date.parse(s.slice(0,10)+'T'+s.slice(11,19)+s.slice(20,23)+':'+s.slice(23,25));
async function bytes(f,a,b){return new DataView(await f.slice(a,b).arrayBuffer())}
async function openXml(f){
  const h=await bytes(f,0,4);
  if(f.size<22||h.getUint32(0,true)!==0x04034b50)return{stream:f.stream(),size:f.size};
  const from=Math.max(0,f.size-66000),t=await bytes(f,from,f.size);let e=-1;
  for(let i=t.byteLength-22;i>=0;i--)if(t.getUint32(i,true)===0x06054b50){e=i;break}
  if(e<0)throw Error('Die ZIP-Datei ist unvollständig. Exportiere sie in Health noch einmal.');
  let size=t.getUint32(e+12,true),off=t.getUint32(e+16,true);
  if(off===0xffffffff||size===0xffffffff){const z=await bytes(f,from+e-20,from+e),p=Number(z.getBigUint64(8,true)),r=await bytes(f,p,p+56);size=Number(r.getBigUint64(40,true));off=Number(r.getBigUint64(48,true))}
  const c=await bytes(f,off,off+size),td=new TextDecoder();let best=null;
  for(let i=0;i+46<=c.byteLength&&c.getUint32(i,true)===0x02014b50;){
    const m=c.getUint16(i+10,true),nl=c.getUint16(i+28,true),xl=c.getUint16(i+30,true),cl=c.getUint16(i+32,true);
    let cs=c.getUint32(i+20,true),us=c.getUint32(i+24,true),lo=c.getUint32(i+42,true);
    const name=td.decode(new Uint8Array(c.buffer,i+46,nl));
    for(let x=i+46+nl,end=x+xl;x+4<=end;){const id=c.getUint16(x,true),ln=c.getUint16(x+2,true);if(id===1){let p=x+4;if(us===0xffffffff){us=Number(c.getBigUint64(p,true));p+=8}if(cs===0xffffffff){cs=Number(c.getBigUint64(p,true));p+=8}if(lo===0xffffffff)lo=Number(c.getBigUint64(p,true))}x+=4+ln}
    if(/\.xml$/i.test(name)&&!/cda/i.test(name)&&(!best||us>best.us))best={m,cs,us,lo};
    i+=46+nl+xl+cl}
  if(!best)throw Error('In der ZIP-Datei steckt kein Health-Export.');
  const l=await bytes(f,best.lo,best.lo+30),s=best.lo+30+l.getUint16(26,true)+l.getUint16(28,true),raw=f.slice(s,s+best.cs).stream();
  if(best.m===0)return{stream:raw,size:best.us};
  if(typeof DecompressionStream==='undefined')throw Error('Dafür braucht dein iPhone iOS 16.4 oder neuer.');
  return{stream:raw.pipeThrough(new DecompressionStream('deflate-raw')),size:best.us};
}
async function read(file,since,onProgress){
  const{stream,size}=await openXml(file),rd=stream.getReader(),td=new TextDecoder();
  const days={},src={steps:{},sleep:{}},weights={},workouts=[],mean={hrv:{},rr:{}};let carry='',seen=0,ok=false,last=0;
  const day=d=>days[d]||(days[d]={});
  const add=(k,d,s,v)=>{const a=src[k][d]||(src[k][d]={});a[s]=(a[s]||0)+v};
  const line=l=>{
    const i=l.indexOf('<');if(i<0)return;
    if(l.startsWith('<HealthData',i)){ok=true;return}
    if(l.startsWith('<Record ',i)){
      const a=i+14,k=T[l.slice(a,l.indexOf('"',a))]||T[attr(l,'type')];if(!k)return;
      const s=attr(l,'startDate'),d=s.slice(0,10);if(d<since)return;
      if(k==='sleep'){if(!attr(l,'value').includes('Asleep'))return;const e=attr(l,'endDate'),h=(ms(e)-ms(s))/36e5;if(h>0&&h<24)add(k,e.slice(0,10),attr(l,'sourceName'),h);return}
      const v=parseFloat(attr(l,'value'));if(!isFinite(v))return;
      if(k==='steps')add(k,d,attr(l,'sourceName'),v);
      else if(mean[k]){const a=mean[k][d]||(mean[k][d]=[0,0]);a[0]+=v;a[1]++}
      else if(k==='rhr')day(d).rhr=Math.round(v);
      else{const u=attr(l,'unit');weights[d]=Math.round((u==='lb'?v*.45359237:u==='g'?v/1000:v)*10)/10}
    }else if(l.startsWith('<ActivitySummary ',i)){
      const d=attr(l,'dateComponents');if(d<since)return;
      const e=parseFloat(attr(l,'activeEnergyBurned')),m=parseFloat(attr(l,'appleExerciseTime'));
      if(e>0)day(d).kcal=Math.round(attr(l,'activeEnergyBurnedUnit')==='kJ'?e/4.184:e);
      if(m>0)day(d).min=Math.round(m);
    }else if(l.startsWith('<Workout ',i)){
      const s=attr(l,'startDate');if(s.slice(0,10)<since)return;
      const u=attr(l,'durationUnit'),x=parseFloat(attr(l,'duration'))||0;
      workouts.push({d:s.slice(0,10),t:s.slice(11,16),k:attr(l,'workoutActivityType').replace('HKWorkoutActivityType',''),m:Math.round(u==='s'?x/60:u==='h'||u==='hr'?x*60:x)});
    }};
  for(;;){const{done,value}=await rd.read();
    if(value)seen+=value.length;
    const p=(carry+(value?td.decode(value,{stream:true}):td.decode())).split('\n');carry=done?'':p.pop();
    for(const l of p)line(l);
    if(done)break;
    if(seen-last>3e6){last=seen;onProgress(Math.min(1,seen/(size||1)));await new Promise(r=>setTimeout(r))}}
  if(!ok)throw Error('Das ist kein Apple-Health-Export. Wähle die Datei Export.zip.');
  for(const k in mean)for(const d in mean[k]){const[a,n]=mean[k][d];day(d)[k]=Math.round(a/n*10)/10}
  /* iPhone und Watch zählen parallel: pro Tag gilt die Quelle mit dem höheren Wert. */
  for(const k of['steps','sleep'])for(const d in src[k]){const v=Math.max(...Object.values(src[k][d]));day(d)[k]=k==='steps'?Math.round(v):Math.round(v*10)/10}
  return{days,weights,workouts};
}
return{read}})();
