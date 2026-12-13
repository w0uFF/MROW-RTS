import {CENTER,KITS,type Point} from './data';
import {distance,sight} from './path';
import {cartPoint} from './convoy';
import {pulseTarget} from './ultimate';
import {type Command,type State} from './sim';
export function bot(state:State):Command[]{
  if(state.tick%10!==0||state.winner)return [];
  const own=state.heroes.filter(h=>h.team==='red'&&h.hp>0),enemies=state.heroes.filter(h=>h.team==='blue'&&h.hp>0);
  const cmds:Command[]=[];
  const stance=state.convoy?'Push':own.length===1?'Retreat':state.scenario==='hold'&&state.tick<45?'Hold':'Push';
  if(state.squads.red.stance!==stance)cmds.push({team:'red',kind:'stance',value:stance});
  const focus=enemies.filter(e=>own.some(h=>distance(h.p,e.p)<9&&sight(h.p,e.p))).sort((a,b)=>a.hp/KITS[a.kit].hp-b.hp/KITS[b.kit].hp)[0];
  if(focus&&focus.id!==state.squads.red.focus)cmds.push({team:'red',kind:'focus',id:focus.id});
  const flank=own.find(h=>h.kit==='Vesper');
  if(state.scenario==='flank'&&flank&&state.squads.red.stance!=='Retreat'){
    const p:Point={x:10.5,y:3.5};
    if(state.tick===0||state.tick>=10&&state.tick<=60&&!flank.order&&distance(flank.p,p)>1)
      cmds.push({team:'red',kind:'move',id:flank.id,point:p});
  }
  if(state.ultimates){
    const support=own.find(h=>h.kit==='Mender');
    if(support&&state.ultimates.counter.red.status==='Idle')
      cmds.push({team:'red',kind:'set-counter',id:support.id});
    if(flank&&state.tick>=25&&!state.ultimates.spent.includes(flank.id)&&pulseTarget(flank,state.heroes))
      cmds.push({team:'red',kind:'cast-ultimate',id:flank.id});
  }
  const hurt=own.some(h=>h.hp<KITS[h.kit].hp*.72);
  for(const h of own){
    if(h.cool>0)continue;
    if(h.kit==='Vesper'&&focus||h.kit==='Mender'&&hurt||h.kit==='Bulwark'&&enemies.some(e=>distance(e.p,state.convoy?cartPoint(state.convoy):CENTER)<5))
      cmds.push({team:'red',kind:'skill',id:h.id});
  }
  return cmds;
}
