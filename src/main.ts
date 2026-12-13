import './style.css';
import {GOAL,KITS,TICK} from './data';
import {bot} from './bot';
import {distance} from './path';
import {fresh,step,type Command,type Event,type Scenario,type Stance} from './sim';
import {arena} from './render';
const el=<E extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as E;
const canvas=el<HTMLCanvasElement>('board');
let scene:ReturnType<typeof arena>|undefined;
try{scene=arena(canvas);}catch{el('briefText').textContent='The arena needs WebGL. Enable hardware acceleration or try another browser.';for(const id of ['startHold','startFlank','retry'])el<HTMLButtonElement>(id).disabled=true;}
let scenario:Scenario='hold',state=fresh(scenario),selected='blue0',playing=false,paused=false;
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
function command(action:Command){if(playing&&!paused&&!state.winner)queue.push(action);}
function call(stance:Stance){command({team:'blue',kind:'stance',value:stance});}
function update(){
 const {blue,red}=state.squads;
 el('blueScore').textContent=blue.points.toFixed(0);
 el('redScore').textContent=red.points.toFixed(0);
 const t=Math.max(0,Math.ceil(state.time-1e-8));
 el('clock').textContent=Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
 el('zone').textContent={blue:'YOU CONTROL THE ZONE',red:'BOT CONTROLS THE ZONE',contested:'CONTESTED',empty:'OBJECTIVE OPEN'}[state.zone];
 el('stanceStatus').textContent=blue.stance;
 el('energy').textContent=blue.energy.toFixed(1)+' / 10';
 controls.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.stance===blue.stance)));
 for(const b of heroes){
  const h=state.heroes.find(h=>h.id===b.dataset.hero)!;
  const k=KITS[h.kit];
  b.disabled=h.hp<=0;
  b.setAttribute('aria-pressed',String(h.team==='blue'?h.id===selected:h.id===blue.focus));
  if(h.team==='blue'){
   b.querySelector('i')!.style.width=(h.hp/k.hp*100)+'%';
   b.querySelector('small')!.textContent=h.hp<=0?'Down':k.role+' · '+k.skill+' '+(h.cool>0?Math.ceil(h.cool)+'s':blue.energy<k.cost?k.cost+' energy':'ready')+(h.order?' · Moving':'');
  }else b.querySelector('b')!.textContent=h.hp>0?Math.ceil(h.hp)+' HP':'Down';
 }
 const feed=el('feed');
 feed.replaceChildren(...log.slice(-5).reverse().map(e=>{const li=document.createElement('li');li.textContent=(e.team==='blue'?'You: ':'Bot: ')+e.text;return li;}));
}
function intro(title:string,message:string){
 el('briefTitle').textContent=title;el('briefText').textContent=message;el('overlay').hidden=false;
}
function start(value:Scenario){
 if(!scene)return;
 scenario=value;state=fresh(value);selected='blue0';queue=[];log=[];playing=true;paused=false;
 el('overlay').hidden=true;canvas.focus();update();
}
el('startHold').onclick=()=>start('hold');
el('startFlank').onclick=()=>start('flank');
el('retry').onclick=()=>start(scenario);
for(const button of controls)button.onclick=()=>call(button.dataset.stance as Stance);
canvas.addEventListener('contextmenu',e=>{
 e.preventDefault();
 const p=scene?.at(e.clientX,e.clientY);
 if(!p)return;
 const target=state.heroes.find(h=>h.team==='red'&&h.hp>0&&distance(h.p,p)<1.07);
 if(target)command({team:'blue',kind:'focus',id:target.id});
 else command({team:'blue',kind:'move',id:selected,point:p});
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
  if(paused)intro('Scrim paused','Press Escape to resume, or choose either opening to restart.');
  else{el('overlay').hidden=true;canvas.focus();}
 }
});
let past=performance.now(),acc=0;
function frame(now:number){
 const elapsed=Math.min(.25,(now-past)/1000);past=now;
 if(playing&&!paused&&!state.winner){
  acc+=elapsed;
  while(acc>=TICK&&!state.winner){
   acc-=TICK;
   const result=step(state,[...queue,...bot(state)]);
   queue=[];state=result.state;scene?.events(result.events);
   log=[...log,...result.events.filter(e=>e.text)].slice(-30);
   if(!state.heroes.some(h=>h.id===selected&&h.hp>0))selected=state.heroes.find(h=>h.team==='blue'&&h.hp>0)?.id??selected;
   update();
  }
  if(state.winner){
   const outcome=state.winner==='blue'?'Scrim won.':state.winner==='red'?'Scrim lost.':'Draw.';
   const score=state.squads.blue.points.toFixed(1)+' to '+state.squads.red.points.toFixed(1)+' seconds on the objective.';
   intro(outcome,score+' Try the same opening with a different call.');
  }
 }else acc=0;
 scene?.paint(state,selected);requestAnimationFrame(frame);
}
update();requestAnimationFrame(frame);
