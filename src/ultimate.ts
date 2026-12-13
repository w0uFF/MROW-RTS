import {TICK,type Kit,type Point,type Team} from './data';
import {distance,sight} from './path';
import {dispatchPlan,type OrderPlan} from './playbook';

export const PULSE={radius:3.4,range:8.5,windupTicks:Math.round(.9/TICK),damage:136} as const;
type Unit={id:string;team:Team;kit:Kit;p:Point;hp:number;ward:number};
export type UltimateCall={team:Team;kind:'cast-ultimate';id:string}|{team:Team;kind:'set-counter';id:string|null};
type CounterOrder=OrderPlan<'Shelter','ultimate-cast'>;
export type Counter={id:string|null;order?:CounterOrder;status:'Idle'|'Armed'|'Fired'|'Blocked';reason:string};
export type Blast={owner:Team;center:Point;impactTick:number};
export type Ultimates={spent:string[];counter:Record<Team,Counter>;blasts:Blast[]};
type Notice=(team:Team,text:string)=>void;
const empty=():Counter=>({id:null,status:'Idle',reason:''});
export const newUltimates=():Ultimates=>({spent:[],counter:{blue:empty(),red:empty()},blasts:[]});
const rival=(t:Team):Team=>t==='blue'?'red':'blue';
const hit=(unit:Unit,blast:Blast)=>unit.hp>0&&unit.team!==blast.owner&&distance(unit.p,blast.center)<=PULSE.radius&&sight(blast.center,unit.p);

export function pulseTarget(caster:Unit,heroes:readonly Unit[]):Unit|undefined{
 return heroes.filter(h=>h.hp>0&&h.team!==caster.team&&distance(caster.p,h.p)<=PULSE.range&&sight(caster.p,h.p))
  .sort((a,b)=>distance(caster.p,a.p)-distance(caster.p,b.p)||a.id.localeCompare(b.id))[0];
}

export function tickUltimates(previous:Ultimates,heroes:Unit[],tick:number,calls:readonly UltimateCall[],notice:Notice,damage:(unit:Unit,amount:number)=>void):Ultimates{
 const state:Ultimates={spent:[...previous.spent],counter:{...previous.counter},blasts:[]};
 for(const pulse of previous.blasts){
  if(tick<pulse.impactTick){state.blasts.push(pulse);continue;}
  for(const hero of heroes)if(hit(hero,pulse))damage(hero,PULSE.damage);
  notice(pulse.owner,'Vesper pulse landed');
 }
 for(const call of calls){
  if(call.kind==='set-counter'){
   const hero=heroes.find(h=>h.id===call.id&&h.team===call.team&&h.kit==='Mender');
   state.counter[call.team]=call.id===null?empty():hero?.hp&&!state.spent.includes(hero.id)
    ?{id:hero.id,order:{when:{kind:'ultimate-cast',team:rival(call.team)},steps:[{actor:hero.id,action:'Shelter'}]},status:'Armed',reason:''}:{id:call.id,status:'Blocked',reason:'Mender unavailable'};
   continue;
  }
  const caster=heroes.find(h=>h.id===call.id&&h.team===call.team&&h.kit==='Vesper'&&h.hp>0);
  if(!caster||state.spent.includes(caster.id))continue;
  const target=pulseTarget(caster,heroes);
  if(!target){notice(call.team,'Vesper ultimate held: no enemy in sight');continue;}
  const pulse:Blast={owner:call.team,center:{...target.p},impactTick:tick+PULSE.windupTicks};
  state.spent.push(caster.id);state.blasts.push(pulse);
  notice(call.team,'Vesper is casting Pulse');
  const defending=rival(call.team),plan=state.counter[defending];
  if(plan.status!=='Armed'||!plan.order)continue;
  const outcome=dispatchPlan(plan.order,{kind:'ultimate-cast',actor:caster.id,team:caster.team},step=>{
   const support=heroes.find(h=>h.id===step.actor&&h.team===defending&&h.kit==='Mender'&&h.hp>0);
   if(!support||state.spent.includes(support.id))return 'Mender unavailable';
   const reachable=heroes.filter(h=>hit(h,pulse)&&distance(h.p,support.p)<=7&&sight(support.p,h.p));
   if(!reachable.length)return 'Threatened allies out of reach';
   state.spent.push(support.id);
   for(const hero of reachable)hero.ward=Math.max(hero.ward,2.4);
   notice(defending,'Mender answered Pulse with '+step.action);
   return null;
  });
  if(outcome){
   state.counter[defending]={...plan,status:outcome.status,reason:outcome.reason};
   if(outcome.status==='Blocked')notice(defending,'Counter blocked: '+outcome.reason);
  }
 }
 return state;
}
