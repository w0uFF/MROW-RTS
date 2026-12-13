import {BASES,CENTER,FORM,GOAL,H,KITS,TICK,W,type Kit,type Point,type Team} from './data';
import {closestCell,distance,route,sight,walkable} from './path';
import {advanceConvoy,cartPoint,type Convoy} from './convoy';
import {newUltimates,tickUltimates,type UltimateCall,type Ultimates} from './ultimate';
export type Stance='Push'|'Hold'|'Dive'|'Retreat';
export type Scenario='hold'|'flank'|'escort'|'intercept';
export type Hero={id:string;team:Team;kit:Kit;p:Point;anchor:Point;hp:number;cool:number;ward:number;
  order:Point|null;path:Point[];targetKey:string};
export type Command={team:Team;kind:'stance';value:Stance}|{team:Team;kind:'move';id:string;point:Point}|
  {team:Team;kind:'focus';id:string}|{team:Team;kind:'skill';id:string}|UltimateCall;
export type Event={text:string;team:Team;from?:Point;to?:Point;fx?:'attack'|'heal'|'ward'|'burst'};
export type Squad={stance:Stance;focus:string|null;points:number;energy:number};
export type State={time:number;tick:number;scenario:Scenario;heroes:Hero[];squads:Record<Team,Squad>;winner:Team|'draw'|null;convoy:Convoy|null;ultimates:Ultimates|null;zone:Team|'contested'|'empty'};
const opposite=(team:Team):Team=>team==='blue'?'red':'blue';
const alive=(h:Hero)=>h.hp>0;
const maxHp=(h:Hero)=>KITS[h.kit].hp;
const direction=(t:Team)=>t==='blue'?1:-1;
export function fresh(scenario:Scenario):State{
  const squad=(stance:Stance):Squad=>({stance,focus:null,points:0,energy:5});
  const heroes:Hero[]=[];
  const place=(team:Team,points:Point[])=>Object.keys(KITS).forEach((kit,i)=>{
    const p={...points[i]};
    heroes.push({id:team+i,team,kit:kit as Kit,p,anchor:{...p},hp:KITS[kit as Kit].hp,cool:0,ward:0,order:null,path:[],targetKey:''});
  });
  place('blue',[{x:6.5,y:10.5},{x:5.5,y:8.5},{x:4.5,y:11.5}]);
  place('red',scenario==='hold'?[{x:18.5,y:9.5},{x:21.5,y:8.5},{x:22.5,y:11.5}]:
    [{x:21.5,y:10.5},{x:22.5,y:3.5},{x:23.5,y:11.5}]);
  const convoy:Convoy|null=scenario==='escort'||scenario==='intercept'
    ?{attacker:scenario==='escort'?'blue':'red',travel:0,status:'Waiting for escort'}:null;
  if(convoy){
    for(const h of heroes){
      const index=Number(h.id.at(-1)),attack=h.team===convoy.attacker;
      const x=attack?6.5-index:[13.5,10.5,9.5][index];
      h.p={x:h.team==='blue'?x:W-x,y:(attack?[10.5,8.5,11.5]:[9.5,8.5,11.5])[index]};
      h.anchor={...h.p};
    }
  }
  return {time:GOAL.seconds,tick:0,scenario,heroes,squads:{blue:squad('Hold'),red:squad('Hold')},winner:null,convoy,ultimates:convoy?newUltimates():null,zone:'empty'};
}
const matching=(a:Hero,b:Hero)=>a.team===b.team;
const byDistance=(origin:Point,a:Hero,b:Hero)=>distance(origin,a.p)-distance(origin,b.p)||a.id.localeCompare(b.id);
function nearby(hero:Hero,state:State,friend:boolean,range:number){
  return state.heroes.filter(h=>alive(h)&&matching(hero,h)===friend&&distance(hero.p,h.p)<=range&&sight(hero.p,h.p));
}
const weak=(a:Hero,b:Hero)=>a.hp/maxHp(a)-b.hp/maxHp(b)||a.id.localeCompare(b.id);
function skill(state:State,hero:Hero,events:Event[],change:(hero:Hero,delta:number)=>void){
  const k=KITS[hero.kit],s=state.squads[hero.team];
  if(hero.cool>0||s.energy+1e-8<k.cost)return;
  const friends=nearby(hero,state,true,6.5).sort(weak);
  const enemies=nearby(hero,state,false,k.range+1).sort(weak);
  const target=hero.kit==='Vesper' ? (enemies.find(e=>e.id===s.focus)??enemies[0]):friends[0];
  if(!target||hero.kit==='Mender'&&target.hp>=maxHp(target)-8||
    hero.kit==='Bulwark'&&target.ward>0)return;
  s.energy-=k.cost;
  hero.cool=k.cooldown;
  const fx=hero.kit==='Mender'?'heal':hero.kit==='Bulwark'?'ward':'burst';
  if(fx==='ward')target.ward=3;
  else change(target,fx==='heal'?88:-77);
  events.push({text:hero.kit+' used '+k.skill+' on '+target.kit,team:hero.team,from:{...hero.p},to:{...target.p},fx});
}
function targetPosition(h:Hero,s:State):Point|null{
  if(h.order)return h.order;
  const squad=s.squads[h.team],offset=FORM[Number(h.id.at(-1))];
  if(squad.stance==='Retreat') {
    const p=BASES[h.team];
    return {x:p.x,y:p.y+offset.y};
  }
  if(squad.stance==='Hold')return h.anchor;
  const dir=direction(h.team);
  const focused=s.heroes.find(e=>e.id===squad.focus&&alive(e));
  if(squad.stance==='Dive'&&focused) {
    const reach=KITS[h.kit].range*(h.kit==='Mender'?.87:.65);
    const delta=focused.p.x-h.p.x,dy=focused.p.y-h.p.y;
    const d=Math.hypot(delta,dy)||1;
    if(d<=reach&&sight(h.p,focused.p))return null;
    return {x:focused.p.x-delta/d*reach*.7,y:focused.p.y-dy/d*reach*.7};
  }
  if(s.convoy){
    const cart=cartPoint(s.convoy);
    return {x:cart.x+dir*(h.team===s.convoy.attacker?offset.x:offset.x-1),y:cart.y+offset.y};
  }
  return {x:CENTER.x+dir*offset.x,y:CENTER.y+offset.y};
}
function move(hero:Hero,state:State){
  const p=targetPosition(hero,state);
  if(!p){hero.path=[];hero.targetKey='';return;}
  const dest=closestCell(p), key=dest.x+','+dest.y;
  if(hero.targetKey!==key){hero.path=route(hero.p,dest);hero.targetKey=key;}
  let budget=KITS[hero.kit].speed*TICK;
  while(hero.path.length&&budget>0){
    const next=hero.path[0],d=distance(hero.p,next);
    if(d<=budget){hero.p={...next};hero.path.shift();budget-=d;}
    else{hero.p={x:hero.p.x+(next.x-hero.p.x)*budget/d,y:hero.p.y+(next.y-hero.p.y)*budget/d};break;}
  }
  if(hero.order&&distance(hero.p,dest)<.08){hero.order=null;hero.anchor={...hero.p};}
}
export function step(previous:State,commands:readonly Command[]):{state:State;events:Event[]}{
  if(previous.winner)return {state:previous,events:[]};
  const s:State={...previous,time:Math.max(0,previous.time-TICK),tick:previous.tick+1,
    heroes:previous.heroes.map(h=>({...h,p:{...h.p},path:[...h.path]})),
    squads:{blue:{...previous.squads.blue},red:{...previous.squads.red}}};
  const events:Event[]=[],deltas=new Map<string,number>(),skills:Hero[]=[],ultimateCalls:UltimateCall[]=[];
  const change=(hero:Hero,delta:number)=>{
    const amount=delta<0&&hero.ward>0?delta*.42:delta;
    deltas.set(hero.id,(deltas.get(hero.id)??0)+amount);
  };
  Object.values(s.squads).forEach(t=>{t.energy=Math.min(10,t.energy+TICK/1.5);});
  for(const h of s.heroes){h.cool=Math.max(0,h.cool-TICK);h.ward=Math.max(0,h.ward-TICK);}
  for(const c of commands){
    const squad=s.squads[c.team];
    if(c.kind==='cast-ultimate'||c.kind==='set-counter')ultimateCalls.push(c);
    else if(c.kind==='stance'){
      if(squad.stance!==c.value)events.push({text:c.value+' order',team:c.team});
      squad.stance=c.value;
      for(const h of s.heroes.filter(h=>h.team===c.team)){h.order=null;h.anchor={...h.p};}
    }else if(c.kind==='focus'){
      const h=s.heroes.find(h=>h.id===c.id&&h.team===opposite(c.team)&&alive(h));
      if(h){squad.focus=h.id;events.push({text:'Focus: '+h.kit,team:c.team});}
    }else{
      const h=s.heroes.find(h=>h.id===c.id&&h.team===c.team&&alive(h));
      if(!h)continue;
      if(c.kind==='skill')skills.push(h);
      else if(Number.isFinite(c.point.x)&&Number.isFinite(c.point.y)&&c.point.x>=0&&c.point.y>=0&&c.point.x<W&&c.point.y<H&&walkable(c.point.x,c.point.y)){
        h.order=closestCell(c.point);
        events.push({text:h.kit+' repositioning',team:c.team});
      }
    }
  }
  for(const h of s.heroes.filter(alive))move(h,s);
  if(s.ultimates)s.ultimates=tickUltimates(s.ultimates,s.heroes,s.tick,ultimateCalls,(team,text)=>events.push({team,text}),(h,damage)=>{const unit=s.heroes.find(hero=>hero.id===h.id)!;change(unit,-damage);});
  for(const h of skills)skill(s,h,events,change);
  for(const h of s.heroes.filter(alive)){
    if(s.squads[h.team].stance==='Retreat')continue;
    const k=KITS[h.kit], friends=nearby(h,s,true,k.range).filter(e=>e.id!==h.id&&e.hp<maxHp(e)-2).sort(weak);
    const enemies=nearby(h,s,false,k.range).sort((a,b)=>byDistance(h.p,a,b));
    const heal=h.kit==='Mender'&&friends.length>0;
    const target=heal?friends[0]:enemies.find(e=>e.id===s.squads[h.team].focus)??enemies[0];
    if(!target)continue;
    change(target,(heal?38:-k.damage)*TICK);
    if(s.tick%4===0)events.push({text:'',team:h.team,from:{...h.p},to:{...target.p},fx:heal?'heal':'attack'});
  }
  for(const h of s.heroes.filter(alive)){
    h.hp=Math.max(0,Math.min(maxHp(h),h.hp+(deltas.get(h.id)??0)));
    if(h.hp===0)events.push({text:h.kit+' down',team:h.team});
  }
  if(s.convoy){
    const result=advanceConvoy(s.convoy,s.heroes,s.time);
    s.convoy=result.convoy;s.winner=result.winner;
    return {state:s,events};
  }
  const inZone=(t:Team)=>s.heroes.some(h=>h.team===t&&alive(h)&&distance(h.p,CENTER)<=GOAL.radius);
  const blue=inZone('blue'),red=inZone('red');
  s.zone=blue&&red?'contested':blue?'blue':red?'red':'empty';
  if(s.zone==='blue'||s.zone==='red')s.squads[s.zone].points+=TICK;
  const b=s.heroes.filter(h=>h.team==='blue'&&alive(h)).length,r=s.heroes.filter(h=>h.team==='red'&&alive(h)).length;
  if(!b||!r)s.winner=b===r?'draw':b?'blue':'red';
  else if(s.squads.blue.points>=GOAL.points)s.winner='blue';
  else if(s.squads.red.points>=GOAL.points)s.winner='red';
  else if(s.time<1e-8){
    const diff=s.squads.blue.points-s.squads.red.points;
    s.winner=Math.abs(diff)<1e-8?'draw':diff>0?'blue':'red';
  }
  return {state:s,events};
}
