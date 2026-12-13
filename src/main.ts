import './style.css';
import {KITS,TICK} from './data';
import {CONVOY} from './convoy';
import {bot} from './bot';
import {distance,walkable} from './path';
import {fresh,step,type Command,type Event,type Scenario,type Stance} from './sim';
import {arena} from './render';
const el=<E extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as E;
const canvas=el<HTMLCanvasElement>('board');
const marker=document.createElement('span');
marker.className='order-marker';
marker.setAttribute('aria-hidden','true');
marker.hidden=true;
canvas.after(marker);
let markerAnimation:Animation|undefined;
function hideMarker(){markerAnimation?.cancel();marker.hidden=true;}
function showMarker(event:PointerEvent,kind:'move'|'focus'|'blocked'){
 const rect=canvas.getBoundingClientRect();
 hideMarker();
 marker.dataset.kind=kind;
 marker.style.left=(event.clientX-rect.left)/rect.width*100+'%';
 marker.style.top=(event.clientY-rect.top)/rect.height*100+'%';
 marker.hidden=false;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 markerAnimation=marker.animate([
  {opacity:1,scale:1},{opacity:0,scale:reduce?1:1.55}
 ],{duration:420,easing:'ease-out'});
 markerAnimation.onfinish=hideMarker;
}
let scene:ReturnType<typeof arena>|undefined;
try{scene=arena(canvas);}catch{el('briefText').textContent='The arena needs WebGL. Enable hardware acceleration or try another browser.';for(const id of ['startEscort','startIntercept','startHold','startFlank','retry'])el<HTMLButtonElement>(id).disabled=true;}
let scenario:Scenario='escort',state=fresh(scenario),selected='blue0',playing=false,paused=false;
let queue:Command[]=[],log:Event[]=[];
const stances:Stance[]=['Push','Hold','Dive','Retreat'];
const controls=[...document.querySelectorAll<HTMLButtonElement>('[data-stance]')];
const createButtons=(target:string,team:'blue'|'red') => state.heroes.filter(h=>h.team===team).map((hero,i)=>{
 const b=document.createElement('button');b.className=team==='blue'?'hero':'enemy';
 b.dataset.hero=hero.id;
 if(team==='blue'){
  b.innerHTML='<strong><kbd></kbd> <span></span></strong><div class="hp"><i></i></div><small></small>';
  b.querySelector('kbd')!.textContent=String(i+1);b.querySelector('span')!.textContent=hero.kit;
  b.onclick=()=>{selected=hero.id;update();};
 }else{b.innerHTML='<span></span><b></b>';b.querySelector('span')!.textContent=hero.kit;b.onclick=()=>command({team:'blue',kind:'focus',id:hero.id});}
 el(target).append(b);return b;
});
const heroes=[...createButtons('heroes','blue'),...createButtons('enemies','red')];
const canCommand=()=>playing&&!paused&&!state.winner;
function command(action:Command){if(canCommand())queue.push(action);}
const setText=(node:Element,value:string)=>{if(node.textContent!==value)node.textContent=value;};
const setPressed=(node:Element,value:boolean)=>{
 const next=String(value);if(node.getAttribute('aria-pressed')!==next)node.setAttribute('aria-pressed',next);
};
let feedDirty=true;
function call(stance:Stance){command({team:'blue',kind:'stance',value:stance});}
function update(){
 const {blue,red}=state.squads;
 const ult=state.ultimates,plan=ult?.counter.blue;
 el('ultimatePlan').hidden=!ult;
 if(ult&&plan){
  const mender=state.heroes.find(h=>h.id==='blue2'),vesper=state.heroes.find(h=>h.id==='blue1');
  setPressed(el('armCounter'),plan.status==='Armed');
  el<HTMLButtonElement>('armCounter').disabled=plan.status!=='Armed'&&(!mender?.hp||ult.spent.includes(mender.id));
  el<HTMLButtonElement>('castPulse').disabled=!vesper?.hp||ult.spent.includes(vesper.id);
  setText(el('armCounter'),plan.status==='Armed'?'Cancel Mender’s response':'Arm Mender’s response');
  setText(el('ultimateStatus'),plan.status==='Idle'?'No response planned.':plan.status==='Armed'
   ?'Armed: Mender will answer enemy Vesper’s Pulse with Shelter.':plan.status==='Fired'
   ?'Fired: Mender used Shelter.':'Blocked: '+plan.reason+'.');
 }
 const convoy=state.convoy;
 el('controlScore').hidden=!!convoy;
 el('botScore').hidden=!!convoy;
 el('convoyScore').hidden=!convoy;
 if(convoy){
  setText(el('convoyRole'),convoy.attacker==='blue'?'ATTACK':'DEFEND');
  setText(el('convoyProgress'),Math.floor(convoy.travel/CONVOY.length*100)+'%');
  setText(el('zone'),convoy.status.toUpperCase());
  setText(el('boardNote'),convoy.attacker==='blue'?'Stay by the cargo. Clear defenders to move.':'Contest the cargo. Hold until time runs out.');
 }else{
  setText(el('blueScore'),blue.points.toFixed(0));
  setText(el('redScore'),red.points.toFixed(0));
  setText(el('zone'),{blue:'YOU CONTROL THE ZONE',red:'BOT CONTROLS THE ZONE',contested:'CONTESTED',empty:'OBJECTIVE OPEN'}[state.zone]);
  setText(el('boardNote'),'Contest the ring • First to 18 seconds wins');
 }
 const t=Math.max(0,Math.ceil(state.time-1e-8));
 setText(el('clock'),Math.floor(t/60)+':'+String(t%60).padStart(2,'0'));
 setText(el('stanceStatus'),blue.stance);
 setText(el('energy'),blue.energy.toFixed(1)+' / 10');
 controls.forEach(b=>setPressed(b,b.dataset.stance===blue.stance));
 for(const b of heroes){
  const h=state.heroes.find(h=>h.id===b.dataset.hero)!;
  const k=KITS[h.kit];
  if(b.disabled!==(h.hp<=0))b.disabled=h.hp<=0;
  setPressed(b,h.team==='blue'?h.id===selected:h.id===blue.focus);
  if(h.team==='blue'){
   const bar=b.querySelector('i')!,width=(h.hp/k.hp*100).toFixed(2)+'%';
   if(bar.dataset.width!==width){bar.dataset.width=width;bar.style.width=width;}
   setText(b.querySelector('small')!,h.hp<=0?'Down':k.role+' · '+k.skill+' '+(h.cool>0?Math.ceil(h.cool)+'s':blue.energy<k.cost?k.cost+' energy':'ready')+(h.order?' · Moving':''));
  }else setText(b.querySelector('b')!,h.hp>0?Math.ceil(h.hp)+' HP':'Down');
 }
 if(!feedDirty)return;
 feedDirty=false;
 el('feed').replaceChildren(...log.slice(-5).reverse().map(e=>{const li=document.createElement('li');li.textContent=(e.team==='blue'?'You: ':'Bot: ')+e.text;return li;}));
}
function intro(title:string,message:string){
 el('briefTitle').textContent=title;el('briefText').textContent=message;el('overlay').hidden=false;
}
function start(value:Scenario){
 if(!scene)return;
 scenario=value;state=fresh(value);selected='blue0';queue=[];log=[];playing=true;paused=false;feedDirty=true;hideMarker();
 el('overlay').hidden=true;canvas.focus();update();
}
el('startEscort').onclick=()=>start('escort');
el('startIntercept').onclick=()=>start('intercept');
el('startHold').onclick=()=>start('hold');
el('startFlank').onclick=()=>start('flank');
el('retry').onclick=()=>start(scenario);
el('castPulse').onclick=()=>command({team:'blue',kind:'cast-ultimate',id:'blue1'});
el('armCounter').onclick=()=>command({team:'blue',kind:'set-counter',id:state.ultimates?.counter.blue.status==='Armed'?null:'blue2'});
for(const button of controls)button.onclick=()=>call(button.dataset.stance as Stance);
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('pointerdown',e=>{
 if(e.button!==2)return;
 e.preventDefault();
 if(!canCommand())return;
 const p=scene?.at(e.clientX,e.clientY);
 if(!p)return;
 const target=state.heroes.find(h=>h.team==='red'&&h.hp>0&&distance(h.p,p)<1.07);
 if(target){
  command({team:'blue',kind:'focus',id:target.id});
  showMarker(e,'focus');
 }else if(walkable(p.x,p.y)&&state.heroes.some(h=>h.id===selected&&h.hp>0)){
  command({team:'blue',kind:'move',id:selected,point:p});
  showMarker(e,'move');
 }else showMarker(e,'blocked');
});
canvas.addEventListener('click',e=>{
 const p=scene?.at(e.clientX,e.clientY);
 if(!p)return;
 const h=state.heroes.find(h=>h.hp>0&&distance(h.p,p)<1);
 if(h?.team==='blue'){selected=h.id;update();}
 else if(h?.team==='red')command({team:'blue',kind:'focus',id:h.id});
});
window.addEventListener('keydown',e=>{
 if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
 const k=e.key.toLowerCase(),index='zxcv'.indexOf(k);
 if(k.length===1&&index>=0){e.preventDefault();call(stances[index]);}
 else if(/^[123]$/.test(k)){
  const id='blue'+(Number(k)-1);
  if(state.heroes.some(h=>h.id===id&&h.hp>0)){selected=id;update();}
 }else if(k==='q'){e.preventDefault();command({team:'blue',kind:'skill',id:selected});}
 else if(k==='escape'&&playing&&!state.winner){
  e.preventDefault();
  paused=!paused;
  if(paused){hideMarker();intro('Scrim paused','Press Escape to resume, or choose a playtest to restart.');}
  else{el('overlay').hidden=true;canvas.focus();}
 }
});
let past=performance.now(),acc=0;
function frame(now:number){
 const elapsed=Math.min(.25,(now-past)/1000);past=now;
 if(playing&&!paused&&!state.winner){
  acc+=elapsed;
  let advanced=false;
  while(acc>=TICK&&!state.winner){
   acc-=TICK;
   const result=step(state,[...queue,...bot(state)]);
   queue=[];state=result.state;scene?.events(result.events);
   const messages=result.events.filter(e=>e.text);
   if(messages.length){log=[...log,...messages].slice(-30);feedDirty=true;}
   if(!state.heroes.some(h=>h.id===selected&&h.hp>0))selected=state.heroes.find(h=>h.team==='blue'&&h.hp>0)?.id??selected;
   advanced=true;
  }
  if(advanced)update();
  if(state.winner){
   const outcome=state.winner==='blue'?'Scrim won.':state.winner==='red'?'Scrim lost.':'Draw.';
   if(state.convoy){
    intro(state.convoy.status==='Delivered'?'Cargo delivered.':'Cargo stopped.',outcome+' Cargo progress: '+Math.floor(state.convoy.travel/CONVOY.length*100)+'%.');
   }else{
   const score=state.squads.blue.points.toFixed(1)+' to '+state.squads.red.points.toFixed(1)+' seconds on the objective.';
   intro(outcome,score+' Try the same opening with a different call.');
   }
  }
 }else acc=0;
 scene?.paint(state,selected);requestAnimationFrame(frame);
}
update();requestAnimationFrame(frame);
