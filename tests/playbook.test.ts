import {describe,expect,it} from 'vitest';
import {dispatchPlan,type OrderPlan} from '../src/playbook';

type Order={verb:'contest'|'cover';target:string};
const p:OrderPlan<Order>={when:{kind:'enemy-position-sighted',team:'red',actor:'red-damage'},steps:[
 {actor:'blue-damage',action:{verb:'contest',target:'north-platform'}},
 {actor:'blue-support',action:{verb:'cover',target:'blue-damage'}},
]};

describe('captain playbook',()=>{
 it('ignores the wrong cue, caster or side',()=>{
  let count=0;
  for(const cue of [{kind:'ultimate-cast',team:'red',actor:'red-damage'},{kind:'enemy-position-sighted',team:'blue',actor:'red-damage'},{kind:'enemy-position-sighted',team:'red',actor:'red-support'}])
   expect(dispatchPlan(p,cue,()=>{count++;return null;})).toBeNull();
  expect(count).toBe(0);
 });
 it('is not tied to abilities; runs ordered intents and never silently falls back',()=>{
  const cue={kind:'enemy-position-sighted',team:'red',actor:'red-damage'};
  const actions:string[]=[];
  expect(dispatchPlan(p,cue,s=>{actions.push(s.action.verb);return null;})).toEqual({status:'Fired',completed:2,reason:''});
  expect(actions).toEqual(['contest','cover']);
  actions.length=0;
  expect(dispatchPlan(p,cue,s=>{actions.push(s.action.verb);return 'Blocked route';})).toEqual({status:'Blocked',completed:0,reason:'Blocked route'});
  expect(actions).toEqual(['contest']);
 });
});
